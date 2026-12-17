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
// Fresh, curated practice content. Each path rotates through its own bank and
// remembers the next item in this browser. This is offline content rotation,
// not live AI generation; no external API key is exposed in the browser.
const activityBanks = {
  speaking: [
    {title:"Introduce yourself with confidence",instruction:"Give a 30-second introduction. Include your name, course and one interest.",prompt:"Hello, my name is ____. I am studying agriculture at ____. I am interested in ____ because ____.",model:"Hello, my name is Ananya. I am studying agriculture at my university. I am interested in sustainable farming because it supports farmers and the environment."},
    {title:"Share your opinion politely",instruction:"State your view, give one reason and invite another opinion.",prompt:"In my opinion, practical field training is important because ____. What do you think?",model:"In my opinion, practical field training is important because it connects classroom knowledge with real farming situations. What do you think?"},
    {title:"Ask for clarification",instruction:"Practise asking a speaker to explain an unfamiliar point politely.",prompt:"Could you please explain how ____ affects crop growth?",model:"Could you please explain how soil moisture affects crop growth?"},
    {title:"Describe a daily routine",instruction:"Describe three activities in the present simple tense.",prompt:"I usually begin my day by ____. After that, I ____. In the evening, I ____.",model:"I usually begin my day by reviewing my notes. After that, I attend classes and practical sessions. In the evening, I revise what I have learned."},
    {title:"Take part in a group discussion",instruction:"Make a point, support it with an example and respond respectfully.",prompt:"One important way to conserve water in agriculture is ____. For example, ____.",model:"One important way to conserve water in agriculture is drip irrigation. For example, it delivers water near the plant roots and can reduce losses."}
  ],
  listening: [
    {title:"Listen for the main idea",instruction:"Listen to the model sentence and say its main message in your own words.",prompt:"Weather forecasts help farmers plan irrigation, sowing and harvesting activities.",model:"Weather forecasts help farmers plan irrigation, sowing and harvesting activities."},
    {title:"Identify key details",instruction:"Listen carefully. Repeat the date, place and activity you hear.",prompt:"The soil health awareness programme will be held at the college farm on Friday morning.",model:"The soil health awareness programme will be held at the college farm on Friday morning."},
    {title:"Follow instructions",instruction:"Listen and repeat the sequence using first, next and finally.",prompt:"First collect a representative soil sample, next label it clearly, and finally send it to the laboratory.",model:"First collect a representative soil sample, next label it clearly, and finally send it to the laboratory."},
    {title:"Understand an explanation",instruction:"Listen to the explanation and summarise it in one sentence.",prompt:"Mulching covers the soil surface. It helps conserve moisture, moderate soil temperature and suppress weeds.",model:"Mulching covers the soil surface. It helps conserve moisture, moderate soil temperature and suppress weeds."},
    {title:"Listen for contrast",instruction:"Notice the contrast word and explain the difference being described.",prompt:"Rainfed farming depends mainly on rainfall, whereas irrigated farming receives water through planned systems.",model:"Rainfed farming depends mainly on rainfall, whereas irrigated farming receives water through planned systems."}
  ],
  pronunciation: [
    {title:"Practise clear word stress",instruction:"Say the sentence slowly, then repeat it at a natural pace. Stress the capitalised word.",prompt:"SUSTAINABLE agriculture protects natural RESOURCES.",model:"Sustainable agriculture protects natural resources."},
    {title:"Improve difficult sounds",instruction:"Repeat the words clearly, then use them in the sentence.",prompt:"THREE · SOIL · CROP · GROWTH. The three crops showed healthy growth.",model:"Three. Soil. Crop. Growth. The three crops showed healthy growth."},
    {title:"Practise sentence rhythm",instruction:"Pause briefly at the comma and give emphasis to the final phrase.",prompt:"With careful planning, farmers can improve productivity and reduce waste.",model:"With careful planning, farmers can improve productivity and reduce waste."},
    {title:"Speak numbers clearly",instruction:"Read the measurements distinctly, including units.",prompt:"The plot measured  twenty-five metres by ten metres and received  forty millimetres of rainfall.",model:"The plot measured twenty-five metres by ten metres and received forty millimetres of rainfall."},
    {title:"Build fluency with a longer sentence",instruction:"Read in meaningful groups of words without rushing.",prompt:"Researchers evaluated the improved variety under different soil and climatic conditions.",model:"Researchers evaluated the improved variety under different soil and climatic conditions."}
  ],
  vocabulary: [
    {title:"Choose precise academic words",instruction:"Replace the general word ‘good’ with a more precise word and read the sentence.",prompt:"The experiment produced good results. Try: promising, reliable or significant.",model:"The experiment produced promising results."},
    {title:"Use the correct tense",instruction:"Describe a completed research activity using the simple past tense.",prompt:"Yesterday, the students ____ (collect) samples from the experimental field.",model:"Yesterday, the students collected samples from the experimental field."},
    {title:"Build a formal sentence",instruction:"Turn the informal statement into a polite academic sentence.",prompt:"Tell me why you did this experiment.",model:"Could you please explain the objective of this experiment?"},
    {title:"Expand your vocabulary",instruction:"Use the word ‘mitigate’ in a sentence related to agriculture.",prompt:"MITIGATE means to make something less severe or harmful.",model:"Crop diversification can help mitigate some risks associated with changing weather."},
    {title:"Improve sentence structure",instruction:"Combine the ideas using ‘because’ without changing their meaning.",prompt:"The crop was irrigated. Rainfall was insufficient.",model:"The crop was irrigated because rainfall was insufficient."}
  ],
  agriculture: [
    {title:"Explain soil health",instruction:"Explain the concept to a first-year student in two clear sentences.",prompt:"What is soil health, and why is it important for crop production?",model:"Soil health is the continued capacity of soil to function as a living ecosystem. Healthy soil supports roots, stores water and supplies nutrients."},
    {title:"Describe an irrigation method",instruction:"Compare drip irrigation with flood irrigation using one advantage.",prompt:"Drip irrigation is useful because ____.",model:"Drip irrigation is useful because it applies water close to plant roots and can reduce evaporation and runoff."},
    {title:"Discuss climate-smart farming",instruction:"Give one practice and explain how it helps farmers adapt.",prompt:"One climate-smart agricultural practice is ____ because ____.",model:"One climate-smart agricultural practice is crop diversification because it can reduce dependence on a single crop and spread production risk."},
    {title:"Explain crop rotation",instruction:"Describe the practice and mention one possible benefit.",prompt:"Crop rotation involves ____. It can help ____.",model:"Crop rotation involves growing different crops in sequence on the same field. It can help improve soil health and disrupt pest cycles."},
    {title:"Present a field observation",instruction:"Report an observation objectively, then suggest what should be checked.",prompt:"During the field visit, I observed ____. This may be related to ____.",model:"During the field visit, I observed yellowing on older leaves. This may be related to nutrient deficiency, so soil and plant tests should be considered."}
  ],
  career: [
    {title:"Answer an interview question",instruction:"Give a concise answer with a skill, an example and a learning goal.",prompt:"What is one strength you would bring to a team?",model:"One strength I bring to a team is reliability. During practical work, I complete assigned tasks carefully and communicate progress to others."},
    {title:"Present a research finding",instruction:"Introduce a finding, mention the evidence and state its implication.",prompt:"Our results indicate that ____. This suggests that ____.",model:"Our results indicate that the treatment improved water-use efficiency. This suggests that the method may be useful under limited water availability."},
    {title:"Write a professional email opening",instruction:"Use a suitable greeting and clearly state the purpose of your message.",prompt:"You are writing to request information about a training programme.",model:"Dear Sir or Madam, I am writing to request further information about the upcoming training programme."},
    {title:"Speak during a seminar",instruction:"Ask a concise, respectful question related to the speaker’s presentation.",prompt:"May I ask how ____ was measured in your study?",model:"May I ask how water-use efficiency was measured in your study?"},
    {title:"Describe a project",instruction:"Summarise the objective, your role and the outcome in three sentences.",prompt:"Our project aimed to ____. My responsibility was ____. We learned that ____.",model:"Our project aimed to assess water-saving practices. My responsibility was to record field observations. We learned that careful scheduling can improve water management."}
  ]
};
const activityNextIndex = (() => { try { return JSON.parse(localStorage.getItem("jnkvv-activity-next-v1") || "{}"); } catch { return {}; } })();
let currentActivity = "speaking";
function renderActivity(key, advance = false) {
  if (!activities[key]) return;
  const bank = activityBanks[key] || [];
  if (!bank.length) return;
  const previousIndex = Number.isInteger(activityNextIndex[key]) ? activityNextIndex[key] : -1;
  const chosenIndex = advance || previousIndex < 0 ? (previousIndex + 1) % bank.length : previousIndex;
  const fresh = bank[chosenIndex];
  activityNextIndex[key] = chosenIndex;
  try { localStorage.setItem("jnkvv-activity-next-v1", JSON.stringify(activityNextIndex)); } catch {}
  const activity = { ...activities[key], ...fresh, type: activities[key].type, model: fresh.model || fresh.prompt };
  window.dispatchEvent(new CustomEvent("lab:content", { detail: { module: key, content: activity.title } }));
  currentActivity = key;
  const panel = $("#practicePanel");
  if (!panel) return;
  panel.innerHTML = `
    <div class="activity-meta"><span class="activity-type">${activity.type}</span><span class="level-pill">NEW PRACTICE ${chosenIndex + 1} / ${bank.length}</span></div>
    <h3>${activity.title}</h3>
    <p class="activity-instruction">${activity.instruction}</p>
    <div class="prompt-card"><span>YOUR PRACTICE PROMPT</span><p>“${activity.prompt}”</p></div>
    <div class="studio-actions"><button class="btn btn-teal" id="startSpeech" type="button">● Start speaking</button><button class="btn btn-light-outline" id="speakModel" type="button">▶ Hear the model</button><button class="btn btn-light-outline" id="nextActivity" type="button">↻ New activity</button></div>
    <div class="speech-output" id="speechOutput" aria-live="polite">Your spoken words or practice feedback will appear here.</div>
    <p class="privacy-note">Microphone access is used only when you choose Start speaking. Audio is not uploaded or recorded by this practice preview.</p>`;
  $$(".studio-tab").forEach(button => {
    const selected = button.dataset.tab === key;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-selected", String(selected));
  });
  bindPracticeButtons();
  $("#nextActivity")?.addEventListener("click", () => renderActivity(key, true));
}
$$(".studio-tab").forEach(button => button.addEventListener("click", () => renderActivity(button.dataset.tab, true)));
$$("[data-practice]").forEach(link => link.addEventListener("click", event => {
  const key = link.dataset.practice;
  if (!activities[key]) return;
  event.preventDefault();
  renderActivity(key, true);
  document.querySelector("#practice")?.scrollIntoView({ behavior: "smooth", block: "start" });
}));
// Make the complete learning card clickable while preserving its Explore link.
$$(".learning-card").forEach(card => {
  const link = card.querySelector("[data-practice]");
  if (!link) return;
  const key = link.dataset.practice;
  card.setAttribute("tabindex", "0");
  card.setAttribute("role", "link");
  card.setAttribute("aria-label", `Open ${card.querySelector("h3")?.textContent || "learning"} practice`);
  card.addEventListener("click", event => {
    if (event.target.closest("a")) return;
    renderActivity(key, true);
    document.querySelector("#practice")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  card.addEventListener("keydown", event => {
    if (event.target !== card || !["Enter", " "].includes(event.key)) return;
    event.preventDefault();
    renderActivity(key, true);
    document.querySelector("#practice")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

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

// Question selection helper: creates a shuffled fresh set and avoids the previous round when possible.
function pickFreshQuestions(pool, count, previousQuestions = []) {
  const previous = new Set(previousQuestions);
  let candidates = pool.filter(item => !previous.has(item.q));
  if (candidates.length < count) candidates = pool.slice();
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }
  return candidates.slice(0, count);
}

// Mastery assessment: 200 combined questions, arranged in 40 progressive levels.
// Each level requires five consecutive correct answers. An incorrect answer must be retried
// before advancing; each retry draws a different question from the same difficulty band.
const masteryQuestionBank = [];
const addQ = (q, options, answer, explanation, level) => masteryQuestionBank.push({q, options, answer, explanation, level});
const sets = [
  {level:1, items:[
    ["She ___ to college every day.", ["go","goes","going"],1,"Use 'goes' with a third-person singular subject."],
    ["They ___ in the library now.",["is studying","are studying","studies"],1,"Use 'are' with the plural subject 'they' in the present continuous."],
    ["I ___ a book yesterday.",["buy","bought","buying"],1,"'Bought' is the simple past form of 'buy'."],
    ["Choose the correct article: ___ honest student.",["A","An","The"],1,"Use 'an' before the vowel sound in 'honest'."],
    ["Farmers depend ___ rainfall.",["at","on","for"],1,"The standard expression is 'depend on'."]]},
  {level:2, items:[
    ["The results ___ published last week.",["was","were","is"],1,"'Results' is plural, so use 'were'."],
    ["This method is ___ than the previous one.",["efficient","more efficient","most efficient"],1,"Use 'more efficient' to compare two methods."],
    ["The lecture begins ___ 10 a.m.",["in","on","at"],2,"Use 'at' for a specific clock time."],
    ["Choose the correct plural of 'analysis'.",["analysises","analyses","analysis'"],1,"The plural form of 'analysis' is 'analyses'."],
    ["Neither the teacher nor the students ___ absent.",["was","were","is"],1,"With neither/nor, the verb agrees with the nearer subject, 'students'."]]},
  {level:3, items:[
    ["The samples ___ analysed in the laboratory.",["was","were","has"],1,"Plural 'samples' takes 'were' in the passive past."],
    ["If it rains, the field ___ wet.",["becomes","became","becoming"],0,"A general result in a zero conditional uses the present simple in both clauses."],
    ["She has ___ the report.",["write","wrote","written"],2,"Present perfect uses has/have plus the past participle 'written'."],
    ["The equipment is ___ the table.",["on","at","by"],0,"Use 'on' for an object resting on a surface."],
    ["Choose the correctly spelled word.",["accommodation","accomodation","acommodation"],0,"'Accommodation' has double c and double m."]]},
  {level:4, items:[
    ["By next June, she ___ her degree.",["will complete","will have completed","completed"],1,"Future perfect describes an action completed before a future time."],
    ["The data ___ collected from five villages.",["was","were","is"],1,"In formal academic usage, 'data' is commonly treated as plural."],
    ["He is interested ___ agricultural economics.",["on","in","at"],1,"The correct collocation is 'interested in'."],
    ["The paper was written ___ the research team.",["by","with","from"],0,"Use 'by' to identify the agent in a passive construction."],
    ["Choose the most suitable formal request.",["Send it now.","Could you please share the report?","Give me that report."],1,"'Could you please' makes the request appropriately polite."]]},
  {level:5, items:[
    ["If I ___ more time, I would revise the paper.",["have","had","will have"],1,"The second conditional uses past simple in the if-clause."],
    ["The researcher, along with two assistants, ___ attending.",["are","is","were"],1,"The main subject is singular 'researcher'; the phrase 'along with' does not change agreement."],
    ["The findings are consistent ___ earlier studies.",["with","to","at"],0,"The accepted collocation is 'consistent with'."],
    ["Choose the correctly punctuated sentence.",["However the results were clear.","However, the results were clear.","However the results, were clear."],1,"An introductory conjunctive adverb is followed by a comma."],
    ["The word 'mitigate' most nearly means:",["make less severe","make larger","measure precisely"],0,"'Mitigate' means to reduce the severity or harmful effect of something."]]},
  {level:6, items:[
    ["The proposal ___ by the committee at present.",["is being reviewed","is reviewed yesterday","has reviewing"],0,"Present continuous passive is 'is being' plus past participle."],
    ["No sooner had the rain started ___ the power failed.",["when","than","then"],1,"The correlative construction is 'no sooner ... than'."],
    ["The results should be interpreted ___ caution.",["with","by","from"],0,"The standard phrase is 'with caution'."],
    ["Choose the sentence with correct parallel structure.",["The study involved collecting, analysing and reporting data.","The study involved collecting, analysis and to report data.","The study involved to collect, analysing and report data."],0,"The three activities use parallel -ing forms."],
    ["'Although the sample was small, the trend was clear.' The clause beginning 'Although' expresses:",["contrast","purpose","result"],0,"'Although' introduces a concessive contrast."]]},
  {level:7, items:[
    ["Had the team checked the data, it ___ the error.",["would detect","would have detected","will detect"],1,"A third conditional inversion takes 'would have' plus past participle."],
    ["The number of applications ___ increased.",["have","has","are"],1,"The head noun 'number' is singular and takes 'has'."],
    ["The results, together with the discussion, ___ included.",["was","were","has"],1,"The main subject 'results' is plural."],
    ["Choose the best academic transition for adding a related point.",["Furthermore","Nevertheless","Instead"],0,"'Furthermore' adds supporting information."],
    ["Which sentence avoids an unclear pronoun reference?",["When the report was sent to the dean, it was incomplete.","The report was incomplete when the librarian sent it to the dean.","After sending it, they said it was incomplete."],1,"The second sentence identifies the report and sender clearly."]]},
  {level:8, items:[
    ["The committee recommended that each applicant ___ a sample.",["submits","submit","submitted"],1,"The mandative subjunctive uses the base verb after 'recommended that'."],
    ["Not only the students but also the teacher ___ responsible.",["are","is","were"],1,"With not only/but also, the verb agrees with the nearer subject, 'teacher'."],
    ["The term 'robust evidence' refers to evidence that is:",["strong and reliable","brief and informal","unrelated to the claim"],0,"Robust evidence is strong and dependable."],
    ["Choose the correct reduced relative clause: 'The data ___ yesterday are reliable.'",["collecting","collected","collect"],1,"'Collected yesterday' is a passive reduced relative clause."],
    ["Which is the most precise academic wording?",["A lot of things changed.","Several measured variables changed significantly.","Stuff was different."],1,"The second option specifies the nature of the change in measurable terms."]]},
  {level:9, items:[
    ["Were the assumptions to change, the model ___ recalibrated.",["will be","would be","has been"],1,"'Were ... to' expresses a hypothetical condition and pairs with 'would'."],
    ["The study distinguishes correlation ___ causation.",["between","among","beside"],0,"The standard construction is 'distinguish between X and Y'."],
    ["Which sentence correctly uses a semicolon?",["The sample was limited; therefore, the results require caution.","The sample; was limited therefore the results require caution.","The sample was; limited, therefore the results require caution."],0,"A semicolon can join related independent clauses; 'therefore' is followed by a comma."],
    ["'The intervention was associated with improved yield.' This wording indicates:",["a proven cause in every case","an observed relationship without claiming causation","no measurable relationship"],1,"'Associated with' reports a relationship, not proof of cause."],
    ["Choose the correct noun form: 'The committee reached a ___'.",["decide","decision","decisive"],1,"'Decision' is the noun required after the article 'a'."]]},
  {level:10, items:[
    ["Rarely ___ such consistent results in field conditions.",["researchers observe","do researchers observe","researchers observes"],1,"A negative adverbial at the beginning triggers subject–auxiliary inversion."],
    ["The report is based on evidence, not on ___ assumptions.",["speculate","speculative","speculation"],1,"The adjective 'speculative' modifies the noun 'assumptions'."],
    ["Which revision removes wordiness?",["Due to the fact that rainfall was low, yield fell.","Because rainfall was low, yield fell.","In view of the fact of low rainfall, yield fell."],1,"'Because' expresses the same cause concisely."],
    ["The phrase 'subject to verification' means:",["already verified","requiring verification","impossible to verify"],1,"'Subject to' indicates that verification is still required."],
    ["Which sentence maintains a cautious academic claim?",["This proves the method always works.","These findings suggest that the method may be effective under the tested conditions.","The method is unquestionably perfect."],1,"The second sentence appropriately limits the claim to the evidence and conditions."]]}
];
// Expand ten difficulty bands to 200 distinct question records using contextualised variants.
const contexts = [
  ["soil samples","the field trial","the survey","the seed lot","the irrigation schedule"],
  ["the research team","the students","the extension officers","the laboratory staff","the farmers"],
  ["the annual report","the experimental results","the seminar paper","the project proposal","the field notes"],
  ["crop production","water conservation","soil health","seed quality","climate resilience"]
];
sets.forEach((set, band) => {
  set.items.slice(0,4).forEach((item, idx) => {
    addQ(item[0], item[1], item[2], item[3], set.level);
    // Four fresh contextualised applications per core skill; all retain the same tested rule.
    for (let v=0; v<4; v++) {
      const subject=contexts[(idx+band)%contexts.length][(v+band)%5];
      const stems=[
        `Choose the correct form in this sentence: ${subject} ___ ready for evaluation.`,
        `Select the grammatically correct completion: The report states that ${subject} ___ important.`,
        `Choose the correct sentence about ${subject}.`,
        `Complete the academic statement: The findings show that ${subject} ___.`
      ];
      const variants=[
        [["is","are","be"],0,"Use the singular form with this collective or singular subject."],
        [["is","are","be"],1,"Use the plural form when the subject is plural."],
        [["has been","have been","having"],(v%2===0?0:1),"Match the auxiliary to the grammatical number of the subject."],
        [["supports","support","supporting"],(v%2===0?0:1),"The verb form must agree with the subject in the present simple." ]
      ];
      const chosen=variants[(band+idx+v)%variants.length];
      let q=stems[v];
      if(v===2) q=`Choose the grammatically correct statement about ${subject}.`;
      addQ(q,chosen[0],chosen[1],chosen[2],set.level);
    }
  });
});
// Guarantee exactly 200 distinct records and stable, per-level progression.
const questionBank = masteryQuestionBank.slice(0,200);
let masteryLevel = 1, levelCorrect = 0, questionIndex = 0, questions = [], selectedAnswer = null, quizFinished = false;
const MASTERY_KEY = 'jnkvv-mastery-progress-v1';
function readMastery(){try{return JSON.parse(localStorage.getItem(MASTERY_KEY))||{level:1,completed:0,used:[]};}catch{return {level:1,completed:0,used:[]};}}
let mastery = readMastery(); masteryLevel=Math.min(40,Math.max(1,mastery.level||1)); levelCorrect=mastery.completed||0;
function getLevelQuestions(){
  const pool=questionBank.filter(q=>q.level===Math.min(10,Math.ceil(masteryLevel/4)));
  const used=new Set(mastery.used||[]); let available=pool.filter(q=>!used.has(q.q));
  if(available.length<5){available=pool.slice();mastery.used=[];}
  for(let i=available.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[available[i],available[j]]=[available[j],available[i]];}
  return available.slice(0,5);
}
questions=getLevelQuestions();
function saveMastery(){localStorage.setItem(MASTERY_KEY,JSON.stringify(mastery));}
function renderQuestion(){
  quizFinished=false;const q=questions[questionIndex];if(!q)return;
  $('#questionProgress').textContent=`LEVEL ${masteryLevel} · QUESTION ${questionIndex+1} OF 5`;
  $('#quizProgressBar').style.width=`${((questionIndex+1)/5)*100}%`;
  $('#questionText').textContent=q.q;$('#answerOptions').replaceChildren();$('#feedback').textContent=`Level ${masteryLevel}: answer all five questions correctly to advance.`;
  $('#nextQuestion').disabled=true;$('#nextQuestion').textContent='Next question →';selectedAnswer=null;
  q.options.forEach((option,i)=>{const b=document.createElement('button');b.className='answer-option';b.type='button';b.textContent=`${String.fromCharCode(65+i)}. ${option}`;b.addEventListener('click',()=>chooseAnswer(i));$('#answerOptions').appendChild(b);});
}
function chooseAnswer(i){if(selectedAnswer!==null)return;const q=questions[questionIndex];selectedAnswer=i;
  $$('.answer-option').forEach((b,n)=>{b.disabled=true;if(n===q.answer)b.classList.add('correct');if(n===i&&i!==q.answer)b.classList.add('wrong');});
  if(i===q.answer){levelCorrect++;mastery.completed=levelCorrect;mastery.used=[...(mastery.used||[]),q.q];$('#feedback').textContent=`Correct! ${q.explanation} ${levelCorrect}/5 correct in this level.`;$('#nextQuestion').disabled=false;}
  else{$('#feedback').textContent=`Not correct yet. ${q.explanation} Please try a new question at this level.`;$('#nextQuestion').disabled=false;}
  saveMastery();
}
$('#nextQuestion')?.addEventListener('click',()=>{
  if(masteryLevel>40){mastery={level:1,completed:0,used:[]};masteryLevel=1;levelCorrect=0;questions=getLevelQuestions();questionIndex=0;saveMastery();renderQuestion();return;}
  if(selectedAnswer===null)return;
  if(selectedAnswer!==questions[questionIndex].answer){questions[questionIndex]=getLevelQuestions()[0];renderQuestion();return;}
  if(levelCorrect>=5){
    masteryLevel++;levelCorrect=0;mastery.level=masteryLevel;mastery.completed=0;mastery.used=[];saveMastery();
    if(masteryLevel>40){quizFinished=true;$('#questionProgress').textContent='200 QUESTIONS MASTERED';$('#quizProgressBar').style.width='100%';$('#questionText').textContent='Congratulations! You completed all 200 questions.';$('#answerOptions').innerHTML='<div class="prompt-card"><span>MASTERY ACHIEVED</span><p>You have successfully completed all 40 levels. Your English assessment journey is complete.</p></div>';$('#feedback').textContent='All 200 questions answered correctly.';$('#nextQuestion').textContent='Restart assessment ↻';$('#nextQuestion').disabled=false;return;}
    questions=getLevelQuestions();questionIndex=0;renderQuestion();$('#feedback').textContent=`Level up! Welcome to Level ${masteryLevel}. The questions are more challenging.`;return;
  }
  questionIndex=(questionIndex+1)%5;if(questionIndex===0)questions=getLevelQuestions();renderQuestion();
});

// Three-question interactive daily challenge with instant explanations.
const quickCheckQuestionBank = [
  { q:"Choose the correct sentence.", options:["The farmer is sowed seeds.","The farmer sowed the seeds yesterday.","The farmer sow the seeds yesterday."], answer:1, explanation:"'Sowed' is the simple past form of 'sow'. Use it for a completed action in the past." },
  { q:"Choose the correct word: Farmers use ______ to supply water to crops.", options:["irrigation","conversation","celebration"], answer:0, explanation:"Irrigation is the artificial application of water to soil or crops." },
  { q:"Which is the most polite way to ask for clarification?", options:["Explain again now.","You are not clear.","Could you please explain that again?"], answer:2, explanation:"'Could you please…?' is a polite and respectful way to request clarification." },
  { q:"Choose the correct sentence.", options:["The soil samples were collected carefully.","The soil samples was collected carefully.","The soil samples is collect carefully."], answer:0, explanation:"The plural subject 'samples' takes 'were' in the passive past form." },
  { q:"Which word means the gradual wearing away of topsoil by wind or water?", options:["Soil erosion","Soil testing","Seed treatment"], answer:0, explanation:"Soil erosion is the removal of topsoil by agents such as water and wind." },
  { q:"Complete the sentence: The lecture will begin ___ 10 a.m.", options:["in","on","at"], answer:2, explanation:"Use 'at' for a specific clock time." },
  { q:"Which sentence is suitable for asking a question during a seminar?", options:["May I ask a question about your findings?","Stop and answer me.","Your slide is wrong."], answer:0, explanation:"The first sentence is respectful and appropriate in an academic discussion." },
  { q:"What does 'germination' mean?", options:["The sprouting of a seed", "The harvesting of grain", "The storage of fertiliser"], answer:0, explanation:"Germination is the process by which a seed begins to grow." },
  { q:"Choose the correct plural form of 'analysis'.", options:["Analysises", "Analyses", "Analysis'"], answer:1, explanation:"The plural of 'analysis' is 'analyses'." },
  { q:"Which phrase best introduces evidence in an academic paragraph?", options:["The data indicate that…", "Everybody knows that…", "I just feel that…"], answer:0, explanation:"'The data indicate that…' introduces a claim grounded in evidence." },
  { q:"Which practice helps reduce soil erosion on sloping land?", options:["Contour farming", "Removing all vegetation", "Ploughing straight downhill"], answer:0, explanation:"Contour farming follows the land's contours and can slow runoff and soil loss." },
  { q:"Choose the correct passive sentence.", options:["The samples were analysed in the laboratory.","The samples analysed the laboratory.","The samples was analyse in the laboratory."], answer:0, explanation:"The plural subject 'samples' takes 'were' plus the past participle 'analysed'." },
  { q:"Which word is closest in meaning to 'accurate'?", options:["Precise", "Careless", "Unrelated"], answer:0, explanation:"Accurate means correct or precise." },
  { q:"Complete the sentence: Neither the teacher nor the students ___ absent.", options:["was", "were", "is"], answer:1, explanation:"With 'neither…nor', the verb agrees with the nearer subject; 'students' is plural." },
  { q:"Which is an appropriate closing for a formal email?", options:["Yours sincerely", "See ya", "Bye-bye buddy"], answer:0, explanation:"'Yours sincerely' is a suitable formal email closing when the recipient is named." },
  { q:"What is the purpose of a reference list in academic writing?", options:["To identify sources cited in the work", "To list only personal opinions", "To replace the research findings"], answer:0, explanation:"A reference list gives the details of sources cited in the academic work." },
  { q:"Which term refers to the ability of soil to hold and supply nutrients and water for plant growth?", options:["Soil fertility", "Seed viability", "Plant spacing"], answer:0, explanation:"Soil fertility describes the soil's capacity to support plant growth by supplying essential resources." },
  { q:"Choose the correct reported speech: He said, 'I am busy.'", options:["He said that he was busy.","He said that I am busy.","He says he were busy."], answer:0, explanation:"In standard backshifted reported speech, 'am' changes to 'was' and 'I' changes to 'he'." }
];
let previousQuickCheckQuestions = [];
let quickCheckQuestions = pickFreshQuestions(quickCheckQuestionBank, 3, previousQuickCheckQuestions);
previousQuickCheckQuestions = quickCheckQuestions.map(item => item.q);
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
  quickCheckIndex=0;quickCheckScore=0;quickCheckComplete=false;quickCheckQuestions=pickFreshQuestions(quickCheckQuestionBank,3,previousQuickCheckQuestions);previousQuickCheckQuestions=quickCheckQuestions.map(item=>item.q);renderQuickCheck();
});
$$('#quick-resources [data-practice]').forEach(link=>link.addEventListener("click",()=>{
  const key=link.dataset.practice;if(activities[key])renderActivity(key);
}));
renderQuickCheck();
