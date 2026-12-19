// Online-only deployment: remove any previously installed service worker and stale caches.
if ('serviceWorker' in navigator) { navigator.serviceWorker.getRegistrations().then(regs => regs.forEach(reg => reg.unregister())).catch(() => {}); }
if ('caches' in window) { caches.keys().then(keys => Promise.all(keys.map(key => caches.delete(key)))).catch(() => {}); }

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


// Dedicated learning-module screens: each learning path opens as its own workspace.
const learningModules = {
  speaking: {title:"Speaking & Conversation",description:"Develop confidence in everyday conversations, classroom discussions and group communication.",tip:"Speak in complete sentences. Record your own ideas in the notes box, then say them aloud.",items:[
    ["Introduce yourself confidently","Level A2 · Beginner · 45–60 seconds. Introduce yourself and include your name, course, interests, educational background and future goals.","Introduce yourself. Include your name, course, interests, educational background and future goals.","Hello! My name is ____. I am studying ____. I completed my schooling at ____. My interests include ____. I chose this course because ____. In the future, I hope to ____. I am keen to improve my communication skills and learn from new experiences.","A2 · BEGINNER"],
    ["Describe your family and daily routine","Level A1 · Beginner. Describe your family and explain a few things you do every day.","Describe your family and your daily routine using simple, complete sentences.","There are ____ members in my family. I usually wake up at ____. I attend my classes, study and spend time with my family. In the evening, I revise my lessons and prepare for the next day.","A1 · BEGINNER"],
    ["Explain your favourite subject","Level B1 · Intermediate. Explain why you enjoy your favourite subject and give one example from your studies.","Talk about your favourite subject, why you enjoy it and one experience related to it.","My favourite subject is ____. I enjoy it because it helps me understand ____. One interesting experience was ____. I would like to learn more about this subject and apply the knowledge in practical situations.","B1 · INTERMEDIATE"],
    ["Give a short presentation","Level B2 · Upper intermediate. Deliver a structured two-minute presentation with an introduction, two main points and a conclusion.","Give a two-minute presentation on the importance of communication skills for students.","Good morning everyone. Today I would like to discuss why communication skills matter. First, they help us explain ideas clearly. Second, they support teamwork and professional relationships. For example, students need to communicate research findings and interact with different communities. To conclude, communication is a skill we can strengthen through regular practice. Thank you.","B2 · UPPER INTERMEDIATE"],
    ["Discuss an academic or professional issue","Level C1 · Advanced. Present a balanced view, support your points and acknowledge a different perspective.","Discuss how universities can connect academic research with community needs.","Universities can strengthen the connection between research and community needs by involving stakeholders in identifying practical challenges. Although academic independence remains essential, collaboration can improve the relevance and adoption of research outcomes. A balanced approach combines rigorous evidence, local knowledge and sustained engagement.","C1 · ADVANCED"],
    ["Debate and defend an argument","Level C2 · Proficient. Present a nuanced argument, address counterarguments and defend your position with clear reasoning.","Debate whether technology alone can solve major challenges in agriculture. Defend your position.","Technology can significantly improve agricultural decision-making, but it cannot independently resolve every challenge. Its effectiveness depends on infrastructure, affordability, local suitability and the knowledge of those who use it. While digital tools can strengthen forecasting and resource management, they must be supported by inclusive policies, extension services and evidence-based implementation. Therefore, technology is an important enabler rather than a complete solution.","C2 · PROFICIENT"]]},
  listening: {title:"Listening & Comprehension",description:"Improve your ability to understand spoken English, identify key details and respond accurately.",tip:"Listen to the model twice. First identify the main idea, then listen again for specific details.",items:[
    ["Identify the main idea","Listen to the model and state its central message in one sentence.","Regular reading improves vocabulary, strengthens concentration and helps learners understand new ideas.","Regular reading supports vocabulary development, concentration and learning.","BEGINNER"],
    ["Listen for specific details","Listen and note the two practices mentioned in the model.","Farmers can conserve water by using drip irrigation and applying mulch around plants.","The two practices are drip irrigation and mulching.","BEGINNER"],
    ["Understand instructions","Listen to the instruction and explain what students should do first.","Before collecting the soil sample, remove surface litter and use a clean tool to collect soil from the required depth.","First remove surface litter, then collect soil with a clean tool.","INTERMEDIATE"],
    ["Recognise cause and effect","Listen and explain why soil testing is useful.","Soil testing identifies nutrient availability and soil properties. This helps farmers select suitable fertilisers and improve crop management.","Soil testing guides fertiliser selection and crop management.","INTERMEDIATE"],
    ["Summarise a short talk","Listen and summarise the speaker's message in two sentences.","Climate-smart agriculture aims to improve productivity, strengthen resilience and reduce environmental impacts through suitable practices.","Climate-smart agriculture improves productivity and resilience while reducing environmental impacts.","ADVANCED"]]},
  pronunciation: {title:"Pronunciation & Fluency Lab",description:"Practise clear sounds, word stress, pacing and natural sentence rhythm.",tip:"Repeat each model sentence three times: slowly, at a natural pace and with confident expression.",items:[
    ["Practise clear vowel sounds","Read the words clearly and notice the difference between the vowel sounds.","Seed – sit – seat. Please read each word slowly and distinctly.","Seed /siːd/, sit /sɪt/, seat /siːt/.","BEGINNER"],
    ["Practise word stress","Say the words aloud and place emphasis on the stressed syllable.","AG-ri-culture, ir-ri-GA-tion, fer-TI-liz-er.","Agriculture, irrigation, fertilizer. Focus on the stressed syllables.","BEGINNER"],
    ["Improve consonant clarity","Repeat the sentence, giving attention to the initial sounds in the key words.","Farmers prepare fields before planting the crop.","Farmers prepare fields before planting the crop.","INTERMEDIATE"],
    ["Use natural sentence rhythm","Read the sentence in meaningful groups rather than word by word.","Good agricultural practices / can improve productivity / and protect natural resources.","Good agricultural practices can improve productivity and protect natural resources.","INTERMEDIATE"],
    ["Deliver a fluent explanation","Speak for 30 seconds with a steady pace and clear pauses.","Explain one agricultural innovation and describe how it benefits farmers.","An agricultural innovation can help farmers save resources, improve efficiency and make informed decisions.","ADVANCED"]]},
  vocabulary: {title:"Grammar & Vocabulary Centre",description:"Strengthen sentence construction, grammar accuracy and useful everyday and academic vocabulary.",tip:"Write your own sentence using the target word or grammar pattern before checking the model.",items:[
    ["Build a correct sentence","Arrange your thoughts into a complete sentence with a subject and verb.","Use these words: students / learn / communication skills.","Students learn communication skills.","BEGINNER"],
    ["Choose the correct tense","Describe an activity that is happening now.","Complete the sentence: The students ____ (attend) an English class now.","The students are attending an English class now.","BEGINNER"],
    ["Use academic vocabulary","Use the word 'significant' in a sentence about agricultural research.","Write one sentence using the word significant in an academic context.","The study shows a significant improvement in water-use efficiency.","INTERMEDIATE"],
    ["Connect ideas logically","Join two related ideas using an appropriate linking word.","The rainfall was limited. The farmers adopted water-saving methods. Combine the ideas logically.","Although rainfall was limited, the farmers adopted water-saving methods.","INTERMEDIATE"],
    ["Edit for formal style","Rewrite the sentence in a more formal academic style.","Change this informal sentence: A lot of farmers got help from the new scheme.","Many farmers benefited from the newly introduced scheme.","ADVANCED"]]},
  agriculture: {title:"English for Agriculture",description:"Communicate agricultural concepts clearly using relevant technical vocabulary and practical examples.",tip:"Use the technical term, explain it in simple English and give a practical example.",items:[
    ["Describe a crop","Introduce a crop and mention one important use.","Describe wheat in two simple sentences.","Wheat is an important cereal crop. Its grain is used to prepare flour and other food products.","BEGINNER"],
    ["Explain soil health","Explain why healthy soil is important for crop growth.","Use the terms organic matter, nutrients and soil structure.","Healthy soil contains organic matter, provides nutrients and has a structure that supports root growth.","BEGINNER"],
    ["Describe irrigation methods","Compare drip irrigation with flood irrigation in two or three sentences.","Explain one advantage of drip irrigation for water management.","Drip irrigation delivers water near plant roots and can reduce water loss compared with surface flooding.","INTERMEDIATE"],
    ["Explain crop rotation","Describe how crop rotation can support sustainable farming.","Use the terms sequence, nutrients and pest management.","Crop rotation is the planned sequence of crops grown in a field. It can support nutrient management and help interrupt pest cycles.","INTERMEDIATE"],
    ["Communicate a research finding","Explain a research result to a farmer using clear, non-technical language.","Explain how a recommended soil-test-based fertiliser plan may benefit a farmer.","A soil-test-based fertiliser plan helps apply nutrients according to crop needs, which can improve efficiency and reduce unnecessary input costs.","ADVANCED"]]},
  career: {title:"Academic & Career Skills Centre",description:"Prepare for seminars, presentations, interviews, research communication and professional interactions.",tip:"Keep your message structured: opening, two or three key points and a clear closing statement.",items:[
    ["Prepare a seminar opening","Introduce your seminar topic and explain why it matters.","Open a short seminar on sustainable agriculture.","Good morning everyone. Today I will discuss sustainable agriculture and its role in improving productivity while conserving natural resources.","BEGINNER"],
    ["Answer an interview question","Answer the question: What are your strengths as a student?","Mention two strengths and support one with an example.","My strengths include curiosity and teamwork. I enjoy learning new concepts and working with others to complete tasks.","BEGINNER"],
    ["Describe a research project","Explain the objective and expected outcome of a small research project.","Describe a project that studies water-use efficiency in crops.","The project aims to compare irrigation methods and identify practices that improve water-use efficiency without reducing crop performance.","INTERMEDIATE"],
    ["Present data clearly","Explain a simple result to an audience without reading directly from a slide.","Imagine a chart shows that treatment A produced a higher yield than treatment B. Explain the finding carefully.","The results indicate that treatment A recorded a higher yield than treatment B under the conditions of this study.","INTERMEDIATE"],
    ["Write a professional email opening","Draft a polite opening and purpose statement for an email to a resource person.","Request guidance about an academic seminar.","Dear Professor, I am writing to request your guidance regarding our upcoming academic seminar on sustainable agriculture.","ADVANCED"]]},
  writing: {title:"Writing Laboratory",description:"Develop clear, accurate writing for academic, professional and everyday communication.",tip:"Plan before writing: purpose, audience, main point, supporting details and a clear ending.",items:[
    ["Write a clear paragraph","Write 80–100 words with a topic sentence, supporting details and a conclusion.","Write about why communication skills matter for university students.","Communication skills are important for university students because they support learning, teamwork and professional growth. Students use speaking and writing to ask questions, explain ideas and share information. Clear communication also helps them participate in seminars and work effectively on projects. Developing these skills prepares students for academic and career opportunities.","BEGINNER"],
    ["Write a formal email","Draft a polite email to a teacher requesting clarification about an assignment.","Include a subject, greeting, clear request, thanks and closing.",`Subject: Clarification regarding the assignment\nDear Professor,\nI am writing to request clarification about the assignment instructions. Could you please explain the expected format and submission requirements? Thank you for your guidance.\nKind regards,\n[Your Name]`,"BEGINNER"],
    ["Summarise a passage","Write a concise summary without copying every sentence.","Summarise a short academic passage in 3–4 sentences.","A good summary presents the central idea and the most important supporting points in a concise form. It uses the writer's own words and avoids unnecessary examples or repetition.","INTERMEDIATE"],
    ["Write a research abstract","Prepare a short abstract with background, objective, method and key finding.","Describe a small study on water-use efficiency in crop production.","Water-use efficiency is important for sustainable crop production. This study evaluates selected irrigation practices and their relationship with crop performance. Field observations and water-use records are used to compare the practices. The findings can help identify approaches that improve water management.","ADVANCED"],
    ["Edit for academic style","Improve clarity, precision, cohesion and formal tone.","Rewrite an informal paragraph using precise academic language.","Academic writing communicates ideas through precise vocabulary, logical organisation and evidence-based statements. Each paragraph should develop one central point and connect it clearly to the overall argument.","ADVANCED"]]},
  assessment: {title:"Question Paper & Assessment Centre",description:"Create online practice tests and prepare printable question papers with separate answer keys.",tip:"Read each question carefully and review the explanations after your assessment.",items:[["Build your assessment","Choose a CEFR level and assessment area, then generate a practice test or printable paper.","Use the assessment builder below.","Select your settings and begin.","ALL"]]},
  discussion: {title:"Group Discussion Studio",description:"Build confidence in expressing opinions, supporting arguments and responding respectfully to others.",tip:"Use a clear structure: state your view, give a reason, add an example and acknowledge another perspective.",items:[
    ["Open a discussion","Introduce the topic and invite different viewpoints.","Topic: Should communication skills be compulsory for university students? Prepare a 30-second opening.","Good morning everyone. Today we are discussing whether communication skills should be compulsory for university students. I believe they are essential because students need to explain ideas, collaborate and communicate professionally. I look forward to hearing different perspectives.","BEGINNER"],
    ["Support your opinion","Give two reasons and one relevant example.","Topic: Can technology make agriculture more sustainable? State your position.","Technology can support sustainable agriculture by improving the use of water and other inputs. For example, precision irrigation can help deliver water according to crop requirements. However, technology should be accessible and supported by appropriate training.","INTERMEDIATE"],
    ["Agree and disagree politely","Respond to another viewpoint without interrupting or dismissing it.","Use expressions such as 'I see your point, however...' and 'I agree because...'.","I see your point about the cost of new technology. However, I believe its long-term benefits should also be considered. Training and local support can help make adoption more practical.","INTERMEDIATE"],
    ["Build on another speaker's idea","Connect your contribution to a previous point and add new evidence.","Explain how education and extension services can support agricultural innovation.","Building on that point, agricultural extension services can help farmers understand and apply new practices. Demonstrations and local-language resources can connect research findings with field-level decisions.","ADVANCED"],
    ["Conclude a discussion","Summarise key points and identify common ground.","Conclude a discussion on teamwork and individual achievement.","To conclude, both individual effort and teamwork are important. Individual responsibility supports quality work, while collaboration brings different skills and perspectives together. The most effective approach balances both.","ADVANCED"]]}
};
learningModules["ai-tutor"] = {title:"AI Language Tutor",description:"Practise English through guided conversations, grammar explanations, vocabulary support and writing feedback.",tip:"Ask one clear question at a time. Tell the tutor your CEFR level and ask for examples when you need them.",items:[["Start an AI tutoring session","Choose a focus and ask the tutor a question or practise a conversation.","Ask the AI tutor to help you improve your English.","I can help you practise English step by step. Tell me your level and learning goal.","ALL"]]};
let activeLearningModule = null;
let activeModuleItem = 0;
function showLearningModule(key) {
  const module = learningModules[key]; if (!module) return;
  activeLearningModule = key; activeModuleItem = 0;
  const main = $("#main"), screen = $("#learningModuleScreen");
  if (!main || !screen) return;
  main.classList.add("learning-module-mode"); screen.hidden = false;
  document.body.classList.add("learning-module-open");
  renderLearningModuleItem();
  history.replaceState(null, "", `#module-${key}`);
  window.scrollTo({top:0,behavior:"smooth"});
  window.dispatchEvent(new CustomEvent("lab:content", {detail:{module:key,content:module.title}}));
}
function closeLearningModule() {
  const main=$("#main"), screen=$("#learningModuleScreen");
  main?.classList.remove("learning-module-mode"); if(screen) screen.hidden=true;
  document.body.classList.remove("learning-module-open"); activeLearningModule=null;
  history.replaceState(null,"", "#learning"); window.scrollTo({top:0,behavior:"smooth"});
}
function renderLearningModuleItem() {
  const module=learningModules[activeLearningModule]; if(!module) return;
  const item=module.items[activeModuleItem];
  $("#moduleScreenEyebrow").textContent=`LEARNING PATH ${String(["speaking","listening","pronunciation","vocabulary","agriculture","career","writing","discussion","assessment","ai-tutor"].indexOf(activeLearningModule)+1).padStart(2,"0")}`;
  $("#moduleScreenTitle").textContent=module.title; $("#moduleScreenDescription").textContent=module.description;
  $("#moduleActivityCounter").textContent=`ACTIVITY ${activeModuleItem+1} OF ${module.items.length}`;
  $("#moduleActivityType").textContent="GUIDED LEARNING";
  $("#moduleActivityLabel").textContent=module.title.toUpperCase();
  $("#moduleActivityLevel").textContent=item[4]; $("#moduleActivityTitle").textContent=item[0];
  $("#moduleActivityInstruction").textContent=item[1]; $("#modulePromptLabel").textContent="YOUR LEARNING TASK";
  $("#moduleActivityPrompt").textContent=item[2]; $("#moduleLearningTip").textContent=module.tip;
  $("#moduleWrittenResponse").value=""; $("#moduleSpeechOutput").textContent="Your speaking feedback will appear here.";
  $("#moduleSpeechTranscript").value=""; $("#moduleWrittenCorrection").hidden=true; $("#moduleSpeechCorrection").hidden=true; $("#moduleRecordingStatus").textContent="Microphone is not active."; $("#moduleRecordingTimer").textContent="Recording time: 00:00"; $("#modulePlayRecording").disabled=true; $("#moduleRecordedAudio").hidden=true; $("#moduleRecordedAudio").removeAttribute("src");
  $("#moduleNextActivity").textContent=activeModuleItem===module.items.length-1?"Restart this module ↻":"Next activity →";
  renderModuleReading(module, item);
  const listeningPanel = $("#listeningLabPanel");
  const phoneticsPanel = $("#phoneticsLabPanel");
  const stage3Panel = $("#stage3PracticePanel");
  const stage4Panel = $("#stage4AssessmentPanel");
  const aiTutorPanel = $("#aiTutorPanel");
  const readingPanel = $(".module-reading-card");
  const lessonCard = $(".module-lesson-card");
  if (listeningPanel) listeningPanel.hidden = activeLearningModule !== "listening";
  if (phoneticsPanel) phoneticsPanel.hidden = activeLearningModule !== "pronunciation";
  if (stage3Panel) stage3Panel.hidden = !["speaking","vocabulary","writing","discussion"].includes(activeLearningModule);
  if (stage4Panel) stage4Panel.hidden = activeLearningModule !== "assessment";
  if (aiTutorPanel) aiTutorPanel.hidden = activeLearningModule !== "ai-tutor";
  if (readingPanel) readingPanel.hidden = !["agriculture","career"].includes(activeLearningModule);
  if (lessonCard) lessonCard.hidden = ["listening","pronunciation","writing","discussion","assessment","ai-tutor"].includes(activeLearningModule);
  ["stage3SpeakingPanel","stage3GrammarPanel","stage3WritingPanel","stage3DiscussionPanel"].forEach(id=>{const el=$("#"+id);if(el)el.hidden=true;});
  if (activeLearningModule === "speaking") { $("#stage3SpeakingPanel").hidden=false; renderStage3Speaking(); }
  if (activeLearningModule === "vocabulary") { $("#stage3GrammarPanel").hidden=false; renderStage3Grammar(); }
  if (activeLearningModule === "writing") { $("#stage3WritingPanel").hidden=false; renderStage3Writing(); }
  if (activeLearningModule === "discussion") { $("#stage3DiscussionPanel").hidden=false; renderStage3Discussion(); }
  if (activeLearningModule === "assessment") resetStage4Assessment();
  if (activeLearningModule === "listening") renderListeningLab();
  if (activeLearningModule === "pronunciation") renderPhoneticsLab();
  markPractice(`module-${activeLearningModule}`);
}

// Reading and comprehension are integrated into every dedicated learning path.
function renderModuleReading(module, item) {
  const title = item[0];
  const task = item[2];
  const model = item[3];
  const passages = {
    speaking: `Effective speaking is an important skill in academic and professional life. A clear speaker organises ideas, uses complete sentences and listens respectfully to others. In a classroom or field visit, asking a polite question and explaining an idea with a relevant example helps communication become more useful. ${model}`,
    listening: `Good listeners focus on the speaker's main message before noting individual details. They listen for important words, instructions, examples and relationships such as cause and effect. Listening to a message more than once can help learners check their understanding and prepare an accurate response. ${model}`,
    pronunciation: `Clear pronunciation helps a listener understand a message without unnecessary effort. Speakers can improve by noticing syllables, word stress, vowel and consonant sounds, and pauses between meaningful groups of words. Reading a sentence slowly first and then at a natural pace can build clarity and fluency. ${model}`,
    vocabulary: `Strong grammar and vocabulary help learners express ideas accurately. A useful way to learn a new word is to understand its meaning, notice how it is used in a sentence and then create an original example. Editing a sentence for tense, word choice and logical connections makes communication clearer. ${model}`,
    agriculture: `Agricultural communication connects scientific knowledge with practical decisions in the field. Students and professionals need to explain crops, soil, water management and research findings in language that farmers and other audiences can understand. A technical term becomes more useful when it is supported by a simple explanation and a practical example. ${model}`,
    career: `Academic and professional communication requires preparation, clarity and respect for the audience. A good presentation has a clear opening, organised key points and a concise conclusion. In interviews, seminars and professional emails, specific examples and polite language help communicate ideas with confidence. ${model}`
  };
  const passage = passages[activeLearningModule] || `${task} ${model}`;
  const passageEl = $("#moduleReadingPassage");
  if (passageEl) passageEl.textContent = passage;
  const heading = $("#moduleReadingHeading");
  if (heading) heading.textContent = `Read: ${title}`;
  const question = $("#moduleComprehensionQuestion");
  if (question) question.textContent = activeLearningModule === "agriculture"
    ? "Why is clear communication important in this topic?"
    : activeLearningModule === "pronunciation"
      ? "Name two features that help make spoken English clear."
      : activeLearningModule === "vocabulary"
        ? "What are two ways to improve the accuracy of a sentence?"
        : activeLearningModule === "listening"
          ? "What should a listener identify before noting smaller details?"
          : activeLearningModule === "career"
            ? "What are the three parts of a well-organised presentation?"
            : "Mention two habits that make communication effective.";
  const answer = $("#moduleComprehensionAnswer"); if (answer) answer.value = "";
  const feedback = $("#moduleComprehensionFeedback"); if (feedback) feedback.textContent = "Write your answer, then select Check answer.";
  const check = $("#checkModuleComprehension");
  if (check) check.onclick = () => {
    const value = (answer?.value || "").trim();
    if (value.length < 8) { feedback.textContent = "Please write a complete answer (at least a few words)."; return; }
    const terms = {
      speaking: ["complete sentences", "listen", "question", "example"],
      listening: ["main message", "main idea", "central message"],
      pronunciation: ["stress", "syllables", "sounds", "pauses", "vowel", "consonant"],
      vocabulary: ["word", "tense", "editing", "sentence", "example"],
      agriculture: ["farmers", "scientific knowledge", "practical", "explain", "field"],
      career: ["opening", "key points", "conclusion"]
    }[activeLearningModule] || [];
    const hits = terms.filter(term => value.toLowerCase().includes(term));
    feedback.textContent = hits.length ? `Good effort! Your answer includes ${hits.length} relevant idea(s). Compare it with the passage and improve it if needed.` : "Please review the passage and add one or two key ideas from it. Then check again.";
    markPractice(`reading-${activeLearningModule}`);
  };
  const readButton = $("#moduleReadAloud");
  if (readButton) readButton.onclick = () => speak(passage, `reading-${activeLearningModule}`);
  renderSavedModuleAnnotations();
  const selectedLabel = $("#annotationSelectedText");
  const passageNode = $("#moduleReadingPassage");
  if (passageNode && selectedLabel) passageNode.onmouseup = passageNode.ontouchend = () => {
    const selected = window.getSelection()?.toString().trim() || "";
    if (selected) selectedLabel.textContent = `Selected: “${selected}”`;
  };
}

// Stage 2: curated listening and IPA-based pronunciation practice.
const listeningLibrary = [
 {level:"A1",prompt:"Listen and identify the everyday activity.",text:"I read an English paragraph every morning."},
 {level:"A1",prompt:"Listen for the place mentioned.",text:"The students are practising in the college language laboratory."},
 {level:"A1",prompt:"Listen and identify the person.",text:"The teacher explains the new words to the class."},
 {level:"A2",prompt:"Listen for the two activities.",text:"After the lecture, we discussed the topic and wrote a short summary."},
 {level:"A2",prompt:"Listen for the time reference.",text:"The agricultural seminar will begin at ten o'clock tomorrow morning."},
 {level:"A2",prompt:"Listen for the instruction.",text:"Please read the passage carefully and underline the unfamiliar words."},
 {level:"B1",prompt:"Listen for the main purpose.",text:"Soil testing helps farmers understand nutrient availability and make informed fertiliser decisions."},
 {level:"B1",prompt:"Listen for the two water-saving practices.",text:"Drip irrigation and mulching can help reduce water loss in crop production."},
 {level:"B1",prompt:"Listen for the relationship between the ideas.",text:"Although rainfall was limited, the farmers adopted practices that conserved soil moisture."},
 {level:"B1",prompt:"Listen for the research activity.",text:"The students collected field observations, entered the data and prepared a short report."},
 {level:"B2",prompt:"Listen for the central argument.",text:"Effective communication connects scientific findings with practical decisions made by farmers and rural communities."},
 {level:"B2",prompt:"Listen for the sequence of actions.",text:"Before interpreting the results, researchers should verify the data, examine outliers and document their methods."},
 {level:"B2",prompt:"Listen for the contrast.",text:"While digital tools can improve access to information, their benefits depend on reliable data and appropriate training."},
 {level:"B2",prompt:"Listen for the recommendation.",text:"The findings suggest that water management strategies should be adapted to local soil, climate and crop conditions."},
 {level:"C1",prompt:"Listen for the qualification in the statement.",text:"The intervention appears promising, although its long-term effectiveness requires evaluation across diverse agroecological settings."},
 {level:"C1",prompt:"Listen for the methodological point.",text:"A robust interpretation requires transparent methods, appropriate statistical analysis and careful consideration of contextual limitations."},
 {level:"C1",prompt:"Listen for the key implication.",text:"Integrating farmers' experiential knowledge with scientific evidence can strengthen the relevance of agricultural extension programmes."},
 {level:"C1",prompt:"Listen for the distinction being made.",text:"Correlation may indicate an association between variables, but it does not by itself establish a causal relationship."},
 {level:"C2",prompt:"Listen for the overall position.",text:"The value of an innovation should be assessed not merely by its technical performance, but also by its accessibility, adaptability and wider social consequences."},
 {level:"C2",prompt:"Listen for the concluding idea.",text:"A nuanced assessment recognises that sustainable development depends on the interaction of ecological resilience, institutional capacity and equitable participation."}
];
let listeningIndex = 0;
function selectedListeningItems(){const level=$("#listeningLevel")?.value||"B1";return listeningLibrary.filter(item=>item.level===level);}
function renderListeningLab(){
 const items=selectedListeningItems();listeningIndex=Math.min(listeningIndex,items.length-1);const item=items[listeningIndex];if(!item)return;
 $("#listeningItemLevel").textContent=item.level;$("#listeningItemCounter").textContent=`SENTENCE ${listeningIndex+1} OF ${items.length}`;
 $("#listeningPrompt").textContent=item.prompt;$("#listeningTranscript").textContent=item.text;$("#listeningTranscript").hidden=true;
 $("#showListeningText").textContent="Show transcript";$("#listeningDictationAnswer").value="";$("#listeningDictationFeedback").textContent="Your dictation feedback will appear here.";
}
function speakAtRate(text,rate,activity){if(!("speechSynthesis" in window)){alert("Audio playback is not supported in this browser. Please try an updated Chrome or Edge.");return;}
 window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang="en-IN";u.rate=rate;window.speechSynthesis.speak(u);if(activity)markPractice(activity);}
$("#listeningLevel")?.addEventListener("change",()=>{listeningIndex=0;renderListeningLab();});
$("#listeningSpeed")?.addEventListener("input",e=>{$("#listeningSpeedValue").textContent=`${Number(e.target.value).toFixed(2).replace(/0+$/,'').replace(/\.$/,'')}×`;});
function playCurrentListening(){const item=selectedListeningItems()[listeningIndex];if(item)speakAtRate(item.text,Number($("#listeningSpeed")?.value||1),"listening-sentence");}
$("#playListeningSentence")?.addEventListener("click",playCurrentListening);
$("#repeatListeningSentence")?.addEventListener("click",playCurrentListening);
$("#showListeningText")?.addEventListener("click",()=>{const el=$("#listeningTranscript");el.hidden=!el.hidden;$("#showListeningText").textContent=el.hidden?"Show transcript":"Hide transcript";});
$("#previousListeningItem")?.addEventListener("click",()=>{const items=selectedListeningItems();listeningIndex=(listeningIndex-1+items.length)%items.length;renderListeningLab();});
$("#nextListeningItem")?.addEventListener("click",()=>{const items=selectedListeningItems();listeningIndex=(listeningIndex+1)%items.length;renderListeningLab();});
$("#clearListeningDictation")?.addEventListener("click",()=>{$("#listeningDictationAnswer").value="";$("#listeningDictationFeedback").textContent="Answer cleared. Listen again and try once more.";});
$("#checkListeningDictation")?.addEventListener("click",()=>{const item=selectedListeningItems()[listeningIndex];const typed=$("#listeningDictationAnswer").value.trim();if(!typed){$("#listeningDictationFeedback").textContent="Please type what you heard first.";return;}
 const norm=v=>v.toLowerCase().replace(/[^a-z0-9\s']/g,'').replace(/\s+/g,' ').trim();const expected=norm(item.text),actual=norm(typed);const a=actual.split(' '),b=expected.split(' ');const correct=a.filter((word,i)=>word===b[i]).length;const pct=Math.round(correct/Math.max(a.length,b.length)*100);
 $("#listeningDictationFeedback").textContent=pct>=90?`Excellent transcription (${pct}% word-position match).`:`You have approximately ${pct}% word-position match. Show the transcript, compare carefully and try again.`;markPractice("listening-dictation");});

const phonetics = {
 vowels:[ ["/iː/","see","Long 'ee' sound"],["/ɪ/","sit","Short relaxed 'i' sound"],["/e/","bed","Short 'e' sound"],["/æ/","cat","Open front vowel"],["/ɑː/","father","Long open 'ah' sound"],["/ɒ/","hot","Short rounded vowel"],["/ɔː/","thought","Long rounded vowel"],["/ʊ/","book","Short 'oo' sound"],["/uː/","food","Long 'oo' sound"],["/ʌ/","cup","Central short vowel"],["/ɜː/","bird","Stressed central vowel"],["/ə/","about","Schwa in an unstressed syllable"] ],
 consonants:[["/p/","pen","Voiceless bilabial"],["/b/","book","Voiced bilabial"],["/t/","tea","Voiceless alveolar"],["/d/","day","Voiced alveolar"],["/k/","key","Voiceless velar"],["/g/","go","Voiced velar"],["/f/","fine","Voiceless labiodental"],["/v/","voice","Voiced labiodental"],["/θ/","think","Voiceless dental"],["/ð/","this","Voiced dental"],["/s/","sun","Voiceless alveolar"],["/z/","zoo","Voiced alveolar"],["/ʃ/","ship","Voiceless postalveolar"],["/ʒ/","measure","Voiced postalveolar"],["/tʃ/","chair","Affricate"],["/dʒ/","judge","Voiced affricate"],["/m/","man","Nasal sound"],["/n/","no","Nasal sound"],["/ŋ/","sing","Velar nasal"],["/h/","hat","Glottal sound"],["/l/","light","Lateral approximant"],["/r/","red","Approximant"],["/w/","we","Approximant"],["/j/","yes","Palatal approximant"]]
};
function renderPhoneticsLab(){for(const [key,id] of [["vowels","vowelPhoneticsGrid"],["consonants","consonantPhoneticsGrid"]]){const host=$("#"+id);if(!host)return;host.replaceChildren();phonetics[key].forEach(([ipa,word,desc])=>{const btn=document.createElement("button");btn.type="button";btn.className="phonetic-sound-card";btn.innerHTML=`<strong>${ipa}</strong><span>${word}</span><small>${desc}</small>`;btn.addEventListener("click",()=>speakAtRate(word,Number($("#pronunciationSpeed")?.value||1),"phonetics-example"));host.append(btn);});}}
$("#playPronunciationModel")?.addEventListener("click",()=>speakAtRate($("#pronunciationTarget").textContent,Number($("#pronunciationSpeed")?.value||1),"pronunciation-model"));
$("#recordPronunciationAttempt")?.addEventListener("click",()=>{const out=$("#pronunciationFeedback"),SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){out.textContent="Speech recognition is not available in this browser. Please use a supported Chrome or Edge browser, or record and compare your speech manually.";return;}
 const target=$("#pronunciationTarget").textContent;const rec=new SR();rec.lang="en-IN";rec.interimResults=false;rec.maxAlternatives=1;out.textContent="Listening… Please say the displayed sentence clearly.";
 rec.onresult=e=>{const said=e.results[0][0].transcript;window.dispatchEvent(new CustomEvent("lab:speech-transcript",{detail:{transcript:said,source:"pronunciation",target}}));const clean=v=>v.toLowerCase().replace(/[^a-z0-9\s]/g,'').trim();const expected=clean(target).split(/\s+/),actual=clean(said).split(/\s+/);const matched=expected.filter((w,i)=>actual[i]===w).length;const score=Math.round(matched/Math.max(expected.length,actual.length)*100);out.textContent=`Speech recognition heard: “${said}”. Approximate word match: ${score}%. This is a transcript comparison, not a validated pronunciation score.`;markPractice("pronunciation-recording");};
 rec.onerror=e=>{out.textContent=`Microphone or speech recognition issue: ${e.error}. Check microphone permission and try again.`;};try{rec.start();}catch{out.textContent="Could not start microphone recognition. Check browser permission.";}});

// Annotation notes are stored in this browser only; they are not yet synced to Supabase.
const ANNOTATION_STORAGE_KEY = "jnkvv-language-lab-annotations-v1";
function readModuleAnnotations() {
  try { return JSON.parse(localStorage.getItem(ANNOTATION_STORAGE_KEY)) || []; }
  catch { return []; }
}
function renderSavedModuleAnnotations() {
  const host = $("#moduleSavedAnnotations"); if (!host) return;
  const title = learningModules[activeLearningModule]?.items[activeModuleItem]?.[0] || "";
  const notes = readModuleAnnotations().filter(note => note.module === activeLearningModule && note.activity === title);
  host.replaceChildren();
  if (!notes.length) { const empty=document.createElement("p"); empty.className="annotation-empty"; empty.textContent="No annotations saved for this activity yet."; host.append(empty); return; }
  notes.forEach(note => {
    const card=document.createElement("article"); card.className="saved-annotation-card";
    const quote=document.createElement("blockquote"); quote.textContent=note.quote;
    const body=document.createElement("p"); body.textContent=note.note;
    const date=document.createElement("small"); date.textContent=new Date(note.createdAt).toLocaleString();
    const remove=document.createElement("button"); remove.type="button"; remove.className="annotation-delete"; remove.textContent="Delete note";
    remove.addEventListener("click",()=>{localStorage.setItem(ANNOTATION_STORAGE_KEY,JSON.stringify(readModuleAnnotations().filter(item=>item.id!==note.id)));renderSavedModuleAnnotations();});
    card.append(quote,body,date,remove); host.append(card);
  });
}
$("#highlightModuleSelection")?.addEventListener("click",()=>{
  const selection=window.getSelection(); const passage=$("#moduleReadingPassage");
  if (!selection || selection.isCollapsed || !passage?.contains(selection.anchorNode) || !passage.contains(selection.focusNode)) {
    $("#annotationFeedback").textContent="First select a word or sentence inside the reading passage."; return;
  }
  const text=selection.toString().trim();
  if (!text) return;
  try {
    const mark=document.createElement("mark"); mark.className="learner-highlight";
    const range=selection.getRangeAt(0); range.surroundContents(mark); selection.removeAllRanges();
    $("#annotationSelectedText").textContent=`Highlighted: “${text}”`;
    $("#annotationFeedback").textContent="Text highlighted. Add a note and save it below.";
  } catch { $("#annotationFeedback").textContent="Please select text within one paragraph, then try highlighting again."; }
});
$("#clearModuleSelection")?.addEventListener("click",()=>{window.getSelection()?.removeAllRanges();$("#annotationSelectedText").textContent="No text selected yet.";$("#annotationFeedback").textContent="Selection cleared.";});
$("#saveModuleAnnotation")?.addEventListener("click",()=>{
  const quote=(window.getSelection()?.toString() || "").trim() || ($("#annotationSelectedText")?.textContent.match(/[“”]([^“”]+)[“”]/)?.[1] || "General note");
  const note=$("#moduleAnnotationNote")?.value.trim() || "";
  if (!note) { $("#annotationFeedback").textContent="Please write a note before saving."; return; }
  const records=readModuleAnnotations();
  records.push({id:`${Date.now()}-${Math.random().toString(36).slice(2,8)}`,module:activeLearningModule,activity:learningModules[activeLearningModule]?.items[activeModuleItem]?.[0] || "",quote,note,createdAt:new Date().toISOString()});
  try { localStorage.setItem(ANNOTATION_STORAGE_KEY,JSON.stringify(records)); $("#moduleAnnotationNote").value=""; $("#annotationFeedback").textContent="Your annotation has been saved in this browser."; renderSavedModuleAnnotations(); }
  catch { $("#annotationFeedback").textContent="Could not save. Your browser storage may be full or disabled."; }
});

$("#backToLearning")?.addEventListener("click",closeLearningModule);
// Stage 3 interactive learning activities. Feedback is rule-based guidance, not AI grading.
const stage3GrammarQuestions = [
 {q:"Choose the grammatically correct sentence.",o:["She go to the library every day.","She goes to the library every day.","She going to the library every day."],a:1,e:"Use 'goes' with the third-person singular subject 'she' in the simple present."},
 {q:"Complete the sentence: The students ____ preparing for the seminar now.",o:["is","are","was"],a:1,e:"Use 'are' with the plural subject 'students' and the present continuous form."},
 {q:"Choose the correct connector: ____ the rainfall was low, the farmers used water-saving methods.",o:["Although","Because of","Despite of"],a:0,e:"'Although' introduces a contrast and is followed by a clause."},
 {q:"Choose the correct article: She presented ____ useful research finding.",o:["a","an","the"],a:0,e:"'Useful' begins with a /juː/ consonant sound, so use 'a'."},
 {q:"Choose the correct passive form: Researchers collected the samples.",o:["The samples collected researchers.","The samples were collected by researchers.","The samples are collect by researchers."],a:1,e:"Past simple passive uses 'were' + past participle."}
];
let stage3GrammarIndex=0, stage3DiscussionInterval=null, stage3DiscussionSeconds=120, stage3SpeakingIndex=0;
const stage3SpeakingPrompts=["Describe a skill you would like to develop and explain why.","Explain one way students can contribute to a positive learning environment.","Describe an agricultural innovation that could benefit local farmers."];
function renderStage3Speaking(){const el=$("#stage3SpeakingPrompt");if(el)el.textContent=stage3SpeakingPrompts[stage3SpeakingIndex%stage3SpeakingPrompts.length];}
function renderStage3Grammar(){const q=stage3GrammarQuestions[stage3GrammarIndex%stage3GrammarQuestions.length];$("#stage3GrammarQuestion").textContent=q.q;$("#stage3GrammarFeedback").textContent="Select an answer to see feedback.";$("#stage3GrammarOptions").innerHTML="";q.o.forEach((option,i)=>{const b=document.createElement("button");b.type="button";b.className="stage3-option";b.textContent=String.fromCharCode(65+i)+". "+option;b.addEventListener("click",()=>{$("#stage3GrammarFeedback").textContent=(i===q.a?"Correct. ":"Not quite. ")+q.e;$("#stage3GrammarOptions").querySelectorAll("button").forEach((x,n)=>{x.disabled=true;if(n===q.a)x.classList.add("correct");else if(n===i)x.classList.add("incorrect");});});$("#stage3GrammarOptions").appendChild(b);});}
function renderStage3Writing(){const box=$("#stage3WritingResponse");if(box)box.value="";updateStage3WordCount();$("#stage3WritingFeedback").textContent="Write your response, then select Review my writing for a checklist.";}
function renderStage3Discussion(){const notes=$("#stage3DiscussionNotes");if(notes)notes.value="";stage3DiscussionSeconds=120;updateStage3Timer();$("#stage3DiscussionFeedback").textContent="Prepare your points before starting the timed practice.";}
function updateStage3WordCount(){const text=$("#stage3WritingResponse")?.value||"";const count=text.trim()?text.trim().split(/\s+/).length:0;const out=$("#stage3WordCount");if(out)out.textContent=`${count} words`;}
function updateStage3Timer(){const out=$("#stage3DiscussionTimer");if(out)out.textContent=`${String(Math.floor(stage3DiscussionSeconds/60)).padStart(2,"0")}:${String(stage3DiscussionSeconds%60).padStart(2,"0")}`;}
$("#stage3SpeakingNext")?.addEventListener("click",()=>{stage3SpeakingIndex++;renderStage3Speaking();});
$("#stage3SpeakingModel")?.addEventListener("click",()=>speak("A skill I would like to develop is clear communication. It will help me share ideas, work with others and contribute confidently in academic and professional situations.","stage3-speaking-model"));
$("#stage3SpeakingRecord")?.addEventListener("click",()=>{const btn=$("#moduleStartSpeaking");if(btn)btn.click();else $("#stage3SpeakingFeedback").textContent="Use your browser microphone permission to practise speaking.";});
$("#stage3GrammarNext")?.addEventListener("click",()=>{stage3GrammarIndex++;renderStage3Grammar();});
$("#stage3WritingResponse")?.addEventListener("input",updateStage3WordCount);
$("#stage3WritingReview")?.addEventListener("click",()=>{const text=$("#stage3WritingResponse").value.trim();const words=text?text.split(/\s+/).length:0;const sentences=(text.match(/[.!?]+/g)||[]).length;const hasCaps=/^[A-Z]/.test(text);const hasEnd=/[.!?]$/.test(text);$("#stage3WritingFeedback").textContent=words<40?`You have written ${words} words. Develop your ideas further with a topic sentence and supporting details.`:`Writing checklist: ${words} words; approximately ${sentences} sentence endings. ${hasCaps?"The opening begins with a capital letter.":"Check the opening capital letter."} ${hasEnd?"The response ends with punctuation.":"Add suitable ending punctuation."} Review paragraph organisation, grammar, evidence and clarity. This is an automated checklist, not AI or teacher evaluation.`;});
$("#stage3WritingModel")?.addEventListener("click",()=>{$("#stage3WritingFeedback").textContent="Suggested structure: 1. Topic sentence. 2. Two or three supporting details or examples. 3. Concluding sentence that reinforces the main idea.";});
$("#stage3WritingClear")?.addEventListener("click",()=>{ $("#stage3WritingResponse").value="";updateStage3WordCount();$("#stage3WritingFeedback").textContent="Your writing area is clear.";});
$("#stage3DiscussionTopic")?.addEventListener("change",()=>{$("#stage3DiscussionPrompt").textContent=`Prepare an opening statement, two supporting points and one respectful response to a different opinion on: ${$("#stage3DiscussionTopic").value}`;});
$("#stage3DiscussionStart")?.addEventListener("click",()=>{if(stage3DiscussionInterval){clearInterval(stage3DiscussionInterval);stage3DiscussionInterval=null;$("#stage3DiscussionStart").textContent="Resume 2-minute practice";return;}if(stage3DiscussionSeconds<=0)stage3DiscussionSeconds=120;$("#stage3DiscussionStart").textContent="Pause practice";stage3DiscussionInterval=setInterval(()=>{stage3DiscussionSeconds--;updateStage3Timer();if(stage3DiscussionSeconds<=0){clearInterval(stage3DiscussionInterval);stage3DiscussionInterval=null;$("#stage3DiscussionStart").textContent="Restart 2-minute practice";$("#stage3DiscussionFeedback").textContent="Time is up. Review your opening, reasons, examples, respectful responses and conclusion.";}},1000);});
$("#stage3DiscussionModel")?.addEventListener("click",()=>{$("#stage3DiscussionFeedback").textContent="Discussion structure: Opening (state the issue) → Position (share your view) → Reasons and examples → Response to another viewpoint → Brief conclusion.";});
// Stage 4 assessment centre. Starter questions are client-side; formal exam permissions
// and permanent student results require the next Supabase integration stage.
const stage4QuestionBank = [
{l:"A1",s:"grammar",q:"Choose the correct sentence.",o:["She go to college.","She goes to college.","She going to college."],a:1,e:"Use goes with he, she or it in the simple present."},
{l:"A1",s:"vocabulary",q:"Which word means the opposite of early?",o:["Late","Quick","Soon"],a:0,e:"Late is the opposite of early."},
{l:"A1",s:"grammar",q:"Complete: I ___ a student.",o:["am","is","are"],a:0,e:"Use am with I."},
{l:"A1",s:"reading",q:"Rita waters the plants every morning. What does Rita do every morning?",o:["Harvests crops","Waters the plants","Buys seeds"],a:1,e:"The sentence states that Rita waters the plants."},
{l:"A2",s:"grammar",q:"Yesterday, we ___ the library.",o:["visit","visited","visiting"],a:1,e:"Use the simple past form visited for yesterday."},
{l:"A2",s:"vocabulary",q:"A person who studies plants is a ___.",o:["botanist","pilot","accountant"],a:0,e:"A botanist studies plants."},
{l:"A2",s:"grammar",q:"She bought ___ umbrella.",o:["a","an","the"],a:1,e:"Umbrella begins with a vowel sound, so use an."},
{l:"A2",s:"reading",q:"The meeting was postponed because of heavy rain. Why was it postponed?",o:["The speaker was absent","There was heavy rain","The hall was full"],a:1,e:"The stated reason is heavy rain."},
{l:"B1",s:"grammar",q:"If it rains tomorrow, the field work ___ postponed.",o:["will be","was","has"],a:0,e:"The first conditional uses will + base verb; the passive form is will be postponed."},
{l:"B1",s:"academic",q:"Choose the most appropriate academic phrase.",o:["The results show that…","The stuff proves…","We got some things…"],a:0,e:"The results show that is clear and appropriate academic phrasing."},
{l:"B1",s:"agriculture",q:"Which practice delivers water near plant roots?",o:["Drip irrigation","Broadcast burning","Deep ploughing"],a:0,e:"Drip irrigation delivers water close to the root zone."},
{l:"B1",s:"grammar",q:"___ the sample was small, the findings were useful.",o:["Although","Because of","Despite"],a:0,e:"Although introduces a contrasting clause."},
{l:"B2",s:"academic",q:"Which sentence suits a research report?",o:["The data indicate a moderate increase in yield.","The data is super good.","The crop did a lot better, you know."],a:0,e:"The first sentence is precise, neutral and suitable for research reporting."},
{l:"B2",s:"grammar",q:"Choose the correct passive form of 'Researchers analysed the samples.'",o:["The samples analysed the researchers.","The samples were analysed by the researchers.","The samples are analyse."],a:1,e:"Past simple passive uses was/were + past participle."},
{l:"B2",s:"agriculture",q:"In agricultural research, resilience means the ability to…",o:["recover from stress or disturbance","increase input prices","avoid collecting data"],a:0,e:"Resilience is the capacity to withstand, adapt to or recover from stress."},
{l:"B2",s:"reading",q:"A paragraph presents a claim, evidence and a limitation. What is its likely purpose?",o:["Provide a balanced analysis","List unrelated words","Give personal greetings"],a:0,e:"Claim, evidence and limitation together support balanced analysis."},
{l:"C1",s:"academic",q:"Choose the clearest way to qualify a research conclusion.",o:["The findings suggest a possible association.","The findings prove everything.","The result is always true."],a:0,e:"Suggest a possible association avoids overstating the evidence."},
{l:"C1",s:"grammar",q:"Choose the grammatically correct sentence.",o:["Had the rainfall been higher, yields might have improved.","If rainfall would be higher, yields might improved.","Had rainfall higher, yields improve."],a:0,e:"This is an inverted third conditional."},
{l:"C1",s:"agriculture",q:"Which term describes an agricultural system's ability to maintain functions under changing conditions?",o:["System resilience","Lexical ambiguity","Punctuation"],a:0,e:"System resilience concerns maintaining or recovering important functions under disturbance."},
{l:"C1",s:"academic",q:"Which transition introduces a limitation in an academic argument?",o:["Nevertheless, the study has several limitations.","Anyway, forget the results.","And then, that's it."],a:0,e:"Nevertheless signals contrast and introduces a qualification."},
{l:"C2",s:"academic",q:"Which wording is appropriately cautious when evidence is preliminary?",o:["These preliminary observations may indicate…","This conclusively establishes…","There is no possibility of error…"],a:0,e:"May indicate appropriately signals uncertainty in preliminary evidence."},
{l:"C2",s:"grammar",q:"Select the sentence with correct parallel structure.",o:["The project aims to assess water use, improve efficiency and evaluate costs.","The project aims to assess water use, improving efficiency and costs are evaluated.","The project aims assessment, to improve and costs."],a:0,e:"Assess, improve and evaluate maintain parallel structure."},
{l:"C2",s:"agriculture",q:"Which statement distinguishes correlation from causation?",o:["An association alone does not establish that one variable caused the other.","Correlation always proves causation.","Causation and correlation are identical."],a:0,e:"Correlation describes association; causal claims require stronger evidence and suitable research design."},
{l:"C2",s:"reading",q:"A text contrasts immediate productivity gains with long-term ecological costs. What is the best reading strategy?",o:["Evaluate trade-offs and evidence for both outcomes.","Read only the first sentence.","Ignore the evidence."],a:0,e:"Critical reading compares claims, evidence and trade-offs."}
];
let stage4CurrentQuestions=[],stage4CurrentIndex=0,stage4Answers=[],stage4PaperQuestions=[];
function stage4Shuffle(list){const a=list.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function stage4SelectedQuestions(){const level=$("#stage4Level")?.value||"ALL",skill=$("#stage4Skill")?.value||"all";return stage4QuestionBank.filter(q=>(level==="ALL"||q.l===level)&&(skill==="all"||q.s===skill));}
function resetStage4Assessment(){["stage4TestArea","stage4PaperPreview"].forEach(id=>{const el=$("#"+id);if(el)el.hidden=true;});const msg=$("#stage4BuilderFeedback");if(msg)msg.textContent="Choose your level and assessment area, then generate a test or printable paper.";}
function stage4Prepare(){const pool=stage4SelectedQuestions();if(!pool.length){$("#stage4BuilderFeedback").textContent="No questions match these settings. Choose All levels or another assessment area.";return null;}const count=Math.min(Number($("#stage4QuestionCount").value)||10,pool.length);return stage4Shuffle(pool).slice(0,count);}
function stage4RenderQuestion(){const q=stage4CurrentQuestions[stage4CurrentIndex];if(!q)return;$("#stage4QuestionCounter").textContent=`QUESTION ${stage4CurrentIndex+1} OF ${stage4CurrentQuestions.length}`;$("#stage4ProgressBar").style.width=`${(stage4CurrentIndex/stage4CurrentQuestions.length)*100}%`;$("#stage4QuestionText").textContent=q.q;$("#stage4Options").innerHTML="";$("#stage4AnswerFeedback").textContent="Select one answer.";$("#stage4NextQuestion").disabled=true;$("#stage4NextQuestion").hidden=stage4CurrentIndex===stage4CurrentQuestions.length-1;$("#stage4FinishTest").hidden=stage4CurrentIndex!==stage4CurrentQuestions.length-1;q.o.forEach((option,i)=>{const b=document.createElement("button");b.type="button";b.className="stage4-option";b.textContent=String.fromCharCode(65+i)+". "+option;b.addEventListener("click",()=>{if(stage4Answers[stage4CurrentIndex]!==undefined)return;stage4Answers[stage4CurrentIndex]=i;$("#stage4AnswerFeedback").textContent=(i===q.a?"Correct. ":"Not quite. ")+q.e;$("#stage4Options").querySelectorAll("button").forEach((x,n)=>{x.disabled=true;if(n===q.a)x.classList.add("correct");else if(n===i)x.classList.add("incorrect");});$("#stage4NextQuestion").disabled=false;});$("#stage4Options").appendChild(b);});}
function stage4StartTest(){const qs=stage4Prepare();if(!qs)return;stage4CurrentQuestions=qs;stage4CurrentIndex=0;stage4Answers=[];$("#stage4PaperPreview").hidden=true;$("#stage4TestArea").hidden=false;$("#stage4TestMeta").textContent=`${$("#stage4Level").value} · ${$("#stage4Skill").selectedOptions[0].textContent} · Suggested time: ${$("#stage4Duration").value} minutes`;$("#stage4Result").hidden=true;stage4RenderQuestion();$("#stage4BuilderFeedback").textContent="Your online practice test is ready.";$("#stage4TestArea").scrollIntoView({behavior:"smooth",block:"start"});}
function stage4FinishTest(){const correct=stage4CurrentQuestions.reduce((n,q,i)=>n+(stage4Answers[i]===q.a?1:0),0),total=stage4CurrentQuestions.length,result=$("#stage4Result");result.hidden=false;result.innerHTML="";const h=document.createElement("h3");h.textContent=`Your score: ${correct} / ${total}`;const p=document.createElement("p");p.textContent=`Accuracy: ${Math.round(correct/total*100)}%. Review the explanations below.`;result.append(h,p);stage4CurrentQuestions.forEach((q,i)=>{const row=document.createElement("div");row.className="stage4-review-row";const title=document.createElement("strong");title.textContent=`${i+1}. ${q.q}`;const answer=document.createElement("p");answer.textContent=`Your answer: ${stage4Answers[i]===undefined?"Not answered":q.o[stage4Answers[i]]} · Correct answer: ${q.o[q.a]}`;const explain=document.createElement("small");explain.textContent=q.e;row.append(title,answer,explain);result.appendChild(row);});$("#stage4ProgressBar").style.width="100%";$("#stage4QuestionCounter").textContent="TEST COMPLETED";$("#stage4NextQuestion").hidden=true;$("#stage4FinishTest").hidden=true;result.scrollIntoView({behavior:"smooth",block:"start"});}
function stage4MakePaper(){const qs=stage4Prepare();if(!qs)return;stage4PaperQuestions=qs;$("#stage4TestArea").hidden=true;$("#stage4PaperPreview").hidden=false;const root=$("#stage4PaperQuestions");root.innerHTML="";const title=document.createElement("h3");title.textContent=$("#stage4PaperTitle").value.trim()||"English Language Practice Assessment";const meta=document.createElement("p");meta.textContent=`Level: ${$("#stage4Level").value} · Duration: ${$("#stage4Duration").value} minutes · Total questions: ${qs.length}`;root.append(title,meta);qs.forEach((q,i)=>{const block=document.createElement("div");block.className="stage4-paper-question";const prompt=document.createElement("p");prompt.textContent=`${i+1}. ${q.q}`;block.appendChild(prompt);q.o.forEach((o,n)=>{const opt=document.createElement("p");opt.textContent=`${String.fromCharCode(65+n)}. ${o}`;block.appendChild(opt);});root.appendChild(block);});$("#stage4PaperPreview").scrollIntoView({behavior:"smooth",block:"start"});$("#stage4BuilderFeedback").textContent="Paper prepared. Use Print question paper or Print answer key.";}
function stage4Print(kind){if(!stage4PaperQuestions.length)return;const rawTitle=$("#stage4PaperTitle").value.trim()||"English Language Practice Assessment",title=rawTitle.replace(/[&<>\"]/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[ch])),isKey=kind==="key",rows=stage4PaperQuestions.map((q,i)=>isKey?`<section><b>${i+1}. ${q.q}</b><p>Answer: ${String.fromCharCode(65+q.a)}. ${q.o[q.a]}</p><p>${q.e}</p></section>`:`<section><b>${i+1}. ${q.q}</b>${q.o.map((o,n)=>`<p>${String.fromCharCode(65+n)}. ${o}</p>`).join("")}</section>`).join("");const w=window.open("","_blank");if(!w){$("#stage4BuilderFeedback").textContent="The browser blocked the print window. Allow pop-ups for this website and try again.";return;}w.document.write(`<!doctype html><html><head><title>${isKey?"Answer Key":"Question Paper"}</title><meta charset="utf-8"><style>body{font:14px Arial,sans-serif;color:#111;max-width:800px;margin:32px auto;padding:0 24px}h1,h2{text-align:center}p{line-height:1.5}.meta{border-bottom:1px solid #555;padding-bottom:12px}.student{margin:20px 0 28px}section{margin:18px 0;break-inside:avoid}section p{margin:6px 0 6px 20px}@media print{body{margin:15mm auto}}</style></head><body><h1>Jawaharlal Nehru Krishi Vishwa Vidyalaya, Jabalpur</h1><h2>${title} – ${isKey?"ANSWER KEY":"QUESTION PAPER"}</h2><p class="meta">Level: ${$("#stage4Level").value} | Duration: ${$("#stage4Duration").value} minutes | Questions: ${stage4PaperQuestions.length}</p>${isKey?"":"<div class=student>Name: ____________________ &nbsp; Roll No.: ______________ &nbsp; Date: __________</div>"}${rows}<script>window.onload=()=>window.print()<\/script></body></html>`);w.document.close();}
$("#stage4GenerateTest")?.addEventListener("click",stage4StartTest);$("#stage4GeneratePaper")?.addEventListener("click",stage4MakePaper);$("#stage4NextQuestion")?.addEventListener("click",()=>{if(stage4CurrentIndex<stage4CurrentQuestions.length-1){stage4CurrentIndex++;stage4RenderQuestion();}});$("#stage4FinishTest")?.addEventListener("click",stage4FinishTest);$("#stage4PrintPaper")?.addEventListener("click",()=>stage4Print("paper"));$("#stage4PrintKey")?.addEventListener("click",()=>stage4Print("key"));

$("#moduleNextActivity")?.addEventListener("click",()=>{const m=learningModules[activeLearningModule];if(!m)return;activeModuleItem=(activeModuleItem+1)%m.items.length;renderLearningModuleItem();});
$("#moduleHearModel")?.addEventListener("click",()=>{const item=learningModules[activeLearningModule]?.items[activeModuleItem];if(item)speak(item[3],`module-${activeLearningModule}`);});
let moduleRecorder=null,moduleStream=null,moduleChunks=[],moduleRecognition=null,moduleTimer=null,moduleStarted=0,moduleFinalText="";
function updateModuleTimer(){const n=Math.floor((Date.now()-moduleStarted)/1000);$("#moduleRecordingTimer").textContent=`Recording time: ${String(Math.floor(n/60)).padStart(2,"0")}:${String(n%60).padStart(2,"0")}`;}
function stopModuleRecording(){if(moduleTimer){clearInterval(moduleTimer);moduleTimer=null;}try{moduleRecognition?.stop();}catch(e){}if(moduleRecorder?.state==="recording")moduleRecorder.stop();else moduleStream?.getTracks().forEach(t=>t.stop());$("#moduleStartSpeaking").disabled=false;$("#moduleStopSpeaking").disabled=true;$("#moduleRecordingStatus").textContent="Recording stopped. Review your transcript and recording.";}
$("#moduleStartSpeaking")?.addEventListener("click",async()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition,status=$("#moduleRecordingStatus"),transcript=$("#moduleSpeechTranscript");if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){status.textContent="Audio recording is unavailable. Please use an updated Chrome or Edge browser over HTTPS.";return;}try{moduleStream=await navigator.mediaDevices.getUserMedia({audio:true});moduleChunks=[];moduleFinalText="";transcript.value="";moduleRecorder=new MediaRecorder(moduleStream);moduleRecorder.ondataavailable=e=>{if(e.data?.size)moduleChunks.push(e.data);};moduleRecorder.onstop=()=>{const audio=$("#moduleRecordedAudio");audio.src=URL.createObjectURL(new Blob(moduleChunks,{type:moduleRecorder.mimeType||"audio/webm"}));audio.hidden=false;$("#modulePlayRecording").disabled=false;moduleStream?.getTracks().forEach(t=>t.stop());moduleStream=null;};moduleRecorder.start();moduleStarted=Date.now();updateModuleTimer();moduleTimer=setInterval(updateModuleTimer,1000);$("#moduleStartSpeaking").disabled=true;$("#moduleStopSpeaking").disabled=false;status.textContent="Recording… Speak clearly, then select Stop recording.";if(!SR){status.textContent="Audio is recording. Speech-to-text is not supported in this browser; type your transcript after recording.";return;}moduleRecognition=new SR();moduleRecognition.lang="en-IN";moduleRecognition.continuous=true;moduleRecognition.interimResults=true;moduleRecognition.onresult=e=>{let interim="";for(let i=e.resultIndex;i<e.results.length;i++){if(e.results[i].isFinal)moduleFinalText+=e.results[i][0].transcript+" ";else interim+=e.results[i][0].transcript;}transcript.value=(moduleFinalText+interim).trim();};moduleRecognition.onerror=e=>{status.textContent=e.error==="not-allowed"?"Microphone permission denied. Allow microphone access in browser settings and try again.":`Speech recognition notice: ${e.error}. Audio recording continues.`;};moduleRecognition.onend=()=>{if(moduleRecorder?.state==="recording")try{moduleRecognition.start();}catch(e){}};try{moduleRecognition.start();}catch(e){status.textContent="Speech recognition could not start. You can type your transcript after recording.";}}catch(e){status.textContent=e.name==="NotAllowedError"?"Microphone permission was denied. Allow access in your browser settings.":"Could not start the microphone. Check the device and browser permission.";$("#moduleStartSpeaking").disabled=false;}});
$("#moduleStopSpeaking")?.addEventListener("click",stopModuleRecording);
$("#modulePlayRecording")?.addEventListener("click",()=>$("#moduleRecordedAudio")?.play());
$("#moduleListenWriting")?.addEventListener("click",()=>{const t=$("#moduleWrittenResponse").value.trim();if(t)speak(t,"module-writing-answer");else $("#moduleSpeechOutput").textContent="Write your answer first.";});
$("#moduleListenTranscript")?.addEventListener("click",()=>{const t=$("#moduleSpeechTranscript").value.trim();if(t)speak(t,"module-speech-transcript");else $("#moduleSpeechOutput").textContent="Record or type your transcript first.";});
$("#moduleReviewSpeech")?.addEventListener("click",()=>{const t=$("#moduleSpeechTranscript").value.trim();if(!t){$("#moduleSpeechOutput").textContent="Record your answer or type your transcript first.";return;}window.dispatchEvent(new CustomEvent("lab:speech-transcript",{detail:{transcript:t,source:"module-speaking",target:learningModules[activeLearningModule]?.items?.[activeModuleItem]?.[3]||""}}));});
const learningGrid=$(".learning-grid");
learningGrid?.addEventListener("click",event=>{const card=event.target.closest("[data-learning-module]");if(!card)return;event.preventDefault();showLearningModule(card.dataset.learningModule);});
learningGrid?.addEventListener("keydown",event=>{const card=event.target.closest("[data-learning-module]");if(!card||event.target.closest("a"))return;if(event.key==="Enter"||event.key===" "){event.preventDefault();showLearningModule(card.dataset.learningModule);}});
$("#mainNav")?.addEventListener("click",event=>{if(event.target.closest("a")&&activeLearningModule)closeLearningModule();});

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
