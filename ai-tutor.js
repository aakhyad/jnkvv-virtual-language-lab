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
  const stats = { turns: 0, interviews: 0, writing: 0 };

  const setStatus = (message, kind = "info") => {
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
  const updateProgress = () => {
    $("lp10SessionCount").textContent = String(stats.turns);
    $("lp10InterviewCount").textContent = String(stats.interviews);
    $("lp10WritingCount").textContent = String(stats.writing);
    $("lp10NextStep").textContent = stats.turns
      ? "Suggested next step: practise a different activity and review the tutor's feedback. Your counts reset when this page is refreshed."
      : "Start a conversation, writing task or mock interview to build your session summary.";
  };
  const hideExtraPanels = () => {
    ["lp10InterviewPanel", "lp10ResourcesPanel", "lp10ProgressPanel"].forEach(id => { $(id).hidden = true; });
  };
  const queuePrompt = (prompt, focus) => {
    hideExtraPanels();
    if (focus) $("aiTutorFocus").value = focus;
    input.value = prompt;
    input.focus();
    setStatus("Your activity is ready. Review the prompt and select Send to tutor.");
    $("aiTutorMessage").scrollIntoView({ behavior: "smooth", block: "center" });
  };
  const showWelcome = () => {
    chat.replaceChildren();
    const welcome = document.createElement("div");
    welcome.className = "ai-chat-empty";
    welcome.id = "aiTutorEmpty";
    const strong = document.createElement("strong");
    strong.textContent = "Namaste! Welcome to your AI Language Tutor & Career Readiness Centre.";
    const p = document.createElement("p");
    p.textContent = "Choose one of the learning areas above or type your own question to begin.";
    welcome.append(strong, p);
    chat.append(welcome);
    lastReply = "";
    $("aiTutorReadReply").disabled = true;
  };

  document.querySelectorAll("[data-lp10-prompt]").forEach(button => {
    button.addEventListener("click", () => queuePrompt(button.dataset.lp10Prompt, "Everyday conversation"));
  });
  document.querySelectorAll("[data-lp10-interview]").forEach(button => {
    button.addEventListener("click", () => {
      hideExtraPanels();
      $("lp10InterviewPanel").hidden = false;
      $("lp10InterviewPanel").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
  document.querySelectorAll("[data-lp10-resources]").forEach(button => {
    button.addEventListener("click", () => {
      hideExtraPanels();
      $("lp10ResourcesPanel").hidden = false;
      $("lp10ResourcesPanel").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
  document.querySelectorAll("[data-lp10-progress]").forEach(button => {
    button.addEventListener("click", () => {
      hideExtraPanels();
      updateProgress();
      $("lp10ProgressPanel").hidden = false;
      $("lp10ProgressPanel").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  const interview = { active: false, busy: false, role: "", difficulty: "", language: "", turns: [], lastQuestion: "" };
  const interviewStatus = $("lp10InterviewStatus");
  const interviewTranscript = $("lp10InterviewTranscript");
  const setInterviewStatus = (message) => { if (interviewStatus) interviewStatus.textContent = message; };
  const addInterviewLine = (speaker, content) => {
    const line = document.createElement("div");
    line.className = "lp10-transcript-line";
    const label = document.createElement("strong");
    label.textContent = speaker;
    const text = document.createElement("p");
    text.textContent = content;
    line.append(label, text);
    interviewTranscript.append(line);
    interviewTranscript.scrollTop = interviewTranscript.scrollHeight;
  };
  const speakInterviewText = (text) => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = interview.language.includes("Hindi") ? "hi-IN" : "en-IN";
    utterance.rate = 0.95;
    window.speechSynthesis.speak(utterance);
  };
  const requestInterviewAI = async (instruction, focus = "Job interview preparation") => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) throw new Error("Please sign in with an approved account before starting the interview.");
    const { data, error } = await supabase.functions.invoke("ai-language-tutor", {
      body: {
        message: instruction,
        level: $("aiTutorLevel").value,
        focus,
        context: "You are conducting a structured mock job interview for a JNKVV student. Ask only one question at a time. Do not fabricate candidate qualifications. Give supportive, specific feedback. When asked for a final report, provide strengths, improvement areas and practical next steps."
      }
    });
    if (error) throw error;
    if (!data?.reply) throw new Error(data?.error || "The AI interviewer did not return a response.");
    return data.reply;
  };
  const setInterviewButtons = (active) => {
    $("lp10StartInterview").disabled = active;
    $("lp10SpeakQuestion").disabled = !active || !interview.lastQuestion;
    $("lp10RecordAnswer").disabled = !active || interview.busy;
    $("lp10EndInterview").disabled = !active || interview.busy;
  };
  const getInterviewContext = () => interview.turns.map((turn, index) =>
    `${index + 1}. ${turn.speaker}: ${turn.text}`).join("\n");

  $("lp10StartInterview")?.addEventListener("click", async () => {
    if (interview.active || interview.busy) return;
    interview.role = $("lp10JobRole").value;
    interview.difficulty = $("lp10InterviewDifficulty").value;
    interview.language = $("lp10InterviewLanguage").value;
    interview.turns = [];
    interview.lastQuestion = "";
    interview.active = true;
    interview.busy = true;
    interviewTranscript.replaceChildren();
    $("aiTutorFocus").value = "Job interview preparation";
    stats.interviews += 1;
    updateProgress();
    setInterviewButtons(true);
    setInterviewStatus("Connecting to your AI interviewer…");
    const opening = `Start a ${interview.difficulty.toLowerCase()} mock interview for the role/category "${interview.role}". Use ${interview.language}. Introduce yourself briefly as the interviewer and ask ONLY the first interview question. Do not provide an answer or evaluation yet.`;
    try {
      const reply = await requestInterviewAI(opening);
      interview.lastQuestion = reply;
      interview.turns.push({ speaker: "Interviewer", text: reply });
      addInterviewLine("AI INTERVIEWER", reply);
      addMessage("assistant", reply);
      speakInterviewText(reply);
      setInterviewStatus("Interview started. Listen to the question, then select “Answer by voice” or type your answer in the tutoring message box.");
    } catch (error) {
      interview.active = false;
      setInterviewStatus(error.message || "Could not start the interview. Check the AI tutor service.");
    } finally {
      interview.busy = false;
      setInterviewButtons(interview.active);
    }
  });

  $("lp10SpeakQuestion")?.addEventListener("click", () => {
    if (interview.lastQuestion) speakInterviewText(interview.lastQuestion);
  });

  const SpeechRecognitionForInterview = window.SpeechRecognition || window.webkitSpeechRecognition;
  $("lp10RecordAnswer")?.addEventListener("click", () => {
    if (!interview.active || interview.busy) return;
    if (!SpeechRecognitionForInterview) {
      setInterviewStatus("Voice recognition is not supported in this browser. Type your answer in the message box below.");
      input.focus();
      return;
    }
    if (recognition) {
      try { recognition.stop(); } catch (_) {}
      recognition = null;
      return;
    }
    recognition = new SpeechRecognitionForInterview();
    recognition.lang = interview.language === "Hindi" ? "hi-IN" : "en-IN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = async event => {
      const answer = event.results[0][0].transcript.trim();
      input.value = answer;
      input.focus();
      setInterviewStatus("Your answer was transcribed. Select Send to tutor to submit it to the interviewer.");
    };
    recognition.onerror = () => setInterviewStatus("Microphone input failed. Check browser microphone permission or type your answer.");
    recognition.onend = () => { recognition = null; };
    recognition.start();
    setInterviewStatus("Listening… speak your answer clearly.");
  });

  $("lp10EndInterview")?.addEventListener("click", async () => {
    if (!interview.active || interview.busy) return;
    interview.busy = true;
    setInterviewButtons(true);
    setInterviewStatus("Preparing your interview performance report…");
    try {
      const reportPrompt = `The mock interview is finished. Evaluate this transcript for the candidate's communication practice. Give a concise structured report with: overall practice impression (not a hiring decision), strengths, improvement areas, grammar and vocabulary feedback, answer structure, and three next practice actions. Do not invent facts or assign a precise score unless you can justify it from the transcript. Interview role: ${interview.role}. Difficulty: ${interview.difficulty}. Language: ${interview.language}. Transcript:\n${getInterviewContext()}`;
      const report = await requestInterviewAI(reportPrompt);
      addInterviewLine("FINAL AI FEEDBACK", report);
      addMessage("assistant", report);
      speakInterviewText(report);
      setInterviewStatus("Interview completed. Your practice report is shown above.");
      interview.active = false;
    } catch (error) {
      setInterviewStatus(error.message || "Could not generate the report. Please try again.");
    } finally {
      interview.busy = false;
      setInterviewButtons(interview.active);
    }
  });

  // While an interview is active, typed responses are treated as interview answers.
  const originalSubmitHandler = form;
  form?.addEventListener("submit", async event => {
    if (!interview.active) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (interview.busy) return;
    const answer = input.value.trim();
    if (!answer) return;
    interview.busy = true;
    $("aiTutorSend").disabled = true;
    input.disabled = true;
    interview.turns.push({ speaker: "Candidate", text: answer });
    addInterviewLine("YOU", answer);
    addMessage("user", answer);
    input.value = "";
    setInterviewButtons(true);
    setInterviewStatus("The AI interviewer is reviewing your answer and preparing the next question…");
    try {
      const instruction = `Continue the mock interview. Candidate role: ${interview.role}. Difficulty: ${interview.difficulty}. Language: ${interview.language}. Here is the transcript so far:\n${getInterviewContext()}\nRespond to the candidate's latest answer with brief constructive feedback (one or two sentences), then ask exactly ONE relevant follow-up or next interview question. Do not give the final report yet.`;
      const reply = await requestInterviewAI(instruction);
      interview.lastQuestion = reply;
      interview.turns.push({ speaker: "Interviewer", text: reply });
      addInterviewLine("AI INTERVIEWER", reply);
      addMessage("assistant", reply);
      speakInterviewText(reply);
      setInterviewStatus("Your turn. Answer by voice or type your response below. You can finish the interview when ready.");
    } catch (error) {
      setInterviewStatus(error.message || "The interviewer could not respond. Please try again.");
      interview.turns.pop();
    } finally {
      interview.busy = false;
      $("aiTutorSend").disabled = false;
      input.disabled = false;
      setInterviewButtons(interview.active);
      input.focus();
    }
  }, true);


  $("aiTutorClear")?.addEventListener("click", () => {
    showWelcome();
    setStatus("This on-screen conversation has been cleared. Start a new activity whenever you are ready.", "success");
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
          focus: $("aiTutorFocus").value,
          language: "English",
          context: "JNKVV Learning Path 10 – AI Language Tutor & Career Readiness Centre. Provide educational, supportive, actionable practice feedback. Do not invent user qualifications or achievements."
        }
      });
      if (error) throw error;
      if (!data?.reply) throw new Error(data?.error || "The tutor did not return a response.");
      lastReply = data.reply;
      addMessage("assistant", lastReply);
      $("aiTutorReadReply").disabled = false;
      stats.turns += 1;
      if (/writing|resume|cv|cover letter|email|report/i.test($("aiTutorFocus").value)) stats.writing += 1;
      updateProgress();
      setStatus("Response received. Review the feedback and continue practising.", "success");
    } catch (error) {
      console.error("AI tutor request failed:", error);
      setStatus("The AI tutor service could not respond. The administrator must deploy the secure Supabase Edge Function named ai-language-tutor and configure its API secret. Your conversation is not saved to a permanent history by this page.", "error");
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
      hideExtraPanels();
      updateProgress();
      setStatus("Your learning session is ready. Choose one of the 12 areas above.");
    }
  });
  showWelcome();
  updateProgress();
}
