import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./supabase-config.js";

const $ = (id) => document.getElementById(id);
const panel = $("aiTutorPanel");
if (panel) {
  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });
  const chat = $("aiTutorChat"), form = $("aiTutorForm"), input = $("aiTutorMessage");
  const send = $("aiTutorSend"), status = $("aiTutorStatus");
  let lastReply = "", busy = false, recognition = null;

  const setStatus = (message, kind = "info") => {
    if (!status) return;
    status.textContent = message;
    status.dataset.kind = kind;
  };
  const addMessage = (role, content) => {
    $("aiTutorEmpty")?.remove();
    const article = document.createElement("article");
    article.className = `ai-chat-message ${role}`;
    const label = document.createElement("small");
    label.textContent = role === "user" ? "YOU" : "AI LANGUAGE TUTOR";
    const body = document.createElement("div");
    body.textContent = content;
    article.append(label, body);
    chat.append(article);
    chat.scrollTop = chat.scrollHeight;
  };
  const showWelcome = () => {
    chat.replaceChildren();
    const welcome = document.createElement("div");
    welcome.className = "ai-chat-empty";
    welcome.id = "aiTutorEmpty";
    const strong = document.createElement("strong");
    strong.textContent = "Namaste! Welcome to your AI Language Tutor.";
    const p = document.createElement("p");
    p.textContent = "Choose a learning activity or ask your own question to begin.";
    welcome.append(strong, p);
    chat.append(welcome);
    lastReply = "";
    $("aiTutorReadReply").disabled = true;
  };

  $("aiTutorClear")?.addEventListener("click", () => {
    showWelcome();
    setStatus("This tutoring session has been cleared. Start a new activity whenever you are ready.", "success");
  });

  document.querySelectorAll("[data-ai-prompt]").forEach(button => {
    button.addEventListener("click", () => {
      input.value = button.dataset.aiPrompt || "";
      input.focus();
      setStatus("Your learning prompt is ready. Select Send to tutor when you are ready.");
    });
  });

  form?.addEventListener("submit", async event => {
    event.preventDefault();
    if (busy) return;
    const message = input.value.trim();
    if (!message) return;

    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      setStatus("Please sign in with an approved student or teacher account to use the AI tutor.", "error");
      return;
    }

    busy = true;
    send.disabled = true;
    input.disabled = true;
    addMessage("user", message);
    input.value = "";
    setStatus("Your tutor is preparing a response…");

    try {
      const { data, error } = await supabase.functions.invoke("ai-language-tutor", {
        body: {
          message,
          level: $("aiTutorLevel").value,
          focus: $("aiTutorFocus").value
        }
      });
      if (error) throw error;
      if (!data?.reply) throw new Error(data?.error || "The tutor did not return a response.");
      lastReply = data.reply;
      addMessage("assistant", lastReply);
      $("aiTutorReadReply").disabled = false;
      setStatus("Response received. Ask a follow-up question or choose another activity.", "success");
    } catch (error) {
      setStatus("The AI tutor service is not connected or could not respond. Ask the administrator to configure and deploy the secure ai-language-tutor service. Your message has not been lost from this screen.", "error");
      console.error("AI tutor request failed:", error);
    } finally {
      busy = false;
      send.disabled = false;
      input.disabled = false;
      input.focus();
    }
  });

  $("aiTutorReadReply")?.addEventListener("click", () => {
    if (!lastReply || !("speechSynthesis" in window)) {
      setStatus("Read-aloud is not supported in this browser.", "error");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(lastReply);
    utterance.lang = "en-IN";
    window.speechSynthesis.speak(utterance);
  });

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  $("aiTutorVoiceInput")?.addEventListener("click", () => {
    if (!SpeechRecognition) {
      setStatus("Voice input is not supported in this browser. Please type your message instead.", "error");
      return;
    }
    if (recognition) {
      try { recognition.stop(); } catch (_) {}
      recognition = null;
      return;
    }
    recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = event => {
      input.value = (input.value ? input.value + " " : "") + event.results[0][0].transcript;
      input.focus();
      setStatus("Your speech has been transcribed. Review it, then send it to the tutor.", "success");
    };
    recognition.onerror = () => setStatus("Voice input could not be captured. Check microphone permission or type your message.", "error");
    recognition.onend = () => { recognition = null; };
    recognition.start();
    setStatus("Listening… speak clearly into your microphone.");
  });

  document.addEventListener("click", event => {
    if (event.target.closest('[data-learning-module="ai-tutor"]')) {
      showWelcome();
      setStatus("Your private tutoring session is ready. Choose a prompt or type your own question.");
    }
  });
  showWelcome();
}
