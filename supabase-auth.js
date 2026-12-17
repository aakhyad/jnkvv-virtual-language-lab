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
let loginRole = "student";
let activeUser = null;
let activeProfile = null;
let timeTarget = { module: "home", content: "Home" };
let timeStartedAt = null;
let timeFlushTimer = null;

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
  dialog?.classList.toggle("admin-mode", loginRole !== "student");
  if (loginForm) loginForm.hidden = false;
  if (signupForm) signupForm.hidden = true;
  if (signedInPanel) signedInPanel.hidden = true;
  if ($("adminDashboard")) $("adminDashboard").hidden = true;
  if ($("adminControls")) $("adminControls").hidden = true;
  const intro = $("authIntro");
  const title = $("loginTitle");
  const portal = document.querySelector(".dialog-brand span");
  if (loginRole !== "student") {
    const roleLabel = loginRole === "teacher" ? "teacher" : "administrator";
    if (intro) intro.textContent = `Sign in with your authorised JNKVV ${roleLabel} account.`;
    if (title) title.textContent = `${loginRole === "teacher" ? "Teacher" : "Administrator"} sign in.`;
    if (portal) portal.textContent = `${loginRole.toUpperCase()} PORTAL`;
    if ($("studentSignupSwitch")) $("studentSignupSwitch").hidden = true;
    if ($("auth-switch-placeholder")) $("auth-switch-placeholder").hidden = true;
  } else {
    if (intro) intro.textContent = "Sign in to your account, or create a student account and wait for college approval.";
    if (title) title.textContent = "Welcome to your learning space.";
    if (portal) portal.textContent = "STUDENT PORTAL";
    if ($("studentSignupSwitch")) $("studentSignupSwitch").hidden = false;
  }
  showMessage(loginRole !== "student" ? `Sign in with your authorised ${loginRole} email and password.` : "Sign in with your registered college email and password.");
}
function showSignupMode() {
  if (loginForm) loginForm.hidden = true;
  if (signupForm) signupForm.hidden = false;
  if (signedInPanel) signedInPanel.hidden = true;
  showMessage("Complete the form. Your registration will be reviewed by the college.");
}
function showSignedIn(user, profile) {
  document.body.classList.add("authenticated");
  activeUser = user; activeProfile = profile;
  const isAdmin = profile?.role === "admin";
  const isApprover = ["admin", "teacher"].includes(profile?.role);
  document.body.classList.toggle("admin-authenticated", isApprover);
  document.body.classList.remove("admin-main-view");
  if ($("mainDashboardReturn")) $("mainDashboardReturn").hidden = true;
  const adminPortal = $("adminPortal");
  if (adminPortal) adminPortal.hidden = !isApprover;
  const portalName = $("portalUserName"); if (portalName) portalName.textContent = profile?.full_name || user.email;
  const roleChip = $("portalRoleChip"); if (roleChip) roleChip.textContent = (profile?.role || "").toUpperCase();
  const portalTitle = $("adminPortalTitle"); if (portalTitle) portalTitle.textContent = isAdmin ? "Administrator Dashboard" : "Teacher Dashboard";
  const adminWelcome = $("adminWelcomeText");
  if (adminWelcome) adminWelcome.textContent = `Welcome, ${profile?.full_name || user.email}. You are signed in as ${profile?.role === "teacher" ? "an authorised teacher" : "administrator"}.`;
  if (isApprover && dialog?.open) dialog.close();
  if (loginForm) loginForm.hidden = true;
  if (signupForm) signupForm.hidden = true;
  if (signedInPanel) signedInPanel.hidden = false;
  if (signedInText) {
    const name = profile?.full_name || user.email;
    signedInText.textContent = `Welcome, ${name}. Your account is approved and signed in.`;
  }
  const studentChip = $("studentUserChip"); if (studentChip) studentChip.hidden = isApprover;
  const studentName = $("studentHeaderName"); if (studentName) studentName.textContent = profile?.full_name || user.email;
  const studentWelcome = $("studentWelcomePanel");
  if (studentWelcome) studentWelcome.hidden = isApprover;
  if (isApprover) { loadPendingApplications(); loadLearningTimeReport(); }
  if (!isApprover) loadMyLearningTimeSummary();
  startLearningTimeTracking();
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

// Learning-time tracking: records active time for each module/content while the tab is visible.
function startLearningTimeTracking() {
  if (!activeUser || !activeProfile || activeProfile.role !== "student") return;
  if (timeFlushTimer) clearInterval(timeFlushTimer);
  timeStartedAt = Date.now();
  timeFlushTimer = setInterval(flushLearningTime, 15000);
  window.addEventListener("lab:content", event => {
    flushLearningTime();
    timeTarget = event.detail || { module: "learning", content: "Learning" };
    timeStartedAt = Date.now();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) flushLearningTime(true);
    else timeStartedAt = Date.now();
  });
  window.addEventListener("pagehide", () => flushLearningTime(true));
}
async function flushLearningTime(force = false) {
  if (!supabase || !activeUser || activeProfile?.role !== "student" || !timeStartedAt) return;
  const now = Date.now();
  const seconds = Math.floor((now - timeStartedAt) / 1000);
  timeStartedAt = now;
  if (seconds < 3 || (document.hidden && !force)) return;
  const { error } = await supabase.from("learning_time_logs").insert({
    student_id: activeUser.id,
    module_key: String(timeTarget.module || "learning").slice(0, 80),
    content_title: String(timeTarget.content || "Learning content").slice(0, 180),
    duration_seconds: Math.min(seconds, 60),
    recorded_at: new Date().toISOString()
  });
  if (error) console.warn("Learning-time log could not be saved:", error.message);
  else if ($("myLearningTimeSummary")) loadMyLearningTimeSummary();
}
async function loadMyLearningTimeSummary() {
  const messageBox = $("myLearningTimeMessage"), report = $("myLearningTimeSummary");
  if (!supabase || !activeUser || !report) return;
  if (messageBox) messageBox.textContent = "Loading your learning-time summary…";
  const { data, error } = await supabase.from("learning_time_logs")
    .select("module_key, content_title, duration_seconds")
    .eq("student_id", activeUser.id);
  if (error) { if (messageBox) messageBox.textContent = "Your time summary will be available after the learning-time SQL setup is completed."; return; }
  const totals = new Map();
  for (const item of data || []) {
    const key = `${item.module_key}|${item.content_title}`;
    totals.set(key, (totals.get(key) || 0) + Number(item.duration_seconds || 0));
  }
  report.replaceChildren();
  if (!totals.size) { if (messageBox) messageBox.textContent = "Start a learning activity. Your active time will be recorded here."; return; }
  if (messageBox) messageBox.textContent = "Your recorded active learning time:";
  for (const [key, seconds] of [...totals.entries()].sort((a,b) => b[1]-a[1])) {
    const [module, content] = key.split("|");
    const row = document.createElement("div"); row.className = "learning-time-row";
    const title = document.createElement("strong"); title.textContent = content;
    const category = document.createElement("span"); category.textContent = module;
    const duration = document.createElement("b"); duration.textContent = formatDuration(seconds);
    row.append(title, category, duration); report.append(row);
  }
}
$("refreshMyLearningTime")?.addEventListener("click", loadMyLearningTimeSummary);

function formatDuration(seconds) {
  const mins = Math.floor(seconds / 60), secs = seconds % 60;
  return mins ? `${mins} min ${secs} sec` : `${secs} sec`;
}
async function loadLearningTimeReport() {
  const messageBox = $("learningReportMessage"), report = $("learningTimeReport");
  if (!supabase || !report) return;
  if (messageBox) messageBox.textContent = "Loading student learning time…";
  const { data, error } = await supabase.from("learning_time_logs")
    .select("student_id, module_key, content_title, duration_seconds, recorded_at, profiles(full_name, roll_number)")
    .order("recorded_at", { ascending: false }).limit(1000);
  if (error) {
    if (messageBox) messageBox.textContent = "Learning-time report is not available yet. Run the supplied SQL migration and check Supabase permissions.";
    console.warn("Learning report error:", error.message); return;
  }
  const totals = new Map();
  for (const item of data || []) {
    const name = item.profiles?.full_name || item.student_id;
    const key = `${name}|${item.module_key}|${item.content_title}`;
    const row = totals.get(key) || { name, roll: item.profiles?.roll_number || "", module: item.module_key, content: item.content_title, seconds: 0 };
    row.seconds += Number(item.duration_seconds || 0); totals.set(key, row);
  }
  report.replaceChildren();
  if (!totals.size) { if (messageBox) messageBox.textContent = "No learning-time records have been collected yet. Student activity will appear here as they use the learning laboratory."; return; }
  if (messageBox) messageBox.textContent = "Showing recorded active learning time by student and content (latest 1,000 records).";
  for (const row of [...totals.values()].sort((a,b) => b.seconds-a.seconds)) {
    const el = document.createElement("div"); el.className = "learning-time-row";
    const who = document.createElement("strong"); who.textContent = `${row.name}${row.roll ? ` (${row.roll})` : ""}`;
    const what = document.createElement("span"); what.textContent = `${row.module} · ${row.content}`;
    const duration = document.createElement("b"); duration.textContent = formatDuration(row.seconds);
    el.append(who, what, duration); report.append(el);
  }
}
$("refreshLearningReport")?.addEventListener("click", loadLearningTimeReport);

const configured = SUPABASE_URL.startsWith("https://") &&
  !SUPABASE_URL.includes("PASTE_YOUR") &&
  SUPABASE_ANON_KEY.length > 20 &&
  !SUPABASE_ANON_KEY.includes("PASTE_YOUR");

$("showSignup")?.addEventListener("click", () => { loginRole = "student"; showSignupMode(); });
$("showLogin")?.addEventListener("click", () => { loginRole = "student"; showLoginMode(); });
$("gateAdminLogin")?.addEventListener("click", () => {
  loginRole = "admin"; showLoginMode(); if (dialog && !dialog.open) dialog.showModal();
});
$("gateTeacherLogin")?.addEventListener("click", () => {
  loginRole = "teacher"; showLoginMode(); if (dialog && !dialog.open) dialog.showModal();
});
$("gateStudentLogin")?.addEventListener("click", () => {
  loginRole = "student"; showLoginMode(); if (dialog && !dialog.open) dialog.showModal();
});
$("adminLoginButton")?.addEventListener("click", () => {
  loginRole = "admin";
  showLoginMode();
  if (dialog && !dialog.open) dialog.showModal();
});
$("loginButton")?.addEventListener("click", () => { loginRole = "student"; showLoginMode(); });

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
    if (result.allowed && loginRole !== "student" && result.profile?.role !== loginRole) {
      await supabase.auth.signOut();
      document.body.classList.remove("authenticated", "admin-authenticated");
      if ($("adminPortal")) $("adminPortal").hidden = true;
      if ($("studentUserChip")) $("studentUserChip").hidden = true;
      showLoginMode();
      showMessage(`Access denied. This login is reserved for an authorised ${loginRole} account.`, "error");
      return;
    }
    if (result.allowed && dialog?.open) {
      if (loginRole !== "student" && ["admin", "teacher"].includes(result.profile?.role)) {
        loadPendingApplications();
        loadLearningTimeReport();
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
      loginRole = "student";
      showLoginMode();
      showMessage("You have signed out safely.", "success");
    }
  });
}


// Switch between the administration dashboard and the main learning homepage without signing out.
function showMainHomepage() {
  document.body.classList.add("admin-main-view");
  if ($("adminPortal")) $("adminPortal").hidden = true;
  if ($("mainDashboardReturn")) $("mainDashboardReturn").hidden = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function showApproverDashboard() {
  document.body.classList.remove("admin-main-view");
  if ($("adminPortal")) $("adminPortal").hidden = false;
  if ($("mainDashboardReturn")) $("mainDashboardReturn").hidden = true;
  window.scrollTo({ top: 0, behavior: "smooth" });
}
$("portalMainPage")?.addEventListener("click", showMainHomepage);
$("mainDashboardReturn")?.addEventListener("click", showApproverDashboard);

$("adminSignOut")?.addEventListener("click", async () => {
  if (!supabase) return;
  const { error } = await supabase.auth.signOut();
  if (error) {
    const box = $("adminDashboardMessage");
    if (box) box.textContent = "Could not sign out. Please try again.";
    return;
  }
  document.body.classList.remove("authenticated", "admin-authenticated", "admin-main-view");
  if ($("mainDashboardReturn")) $("mainDashboardReturn").hidden = true;
  const portal = $("adminPortal");
  if (portal) portal.hidden = true;
  loginRole = "student";
  showLoginMode();
  if (dialog && !dialog.open) dialog.showModal();
  showMessage("You have signed out safely.", "success");
});
