import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./supabase-config.js";

const $ = (id) => document.getElementById(id);
const dialog = $("loginDialog");
const loginForm = $("studentLoginForm");
const signupForm = $("studentSignupForm");
const message = $("authMessage");
const signedInPanel = $("signedInPanel");
const signedInText = $("signedInText");
const loginSubmit = $("studentLoginSubmit");
const signupSubmit = $("studentSignupSubmit");
let supabase = null;
let adminLoginMode = false;

function showMessage(text, kind = "info") {
  if (!message) return;
  message.textContent = text;
  message.dataset.kind = kind;
}
function setBusy(button, busy, normalText) {
  if (!button) return;
  button.disabled = busy;
  button.textContent = busy ? "Please wait…" : normalText;
}
function showLoginMode() {
  dialog?.classList.toggle("admin-mode", adminLoginMode);
  if (loginForm) loginForm.hidden = false;
  if (signupForm) signupForm.hidden = true;
  if (signedInPanel) signedInPanel.hidden = true;
  if ($("adminDashboard")) $("adminDashboard").hidden = true;
  if ($("adminControls")) $("adminControls").hidden = true;
  const intro = $("authIntro");
  const title = $("loginTitle");
  const portal = document.querySelector(".dialog-brand span");
  if (adminLoginMode) {
    if (intro) intro.textContent = "Administrator access is restricted to authorised JNKVV laboratory administrators.";
    if (title) title.textContent = "Administrator sign in.";
    if (portal) portal.textContent = "ADMINISTRATOR PORTAL";
    if ($("auth-switch-placeholder")) $("auth-switch-placeholder").hidden = true;
  } else {
    if (intro) intro.textContent = "Sign in to your account, or create a student account and wait for college approval.";
    if (title) title.textContent = "Welcome to your learning space.";
    if (portal) portal.textContent = "STUDENT PORTAL";
  }
  showMessage(adminLoginMode ? "Sign in with your authorised administrator email and password." : "Sign in with your registered college email and password.");
}
function showSignupMode() {
  if (loginForm) loginForm.hidden = true;
  if (signupForm) signupForm.hidden = false;
  if (signedInPanel) signedInPanel.hidden = true;
  showMessage("Complete the form. Your registration will be reviewed by the college.");
}
function showSignedIn(user, profile) {
  document.body.classList.add("authenticated");
  const isAdmin = profile?.role === "admin";
  document.body.classList.toggle("admin-authenticated", isAdmin);
  const adminPortal = $("adminPortal");
  if (adminPortal) adminPortal.hidden = !isAdmin;
  const adminWelcome = $("adminWelcomeText");
  if (adminWelcome) adminWelcome.textContent = `Welcome, ${profile?.full_name || user.email}. You are signed in as administrator.`;
  if (isAdmin && dialog?.open) dialog.close();
  if (loginForm) loginForm.hidden = true;
  if (signupForm) signupForm.hidden = true;
  if (signedInPanel) signedInPanel.hidden = false;
  if (signedInText) {
    const name = profile?.full_name || user.email;
    signedInText.textContent = `Welcome, ${name}. Your account is approved and signed in.`;
  }
  const isApprover = ["admin", "teacher"].includes(profile?.role);
  const studentWelcome = $("studentWelcomePanel");
  if (studentWelcome) studentWelcome.hidden = isApprover;
  if (isAdmin) loadPendingApplications();
}
async function fetchProfile(userId) {
  const { data, error } = await supabase
    .from("profiles")
    .select("full_name, roll_number, college, role, approval_status")
    .eq("id", userId)
    .maybeSingle();
  return { profile: data, error };
}
async function checkApproval(user) {
  const { profile, error } = await fetchProfile(user.id);
  if (error || !profile) {
    showMessage("Your account profile could not be loaded. Please contact the College Librarian.", "error");
    return { allowed: false, profile: null };
  }
  if (profile.approval_status !== "approved") {
    if (profile.approval_status === "rejected") {
      showMessage("Your registration has not been approved. Please contact the College Librarian for details.", "error");
    } else {
      showMessage("Your registration has been received and is awaiting approval by the College Librarian or an authorised teacher. You can sign in again after approval.", "info");
    }
    await supabase.auth.signOut();
    showLoginMode();
    showMessage(profile.approval_status === "rejected"
      ? "Your registration has not been approved. Please contact the College Librarian for details."
      : "Your registration is pending approval. Please try signing in after the college approves your account.", profile.approval_status === "rejected" ? "error" : "info");
    return { allowed: false, profile };
  }
  showSignedIn(user, profile);
  showMessage(`Account approved. Signed in as ${profile.role}.`, "success");
  return { allowed: true, profile };
}

async function loadPendingApplications() {
  const messageBox = $("adminDashboardMessage");
  const list = $("pendingApplications");
  const count = $("pendingApprovalCount");
  if (!supabase || !list) return;
  if (messageBox) messageBox.textContent = "Checking pending registrations…";
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, roll_number, college, created_at, approval_status")
    .eq("approval_status", "pending")
    .order("created_at", { ascending: true });
  if (error) {
    if (messageBox) messageBox.textContent = "Could not load applications. Check the approval-dashboard SQL migration and Supabase permissions.";
    console.error("Pending applications error:", error.message);
    return;
  }
  const applications = data || [];
  if (count) count.textContent = String(applications.length);
  const stat = $("adminPendingStat");
  if (stat) stat.textContent = String(applications.length);
  const button = $("openAdminDashboard");
  if (button) button.setAttribute("aria-label", `${applications.length} pending student applications`);
  list.replaceChildren();
  if (!applications.length) {
    if (messageBox) messageBox.textContent = "There are no pending student applications.";
    return;
  }
  if (messageBox) messageBox.textContent = `${applications.length} application(s) awaiting review.`;
  for (const student of applications) {
    const card = document.createElement("article");
    card.className = "pending-application";
    const heading = document.createElement("h4");
    heading.textContent = student.full_name || "Name not provided";
    const details = document.createElement("p");
    details.textContent = `Enrollment: ${student.roll_number || "Not provided"} · College: ${student.college || "College of Agriculture, Powarkheda"}`;
    const date = document.createElement("p");
    date.textContent = `Registered: ${student.created_at ? new Date(student.created_at).toLocaleString("en-IN") : "Date unavailable"}`;
    const actions = document.createElement("div");
    actions.className = "pending-actions";
    const approve = document.createElement("button");
    approve.className = "pending-approve";
    approve.type = "button";
    approve.textContent = "Approve";
    approve.addEventListener("click", () => reviewApplication(student.id, "approved", approve, reject));
    const reject = document.createElement("button");
    reject.className = "pending-reject";
    reject.type = "button";
    reject.textContent = "Reject";
    reject.addEventListener("click", () => reviewApplication(student.id, "rejected", approve, reject));
    actions.append(approve, reject);
    card.append(heading, details, date, actions);
    list.append(card);
  }
}
async function reviewApplication(studentId, decision, approveButton, rejectButton) {
  approveButton.disabled = true;
  rejectButton.disabled = true;
  const messageBox = $("adminDashboardMessage");
  if (messageBox) messageBox.textContent = `Saving ${decision} decision…`;
  const { error } = await supabase.rpc("review_student_registration", {
    p_student_id: studentId,
    p_decision: decision
  });
  if (error) {
    if (messageBox) messageBox.textContent = "The decision could not be saved. Verify the approval SQL migration and try again.";
    console.error("Approval action error:", error.message);
    approveButton.disabled = false;
    rejectButton.disabled = false;
    return;
  }
  await loadPendingApplications();
}
$("openAdminDashboard")?.addEventListener("click", loadPendingApplications);
$("refreshPending")?.addEventListener("click", loadPendingApplications);

const configured = SUPABASE_URL.startsWith("https://") &&
  !SUPABASE_URL.includes("PASTE_YOUR") &&
  SUPABASE_ANON_KEY.length > 20 &&
  !SUPABASE_ANON_KEY.includes("PASTE_YOUR");

$("showSignup")?.addEventListener("click", () => { adminLoginMode = false; showSignupMode(); });
$("showLogin")?.addEventListener("click", () => { adminLoginMode = false; showLoginMode(); });
$("gateAdminLogin")?.addEventListener("click", () => {
  adminLoginMode = true; showLoginMode(); if (dialog && !dialog.open) dialog.showModal();
});
$("gateStudentLogin")?.addEventListener("click", () => {
  adminLoginMode = false; showLoginMode(); if (dialog && !dialog.open) dialog.showModal();
});
$("adminLoginButton")?.addEventListener("click", () => {
  adminLoginMode = true;
  showLoginMode();
  if (dialog && !dialog.open) dialog.showModal();
});
$("loginButton")?.addEventListener("click", () => { adminLoginMode = false; showLoginMode(); });

if (!configured) {
  showMessage("Supabase is not connected yet. Add your Project URL and publishable key to supabase-config.js.", "error");
} else {
  supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });

  supabase.auth.getSession().then(async ({ data, error }) => {
    if (error) showMessage("Could not check your sign-in session. Please refresh and try again.", "error");
    const user = data?.session?.user;
    if (user) await checkApproval(user);
  });

  // Registration: the database trigger creates a profile with role=student and approval_status=pending.
  signupForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!supabase) return;
    const fullName = $("signupFullName").value.trim();
    const rollNumber = $("signupRollNumber").value.trim();
    const email = $("signupEmail").value.trim();
    const college = $("signupCollege").value;
    const password = $("signupPassword").value;
    const confirmPassword = $("signupPasswordConfirm").value;
    if (!fullName || !rollNumber || !email) {
      showMessage("Please complete all registration fields.", "error");
      return;
    }
    if (password.length < 8) {
      showMessage("Please choose a password with at least 8 characters.", "error");
      return;
    }
    if (password !== confirmPassword) {
      showMessage("The passwords do not match. Please check and try again.", "error");
      return;
    }
    setBusy(signupSubmit, true, "Submit registration");
    showMessage("Submitting your registration…");
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/`,
        data: { full_name: fullName, roll_number: rollNumber, college }
      }
    });
    setBusy(signupSubmit, false, "Submit registration");
    if (error) {
      const duplicateRoll = /duplicate key|unique/i.test(error.message);
      showMessage(duplicateRoll
        ? "This roll number may already be registered. Please check it or contact the College Librarian."
        : "Registration could not be completed. Check your details or contact the College Librarian.", "error");
      console.error("Supabase sign-up error:", error.message);
      return;
    }
    if (data?.session?.user) {
      // Some projects may not require email confirmation. The trigger should have created a pending profile.
      await checkApproval(data.session.user);
    } else {
      showLoginMode();
      showMessage("Registration submitted. Check your email if confirmation is requested. Your account will remain pending until the College Librarian or an authorised teacher approves it.", "success");
    }
    signupForm.reset();
  });

  loginForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!supabase) return;
    const email = $("studentEmail").value.trim();
    const password = $("studentPassword").value;
    setBusy(loginSubmit, true, "Sign in securely");
    showMessage("Checking your college account…");
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(loginSubmit, false, "Sign in securely");
    if (error) {
      showMessage("Sign-in failed. Check your email and password, confirm your email if requested, or contact the college administrator.", "error");
      console.error("Supabase sign-in error:", error.message);
      return;
    }
    const result = await checkApproval(data.user);
    if (result.allowed && adminLoginMode && result.profile?.role !== "admin") {
      await supabase.auth.signOut();
      showLoginMode();
      showMessage("Access denied. This login is reserved for an authorised administrator account.", "error");
      return;
    }
    if (result.allowed && dialog?.open) {
      if (adminLoginMode && result.profile?.role === "admin") {
        const panel = $("adminDashboard");
        if (panel) panel.hidden = false;
        loadPendingApplications();
      } else {
        setTimeout(() => dialog.close(), 700);
      }
    }
  });

  $("forgotPassword")?.addEventListener("click", async () => {
    const email = $("studentEmail")?.value.trim();
    if (!email) {
      showMessage("Enter your college email address first, then select Forgot password.", "error");
      return;
    }
    showMessage("Sending password-reset instructions…");
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/`
    });
    if (error) showMessage("Could not send the reset email. Contact the administrator.", "error");
    else showMessage("If this account is registered, password-reset instructions will be sent to its email address.", "success");
  });

  $("studentSignOut")?.addEventListener("click", async () => {
    const { error } = await supabase.auth.signOut();
    if (error) showMessage("Could not sign out. Please try again.", "error");
    else {
      document.body.classList.remove("authenticated", "admin-authenticated");
      const adminPortal = $("adminPortal");
      if (adminPortal) adminPortal.hidden = true;
      if (dialog?.open) dialog.close();
      adminLoginMode = false;
      showLoginMode();
      showMessage("You have signed out safely.", "success");
    }
  });
}

$("adminSignOut")?.addEventListener("click", async () => {
  if (!supabase) return;
  const { error } = await supabase.auth.signOut();
  if (error) {
    const box = $("adminDashboardMessage");
    if (box) box.textContent = "Could not sign out. Please try again.";
    return;
  }
  document.body.classList.remove("authenticated", "admin-authenticated");
  const portal = $("adminPortal");
  if (portal) portal.hidden = true;
  adminLoginMode = false;
  showLoginMode();
  if (dialog && !dialog.open) dialog.showModal();
  showMessage("You have signed out safely.", "success");
});
