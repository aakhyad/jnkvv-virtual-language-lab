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
  dialog?.classList.remove("admin-mode");
  if (loginForm) loginForm.hidden = true;
  if (signupForm) signupForm.hidden = false;
  if (signedInPanel) signedInPanel.hidden = true;

  const intro = $("authIntro");
  const title = $("loginTitle");
  const portal = document.querySelector(".dialog-brand span");
  const sectionLabel = $("authSectionLabel");
  if (intro) intro.textContent = "Register as a Student or Teacher. Select your role and complete the relevant details below.";
  if (title) title.textContent = "New user registration";
  if (portal) portal.textContent = "NEW USER REGISTRATION";
  if (sectionLabel) sectionLabel.textContent = "STUDENT & TEACHER REGISTRATION";

  const roleSelect = $("signupRequestedRole");
  if (roleSelect) {
    roleSelect.value = "student";
    roleSelect.dispatchEvent(new Event("change", { bubbles: true }));
  }
  showMessage("Choose Student or Teacher, complete the form, and submit your registration for college approval.");
}
function showSignedIn(user, profile) {
  document.body.classList.add("authenticated");
  activeUser = user; activeProfile = profile;
  const isAdmin = profile?.role === "admin";
  const isApprover = ["admin", "teacher"].includes(profile?.role);
  const reportsCentre = $("adminReportsCentre"); if (reportsCentre) reportsCentre.hidden = profile?.role !== "admin";
  const reportsShortcut = $("adminReportsShortcut"); if (reportsShortcut) reportsShortcut.hidden = profile?.role !== "admin";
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
  if (isApprover) { loadPendingApplications(); loadLearningTimeReport(); loadTeacherAssignments(); }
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
  const { data, error } = await supabase.from("profiles")
    .select("id, full_name, roll_number, college, department, role, created_at, approval_status")
    .eq("approval_status", "pending").in("role", ["student", "teacher"]).order("created_at", { ascending: true });
  if (error) { if (messageBox) messageBox.textContent = "Could not load registrations. Check the registration approval SQL migration and Supabase permissions."; console.error("Pending registrations error:", error.message); return; }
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
      const details=document.createElement("p"); details.textContent=role === "student" ? `Enrollment: ${applicant.roll_number || "Not provided"} · College: ${applicant.college || "College of Agriculture, Powarkheda"}` : `Department / Designation: ${applicant.department || "Not provided"} · College: ${applicant.college || "College of Agriculture, Powarkheda"}`;
      const date=document.createElement("p"); date.textContent=`Registered: ${applicant.created_at ? new Date(applicant.created_at).toLocaleString("en-IN") : "Date unavailable"}`;
      const actions=document.createElement("div"); actions.className="pending-actions";
      const approve=document.createElement("button"); approve.className="pending-approve"; approve.type="button"; approve.textContent="Approve";
      const reject=document.createElement("button"); reject.className="pending-reject"; reject.type="button"; reject.textContent="Reject";
      approve.addEventListener("click",()=>reviewApplication(applicant.id,"approved",approve,reject,role));
      reject.addEventListener("click",()=>reviewApplication(applicant.id,"rejected",approve,reject,role));
      if (activeProfile?.role !== "admin" && role === "teacher") { approve.disabled=true; reject.disabled=true; }
      actions.append(approve,reject); card.append(h,details,date,actions); target.append(card);
    }
  };
  render(students,studentList,"student"); render(teachers,teacherList,"teacher");
  if (messageBox) messageBox.textContent=`${students.length} student and ${teachers.length} teacher request(s) awaiting review.`;
}
async function reviewApplication(userId, decision, approveButton, rejectButton, requestedRole) {
  if (requestedRole === "teacher" && activeProfile?.role !== "admin") { const m=$("registrationMessage"); if(m)m.textContent="Only the administrator can approve or reject teacher registrations."; return; }
  approveButton.disabled=true; rejectButton.disabled=true;
  const messageBox=$("registrationMessage") || $("adminDashboardMessage");
  if(messageBox)messageBox.textContent=`Saving ${decision} decision…`;
  const {error}=await supabase.rpc("review_lab_registration",{p_user_id:userId,p_decision:decision});
  if(error){if(messageBox)messageBox.textContent="Could not save the decision. Verify the registration approval SQL migration.";console.error("Registration review error:",error.message);approveButton.disabled=false;rejectButton.disabled=false;return;}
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


// Administrator-only report generation and exports.
let currentAdminReport = { title: "", columns: [], rows: [] };
const reportText = (value) => value === null || value === undefined ? "" : String(value);
const reportDate = (value) => value ? new Date(value).toLocaleString("en-IN") : "";
const reportInRange = (value, from, to) => {
  if (!value) return true;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return true;
  if (from && d < new Date(`${from}T00:00:00`)) return false;
  if (to && d > new Date(`${to}T23:59:59.999`)) return false;
  return true;
};
function reportEscape(value) {
  return reportText(value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
}
function renderAdminReport(report) {
  const preview = $("adminReportPreview"), title = $("adminReportPreviewTitle"), count = $("adminReportRecordCount");
  if (!preview) return;
  title.textContent = report.title;
  count.textContent = `${report.rows.length} record(s)`;
  if (!report.rows.length) {
    preview.innerHTML = '<p class="reports-empty">No records match the selected filters and date range.</p>';
    return;
  }
  const head = `<thead><tr>${report.columns.map(c => `<th>${reportEscape(c.label)}</th>`).join("")}</tr></thead>`;
  const body = `<tbody>${report.rows.map(row => `<tr>${report.columns.map(c => `<td>${reportEscape(row[c.key])}</td>`).join("")}</tr>`).join("")}</tbody>`;
  preview.innerHTML = `<table>${head}${body}</table>`;
}
async function generateAdminReport() {
  const message = $("adminReportMessage"), button = $("generateAdminReport");
  if (!supabase || activeProfile?.role !== "admin") {
    if (message) message.textContent = "Only the administrator account can generate and download institutional reports.";
    return;
  }
  const type = $("adminReportType").value, from = $("adminReportFrom").value, to = $("adminReportTo").value;
  const role = $("adminReportRole").value, status = $("adminReportStatus").value;
  if (from && to && from > to) { message.textContent = "The From date must be earlier than or equal to the To date."; return; }
  button.disabled = true;
  message.textContent = "Retrieving report records securely from Supabase…";
  let resultRows = [], columns = [], title = "";
  try {
    if (type === "profiles") {
      let q = supabase.from("profiles")
        .select("full_name,roll_number,college,department,role,approval_status,created_at,approved_at")
        .order("created_at", { ascending: false }).limit(5000);
      if (role !== "all") q = q.eq("role", role);
      if (status !== "all") q = q.eq("approval_status", status);
      const { data, error } = await q;
      if (error) throw error;
      resultRows = (data || []).filter(r => reportInRange(r.created_at, from, to)).map(r => ({
        full_name:r.full_name, enrollment_number:r.roll_number, college:r.college,
        department_designation:r.department, role:r.role, approval_status:r.approval_status,
        registered_on:reportDate(r.created_at), approved_on:reportDate(r.approved_at)
      }));
      columns = [
        {key:"full_name",label:"Full name"},{key:"enrollment_number",label:"Enrollment number"},
        {key:"college",label:"College"},{key:"department_designation",label:"Department / Designation"},
        {key:"role",label:"Role"},{key:"approval_status",label:"Approval status"},
        {key:"registered_on",label:"Registered on"},{key:"approved_on",label:"Approved on"}
      ];
      title = "Student & Teacher Registration Report";
    } else if (type === "learning") {
      let q = supabase.from("learning_time_logs")
        .select("student_id,module_key,content_title,duration_seconds,recorded_at,profiles(full_name,roll_number)")
        .order("recorded_at", {ascending:false}).limit(5000);
      const {data,error}=await q; if(error)throw error;
      resultRows=(data||[]).filter(r=>reportInRange(r.recorded_at,from,to)).map(r=>({
        student_name:r.profiles?.full_name || r.student_id,
        enrollment_number:r.profiles?.roll_number || "",
        module:r.module_key, content:r.content_title,
        duration_minutes:(Number(r.duration_seconds||0)/60).toFixed(2),
        recorded_at:reportDate(r.recorded_at)
      }));
      columns=[
        {key:"student_name",label:"Student"},{key:"enrollment_number",label:"Enrollment number"},
        {key:"module",label:"Module"},{key:"content",label:"Learning content"},
        {key:"duration_minutes",label:"Duration (minutes)"},{key:"recorded_at",label:"Recorded at"}
      ];
      title="Learning Time & Module Usage Report";
    } else if (type === "assignments") {
      let q=supabase.from("lab_assignments")
        .select("title,instructions,due_at,max_marks,audience,status,created_at,teacher_id")
        .order("created_at",{ascending:false}).limit(5000);
      const {data,error}=await q;if(error)throw error;
      resultRows=(data||[]).filter(r=>reportInRange(r.created_at,from,to)).map(r=>({
        title:r.title,instructions:r.instructions,due_at:reportDate(r.due_at),
        maximum_marks:r.max_marks,audience:r.audience,status:r.status,
        created_on:reportDate(r.created_at),teacher_id:r.teacher_id
      }));
      columns=[
        {key:"title",label:"Assignment title"},{key:"instructions",label:"Instructions"},
        {key:"due_at",label:"Due date"},{key:"maximum_marks",label:"Maximum marks"},
        {key:"audience",label:"Audience"},{key:"status",label:"Status"},
        {key:"created_on",label:"Created on"},{key:"teacher_id",label:"Teacher ID"}
      ];
      title="Assignment Creation Report";
    } else if (type === "submissions") {
      let q=supabase.from("lab_assignment_submissions")
        .select("assignment_id,student_id,response_text,submitted_at,marks,feedback,evaluated_at")
        .order("submitted_at",{ascending:false}).limit(5000);
      const {data,error}=await q;if(error)throw error;
      resultRows=(data||[]).filter(r=>reportInRange(r.submitted_at,from,to)).map(r=>({
        assignment_id:r.assignment_id,student_id:r.student_id,response_text:r.response_text,
        submitted_at:reportDate(r.submitted_at),marks:r.marks,feedback:r.feedback,
        evaluated_at:reportDate(r.evaluated_at),evaluation_status:r.evaluated_at?"Evaluated":"Pending evaluation"
      }));
      columns=[
        {key:"assignment_id",label:"Assignment ID"},{key:"student_id",label:"Student ID"},
        {key:"response_text",label:"Response"},{key:"submitted_at",label:"Submitted at"},
        {key:"marks",label:"Marks"},{key:"feedback",label:"Teacher feedback"},
        {key:"evaluated_at",label:"Evaluated at"},{key:"evaluation_status",label:"Evaluation status"}
      ];
      title="Assignment Submissions & Marks Report";
    }
    currentAdminReport={title,columns,rows:resultRows};
    renderAdminReport(currentAdminReport);
    const exportButtons=["exportAdminReportCsv","exportAdminReportExcel","exportAdminReportPdf"];
    exportButtons.forEach(id=>{const el=$(id);if(el)el.disabled=false;});
    message.textContent=`${resultRows.length} record(s) generated. The current browser export contains up to 5,000 records per report query.`;
  } catch(error) {
    currentAdminReport={title:"",columns:[],rows:[]};
    renderAdminReport({title:"Report unavailable",columns:[],rows:[]});
    ["exportAdminReportCsv","exportAdminReportExcel","exportAdminReportPdf"].forEach(id=>{const el=$(id);if(el)el.disabled=true;});
    message.textContent=`Could not generate this report: ${error.message || "Check Supabase table permissions and setup."}`;
    console.error("Admin report error:",error);
  } finally { button.disabled=false; }
}
function reportDownload(blob, filename) {
  const url=URL.createObjectURL(blob), a=document.createElement("a");
  a.href=url; a.download=filename; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1500);
}
function reportFilename(ext) {
  const stamp=new Date().toISOString().slice(0,10);
  return `${currentAdminReport.title.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}-${stamp}.${ext}`;
}
function exportAdminReportCsv() {
  if(activeProfile?.role!=="admin"||!currentAdminReport.rows.length)return;
  const quote=v=>`"${reportText(v).replace(/"/g,'""')}"`;
  const lines=[currentAdminReport.columns.map(c=>quote(c.label)).join(","),...currentAdminReport.rows.map(r=>currentAdminReport.columns.map(c=>quote(r[c.key])).join(","))];
  reportDownload(new Blob(["\uFEFF"+lines.join("\r\n")],{type:"text/csv;charset=utf-8"}),reportFilename("csv"));
}
function exportAdminReportExcel() {
  if(activeProfile?.role!=="admin"||!currentAdminReport.rows.length)return;
  const headers=currentAdminReport.columns.map(c=>`<th>${reportEscape(c.label)}</th>`).join("");
  const rows=currentAdminReport.rows.map(r=>`<tr>${currentAdminReport.columns.map(c=>`<td>${reportEscape(r[c.key])}</td>`).join("")}</tr>`).join("");
  const workbook=`<html><head><meta charset="utf-8"></head><body><h2>${reportEscape(currentAdminReport.title)}</h2><table border="1"><thead><tr>${headers}</tr></thead><tbody>${rows}</tbody></table></body></html>`;
  reportDownload(new Blob(["\uFEFF",workbook],{type:"application/vnd.ms-excel;charset=utf-8"}),reportFilename("xls"));
}
function exportAdminReportPdf() {
  if(activeProfile?.role!=="admin"||!currentAdminReport.rows.length)return;
  document.body.classList.add("admin-report-printing");
  window.print();
  setTimeout(()=>document.body.classList.remove("admin-report-printing"),800);
}
$("generateAdminReport")?.addEventListener("click",generateAdminReport);
$("exportAdminReportCsv")?.addEventListener("click",exportAdminReportCsv);
$("exportAdminReportExcel")?.addEventListener("click",exportAdminReportExcel);
$("exportAdminReportPdf")?.addEventListener("click",exportAdminReportPdf);
$("adminReportsShortcut")?.addEventListener("click",()=>{
  if(activeProfile?.role!=="admin"){showMessage("Reports are available only to the administrator.");return;}
  $("adminReportsCentre")?.scrollIntoView({behavior:"smooth",block:"start"});
});

const configured = SUPABASE_URL.startsWith("https://") &&
  !SUPABASE_URL.includes("PASTE_YOUR") &&
  SUPABASE_ANON_KEY.length > 20 &&
  !SUPABASE_ANON_KEY.includes("PASTE_YOUR");

$("gateRegister")?.addEventListener("click", () => {
  loginRole = "student";
  showSignupMode();
  if (dialog && !dialog.open) dialog.showModal();
});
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
    // Normalize identifiers before sending them to Supabase.
    // Enrollment numbers are case-insensitive; email addresses are stored lowercase.
    const rollNumber = $("signupRollNumber")?.value.trim().toUpperCase() || "";
    const department = $("signupDepartment")?.value.trim() || "";
    const email = $("signupEmail").value.trim().toLowerCase();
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
      const errorText = String(error.message || "");
      const duplicateEmail = /already registered|already exists|email.*(taken|exists|registered)/i.test(errorText);
      const duplicateEnrollment = /duplicate key|unique constraint|profiles_enrollment_normalized_unique|roll_number/i.test(errorText);
      if (duplicateEmail) {
        showMessage("This email address is already registered. Please sign in or use a different email address.", "error");
      } else if (duplicateEnrollment) {
        showMessage("This enrollment number is already registered. Each student can register only once. Please sign in or contact the College Librarian.", "error");
      } else {
        // A profile-trigger failure can be returned by Supabase as a generic database error.
        // Do not reveal database details; explain the likely duplicate case without claiming certainty.
        const possibleDuplicate = /database error saving new user|user already registered/i.test(errorText);
        showMessage(possibleDuplicate
          ? "Registration could not be completed. This email or enrollment number may already be registered. Please check your details or contact the College Librarian."
          : "Registration could not be completed. Please check your details or contact the College Librarian.", "error");
      }
      console.error("Supabase sign-up error:", error.message);
      return;
    }
    // Supabase may intentionally return an obfuscated user (empty identities) for an
    // already-registered email when email confirmation is enabled.
    if (data?.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      showMessage("This email address is already registered. Please sign in or use a different email address.", "error");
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
