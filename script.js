const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
$("#year").textContent = new Date().getFullYear();

const storeKey = "jnkvv-language-lab-progress-v1";
function getProgress(){ try{return JSON.parse(localStorage.getItem(storeKey)) || {days:[],quizzes:[],best:0};}catch(e){return {days:[],quizzes:[],best:0};}}
function saveProgress(p){try{localStorage.setItem(storeKey,JSON.stringify(p));}catch(e){}}
function markPractice(){const p=getProgress(),d=new Date().toISOString().slice(0,10);if(!p.days.includes(d))p.days.push(d);saveProgress(p);renderProgress();}
function renderProgress(){const p=getProgress();$("#daysCount").textContent=p.days.length;$("#quizCount").textContent=p.quizzes.length;$("#bestScore").textContent=p.quizzes.length?p.best+"%":"—";}
renderProgress();

$("#menuToggle").addEventListener("click",()=>$("#mainNav").classList.toggle("open"));
$$(".nav-link").forEach(a=>a.addEventListener("click",()=>$("#mainNav").classList.remove("open")));

const activities={
 speaking:{label:"SPEAKING • ACTIVITY 01",title:"Introduce yourself",instruction:"Read the prompt, then use the microphone to practise your introduction.",prompt:"“Hello! My name is ____. I am a student of agriculture. I want to improve my communication skills.”",model:"Hello! My name is [your name]. I am a student of agriculture. I want to improve my communication skills."},
 listening:{label:"LISTENING • ACTIVITY 02",title:"Listen and understand",instruction:"Listen to the model sentence. Repeat it aloud and focus on each word.",prompt:"“Good communication begins with careful listening.”",model:"Good communication begins with careful listening."},
 pronunciation:{label:"PRONUNCIATION • ACTIVITY 03",title:"Practise clear pronunciation",instruction:"Listen to the phrase and repeat it slowly. Pay attention to the sounds and word stress.",prompt:"“Agriculture plays an important role in our economy.”",model:"Agriculture plays an important role in our economy."},
 vocabulary:{label:"VOCABULARY • ACTIVITY 04",title:"Word of the day: Sustainable",instruction:"Learn the word, hear its pronunciation and practise using it in a sentence.",prompt:"SUSTAINABLE — able to continue over a long period without harming resources. Example: Sustainable farming protects natural resources.",model:"Sustainable. Sustainable farming protects natural resources."},
 agriculture:{label:"AGRICULTURE ENGLISH • ACTIVITY 05",title:"Explain an agricultural topic",instruction:"Practise describing a familiar agricultural topic in two or three sentences.",prompt:"“Crop rotation is the practice of growing different crops in sequence on the same field. It helps maintain soil health.”",model:"Crop rotation is the practice of growing different crops in sequence on the same field. It helps maintain soil health."},
 career:{label:"CAREER COMMUNICATION • ACTIVITY 06",title:"Interview introduction",instruction:"Practise a short and confident response to the interview question: Tell me about yourself.",prompt:"“I am a motivated student with an interest in agriculture, learning and problem-solving. I enjoy working in teams and developing new skills.”",model:"I am a motivated student with an interest in agriculture, learning and problem-solving. I enjoy working in teams and developing new skills."}
};
let currentActivity="speaking";
function renderActivity(key){currentActivity=key;const a=activities[key];$("#practicePanel").innerHTML=`
<div class="panel-label">${a.label}</div><h3>${a.title}</h3><p class="panel-instruction">${a.instruction}</p>
<div class="prompt-box">${a.prompt}</div><div class="practice-controls">
<button class="btn btn-primary" id="startSpeech">🎙️ Start speaking</button>
<button class="btn btn-outline-light" id="speakModel">▶ Hear model</button></div>
<div class="speech-output" id="speechOutput" aria-live="polite">Your speech practice will appear here when supported by your browser.</div>
<p class="privacy-note">🔒 Your speech is processed by your browser's speech service when available. This demo does not save or upload recordings.</p>`;
$$(".practice-tab").forEach(b=>b.classList.toggle("selected",b.dataset.tab===key));
bindPracticeButtons();
}
$$(".practice-tab").forEach(b=>b.addEventListener("click",()=>renderActivity(b.dataset.tab)));
$$("[data-practice]").forEach(a=>a.addEventListener("click",()=>renderActivity(a.dataset.practice)));

function speak(text){if(!("speechSynthesis" in window)){alert("Text-to-speech is not supported in this browser.");return;}window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang="en-IN";u.rate=.88;window.speechSynthesis.speak(u);markPractice();}
function bindPracticeButtons(){
 const model=$("#speakModel"); if(model)model.addEventListener("click",()=>speak(activities[currentActivity].model));
 const start=$("#startSpeech"); if(start)start.addEventListener("click",()=>{
   const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
   if(!SpeechRecognition){$("#speechOutput").textContent="Speech recognition is not available in this browser. Try the latest Google Chrome or Microsoft Edge, or use the Hear model button and practise aloud.";return;}
   const rec=new SpeechRecognition();rec.lang="en-IN";rec.interimResults=false;rec.maxAlternatives=1;
   $("#speechOutput").textContent="Listening… Please speak clearly.";
   rec.onresult=(event)=>{$("#speechOutput").textContent="You said: "+event.results[0][0].transcript;markPractice();};
   rec.onerror=(event)=>{$("#speechOutput").textContent="Microphone or speech recognition issue: "+event.error+". Check browser microphone permission and try again.";};
   rec.onend=()=>{if($("#speechOutput").textContent==="Listening… Please speak clearly.")$("#speechOutput").textContent="No speech detected. Please try again.";};
   try{rec.start();}catch(e){$("#speechOutput").textContent="Could not start microphone. Please try again.";}
 });
}
bindPracticeButtons();

const questions=[
 {q:"Choose the correct sentence.",o:["She go to college every day.","She goes to college every day.","She going to college every day."],a:1,why:"Use 'goes' with he, she or it in the simple present tense."},
 {q:"What is the opposite of 'increase'?",o:["Improve","Decrease","Develop"],a:1,why:"Decrease means to become smaller or less."},
 {q:"Choose the correct article: '___ university'",o:["A university","An university","The university always"],a:0,why:"'University' begins with a /y/ consonant sound, so use 'a'."},
 {q:"Which word is related to farming?",o:["Irrigation","Navigation","Celebration"],a:0,why:"Irrigation is the artificial application of water to land or crops."},
 {q:"Choose the polite request.",o:["Give me your notes.","You must give notes.","Could you please share your notes?"],a:2,why:"'Could you please…?' is a polite way to make a request."}
];
let qIndex=0,answers=[],selected=null,quizFinished=false;
function renderQuestion(){
 quizFinished=false;
 const q=questions[qIndex];$("#questionProgress").textContent=`QUESTION ${qIndex+1} OF ${questions.length}`;
 $("#quizProgressBar").style.width=((qIndex+1)/questions.length*100)+"%";$("#questionText").textContent=q.q;
 $("#answerOptions").innerHTML="";$("#feedback").textContent="Select one answer to continue.";$("#nextQuestion").disabled=true;selected=null;
 q.o.forEach((option,i)=>{const b=document.createElement("button");b.className="answer-option";b.textContent=String.fromCharCode(65+i)+". "+option;b.addEventListener("click",()=>chooseAnswer(i));$("#answerOptions").appendChild(b);});
 $("#nextQuestion").textContent=qIndex===questions.length-1?"See my result →":"Next question →";
}
function chooseAnswer(i){
 if(selected!==null)return;selected=i;const q=questions[qIndex],buttons=$$(".answer-option");
 buttons.forEach((b,j)=>{if(j===q.a)b.classList.add("correct");if(j===i&&i!==q.a)b.classList.add("wrong");});
 const ok=i===q.a;answers.push(ok);$("#feedback").textContent=(ok?"Correct! ":"Not quite. ")+q.why;$("#nextQuestion").disabled=false;
}
$("#nextQuestion").addEventListener("click",()=>{
 if(quizFinished){qIndex=0;answers=[];selected=null;renderQuestion();return;}
 if(selected===null)return;
 if(qIndex<questions.length-1){qIndex++;renderQuestion();return;}
 quizFinished=true;
 const score=Math.round(answers.filter(Boolean).length/questions.length*100),p=getProgress();p.quizzes.push({date:new Date().toISOString(),score});p.best=Math.max(p.best,score);saveProgress(p);renderProgress();
 $("#questionProgress").textContent="QUIZ COMPLETED";$("#quizProgressBar").style.width="100%";
 $("#questionText").textContent=`You scored ${score}%`;$("#answerOptions").innerHTML=`<div class="prompt-box">${score>=80?"Excellent work! Keep practising to maintain your progress.":score>=60?"Good effort! Review the explanations and try again.":"Keep learning! Revisit the modules and take the quiz again."}</div>`;
 $("#feedback").textContent=`${answers.filter(Boolean).length} out of ${questions.length} correct.`;$("#nextQuestion").textContent="Try again ↻";$("#nextQuestion").disabled=false;
});
renderQuestion();
