import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./supabase-config.js";

const $ = (id) => document.getElementById(id);
const dialog = $("loginDialog");
const form = $("studentLoginForm");
const message = $("authMessage");
const signedInPanel = $("signedInPanel");
const signedInText = $("signedInText");
const submit = $("studentLoginSubmit");
let supabase = null;

function showMessage(text, kind = "info") {
  if (!message) return;
  message.textContent = text;
  message.dataset.kind = kind;
}
function setBusy(busy) {
  if (submit) {
    submit.disabled = busy;
    submit.textContent = busy ? "Please wait…" : "Sign in securely";
  }
}
function showSignedIn(user) {
  if (!user) {
    if (form) form.hidden = false;
    if (signedInPanel) signedInPanel.hidden = true;
    return;
  }
  if (form) form.hidden = true;
  if (signedInPanel) signedInPanel.hidden = false;
  if (signedInText) signedInText.textContent = `Signed in as ${user.email}. Your account is authenticated.`;
}

const configured = SUPABASE_URL.startsWith("https://") &&
  !SUPABASE_URL.includes("PASTE_YOUR") &&
  SUPABASE_ANON_KEY.length > 20 &&
  !SUPABASE_ANON_KEY.includes("PASTE_YOUR");

if (!configured) {
  showMessage("Supabase is not connected yet. Complete the dashboard setup, then add your Project URL and publishable key to supabase-config.js.");
} else {
  supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });

  supabase.auth.getSession().then(({ data, error }) => {
    if (error) showMessage(error.message, "error");
    showSignedIn(data?.session?.user || null);
  });

  supabase.auth.onAuthStateChange((_event, session) => {
    showSignedIn(session?.user || null);
  });

  form?.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!supabase) return;
    const email = $("studentEmail").value.trim();
    const password = $("studentPassword").value;
    setBusy(true);
    showMessage("Checking your college account…");
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) {
      showMessage("Sign-in failed. Check your email and password, or contact the college administrator.", "error");
      console.error("Supabase sign-in error:", error.message);
      return;
    }
    const { data: profileData, error: profileError } = await supabase
      .from("profiles")
      .select("full_name, roll_number, role")
      .eq("id", data.user.id)
      .maybeSingle();
    if (profileError) {
      showMessage("You are signed in, but your student profile could not be loaded. Contact the administrator.", "error");
      return;
    }
    const name = profileData?.full_name || data.user.email;
    const role = profileData?.role || "student";
    showMessage(`Welcome, ${name}. Account role: ${role}.`, "success");
    showSignedIn(data.user);
    if (dialog?.open) setTimeout(() => dialog.close(), 900);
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
      showSignedIn(null);
      showMessage("You have signed out safely.", "success");
    }
  });
}
