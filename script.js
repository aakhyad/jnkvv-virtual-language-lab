const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

// Mobile navigation
const menuToggle = $("#menuToggle");
const mainNav = $("#mainNav");
if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const open = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  });
  $$(".nav-link", mainNav).forEach(link => link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  }));
}

// Student portal dialog shell; Supabase authentication is handled in supabase-auth.js.
const loginDialog = $("#loginDialog");
const openLogin = () => { if (loginDialog?.showModal) loginDialog.showModal(); };
$("#loginButton")?.addEventListener("click", openLogin);
$("#closeLogin")?.addEventListener("click", () => loginDialog?.close());
loginDialog?.addEventListener("click", event => {
  if (event.target === loginDialog) loginDialog.close();
});

// Local-only practice summary. This is a browser preview, not college-wide student tracking.
const STORAGE_KEY = "coa-powarkheda-language-lab-progress-v2";
function getProgress() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || { days: [], quizzes: [], best: 0, activities: [] };
  } catch {
    return { days: [], quizzes: [], best: 0, activities: [] };
  }
}
function saveProgress(progress) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); } catch { /* storage may be unavailable */ }
}
function markPractice(activity = "practice") {
  const progress = getProgress();
  const today = new Date().toISOString().slice(0, 10);
  if (!progress.days.includes(today)) progress.days.push(today);
  progress.activities.push({ activity, at: new Date().toISOString() });
  saveProgress(progress);
  renderProgress();
}
function renderProgress() {
  const progress = getProgress();
  if ($("#daysCount")) $("#daysCount").textContent = progress.days.length;
  if ($("#quizCount")) $("#quizCount").textContent = progress.quizzes.length;
  if ($("#bestScore")) $("#bestScore").textContent = progress.quizzes.length ? `${progress.best}%` : "—";
}

const activities = {
  speaking: {
    type: "SPEAKING PRACTICE", title: "Introduce yourself with confidence",
    instruction: "Read the sample introduction. Then try saying it in your own words.",
    prompt: "Hello! My name is ____. I am studying agriculture. I am interested in learning new things and improving my communication skills.",
    model: "Hello! My name is. I am studying agriculture. I am interested in learning new things and improving my communication skills."
  },
  listening: {
    type: "LISTENING PRACTICE", title: "Listen for meaning",
    instruction: "Listen to the sentence. Try to identify the main idea, then repeat it aloud.",
    prompt: "Good communication begins with careful listening. It helps us understand ideas and respond thoughtfully.",
    model: "Good communication begins with careful listening. It helps us understand ideas and respond thoughtfully."
  },
  pronunciation: {
    type: "PRONUNCIATION PRACTICE", title: "Speak clearly and naturally",
    instruction: "Listen to the sentence. Repeat it slowly, paying attention to word stress and clear sounds.",
    prompt: "Agriculture plays an important role in food security and rural development.",
    model: "Agriculture plays an important role in food security and rural development."
  },
  vocabulary: {
    type: "GRAMMAR & VOCABULARY", title: "Build a stronger sentence",
    instruction: "Read the sentence aloud. Notice the verb and how the words work together.",
    prompt: "Farmers adopt improved practices to conserve water and maintain soil health.",
    model: "Farmers adopt improved practices to conserve water and maintain soil health."
  },
  agriculture: {
    type: "ENGLISH FOR AGRICULTURE", title: "Explain an agricultural concept",
    instruction: "Practise explaining a familiar agricultural topic in two or three clear sentences.",
    prompt: "Crop rotation means growing different crops in sequence on the same field. It can improve soil health and help manage pests.",
    model: "Crop rotation means growing different crops in sequence on the same field. It can improve soil health and help manage pests."
  },
  career: {
    type: "ACADEMIC & CAREER SKILLS", title: "Prepare your interview introduction",
    instruction: "Practise a short response to the interview question: Tell me about yourself.",
    prompt: "I am a motivated student of agriculture with an interest in learning, teamwork and problem-solving. I enjoy applying knowledge to practical challenges.",
    model: "I am a motivated student of agriculture with an interest in learning, teamwork and problem-solving. I enjoy applying knowledge to practical challenges."
  }
};
let currentActivity = "speaking";

function renderActivity(key) {
  if (!activities[key]) return;
  window.dispatchEvent(new CustomEvent("lab:content", { detail: { module: key, content: activities[key].title } }));
  currentActivity = key;
  const activity = activities[key];
  const panel = $("#practicePanel");
  if (!panel) return;
  panel.innerHTML = `
    <div class="activity-meta"><span class="activity-type">${activity.type}</span><span class="level-pill">SELF-PACED</span></div>
    <h3>${activity.title}</h3>
    <p class="activity-instruction">${activity.instruction}</p>
    <div class="prompt-card"><span>YOUR PRACTICE PROMPT</span><p>“${activity.prompt}”</p></div>
    <div class="studio-actions"><button class="btn btn-teal" id="startSpeech" type="button">● Start speaking</button><button class="btn btn-light-outline" id="speakModel" type="button">▶ Hear the model</button></div>
    <div class="speech-output" id="speechOutput" aria-live="polite">Your spoken words or practice feedback will appear here.</div>
    <p class="privacy-note">Microphone access is used only when you choose Start speaking. This preview does not upload or save audio recordings.</p>`;
  $$(".studio-tab").forEach(button => {
    const selected = button.dataset.tab === key;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-selected", String(selected));
  });
  bindPracticeButtons();
}
$$(".studio-tab").forEach(button => button.addEventListener("click", () => renderActivity(button.dataset.tab)));
$$("[data-practice]").forEach(link => link.addEventListener("click", () => renderActivity(link.dataset.practice)));

// Tell the authenticated tracker which learning section is currently open.
$$ ("#learning, #practice, #word-of-day, #assessment, #progress").forEach(section => {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) window.dispatchEvent(new CustomEvent("lab:content", { detail: { module: section.id, content: section.querySelector("h2")?.textContent?.trim() || section.id } }));
  }, { threshold: 0.35 });
  observer.observe(section);
});

function speak(text, activity = currentActivity) {
  if (!("speechSynthesis" in window)) {
    const output = $("#speechOutput");
    if (output) output.textContent = "Text-to-speech is not supported in this browser. Try an updated version of Chrome or Edge.";
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-IN";
  utterance.rate = 0.88;
  window.speechSynthesis.speak(utterance);
  markPractice(activity);
}
function bindPracticeButtons() {
  $("#speakModel")?.addEventListener("click", () => speak(activities[currentActivity].model));
  $("#startSpeech")?.addEventListener("click", () => {
    const output = $("#speechOutput");
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      if (output) output.textContent = "Speech recognition is not available in this browser. Try the latest Chrome or Edge, or use Hear the model and practise aloud.";
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    if (output) output.textContent = "Listening… Please speak clearly.";
    recognition.onresult = event => {
      if (output) output.textContent = `You said: ${event.results[0][0].transcript}`;
      markPractice(currentActivity);
    };
    recognition.onerror = event => {
      if (output) output.textContent = `Microphone or speech-recognition issue: ${event.error}. Check microphone permission and try again.`;
    };
    recognition.onend = () => {
      if (output && output.textContent === "Listening… Please speak clearly.") output.textContent = "No speech detected. Please try again.";
    };
    try { recognition.start(); }
    catch { if (output) output.textContent = "Could not start the microphone. Check browser permissions and try again."; }
  });
}
bindPracticeButtons();

// Vocabulary spotlight
const vocabulary = [
  { word: "Sustainable", category: "AGRICULTURE · ADJECTIVE", pronunciation: "/səˈsteɪnəbəl/", definition: "Able to continue over time without exhausting natural resources or causing serious environmental damage.", example: "Sustainable farming helps protect soil, water and biodiversity." },
  { word: "Irrigation", category: "AGRICULTURE · NOUN", pronunciation: "/ˌɪrɪˈɡeɪʃən/", definition: "The artificial application of water to soil or land to support crop growth.", example: "Efficient irrigation can reduce water wastage in agriculture." },
  { word: "Resilience", category: "GENERAL · NOUN", pronunciation: "/rɪˈzɪliəns/", definition: "The ability to recover, adapt or continue despite difficulty or change.", example: "Climate-resilient crops can help farmers manage uncertain weather." },
  { word: "Innovation", category: "ACADEMIC · NOUN", pronunciation: "/ˌɪnəˈveɪʃən/", definition: "A new idea, method or product, or the process of introducing something new.", example: "Innovation in farm machinery can improve productivity." },
  { word: "Biodiversity", category: "ENVIRONMENT · NOUN", pronunciation: "/ˌbaɪoʊdaɪˈvɜːrsəti/", definition: "The variety of plant and animal life in a particular habitat or ecosystem.", example: "Biodiversity supports healthy and balanced ecosystems." }
];
let wordIndex = 0;
function renderWord() {
  const word = vocabulary[wordIndex];
  $("#wordCategory").textContent = word.category;
  $("#wordTitle").textContent = word.word;
  $("#wordPronunciation").textContent = word.pronunciation;
  $("#wordDefinition").textContent = word.definition;
  $("#wordExample").textContent = `Example: ${word.example}`;
}
$("#nextWord")?.addEventListener("click", () => { wordIndex = (wordIndex + 1) % vocabulary.length; renderWord(); });
$("#hearWord")?.addEventListener("click", () => speak(`${vocabulary[wordIndex].word}. ${vocabulary[wordIndex].definition}. ${vocabulary[wordIndex].example}`, "vocabulary"));

// Short formative quiz with immediate feedback
const questions = [
  { q: "Choose the correct sentence.", options: ["She go to college every day.", "She goes to college every day.", "She going to college every day."], answer: 1, explanation: "Use 'goes' with he, she or it in the simple present tense." },
  { q: "What is the closest meaning of 'sustainable'?", options: ["Able to continue over time", "Very expensive", "Difficult to understand"], answer: 0, explanation: "Sustainable describes something that can continue without exhausting resources." },
  { q: "Choose the correct article: '___ university'.", options: ["A university", "An university", "The university always"], answer: 0, explanation: "University begins with a /y/ consonant sound, so use 'a'." },
  { q: "Which word is related to efficient water management in farming?", options: ["Irrigation", "Navigation", "Celebration"], answer: 0, explanation: "Irrigation is the artificial application of water to crops or land." },
  { q: "Choose the most polite request.", options: ["Give me your notes.", "You must give notes.", "Could you please share your notes?"], answer: 2, explanation: "'Could you please…?' is a polite way to make a request." }
];
let questionIndex = 0;
let answers = [];
let selectedAnswer = null;
let quizFinished = false;
function renderQuestion() {
  quizFinished = false;
  const question = questions[questionIndex];
  $("#questionProgress").textContent = `QUESTION ${questionIndex + 1} OF ${questions.length}`;
  $("#quizProgressBar").style.width = `${((questionIndex + 1) / questions.length) * 100}%`;
  $("#questionText").textContent = question.q;
  $("#answerOptions").innerHTML = "";
  $("#feedback").textContent = "Select one answer to continue.";
  $("#nextQuestion").disabled = true;
  selectedAnswer = null;
  question.options.forEach((option, index) => {
    const button = document.createElement("button");
    button.className = "answer-option";
    button.type = "button";
    button.textContent = `${String.fromCharCode(65 + index)}. ${option}`;
    button.addEventListener("click", () => chooseAnswer(index));
    $("#answerOptions").appendChild(button);
  });
  $("#nextQuestion").textContent = questionIndex === questions.length - 1 ? "See my result →" : "Next question →";
}
function chooseAnswer(index) {
  if (selectedAnswer !== null) return;
  selectedAnswer = index;
  const question = questions[questionIndex];
  $$(".answer-option").forEach((button, buttonIndex) => {
    if (buttonIndex === question.answer) button.classList.add("correct");
    if (buttonIndex === index && index !== question.answer) button.classList.add("wrong");
  });
  answers.push(index === question.answer);
  $("#feedback").textContent = `${index === question.answer ? "Correct! " : "Not quite. "}${question.explanation}`;
  $("#nextQuestion").disabled = false;
}
$("#nextQuestion")?.addEventListener("click", () => {
  if (quizFinished) { questionIndex = 0; answers = []; renderQuestion(); return; }
  if (selectedAnswer === null) return;
  if (questionIndex < questions.length - 1) { questionIndex += 1; renderQuestion(); return; }
  quizFinished = true;
  const correctCount = answers.filter(Boolean).length;
  const score = Math.round(correctCount / questions.length * 100);
  const progress = getProgress();
  progress.quizzes.push({ date: new Date().toISOString(), score });
  progress.best = Math.max(progress.best, score);
  saveProgress(progress);
  renderProgress();
  $("#questionProgress").textContent = "ASSESSMENT COMPLETED";
  $("#quizProgressBar").style.width = "100%";
  $("#questionText").textContent = `You scored ${score}%`;
  $("#answerOptions").innerHTML = `<div class="prompt-card"><span>YOUR RESULT</span><p>${score >= 80 ? "Excellent work! Keep practising to maintain your progress." : score >= 60 ? "Good effort! Review the explanations and try again." : "Keep learning! Revisit the learning paths and take the quiz again."}</p></div>`;
  $("#feedback").textContent = `${correctCount} out of ${questions.length} answers correct.`;
  $("#nextQuestion").textContent = "Try again ↻";
  $("#nextQuestion").disabled = false;
});

$("#year").textContent = new Date().getFullYear();
renderProgress();
renderWord();
renderQuestion();

/* Supabase authentication is implemented separately in supabase-auth.js.
   Keep the Supabase publishable/anon key only in supabase-config.js; NEVER add a service-role key here.
   College-wide student progress and privileged actions require additional RLS policies/backend functions. */


// Three-question interactive daily challenge with instant explanations.
const quickCheckQuestions = [
  { q:"Choose the correct sentence.", options:["The farmer is sowed seeds.","The farmer sowed the seeds yesterday.","The farmer sow the seeds yesterday."], answer:1, explanation:"Correct: 'sowed' is the simple past form of 'sow'. Use it for a completed action in the past." },
  { q:"Choose the correct word: Farmers use ______ to supply water to crops.", options:["irrigation","conversation","celebration"], answer:0, explanation:"Irrigation is the artificial application of water to soil or crops." },
  { q:"Which is the most polite way to ask for clarification?", options:["Explain again now.","You are not clear.","Could you please explain that again?"], answer:2, explanation:"'Could you please…?' is a polite and respectful way to request clarification." }
];
let quickCheckIndex=0, quickCheckScore=0, quickCheckAnswered=false, quickCheckComplete=false;
function renderQuickCheck() {
  const question=quickCheckQuestions[quickCheckIndex], counter=$("#quickCheckCounter"), progress=$("#quickCheckProgress");
  const prompt=$("#quickCheckQuestion"), options=$("#quickCheckOptions"), feedback=$("#quickCheckFeedback"), next=$("#quickCheckNext");
  if(!question||!options||!next)return;
  quickCheckAnswered=false; quickCheckComplete=false;
  if(counter)counter.textContent=`QUESTION ${quickCheckIndex+1} OF ${quickCheckQuestions.length}`;
  if(progress)progress.style.width=`${((quickCheckIndex+1)/quickCheckQuestions.length)*100}%`;
  if(prompt)prompt.textContent=question.q;
  if(feedback){feedback.className="quick-check-feedback";feedback.textContent="Select an answer to see an explanation.";}
  next.disabled=true;next.textContent=quickCheckIndex===quickCheckQuestions.length-1?"See my result →":"Next question →";
  options.replaceChildren();
  question.options.forEach((option,index)=>{
    const button=document.createElement("button");button.type="button";button.className="quick-check-option";
    button.textContent=`${String.fromCharCode(65+index)}. ${option}`;
    button.addEventListener("click",()=>answerQuickCheck(index));options.appendChild(button);
  });
  const score=$("#quickCheckScore");if(score)score.textContent=`Score: ${quickCheckScore} / ${quickCheckQuestions.length}`;
}
function answerQuickCheck(index) {
  if(quickCheckAnswered||quickCheckComplete)return;
  quickCheckAnswered=true;const question=quickCheckQuestions[quickCheckIndex],correct=index===question.answer;
  if(correct)quickCheckScore++;
  $$(".quick-check-option").forEach((button,i)=>{button.disabled=true;if(i===question.answer)button.classList.add("correct");if(i===index&&!correct)button.classList.add("wrong");});
  const feedback=$("#quickCheckFeedback");
  if(feedback){feedback.className=`quick-check-feedback ${correct?"is-correct":"is-wrong"}`;feedback.textContent=`${correct?"Correct! ":"Not quite. "}${question.explanation}`;}
  const score=$("#quickCheckScore");if(score)score.textContent=`Score: ${quickCheckScore} / ${quickCheckQuestions.length}`;
  const next=$("#quickCheckNext");if(next)next.disabled=false;
  markPractice("quick-check");
}
$("#quickCheckNext")?.addEventListener("click",()=>{
  if(!quickCheckAnswered&&!quickCheckComplete)return;
  if(quickCheckIndex<quickCheckQuestions.length-1){quickCheckIndex++;renderQuickCheck();return;}
  if(!quickCheckComplete){
    quickCheckComplete=true;const percentage=Math.round(quickCheckScore/quickCheckQuestions.length*100);
    const counter=$("#quickCheckCounter"),progress=$("#quickCheckProgress"),prompt=$("#quickCheckQuestion"),options=$("#quickCheckOptions"),feedback=$("#quickCheckFeedback"),next=$("#quickCheckNext");
    if(counter)counter.textContent="CHALLENGE COMPLETED";if(progress)progress.style.width="100%";
    if(prompt)prompt.textContent=`Your score: ${quickCheckScore} out of ${quickCheckQuestions.length} (${percentage}%)`;
    if(options)options.innerHTML=`<div class="prompt-card"><span>YOUR RESULT</span><p>${percentage>=80?"Excellent work! Keep practising and challenge yourself again.":percentage>=60?"Good effort! Review the explanations and try again.":"Keep learning. Practise a little every day and try again."}</p></div>`;
    if(feedback){feedback.className="quick-check-feedback is-correct";feedback.textContent="You have completed today's three-question challenge.";}
    if(next){next.disabled=false;next.textContent="Try again ↻";}
    const data=getProgress();data.quizzes.push({date:new Date().toISOString(),score:percentage,type:"three-question-challenge"});data.best=Math.max(data.best||0,percentage);saveProgress(data);renderProgress();return;
  }
  quickCheckIndex=0;quickCheckScore=0;quickCheckComplete=false;renderQuickCheck();
});
$$('#quick-resources [data-practice]').forEach(link=>link.addEventListener("click",()=>{
  const key=link.dataset.practice;if(activities[key])renderActivity(key);
}));
renderQuickCheck();
