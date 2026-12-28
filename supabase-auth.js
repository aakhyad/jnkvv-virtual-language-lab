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
  const sectionLabel = $("authSectionLabel");
  if (sectionLabel) sectionLabel.textContent = loginRole === "student" ? "SECURE STUDENT ACCESS" : "SECURE AUTHORISED ACCESS";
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
    if ($("studentSignupSwitch")) $("studentSignupSwitch").hidden = true;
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
  const assessmentPathCard = document.querySelector('[data-role-restricted="assessment"]');
  if (assessmentPathCard) assessmentPathCard.hidden = !isApprover;
  // Any authenticated account must not see the Admin login button.
  const adminLoginButton = $("adminLoginButton");
  if (adminLoginButton) adminLoginButton.hidden = true;
  // Students get a header sign-out button; staff use the dashboard sign-out.
  const studentHeaderSignOut = $("studentHeaderSignOut");
  if (studentHeaderSignOut) studentHeaderSignOut.hidden = isApprover;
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
  if (isApprover) { loadPendingApplications(); loadLearningTimeReport(); loadTeacherAssignments(); loadStudentPerformanceOverview(); }
  if (!isApprover) { loadMyLearningTimeSummary(); if ($("studentAssignmentsButton")) $("studentAssignmentsButton").hidden = false; } else if ($("studentAssignmentsButton")) $("studentAssignmentsButton").hidden = true;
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

let activeRegistrationRole = "student";
async function loadPendingApplications() {
  const messageBox = $("registrationMessage") || $("adminDashboardMessage");
  const studentList = $("studentRegistrationList") || $("pendingApplications");
  const teacherList = $("teacherRegistrationList");
  if (!supabase || !studentList) return;
  if (messageBox) messageBox.textContent = "Checking pending registrations…";
  // This SECURITY DEFINER RPC returns applicant emails from Auth only to approved reviewers.
  // Admins receive student + teacher applications; approved teachers receive student applications only.
  const { data, error } = await supabase.rpc("get_pending_lab_registrations");
  if (error) {
    if (messageBox) messageBox.textContent = "Could not load registrations. Check the get_pending_lab_registrations function and reviewer permissions.";
    console.error("Pending registrations RPC error:", error.message);
    return;
  }
  const rows = data || [];
  const students = rows.filter(x => x.role === "student");
  const teachers = rows.filter(x => x.role === "teacher");
  if ($("studentRequestCount")) $("studentRequestCount").textContent = String(students.length);
  if ($("teacherRequestCount")) $("teacherRequestCount").textContent = String(teachers.length);
  if ($("pendingApprovalCount")) $("pendingApprovalCount").textContent = String(rows.length);
  if ($("adminPendingStat")) $("adminPendingStat").textContent = String(rows.length);
  studentList.replaceChildren(); if (teacherList) teacherList.replaceChildren();
  const render = (items, target, role) => {
    if (!target) return;
    if (!items.length) { const p=document.createElement("p"); p.textContent=`There are no pending ${role} requests.`; target.append(p); return; }
    for (const applicant of items) {
      const card=document.createElement("article"); card.className="pending-application";
      const h=document.createElement("h4"); h.textContent=applicant.full_name || "Name not provided";
      const details=document.createElement("p");
      details.textContent = role === "student"
        ? `Enrollment: ${applicant.roll_number || "Not provided"} · College: ${applicant.college || "College of Agriculture, Powarkheda"}`
        : `Department / Designation: ${applicant.department || "Not provided"} · College: ${applicant.college || "College of Agriculture, Powarkheda"}`;
      const email=document.createElement("p"); email.textContent=`Email: ${applicant.email || "Not available"}`;
      const date=document.createElement("p"); date.textContent=`Registered: ${applicant.created_at ? new Date(applicant.created_at).toLocaleString("en-IN") : "Date unavailable"}`;
      const actions=document.createElement("div"); actions.className="pending-actions";
      const approve=document.createElement("button"); approve.className="pending-approve"; approve.type="button"; approve.textContent="Approve";
      const reject=document.createElement("button"); reject.className="pending-reject"; reject.type="button"; reject.textContent="Reject";
      
approve.addEventListener("click", () =>
  reviewApplication(applicant.user_id, "approved", approve, reject, role)
);

reject.addEventListener("click", () =>
  reviewApplication(applicant.user_id, "rejected", approve, reject, role)
);

      if (activeProfile?.role !== "admin" && role === "teacher") { approve.disabled=true; reject.disabled=true; }
      actions.append(approve,reject); card.append(h,details,email,date,actions); target.append(card);
    }
  };
  render(students,studentList,"student"); render(teachers,teacherList,"teacher");
  if (messageBox) messageBox.textContent=`${students.length} student and ${teachers.length} teacher request(s) awaiting review.`;
}
async function reviewApplication(userId, decision, approveButton, rejectButton, requestedRole) {
  // Client-side guard for usability; the database RPC remains the authoritative permission check.
  if (requestedRole === "teacher" && activeProfile?.role !== "admin") {
    const m = $("registrationMessage") || $("adminDashboardMessage");
    if (m) m.textContent = "Only an administrator can approve or reject teacher registrations.";
    return;
  }
  if (!activeUser || !activeProfile || !["admin", "teacher"].includes(activeProfile.role)) {
    const m = $("registrationMessage") || $("adminDashboardMessage");
    if (m) m.textContent = "Please sign in with an authorised administrator or teacher account.";
    return;
  }

  approveButton.disabled = true;
  rejectButton.disabled = true;
  const messageBox = $("registrationMessage") || $("adminDashboardMessage");
  if (messageBox) messageBox.textContent = `Saving ${decision} decision…`;

  // Save the decision first. Never roll back or misreport a successfully saved decision
  // just because the separate email provider is unavailable.
  const { error: reviewError } = await supabase.rpc("review_lab_registration", {
    p_user_id: userId,
    p_decision: decision
  });

  if (reviewError) {
    if (messageBox) messageBox.textContent = `Could not save the decision: ${reviewError.message}`;
    console.error("Registration review error:", reviewError);
    approveButton.disabled = false;
    rejectButton.disabled = false;
    return;
  }

  if (messageBox) messageBox.textContent = "Decision saved. Sending applicant notification…";

  // supabase.functions.invoke uses the current Supabase session and supplies its access token.
  // The body keys must match the Edge Function: user_id and decision.
  const { data: notificationData, error: notificationError } = await supabase.functions.invoke(
    "send-registration-notification",
    { body: { user_id: userId, decision } }
  );

  if (notificationError) {
    let detail = notificationError.message || "Notification request failed.";
    try {
      const response = notificationError.context;
      if (response && typeof response.json === "function") {
        const body = await response.json();
        if (body?.error) detail = body.error;
      }
    } catch (_) { /* Keep the original Functions error message. */ }
    console.error("Registration email notification failed:", notificationError, detail);
    if (messageBox) {
      messageBox.textContent = `The ${decision} decision was saved, but the email was not sent: ${detail}. Check the Edge Function and Resend logs.`;
    }
  } else if (notificationData?.success) {
    if (messageBox) {
      messageBox.textContent = notificationData.already_sent
        ? `Decision saved. This ${decision} notification was already recorded.`
        : `Decision saved and notification request completed: ${notificationData.message || "Email sent."}`;
    }
  } else {
    console.warn("Unexpected registration notification response:", notificationData);
    if (messageBox) messageBox.textContent = `The ${decision} decision was saved, but the email service did not confirm delivery.`;
  }

  await loadPendingApplications();
}
$("studentRequestsTab")?.addEventListener("click",()=>{activeRegistrationRole="student";$("studentRequestsTab").classList.add("active");$("teacherRequestsTab")?.classList.remove("active");$("studentRequestsTab").setAttribute("aria-selected","true");$("teacherRequestsTab")?.setAttribute("aria-selected","false");if($("studentRegistrationList"))$("studentRegistrationList").hidden=false;if($("teacherRegistrationList"))$("teacherRegistrationList").hidden=true;});
$("teacherRequestsTab")?.addEventListener("click",()=>{activeRegistrationRole="teacher";$("teacherRequestsTab").classList.add("active");$("studentRequestsTab")?.classList.remove("active");$("teacherRequestsTab").setAttribute("aria-selected","true");$("studentRequestsTab")?.setAttribute("aria-selected","false");if($("studentRegistrationList"))$("studentRegistrationList").hidden=true;if($("teacherRegistrationList"))$("teacherRegistrationList").hidden=false;});
$("refreshRegistrations")?.addEventListener("click",loadPendingApplications);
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
let learningReportRows = [];
function learningTimeIST(value) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true }).format(new Date(value));
}
function learningTimeDuration(seconds) {
  const n = Math.max(0, Number(seconds) || 0), h = Math.floor(n / 3600), m = Math.floor((n % 3600) / 60), s = n % 60;
  return h ? `${h} hr ${m} min ${s} sec` : m ? `${m} min ${s} sec` : `${s} sec`;
}
function refreshLearningDeleteControls() {
  const selected = document.querySelectorAll(".learning-row-select:checked").length;
  const deleteButton = $("deleteSelectedLearningRows");
  if (deleteButton) { deleteButton.disabled = selected === 0; deleteButton.textContent = selected ? `Delete selected (${selected})` : "Delete selected"; }
  const selectAll = $("selectAllLearningRows");
  const boxes = [...document.querySelectorAll(".learning-row-select")];
  if (selectAll) { selectAll.checked = boxes.length > 0 && boxes.every(x => x.checked); selectAll.indeterminate = boxes.some(x => x.checked) && !selectAll.checked; }
}
async function deleteLearningTimeRecords(ids, description) {
  if (activeProfile?.role !== "admin") { alert("Only an administrator can delete learning-time records."); return; }
  if (!ids.length) return;
  if (!confirm(`Delete ${description}? This action cannot be undone.`)) return;
  const { error } = await supabase.from("learning_time_logs").delete().in("id", ids);
  if (error) { alert(`Deletion failed: ${error.message}. Check the admin DELETE policy in Supabase.`); return; }
  await loadLearningTimeReport();
  if ($("learningReportMessage")) $("learningReportMessage").textContent = `Deleted ${ids.length} learning-time record(s).`;
}
async function loadLearningTimeReport() {
  const messageBox = $("learningReportMessage"), report = $("learningTimeReport"), actions = $("learningReportActions");
  if (!supabase || !report) return;
  if (activeProfile?.role !== "admin") { if (messageBox) messageBox.textContent = "Only an authorised administrator can manage learning-time records."; if (actions) actions.hidden = true; return; }
  if (messageBox) messageBox.textContent = "Loading student learning time…";
  const { data, error } = await supabase.from("learning_time_logs")
    .select("id, student_id, module_key, content_title, duration_seconds, recorded_at, profiles(full_name, roll_number)")
    .order("recorded_at", { ascending: false }).limit(1000);
  if (error) { if (messageBox) messageBox.textContent = `Learning-time report unavailable: ${error.message}`; console.warn("Learning report error:", error.message); return; }
  learningReportRows = data || [];
  report.replaceChildren();
  if (actions) actions.hidden = false;
  const studentSelect = $("deleteLearningStudent");
  if (studentSelect) {
    const previous = studentSelect.value;
    studentSelect.replaceChildren(new Option("Select student…", ""));
    const students = new Map();
    for (const item of learningReportRows) {
      const name = item.profiles?.full_name || "Unknown student";
      const roll = item.profiles?.roll_number || "";
      students.set(item.student_id, `${name}${roll ? ` (${roll})` : ""}`);
    }
    for (const [id, label] of students) studentSelect.add(new Option(label, id));
    if (students.has(previous)) studentSelect.value = previous;
  }
  if (!learningReportRows.length) { if (messageBox) messageBox.textContent = "No learning-time records have been collected yet."; return; }
  if (messageBox) messageBox.textContent = `Showing ${learningReportRows.length} individual learning-time records (latest 1,000). Select rows to delete, or choose a student to remove all their records.`;
  const tableWrap = document.createElement("div"); tableWrap.className = "learning-report-table-wrap";
  const table = document.createElement("table"); table.className = "learning-report-table";
  const thead = document.createElement("thead"), header = document.createElement("tr");
  for (const label of ["Select", "Student", "Roll number", "Module", "Learning content", "Date", "Time in (IST)", "Time out (IST)", "Time spent", "Action"]) { const th = document.createElement("th"); th.textContent = label; header.append(th); }
  thead.append(header); table.append(thead);
  const tbody = document.createElement("tbody");
  for (const item of learningReportRows) {
    const tr = document.createElement("tr");
    const end = new Date(item.recorded_at), start = new Date(end.getTime() - Math.max(0, Number(item.duration_seconds) || 0) * 1000);
    const name = item.profiles?.full_name || "Unknown student";
    const values = [name, item.profiles?.roll_number || "—", item.module_key || "—", item.content_title || "—", learningTimeIST(item.recorded_at).split(",").slice(0,2).join(","), learningTimeIST(start), learningTimeIST(end), learningTimeDuration(item.duration_seconds)];
    const selectTd = document.createElement("td"), checkbox = document.createElement("input"); checkbox.type = "checkbox"; checkbox.className = "learning-row-select"; checkbox.value = item.id; checkbox.setAttribute("aria-label", `Select record for ${name}`); checkbox.addEventListener("change", refreshLearningDeleteControls); selectTd.append(checkbox); tr.append(selectTd);
    for (const value of values) { const td = document.createElement("td"); td.textContent = value; tr.append(td); }
    const actionTd = document.createElement("td"), button = document.createElement("button"); button.type = "button"; button.className = "btn btn-danger-outline learning-delete-one"; button.textContent = "Delete"; button.addEventListener("click", () => deleteLearningTimeRecords([item.id], `this learning-time record for ${name}`)); actionTd.append(button); tr.append(actionTd);
    tbody.append(tr);
  }
  table.append(tbody); tableWrap.append(table); report.append(tableWrap);
  refreshLearningDeleteControls();
}
$("refreshLearningReport")?.addEventListener("click", loadLearningTimeReport);
$("selectAllLearningRows")?.addEventListener("change", event => { document.querySelectorAll(".learning-row-select").forEach(box => { box.checked = event.target.checked; }); refreshLearningDeleteControls(); });
$("deleteSelectedLearningRows")?.addEventListener("click", () => { const ids = [...document.querySelectorAll(".learning-row-select:checked")].map(x => x.value); deleteLearningTimeRecords(ids, `${ids.length} selected learning-time record(s)`); });
$("deleteLearningStudent")?.addEventListener("change", event => { const button = $("deleteStudentLearningRows"); if (button) button.disabled = !event.target.value; });
$("deleteStudentLearningRows")?.addEventListener("click", async () => {
  if (activeProfile?.role !== "admin") { alert("Only an administrator can delete learning-time records."); return; }
  const studentId = $("deleteLearningStudent")?.value;
  if (!studentId) return;
  const studentRows = learningReportRows.filter(x => x.student_id === studentId);
  const label = $("deleteLearningStudent")?.selectedOptions?.[0]?.textContent || "selected student";
  if (!confirm(`Delete all ${studentRows.length} learning-time records currently loaded for ${label}? This action cannot be undone.`)) return;
  const { error } = await supabase.from("learning_time_logs").delete().eq("student_id", studentId);
  if (error) { alert(`Deletion failed: ${error.message}. Check the admin DELETE policy in Supabase.`); return; }
  $("deleteLearningStudent").value = ""; $("deleteStudentLearningRows").disabled = true;
  await loadLearningTimeReport();
  if ($("learningReportMessage")) $("learningReportMessage").textContent = `Deleted all learning-time records for ${label}.`;
});

// Stage 5: role-aware overview based only on existing Supabase learning and assignment records.
async function loadStudentPerformanceOverview() {
  const messageBox = $("studentPerformanceMessage");
  const rowsBox = $("studentPerformanceRows");
  if (!supabase || !activeUser || !["teacher", "admin"].includes(activeProfile?.role) || !rowsBox) return;
  if (messageBox) messageBox.textContent = "Loading student performance records…";
  rowsBox.replaceChildren();
  const [timeResult, submissionResult] = await Promise.all([
    supabase.from("learning_time_logs").select("student_id,duration_seconds").limit(5000),
    supabase.from("lab_assignment_submissions").select("student_id,marks,evaluated_at").limit(5000)
  ]);
  if (timeResult.error && submissionResult.error) {
    if (messageBox) messageBox.textContent = "Performance data is unavailable. Check that the learning-time and assignment tables exist and that your teacher/admin role has permission to read the permitted records.";
    const tr = document.createElement("tr"), td = document.createElement("td"); td.colSpan = 5; td.textContent = "No data could be retrieved. Check Supabase setup and permissions."; tr.append(td); rowsBox.append(tr);
    console.warn("Performance overview errors:", timeResult.error.message, submissionResult.error.message); return;
  }
  const times = timeResult.data || [], submissions = submissionResult.data || [];
  const byStudent = new Map();
  const getRow = id => { if (!byStudent.has(id)) byStudent.set(id, { id, seconds: 0, submissions: 0, evaluated: 0, marks: [] }); return byStudent.get(id); };
  for (const item of times) { const row = getRow(item.student_id); row.seconds += Number(item.duration_seconds || 0); }
  for (const item of submissions) { const row = getRow(item.student_id); row.submissions += 1; if (item.evaluated_at) { row.evaluated += 1; if (item.marks !== null && item.marks !== undefined && Number.isFinite(Number(item.marks))) row.marks.push(Number(item.marks)); } }
  const ids = [...byStudent.keys()];
  let profiles = [];
  if (ids.length) {
    const { data, error } = await supabase.from("profiles").select("id,full_name,roll_number").in("id", ids);
    if (!error) profiles = data || []; else console.warn("Student names unavailable in performance overview:", error.message);
  }
  const profileMap = new Map(profiles.map(p => [p.id, p]));
  const entries = [...byStudent.values()].sort((a,b) => b.seconds-a.seconds || b.submissions-a.submissions);
  const activeCount = entries.filter(x => x.seconds > 0 || x.submissions > 0).length;
  const totalSeconds = entries.reduce((sum,x) => sum+x.seconds, 0);
  const evaluatedCount = submissions.filter(x => x.evaluated_at).length;
  const setMetric = (id, value) => { const el = $(id); if (el) el.textContent = String(value); };
  setMetric("performanceActiveLearners", activeCount);
  setMetric("performanceLearningHours", (totalSeconds / 3600).toFixed(1));
  setMetric("performanceSubmissions", submissions.length);
  setMetric("performanceEvaluated", evaluatedCount);
  if (!entries.length) {
    if (messageBox) messageBox.textContent = "No student learning or assignment activity has been recorded yet. Data will appear after students use the laboratory and submit assignments.";
    const tr=document.createElement("tr"),td=document.createElement("td");td.colSpan=5;td.textContent="No student activity recorded yet.";tr.append(td);rowsBox.append(tr);return;
  }
  if (messageBox) messageBox.textContent = `Showing ${entries.length} student record(s), based on up to 5,000 records from each source.`;
  for (const item of entries) {
    const profile = profileMap.get(item.id);
    const tr = document.createElement("tr");
    const values = [profile?.full_name || "Student", profile?.roll_number || "", `${Math.floor(item.seconds/3600)}h ${Math.floor((item.seconds%3600)/60)}m`, item.submissions, item.evaluated, item.marks.length ? (item.marks.reduce((a,b)=>a+b,0)/item.marks.length).toFixed(1) : "—"];
    const nameCell = document.createElement("td"); nameCell.textContent = values[0] + (values[1] ? ` · ${values[1]}` : ""); tr.append(nameCell);
    for (const value of values.slice(2)) { const td=document.createElement("td");td.textContent=String(value);tr.append(td); }
    rowsBox.append(tr);
  }
}
$("refreshStudentPerformance")?.addEventListener("click", loadStudentPerformanceOverview);

// ---------------- Admin Reports & Downloads Centre ----------------
let generatedAdminReport = [];
let generatedAdminReportTitle = "JNKVV Language Laboratory Report";
const reportDateTime = value => value ? new Date(value).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }) : "—";
const reportDateOnly = value => value ? new Date(value).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" }) : "—";
const reportEscape = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function reportCellValue(value) {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}
function reportSetMessage(text, isError = false) {
  const el = $("adminReportMessage");
  if (el) { el.textContent = text; el.dataset.kind = isError ? "error" : "info"; }
}
function reportSetExportEnabled(enabled) {
  ["exportAdminReportCsv", "exportAdminReportExcel", "exportAdminReportPdf"].forEach(id => { const b = $(id); if (b) b.disabled = !enabled; });
}
function renderAdminReport(rows, title) {
  const preview = $("adminReportPreview"), count = $("adminReportRecordCount"), heading = $("adminReportPreviewTitle");
  if (!preview) return;
  preview.replaceChildren();
  if (heading) heading.textContent = title;
  if (count) count.textContent = `${rows.length} record${rows.length === 1 ? "" : "s"}`;
  if (!rows.length) { const p = document.createElement("p"); p.className = "reports-empty"; p.textContent = "No records match the selected filters and date range."; preview.append(p); return; }
  const columns = [...new Set(rows.flatMap(row => Object.keys(row)))];
  const wrap = document.createElement("div"); wrap.className = "reports-table-wrap";
  const table = document.createElement("table"); table.className = "reports-data-table";
  const thead = document.createElement("thead"), hr = document.createElement("tr");
  columns.forEach(key => { const th = document.createElement("th"); th.textContent = key.replaceAll("_", " ").replace(/\b\w/g, c => c.toUpperCase()); hr.append(th); });
  thead.append(hr); table.append(thead);
  const tbody = document.createElement("tbody");
  rows.forEach(row => { const tr = document.createElement("tr"); columns.forEach(key => { const td = document.createElement("td"); td.textContent = reportCellValue(row[key]); tr.append(td); }); tbody.append(tr); });
  table.append(tbody); wrap.append(table); preview.append(wrap);
}
function updateReportFilters() {
  const type = $("adminReportType")?.value || "profiles";
  const roleWrap = $("adminReportRole")?.closest("div");
  const statusWrap = $("adminReportStatus")?.closest("div");
  if (roleWrap) roleWrap.hidden = !["profiles", "learning", "assignments", "submissions"].includes(type);
  if (statusWrap) statusWrap.hidden = !["profiles", "assignments"].includes(type);
  const status = $("adminReportStatus");
  if (status) {
    const options = type === "assignments"
      ? [["all", "All statuses"], ["published", "Published"], ["draft", "Draft"], ["archived", "Archived"]]
      : [["all", "All statuses"], ["pending", "Pending"], ["approved", "Approved"], ["rejected", "Rejected"]];
    const current = status.value;
    status.replaceChildren(...options.map(([value, label]) => { const option = document.createElement("option"); option.value = value; option.textContent = label; return option; }));
    status.value = options.some(([value]) => value === current) ? current : "all";
  }
}
setDefaultReportDates();
$("adminReportType")?.addEventListener("change", updateReportFilters);
updateReportFilters();
function setDefaultReportDates() {
  const from = $("adminReportFrom");
  const to = $("adminReportTo");
  if (!from || !to) return;
  const toLocalDate = date => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };
  const today = new Date();
  if (!to.value) to.value = toLocalDate(today);
  if (!from.value) {
    const start = new Date(today);
    start.setDate(start.getDate() - 29);
    from.value = toLocalDate(start);
  }
}
function reportRange() {
  setDefaultReportDates();
  const from = $("adminReportFrom")?.value, to = $("adminReportTo")?.value;
  if (!from || !to) throw new Error("Please select both From date and To date.");
  if (from > to) throw new Error("From date cannot be later than To date.");
  return { start: new Date(`${from}T00:00:00+05:30`).toISOString(), end: new Date(new Date(`${to}T00:00:00+05:30`).getTime() + 86400000 - 1).toISOString() };
}
async function fetchReportProfiles(ids = null, start = null, end = null, applyStatus = true) {
  let q = supabase.from("profiles").select("id,full_name,roll_number,role,approval_status,college,created_at,approved_at").order("created_at", { ascending: false });
  if (ids) { if (!ids.length) return []; q = q.in("id", ids); }
  if (start) q = q.gte("created_at", start);
  if (end) q = q.lte("created_at", end);
  const role = $("adminReportRole")?.value || "all";
  const status = $("adminReportStatus")?.value || "all";
  if (role !== "all") q = q.eq("role", role);
  if (applyStatus && status !== "all") q = q.eq("approval_status", status);
  const { data, error } = await q.limit(5000);
  if (error) throw error;
  return data || [];
}
async function generateAdminReport() {
  if (!supabase || activeProfile?.role !== "admin") { reportSetMessage("Only an administrator can generate institutional reports.", true); return; }
  const button = $("generateAdminReport"); if (button) { button.disabled = true; button.textContent = "Generating…"; }
  reportSetExportEnabled(false); generatedAdminReport = [];
  try {
    const { start, end } = reportRange();
    const type = $("adminReportType")?.value || "profiles";
    let rows = [], title = "";
    if (type === "profiles") {
      title = "Student & Teacher Registration";
      const profiles = await fetchReportProfiles(null, start, end);
      rows = profiles.map(p => ({ student_or_teacher: p.full_name || "—", enrollment_number: p.roll_number || "—", role: p.role, college: p.college || "—", registration_date: reportDateTime(p.created_at), approval_status: p.approval_status || "—", approved_date: reportDateTime(p.approved_at), email: "Not included in profile report" }));
    } else if (type === "learning") {
      title = "Learning Time & Module Usage";
      let q = supabase.from("learning_time_logs").select("student_id,module_key,content_title,duration_seconds,recorded_at").gte("recorded_at", start).lte("recorded_at", end).order("recorded_at", { ascending: false }).limit(5000);
      const { data, error } = await q; if (error) throw error;
      const logs = data || [], ids = [...new Set(logs.map(x => x.student_id).filter(Boolean))];
      const profiles = await fetchReportProfiles(ids, null, null, false);
      const map = new Map(profiles.map(p => [p.id, p]));
      const role = $("adminReportRole")?.value || "all";
      rows = logs.filter(x => role === "all" || map.get(x.student_id)?.role === role).map(x => ({ student: map.get(x.student_id)?.full_name || "Unknown student", enrollment_number: map.get(x.student_id)?.roll_number || "—", module: x.module_key, content: x.content_title, activity_date: reportDateTime(x.recorded_at), duration_seconds: Number(x.duration_seconds || 0), duration: formatDuration(Number(x.duration_seconds || 0)) }));
    } else if (type === "assignments") {
      title = "Assignments Created";
      let q = supabase.from("lab_assignments").select("id,title,instructions,due_at,max_marks,audience,status,created_at,teacher_id").gte("created_at", start).lte("created_at", end).order("created_at", { ascending: false }).limit(5000);
      const { data, error } = await q; if (error) throw error;
      const items = data || [], ids = [...new Set(items.map(x => x.teacher_id).filter(Boolean))], profiles = await fetchReportProfiles(ids, null, null, false), map = new Map(profiles.map(p => [p.id,p]));
      const role = $("adminReportRole")?.value || "all";
      rows = items.filter(x => role === "all" || map.get(x.teacher_id)?.role === role).filter(x => $("adminReportStatus")?.value === "all" || x.status === $("adminReportStatus")?.value).map(x => ({ assignment: x.title, teacher: map.get(x.teacher_id)?.full_name || "Unknown", created_date: reportDateTime(x.created_at), due_date: reportDateTime(x.due_at), maximum_marks: x.max_marks, audience: x.audience, status: x.status, instructions: x.instructions || "" }));
    } else if (type === "submissions") {
      title = "Assignment Submissions & Marks";
      let q = supabase.from("lab_assignment_submissions").select("id,assignment_id,student_id,response_text,submitted_at,marks,feedback,evaluated_at").gte("submitted_at", start).lte("submitted_at", end).order("submitted_at", { ascending: false }).limit(5000);
      const { data, error } = await q; if (error) throw error;
      const items = data || [], ids = [...new Set(items.map(x => x.student_id).filter(Boolean))], profiles = await fetchReportProfiles(ids, null, null, false), map = new Map(profiles.map(p => [p.id,p]));
      const role = $("adminReportRole")?.value || "all";
      rows = items.filter(x => role === "all" || map.get(x.student_id)?.role === role).map(x => ({ student: map.get(x.student_id)?.full_name || "Unknown", enrollment_number: map.get(x.student_id)?.roll_number || "—", assignment_id: x.assignment_id, submitted_date: reportDateTime(x.submitted_at), marks: x.marks ?? "Not evaluated", feedback: x.feedback || "—", evaluated_date: reportDateTime(x.evaluated_at), response: x.response_text || "File submission" }));
    }
    generatedAdminReport = rows; generatedAdminReportTitle = title;
    renderAdminReport(rows, title);
    reportSetMessage(rows.length ? `Report generated successfully: ${rows.length} record(s). You can now download the report.` : "Report generated, but no records match the selected dates and filters.");
    reportSetExportEnabled(rows.length > 0);
  } catch (error) {
    console.error("Admin report generation failed:", error);
    reportSetMessage(`Could not generate report: ${error.message || "Check Supabase table setup and permissions."}`, true);
    const preview = $("adminReportPreview"); if (preview) preview.innerHTML = '<p class="reports-empty">Report could not be generated. Check the error message above.</p>';
    const count = $("adminReportRecordCount"); if (count) count.textContent = "0 records";
  } finally { if (button) { button.disabled = false; button.textContent = "Generate report"; } }
}
function exportAdminReportCsv() {
  if (!generatedAdminReport.length) return;
  const columns = [...new Set(generatedAdminReport.flatMap(row => Object.keys(row)))];
  const csv = [columns, ...generatedAdminReport.map(row => columns.map(key => row[key] ?? ""))].map(row => row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(",")).join("\r\n");
  const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
  downloadReportBlob(blob, `${safeReportFilename()} .csv`.replace(" .", "."));
}
function safeReportFilename() { return `JNKVV_${generatedAdminReportTitle.replace(/[^a-z0-9]+/gi, "_")}_${new Date().toISOString().slice(0,10)}`; }
function downloadReportBlob(blob, filename) { const url = URL.createObjectURL(blob), a = document.createElement("a"); a.href = url; a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1500); }
function exportAdminReportExcel() {
  if (!generatedAdminReport.length) return;
  const columns = [...new Set(generatedAdminReport.flatMap(row => Object.keys(row)))];
  const html = `<html><head><meta charset="utf-8"></head><body><h2>${reportEscape(generatedAdminReportTitle)}</h2><table border="1"><thead><tr>${columns.map(c=>`<th>${reportEscape(c)}</th>`).join("")}</tr></thead><tbody>${generatedAdminReport.map(row=>`<tr>${columns.map(c=>`<td>${reportEscape(reportCellValue(row[c]))}</td>`).join("")}</tr>`).join("")}</tbody></table></body></html>`;
  downloadReportBlob(new Blob(["\ufeff", html], { type: "application/vnd.ms-excel;charset=utf-8" }), `${safeReportFilename()}.xls`);
}
function exportAdminReportPdf() {
  if (!generatedAdminReport.length) return;
  const columns = [...new Set(generatedAdminReport.flatMap(row => Object.keys(row)))];
  const win = window.open("", "_blank");
  if (!win) { reportSetMessage("Please allow pop-ups to print or save the report as PDF.", true); return; }
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>${reportEscape(generatedAdminReportTitle)}</title><style>body{font:12px Arial,sans-serif;color:#172b45;padding:24px}h1{font-size:20px}p{color:#526477}table{border-collapse:collapse;width:100%}th,td{border:1px solid #ccd5df;padding:7px;text-align:left;vertical-align:top}th{background:#eaf4f5}tr{page-break-inside:avoid}@media print{body{padding:0}}</style></head><body><h1>JNKVV Virtual Language Laboratory</h1><h2>${reportEscape(generatedAdminReportTitle)}</h2><p>Generated: ${reportEscape(reportDateTime(new Date().toISOString()))} · Records: ${generatedAdminReport.length}</p><table><thead><tr>${columns.map(c=>`<th>${reportEscape(c.replaceAll("_"," "))}</th>`).join("")}</tr></thead><tbody>${generatedAdminReport.map(row=>`<tr>${columns.map(c=>`<td>${reportEscape(reportCellValue(row[c]))}</td>`).join("")}</tr>`).join("")}</tbody></table><script>window.onload=()=>window.print();</script></body></html>`;
  win.document.open(); win.document.write(html); win.document.close();
}
$("generateAdminReport")?.addEventListener("click", generateAdminReport);
$("exportAdminReportCsv")?.addEventListener("click", exportAdminReportCsv);
$("exportAdminReportExcel")?.addEventListener("click", exportAdminReportExcel);
$("exportAdminReportPdf")?.addEventListener("click", exportAdminReportPdf);
$("adminReportsShortcut")?.addEventListener("click", () => { const el = $("adminReportsCentre"); if (el) { el.hidden = false; el.scrollIntoView({ behavior: "smooth", block: "start" }); } });

setDefaultReportDates();

const configured = SUPABASE_URL.startsWith("https://") &&
  !SUPABASE_URL.includes("PASTE_YOUR") &&
  SUPABASE_ANON_KEY.length > 20 &&
  !SUPABASE_ANON_KEY.includes("PASTE_YOUR");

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

$("signupRequestedRole")?.addEventListener("change", (event) => {
  const role=event.target.value; const student=role==="student";
  if($("studentRegistrationFields"))$("studentRegistrationFields").hidden=!student;
  if($("teacherRegistrationFields"))$("teacherRegistrationFields").hidden=student;
  if($("signupRollNumber"))$("signupRollNumber").required=student;
  if($("signupDepartment"))$("signupDepartment").required=!student;
  if($("signupNameLabel"))$("signupNameLabel").textContent=student?"Student full name":"Teacher full name";
  if($("signupFullName"))$("signupFullName").placeholder=student?"Enter your full name":"Enter teacher full name";
});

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
    const requestedRole = $("signupRequestedRole")?.value || "student";
    const rollNumber = $("signupRollNumber")?.value.trim() || "";
    const department = $("signupDepartment")?.value.trim() || "";
    const email = $("signupEmail").value.trim();
    const college = $("signupCollege").value;
    const password = $("signupPassword").value;
    const confirmPassword = $("signupPasswordConfirm").value;
    if (!fullName || !email || (requestedRole === "student" && !rollNumber) || (requestedRole === "teacher" && !department)) {
      showMessage("Please complete all required registration fields.", "error");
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
        data: { full_name: fullName, roll_number: rollNumber || null, college, requested_role: requestedRole, department: department || null }
      }
    });
    setBusy(signupSubmit, false, "Submit registration");
    if (error) {
      const duplicateRoll = /duplicate key|unique/i.test(error.message);
      showMessage(duplicateRoll ? "This enrollment number may already be registered. Please check it or contact the College Librarian." : "Registration could not be completed. Check your details or contact the College Librarian.", "error");
      console.error("Supabase sign-up error:", error.message);
      return;
    }
    if (data?.session?.user) {
      // Some projects may not require email confirmation. The trigger should have created a pending profile.
      await checkApproval(data.session.user);
    } else {
      showLoginMode();
      showMessage(`Your ${requestedRole} registration has been submitted. ${requestedRole === "teacher" ? "The administrator" : "An authorised teacher or administrator"} must approve it before access is granted.`, "success");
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
      const assessmentPathCard = document.querySelector('[data-role-restricted="assessment"]');
      if (assessmentPathCard) assessmentPathCard.hidden = true;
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

  $("studentHeaderSignOut")?.addEventListener("click", () => $("studentSignOut")?.click());

  $("studentSignOut")?.addEventListener("click", async () => {
    const { error } = await supabase.auth.signOut();
    if (error) showMessage("Could not sign out. Please try again.", "error");
    else {
      document.body.classList.remove("authenticated", "admin-authenticated");
      const assessmentPathCard = document.querySelector('[data-role-restricted="assessment"]');
      if (assessmentPathCard) assessmentPathCard.hidden = true;
      if ($("adminLoginButton")) $("adminLoginButton").hidden = false;
      if ($("studentHeaderSignOut")) $("studentHeaderSignOut").hidden = true;
      if ($("studentAssignmentsButton")) $("studentAssignmentsButton").hidden = true;
      if ($("studentUserChip")) $("studentUserChip").hidden = true;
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
  const assessmentPathCard = document.querySelector('[data-role-restricted="assessment"]');
  if (assessmentPathCard) assessmentPathCard.hidden = true;
  if ($("adminLoginButton")) $("adminLoginButton").hidden = false;
  if ($("studentHeaderSignOut")) $("studentHeaderSignOut").hidden = true;
  if ($("studentAssignmentsButton")) $("studentAssignmentsButton").hidden = true;
  if ($("mainDashboardReturn")) $("mainDashboardReturn").hidden = true;
  const portal = $("adminPortal");
  if (portal) portal.hidden = true;
  loginRole = "student";
  showLoginMode();
  if (dialog && !dialog.open) dialog.showModal();
  showMessage("You have signed out safely.", "success");
});


// ---------------- Assignment management ----------------
const assignmentBucket = "lab-assignment-files";
const escapeHtml = (value="") => String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const assignmentDate = value => value ? new Date(value).toLocaleString("en-IN") : "Not set";
async function loadAssignmentStudents() {
  const box = $("assignmentStudentList"); if (!box || !supabase) return;
  box.textContent = "Loading approved students…";
  const {data,error}=await supabase.from("profiles").select("id,full_name,roll_number").eq("role","student").eq("approval_status","approved").order("full_name");
  if(error){box.textContent="Could not load students. Check the assignment SQL policies.";console.error(error);return;}
  if(!data?.length){box.textContent="No approved students found.";return;}
  box.innerHTML=data.map(s=>`<label class="assignment-student-option"><input type="checkbox" value="${s.id}"> <span>${escapeHtml(s.full_name||"Student")} · ${escapeHtml(s.roll_number||"No enrollment number")}</span></label>`).join("");
}
async function loadTeacherAssignments(){
  if(!supabase||!activeUser||!["teacher","admin"].includes(activeProfile?.role))return;
  const box=$("teacherAssignmentList"); if(!box)return; box.textContent="Loading assignments…";
  let q=supabase.from("lab_assignments").select("id,title,instructions,due_at,max_marks,audience,status,created_at,attachment_path,teacher_id").order("created_at",{ascending:false});
  if(activeProfile.role==="teacher")q=q.eq("teacher_id",activeUser.id);
  const {data,error}=await q;
  if(error){box.textContent="Could not load assignments. Please run assignment-management-setup.sql.";console.error(error);return;}
  if(!data?.length){box.textContent="No assignments posted yet.";return;}
  box.innerHTML=data.map(a=>`<article class="assignment-card"><h4>${escapeHtml(a.title)}</h4><p>${escapeHtml(a.instructions)}</p><p class="assignment-meta">Due: ${assignmentDate(a.due_at)} · Maximum marks: ${a.max_marks} · ${a.audience==="all"?"All approved students":"Selected students"} · ${a.status}</p><div class="assignment-card-actions">${a.attachment_path?`<button class="assignment-secondary" data-open-file="${escapeHtml(a.attachment_path)}">Open instructions attachment</button>`:""}<button class="assignment-primary" data-view-submissions="${a.id}">View submissions / evaluate</button></div></article>`).join("");
  box.querySelectorAll("[data-view-submissions]").forEach(b=>b.addEventListener("click",()=>loadAssignmentSubmissions(b.dataset.viewSubmissions)));
  box.querySelectorAll("[data-open-file]").forEach(b=>b.addEventListener("click",async()=>{const {data,error}=await supabase.storage.from(assignmentBucket).createSignedUrl(b.dataset.openFile,300);if(error){alert("Could not open file: "+error.message);return;}window.open(data.signedUrl,"_blank","noopener");}));
}
async function loadAssignmentSubmissions(assignmentId){
  const box=$("teacherSubmissionList");if(!box)return;box.textContent="Loading submissions…";
  const {data,error}=await supabase.from("lab_assignment_submissions").select("id,student_id,response_text,file_path,submitted_at,marks,feedback,evaluated_at,profiles(full_name,roll_number)").eq("assignment_id",assignmentId).order("submitted_at",{ascending:false});
  if(error){box.textContent="Could not load submissions. Check assignment policies.";console.error(error);return;}
  if(!data?.length){box.textContent="No submissions received for this assignment yet.";return;}
  box.innerHTML=data.map(s=>`<article class="assignment-card"><h4>${escapeHtml(s.profiles?.full_name||"Student")} · ${escapeHtml(s.profiles?.roll_number||"")}</h4><p class="assignment-meta">Submitted: ${assignmentDate(s.submitted_at)}</p><p>${escapeHtml(s.response_text||"No written response")}</p><div class="assignment-card-actions">${s.file_path?`<button class="assignment-secondary" data-open-file="${escapeHtml(s.file_path)}">Open submitted file</button>`:""}</div><form class="grade-form" data-grade-form="${s.id}"><label>Marks</label><input type="number" name="marks" min="0" step="0.5" value="${s.marks??""}" placeholder="Enter marks" required><label>Feedback</label><textarea name="feedback" rows="2" placeholder="Feedback for the student">${escapeHtml(s.feedback||"")}</textarea><button class="assignment-primary" type="submit">Save evaluation & return</button></form></article>`).join("");
  box.querySelectorAll("[data-open-file]").forEach(b=>b.addEventListener("click",async()=>{const {data,error}=await supabase.storage.from(assignmentBucket).createSignedUrl(b.dataset.openFile,300);if(error){alert("Could not open file: "+error.message);return;}window.open(data.signedUrl,"_blank","noopener");}));
  box.querySelectorAll("[data-grade-form]").forEach(f=>f.addEventListener("submit",async e=>{e.preventDefault();const fd=new FormData(f);const marks=Number(fd.get("marks"));if(!Number.isFinite(marks)||marks<0){alert("Enter valid marks.");return;}const {error}=await supabase.from("lab_assignment_submissions").update({marks,feedback:String(fd.get("feedback")||""),evaluated_by:activeUser.id,evaluated_at:new Date().toISOString()}).eq("id",f.dataset.gradeForm);if(error){alert("Could not save evaluation: "+error.message);return;}alert("Evaluation saved. The student can now see the marks and feedback.");await loadAssignmentSubmissions(assignmentId);}));
}
async function publishAssignment(e){
  e.preventDefault();const msg=$("assignmentCreateMessage"),btn=$("publishAssignmentButton");if(!supabase||!activeUser)return;
  const title=$("assignmentTitle").value.trim(),instructions=$("assignmentInstructions").value.trim(),due=$("assignmentDue").value,maxMarks=Number($("assignmentMarks").value),audience=$("assignmentAudience").value,file=$("assignmentAttachment").files[0];
  const selected=[...document.querySelectorAll("#assignmentStudentList input:checked")].map(x=>x.value);
  if(!title||!instructions||!due||!maxMarks){msg.textContent="Please complete all required fields.";return;}if(new Date(due)<=new Date()){msg.textContent="Please choose a future submission deadline.";return;}if(audience==="selected"&&!selected.length){msg.textContent="Select at least one student.";return;}if(file&&file.size>15*1024*1024){msg.textContent="Attachment must be 15 MB or smaller.";return;}
  btn.disabled=true;msg.textContent="Publishing assignment…";let path=null;
  try{
    const id=crypto.randomUUID();
    if(file){path=`${id}/${activeUser.id}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g,"_")}`;const {error:upErr}=await supabase.storage.from(assignmentBucket).upload(path,file,{upsert:false});if(upErr)throw upErr;}
    const {error}=await supabase.from("lab_assignments").insert({id,teacher_id:activeUser.id,title,instructions,due_at:new Date(due).toISOString(),max_marks:maxMarks,audience,attachment_path:path,status:"published"});if(error)throw error;
    if(audience==="selected"){const rows=selected.map(student_id=>({assignment_id:id,student_id}));const {error:targetErr}=await supabase.from("lab_assignment_targets").insert(rows);if(targetErr)throw targetErr;}
    e.target.reset();$("assignmentStudentPicker").hidden=true;msg.textContent="Assignment published successfully.";await loadTeacherAssignments();
  }catch(err){msg.textContent="Could not publish assignment: "+(err.message||"Please check the SQL setup.");console.error(err);}finally{btn.disabled=false;}
}
async function loadStudentAssignments(){
  const box=$("studentAssignmentList"),msg=$("studentAssignmentMessage");if(!supabase||!activeUser||activeProfile?.role!=="student"||!box)return;
  msg.textContent="Loading your assignments…";box.textContent="";
  const {data:assignments,error}=await supabase.from("lab_assignments").select("id,title,instructions,due_at,max_marks,audience,attachment_path,created_at").eq("status","published").order("due_at");
  if(error){msg.textContent="Could not load assignments. Please contact your teacher.";console.error(error);return;}
  const {data:targets}=await supabase.from("lab_assignment_targets").select("assignment_id").eq("student_id",activeUser.id);
  const targetSet=new Set((targets||[]).map(t=>t.assignment_id));const visible=(assignments||[]).filter(a=>a.audience==="all"||targetSet.has(a.id));
  if(!visible.length){msg.textContent="No assignments have been posted for you yet.";return;}
  const {data:submissions}=await supabase.from("lab_assignment_submissions").select("id,assignment_id,response_text,file_path,submitted_at,marks,feedback,evaluated_at").eq("student_id",activeUser.id);
  const subMap=new Map((submissions||[]).map(s=>[s.assignment_id,s]));
  msg.textContent=`You have ${visible.length} assignment(s).`;
  box.innerHTML=visible.map(a=>{const s=subMap.get(a.id);const overdue=new Date(a.due_at)<new Date()&&!s;return `<article class="assignment-card"><h4>${escapeHtml(a.title)}</h4><p>${escapeHtml(a.instructions)}</p><p class="assignment-meta">Due: ${assignmentDate(a.due_at)} · Maximum marks: ${a.max_marks}</p>${a.attachment_path?`<div class="assignment-card-actions"><button class="assignment-secondary" type="button" data-student-open-file="${escapeHtml(a.attachment_path)}">Open instructions attachment</button></div>`:""}<span class="assignment-status ${s?.evaluated_at?"graded":overdue?"late":""}">${s?.evaluated_at?"Evaluated":s?"Submitted":overdue?"Overdue":"Not submitted"}</span>${s?.evaluated_at?`<p class="student-assignment-result"><strong>Marks: ${s.marks??"Not entered"} / ${a.max_marks}</strong><br>${escapeHtml(s.feedback||"No feedback provided")}</p>`:""}<form class="student-submit-form" data-submit-assignment="${a.id}"><label>Written response (optional if you upload a file)</label><textarea name="response_text" rows="3" placeholder="Type your answer here">${escapeHtml(s?.response_text||"")}</textarea><label>Attach your work (PDF, Word or audio; max 15 MB)</label><input type="file" name="submission_file" accept=".pdf,.doc,.docx,.mp3,.wav,.m4a"><button class="assignment-primary" type="submit">${s?"Update submission":"Submit assignment"}</button></form></article>`;}).join("");
  box.querySelectorAll("[data-student-open-file]").forEach(b=>b.addEventListener("click",async()=>{const {data,error}=await supabase.storage.from(assignmentBucket).createSignedUrl(b.dataset.studentOpenFile,300);if(error){alert("Could not open file: "+error.message);return;}window.open(data.signedUrl,"_blank","noopener");}));
  box.querySelectorAll("[data-submit-assignment]").forEach(f=>{if(subMap.has(f.dataset.submitAssignment)){const b=f.querySelector("button");if(b){b.disabled=true;b.textContent="Already submitted";}}});
  box.querySelectorAll("[data-submit-assignment]").forEach(f=>f.addEventListener("submit",async e=>{e.preventDefault();const form=e.currentTarget;const aid=form.dataset.submitAssignment;const fd=new FormData(form);const response=String(fd.get("response_text")||"").trim();const file=form.querySelector('input[type="file"]').files[0];if(!response&&!file){alert("Please write a response or attach a file.");return;}if(file&&file.size>15*1024*1024){alert("File must be 15 MB or smaller.");return;}const submitBtn=form.querySelector("button");submitBtn.disabled=true;try{let filePath=subMap.get(aid)?.file_path||null;if(file){filePath=`${aid}/${activeUser.id}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g,"_")}`;const {error:upErr}=await supabase.storage.from(assignmentBucket).upload(filePath,file,{upsert:false});if(upErr)throw upErr;}const payload={assignment_id:aid,student_id:activeUser.id,response_text:response||null,file_path:filePath,submitted_at:new Date().toISOString(),marks:null,feedback:null,evaluated_by:null,evaluated_at:null};const {error}=await supabase.from("lab_assignment_submissions").insert(payload);if(error)throw error;alert("Your assignment has been submitted.");await loadStudentAssignments();}catch(err){alert("Submission failed: "+(err.message||"Please try again."));console.error(err);}finally{submitBtn.disabled=false;}}));
}
$("assignmentAudience")?.addEventListener("change",async e=>{const picker=$("assignmentStudentPicker");picker.hidden=e.target.value!=="selected";if(!picker.hidden)await loadAssignmentStudents();});
$("createAssignmentForm")?.addEventListener("submit",publishAssignment);
$("refreshTeacherAssignments")?.addEventListener("click",loadTeacherAssignments);
$("refreshStudentAssignments")?.addEventListener("click",loadStudentAssignments);
$("studentAssignmentsButton")?.addEventListener("click",()=>{const panel=$("studentAssignmentsPanel");if(panel){panel.hidden=false;panel.scrollIntoView({behavior:"smooth"});loadStudentAssignments();}});
