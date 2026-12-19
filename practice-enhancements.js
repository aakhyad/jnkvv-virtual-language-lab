/* JNKVV Virtual Language Laboratory — expanded practice activities.
   Local feedback is educational guidance, not a substitute for teacher/AI assessment. */
(() => {
  'use strict';
  const $ = (s, root=document) => root.querySelector(s);
  const make = (tag, cls, text) => { const el=document.createElement(tag); if(cls) el.className=cls; if(text!==undefined) el.textContent=text; return el; };
  const safeText = s => String(s||'').trim();
  const passages = [
    {level:'A1',title:'A Day at the College Farm',text:'Students visit the college farm every morning. They observe crops, water the plants and learn how farmers care for the soil. Their teacher explains each activity. The students write short notes in their notebooks.',qs:[['Where do the students visit?',['A college farm','A railway station','A market'],0,'The passage says that students visit the college farm.'],['What do students write?',['Long stories','Short notes','Letters'],1,'They write short notes in their notebooks.']]},
    {level:'A2',title:'Saving Water in Agriculture',text:'Water is an important resource for agriculture. Farmers can save water by using drip irrigation, repairing leaks and watering crops at suitable times. They should also keep the soil covered to reduce evaporation. These simple practices can support healthy crops and use water more efficiently.',qs:[['Which method delivers water near plant roots?',['Drip irrigation','Flooding a road','Deep ploughing'],0,'Drip irrigation delivers water close to plant roots.'],['Why should soil be covered?',['To increase evaporation','To reduce evaporation','To remove nutrients'],1,'A soil cover can reduce water loss through evaporation.']]},
    {level:'B1',title:'Soil Testing and Crop Production',text:'Soil testing is an important practice in modern agriculture. It helps farmers understand the nutrient status of their soil and determine suitable fertiliser applications. Farmers collect representative samples from different parts of a field and send them to a recognised laboratory. Based on the results, experts can recommend nutrient management practices. Regular testing can improve productivity and reduce unnecessary input costs.',qs:[['What does soil testing help farmers understand?',['Soil nutrient status','Market prices only','Weather forecasts'],0,'Soil testing provides information about soil nutrient status.'],['Why are representative samples collected?',['To avoid laboratory work','To reflect field conditions more reliably','To increase fertiliser use'],1,'Representative samples help provide a more reliable picture of the field.']]},
    {level:'B2',title:'Climate-Smart Farming',text:'Climate-smart agriculture seeks to improve productivity while strengthening resilience and reducing avoidable emissions. Practices may include diversified cropping, efficient irrigation, improved soil management and timely weather information. The most suitable approach depends on local climate, available resources and farmers’ priorities. Extension services play an important role by translating research findings into practical advice that farmers can apply.',qs:[['What is the central aim of climate-smart agriculture?',['Only increasing farm size','Balancing productivity, resilience and emissions','Replacing all local crops'],1,'The paragraph identifies productivity, resilience and emissions as connected aims.'],['Why do local conditions matter?',['They determine which practices are suitable','They make research unnecessary','They are identical everywhere'],0,'The suitable approach depends on local climate, resources and priorities.']]},
    {level:'C1',title:'Evidence-Based Agricultural Extension',text:'Effective agricultural extension requires more than the dissemination of technical recommendations. Advisers must interpret research evidence, consider the socioeconomic circumstances of farming communities and communicate uncertainty transparently. Participatory approaches can help identify locally relevant constraints and encourage the adaptation of innovations. Consequently, extension programmes should be evaluated not only by the number of activities delivered but also by the quality of farmer engagement and the outcomes achieved.',qs:[['What does the passage argue extension should consider?',['Only the number of meetings','Research evidence and farmers’ circumstances','Only technology cost'],1,'The passage explicitly links research evidence with socioeconomic circumstances.'],['How should extension programmes be evaluated?',['Only by activities delivered','By engagement quality and outcomes as well','By the length of reports'],1,'The final sentence emphasises engagement and outcomes.']]},
    {level:'C2',title:'Interpreting Research Claims',text:'A statistically significant association should not automatically be interpreted as evidence of causation. Researchers must consider study design, potential confounding variables, measurement quality and the plausibility of alternative explanations. Transparent reporting enables readers to distinguish observed relationships from causal inferences. In applied agricultural research, this distinction is particularly important because recommendations may influence resource allocation, production decisions and environmental outcomes.',qs:[['What caution does the passage emphasise?',['Association does not automatically establish causation','All significant results are causal','Study design is irrelevant'],0,'An association alone does not demonstrate a causal relationship.'],['Why is the distinction important in agricultural research?',['It affects practical decisions and outcomes','It removes the need for evidence','It guarantees higher yields'],0,'Recommendations can affect resources, production and the environment.']]}
  ];
  const grammar = [
    ['She go to college every day.','She goes to college every day.','Use “goes” with he, she or it in the simple present.'],
    ['The students is preparing for class.','The students are preparing for class.','Use “are” with a plural subject.'],
    ['I am go to the library yesterday.','I went to the library yesterday.','Use the simple past for a completed action yesterday.'],
    ['Farmers uses modern equipment.','Farmers use modern equipment.','Use the base verb with a plural subject.'],
    ['The experiment provide useful results.','The experiment provides useful results.','A singular subject takes “provides” in the simple present.'],
    ['We discussed about the results.','We discussed the results.','“Discuss” takes a direct object; do not add “about”.'],
    ['She is good in English.','She is good at English.','The usual expression is “good at” a subject or skill.'],
    ['The data shows a clear trend.','The data show a clear trend.','In formal academic usage, “data” is commonly treated as plural.'],
    ['Despite it was raining, we continued.','Although it was raining, we continued.','Use “although” before a clause; “despite” is followed by a noun or -ing form.'],
    ['This methods are useful.','These methods are useful.','Use “these” with a plural noun.']
  ];
  const correctionRules = [
    [/\bI am go(ing)?\b/gi,'I went / I am going','Choose “went” for the past or “am going” for an action happening now.'],
    [/\b(farmers|students|researchers|workers) uses\b/gi,'use','A plural subject takes “use”, not “uses”.'],
    [/\b(farmers|students|researchers|workers) does\b/gi,'do','A plural subject takes “do”, not “does”.'],
    [/\b(he|she|it|the farmer|the student) go\b/gi,'goes','A third-person singular subject takes “goes” in the simple present.'],
    [/\b(for improve|for increase|for reduce)\b/gi,'to improve / to increase / to reduce','Use “to + base verb” to express purpose.'],
    [/\bdiscuss about\b/gi,'discuss','“Discuss” is normally followed directly by its object.'],
    [/\bmore better\b/gi,'better','“Better” is already a comparative form.'],
    [/\ban useful\b/gi,'a useful','“Useful” begins with a /y/ sound, so use “a”.'],
    [/\ba important\b/gi,'an important','Use “an” before a vowel sound.'],
    [/\bthere is many\b/gi,'there are many','Use “are” with a plural noun phrase.']
  ];
  function analyse(text){
    let corrected=text, findings=[];
    for(const [re,replacement,why] of correctionRules){
      const matches=[...corrected.matchAll(new RegExp(re.source,re.flags.includes('g')?re.flags:re.flags+'g'))];
      if(matches.length){ findings.push({wrong:matches.map(m=>m[0]).join(', '),right:replacement,why}); corrected=corrected.replace(re,replacement.split(' / ')[0]); }
    }
    if(text && !/^[A-Z“"']/.test(text)) findings.push({wrong:'Opening letter',right:'Start the sentence with a capital letter.',why:'Begin each complete sentence with a capital letter.'});
    if(text && !/[.!?]["')\]]?$/.test(text.trim())) findings.push({wrong:'Final punctuation',right:'Add a full stop, question mark or exclamation mark.',why:'A complete sentence needs suitable ending punctuation.'});
    return {corrected,findings};
  }
  function addFeedback(host, message, kind=''){host.replaceChildren();host.className='pe-feedback'+(kind?' '+kind:'');host.textContent=message;}
  function buildParagraphPanel(){
    const host=$('#listeningLabPanel'); if(!host || $('#peParagraphLab')) return;
    const panel=make('section','practice-enhancement');panel.id='peParagraphLab';
    panel.append(make('h3','', 'Paragraph listening and comprehension'));
    panel.append(make('p','pe-muted','Listen to a complete paragraph, replay it, reveal the transcript and answer the questions.'));
    const toolbar=make('div','pe-toolbar');const label=make('label','','CEFR level');const select=make('select');select.id='pePassageLevel';['A1','A2','B1','B2','C1','C2'].forEach(v=>{const o=make('option','',v);o.value=v;if(v==='B1')o.selected=true;select.append(o)});label.append(select);toolbar.append(label);
    const title=make('h4','');const paragraph=make('div','pe-paragraph');paragraph.hidden=true;const actions=make('div','pe-toolbar');
    const play=make('button','btn btn-teal','▶ Listen to paragraph');play.type='button';const repeat=make('button','btn btn-light-outline','↻ Repeat');repeat.type='button';const reveal=make('button','btn btn-light-outline','Show transcript');reveal.type='button';const next=make('button','btn btn-light-outline','Next paragraph →');next.type='button';actions.append(play,repeat,reveal,next);
    const questions=make('div','');const feedback=make('div','pe-feedback','Choose a level and answer the questions after listening.');
    panel.append(toolbar,title,actions,paragraph,make('h4','', 'Check your understanding'),questions,feedback);host.append(panel);
    let current=null,shown=false;
    function choose(){const pool=passages.filter(p=>p.level===select.value);current=pool[Math.floor(Math.random()*pool.length)];title.textContent=current.title;paragraph.textContent=current.text;paragraph.hidden=true;shown=false;reveal.textContent='Show transcript';questions.replaceChildren();current.qs.forEach((q,i)=>{const block=make('div','pe-question');block.append(make('strong','',`${i+1}. ${q[0]}`));const opts=make('div','pe-options');q[1].forEach((option,j)=>{const b=make('button','',option);b.type='button';b.addEventListener('click',()=>{opts.querySelectorAll('button').forEach(x=>x.disabled=true);b.setAttribute('aria-pressed','true');addFeedback(feedback,(j===q[2]?'Correct. ':'Not quite. ')+q[3],j===q[2]?'success':'error');});opts.append(b)});block.append(opts);questions.append(block)});addFeedback(feedback,'Listen first, then answer the questions.');}
    function speak(){if(!current)return;if(!('speechSynthesis'in window)){addFeedback(feedback,'Text-to-speech is unavailable in this browser.');return;}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(current.text);u.lang='en-IN';u.rate=.9;speechSynthesis.speak(u);}
    play.addEventListener('click',speak);repeat.addEventListener('click',speak);reveal.addEventListener('click',()=>{shown=!shown;paragraph.hidden=!shown;reveal.textContent=shown?'Hide transcript':'Show transcript';});next.addEventListener('click',choose);select.addEventListener('change',choose);choose();
  }
  function buildReadingErrorPanel(){
    const host=$('#stage3WritingPanel'); if(!host || $('#peProofreadingLab')) return;
    const panel=make('section','practice-enhancement');panel.id='peProofreadingLab';panel.append(make('h3','', 'Proofreading challenge'));
    panel.append(make('p','pe-muted','Read the paragraph, find the language errors and compare your corrections with the answer key.'));
    const prompt=make('div','pe-paragraph','Farmers uses modern technologies to improve agricultural production. Soil testing help farmers identify nutrient deficiencies. Many farmers does not follow the recommended fertiliser application methods. This practices can reduce crop productivity.');
    const answer=make('textarea','pe-writing-input');answer.rows=4;answer.style.width='100%';answer.placeholder='Write the corrected paragraph here...';
    const check=make('button','btn btn-teal','Check my corrections');check.type='button';const reveal=make('button','btn btn-light-outline','Show model answer');reveal.type='button';const out=make('div','pe-feedback','Find and correct the errors before checking.');
    const toolbar=make('div','pe-toolbar');toolbar.append(check,reveal);panel.append(prompt,answer,toolbar,out);host.append(panel);
    const model='Farmers use modern technologies to improve agricultural production. Soil testing helps farmers identify nutrient deficiencies. Many farmers do not follow the recommended fertiliser application methods. These practices can reduce crop productivity.';
    check.addEventListener('click',()=>{const t=answer.value.trim();if(!t){addFeedback(out,'Please write your corrected paragraph first.','error');return;}const a=t.toLowerCase().replace(/[^a-z\s]/g,' ').replace(/\s+/g,' ').trim();const expected=model.toLowerCase().replace(/[^a-z\s]/g,' ').replace(/\s+/g,' ').trim();const words=expected.split(' ');const hit=words.filter((w,i)=>a.split(' ')[i]===w).length;addFeedback(out,`Your response has been checked against the model. Approximate position match: ${Math.round(hit/words.length*100)}%. Review the model answer and compare meaning, grammar and sentence structure.`,hit/words.length>.85?'success':'');});
    reveal.addEventListener('click',()=>{out.replaceChildren();const h=make('strong','','Model answer');const p=make('p','',model);const note=make('p','pe-muted','Key corrections: uses → use; help → helps; does → do; This → These.');out.append(h,p,note);out.className='pe-feedback success';});
  }
  function buildSpeakingFeedback(){
    const host=$('#stage3SpeakingPanel'); if(!host || $('#peSpeakingCoach')) return;
    const panel=make('section','practice-enhancement');panel.id='peSpeakingCoach';
    const speakingTasks=["Introduce yourself and describe your educational background.", "Describe your family and explain what you have learned from them.", "Talk about your daily routine on a college day.", "Describe your college and explain what you like about it.", "Talk about your favourite subject and why you enjoy it.", "Describe a teacher who has influenced you positively.", "Explain one skill you want to develop and why it matters.", "Talk about a hobby that helps you relax or learn.", "Describe a memorable day in your life.", "Explain how you prepare for an examination.", "Describe a challenge you faced and how you handled it.", "Talk about a book, article or story that you enjoyed.", "Describe a place you would like to visit and explain why.", "Explain how you manage your time during a busy week.", "Talk about a person you admire and the qualities you respect.", "Describe a useful habit you want to develop.", "Explain why communication skills are important for students.", "Talk about the benefits of learning English.", "Describe how you use technology for learning.", "Explain how students can maintain a healthy lifestyle.", "Describe a group project you enjoyed or would like to do.", "Talk about the importance of teamwork in college.", "Explain how you deal with nervousness before speaking.", "Describe a situation in which you helped someone.", "Talk about a goal you hope to achieve this year.", "Explain what makes a good friend.", "Describe your favourite festival and how you celebrate it.", "Talk about a traditional food from your region.", "Explain how you would welcome a new student to your college.", "Describe a positive change you would make in your campus.", "Discuss the importance of reading newspapers.", "Explain how social media can support or distract students.", "Describe the qualities of an effective leader.", "Talk about a decision that taught you an important lesson.", "Explain why punctuality matters in academic life.", "Describe how you would organise a college event.", "Discuss the advantages and disadvantages of online learning.", "Explain how students can reduce examination stress.", "Talk about the importance of asking questions in class.", "Describe a subject you find difficult and how you practise it.", "Explain how agriculture contributes to everyday life.", "Describe one problem farmers face and suggest a solution.", "Talk about the importance of soil and water conservation.", "Explain how technology can help farmers.", "Describe the benefits of sustainable agriculture.", "Discuss why food security matters to society.", "Explain how climate change affects agriculture.", "Describe a simple way to reduce food waste.", "Talk about the role of youth in rural development.", "Explain why biodiversity should be protected.", "Give a short presentation about your career goal.", "Describe the career you would like to pursue.", "Explain what makes a professional communication effective.", "Talk about how you would prepare for a job interview.", "Describe three strengths you can offer to a team.", "Explain how you respond to constructive criticism.", "Talk about a time you worked with people who had different ideas.", "Describe how you would solve a disagreement in a group.", "Explain why lifelong learning is important.", "Discuss the role of innovation in solving community problems.", "Give your opinion on whether college attendance should be compulsory.", "Discuss whether examinations are the best way to assess learning.", "Explain whether students should participate in community service.", "Give arguments for and against using mobile phones in classrooms.", "Discuss how colleges can become more environmentally friendly.", "Explain whether artificial intelligence helps students learn better.", "Discuss the importance of digital privacy for young people.", "Give your opinion on whether teamwork is more effective than individual work.", "Discuss how education can reduce inequality.", "Explain how young people can contribute to Viksit Bharat@2047.", "Describe a local environmental issue and propose a practical solution.", "Present an argument for protecting public libraries.", "Discuss the value of practical learning compared with classroom theory.", "Explain how universities can encourage research and innovation.", "Describe how you would communicate scientific information to farmers.", "Discuss the importance of ethics in professional life.", "Explain how misinformation can be identified and avoided.", "Give a balanced view of the benefits and risks of automation.", "Discuss how rural communities can benefit from digital services.", "Present a proposal to improve student participation in college.", "Explain how you would lead a team through a difficult project.", "Discuss a current issue affecting higher education.", "Defend your view on the importance of freedom of expression.", "Compare two approaches to solving a community problem.", "Explain how evidence should guide public decisions.", "Discuss the relationship between economic growth and sustainability.", "Present a persuasive case for investing in education.", "Explain how cultural diversity strengthens learning environments.", "Discuss the responsibilities of scientists towards society.", "Evaluate the impact of digital technology on human relationships.", "Present a solution to improve access to quality education.", "Discuss how institutions should respond to climate challenges.", "Defend a position on the ethical use of artificial intelligence.", "Explain how research findings can be translated into real-world impact.", "Deliver a short talk on the future of agriculture in India.", "Discuss how leadership should balance confidence and humility.", "Present a reasoned argument about the value of interdisciplinary education.", "Explain how you would build trust in a diverse professional team.", "Discuss the role of critical thinking in addressing complex global challenges.", "Deliver a persuasive two-minute talk on a change you want to see in society."];
    let taskIndex=0;
    try {
      const previous=Number(localStorage.getItem('jnkvv_stage3_last_task'));
      const candidates=speakingTasks.map((_,i)=>i).filter(i=>i!==previous);
      taskIndex=candidates[Math.floor(Math.random()*candidates.length)] ?? 0;
      localStorage.setItem('jnkvv_stage3_last_task',String(taskIndex));
    } catch (_) { taskIndex=Math.floor(Math.random()*speakingTasks.length); }
    const prompt=()=>speakingTasks[taskIndex];
    panel.append(make('h3','','Your guided speaking lesson'));
    panel.append(make('p','pe-muted','Follow the four steps. First learn from the example, then plan your ideas, speak, and review your response.'));
    const steps=make('ol','pe-speaking-steps');
    ['Understand the task','Study the example','Plan your own ideas','Speak, review and improve'].forEach(x=>steps.append(make('li','',x)));
    panel.append(steps);
    const task=make('div','pe-model-box');task.append(make('h4','','1. Understand today’s task'));
    const taskText=make('p','',prompt());task.append(taskText);
    const taskNav=make('div','pe-toolbar');
    const nextTask=make('button','btn btn-teal','Next task →');nextTask.type='button';
    const taskCount=make('span','pe-muted',`Task 1 of ${speakingTasks.length}`);taskNav.append(nextTask,taskCount);task.append(taskNav);
    const example=make('div','pe-model-box');example.append(make('h4','','2. Study this example response'));
    const modelText=make('p','', '');
    function refreshTask(){
      const question=prompt();
      taskText.textContent=question;
      const mainPrompt=$('#stage3SpeakingPrompt'); if(mainPrompt) mainPrompt.textContent=question;
      taskCount.textContent=`Task ${taskIndex+1} of ${speakingTasks.length}`;
      modelText.textContent=`A useful way to respond to this task is to begin with a clear main idea. For example, when I consider the question, “${question}”, I would explain my view in a few complete sentences. I would give a relevant reason, add a real or practical example, and explain why the point matters. I would finish with a short concluding sentence. This structure helps me communicate clearly and confidently.`;
      plan.value='';
      transcript.value='';
      feedback.textContent='Your feedback will appear here after you review your answer.';
      status.textContent='New task ready. Read the question and plan your ideas.';
    }
    nextTask.addEventListener('click',()=>{
      const previous=taskIndex;
      const candidates=speakingTasks.map((_,i)=>i).filter(i=>i!==previous);
      taskIndex=candidates[Math.floor(Math.random()*candidates.length)];
      try{localStorage.setItem('jnkvv_stage3_last_task',String(taskIndex));}catch(_){}
      refreshTask();
    });
    refreshTask();
    example.append(modelText);
    const modelActions=make('div','pe-toolbar');const hear=make('button','btn btn-light-outline','▶ Listen to example');hear.type='button';
    const hide=make('button','btn btn-light-outline','Hide example');hide.type='button';modelActions.append(hear,hide);example.append(modelActions);
    hide.addEventListener('click',()=>{modelText.hidden=!modelText.hidden;hide.textContent=modelText.hidden?'Show example':'Hide example';});
    hear.addEventListener('click',()=>{if(!('speechSynthesis'in window)){addFeedback(feedback,'Text-to-speech is not supported in this browser.','error');return;}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(modelText.textContent);u.lang='en-IN';speechSynthesis.speak(u);});
    const planBox=make('div','pe-model-box');planBox.append(make('h4','','3. Plan your own response'));
    planBox.append(make('p','pe-muted','Write short notes before speaking. Try to include your main idea, two supporting details and a concluding sentence.'));
    const plan=make('textarea','pe-transcript');plan.rows=3;plan.placeholder='My main idea…\\nReason or example 1…\\nReason or example 2…\\nMy concluding sentence…';plan.setAttribute('aria-label','Speaking plan');planBox.append(plan);
    const speakBox=make('div','pe-model-box');speakBox.append(make('h4','','4. Speak and review your answer'));
    speakBox.append(make('p','pe-muted','Select Start speaking and allow microphone access. Your recognised words will appear while you speak. You can also type your answer if speech recognition is unavailable.'));
    const controls=make('div','pe-toolbar');const start=make('button','btn btn-teal','● Start speaking');start.type='button';const stop=make('button','btn btn-light-outline','■ Stop');stop.type='button';stop.disabled=true;controls.append(start,stop);
    const status=make('p','pe-muted','Microphone is ready. Use Chrome or Edge on the secure website for speech recognition.');
    const transcript=make('textarea','pe-transcript');transcript.rows=5;transcript.placeholder='Your live transcript will appear here. You may edit it before reviewing.';transcript.setAttribute('aria-label','Live speaking transcript');
    const actions=make('div','pe-toolbar');const listen=make('button','btn btn-light-outline','▶ Listen to my transcript');listen.type='button';const review=make('button','btn btn-teal','Review my answer');review.type='button';const retry=make('button','btn btn-light-outline','Try again');retry.type='button';actions.append(listen,review,retry);
    const feedback=make('div','pe-feedback','Your feedback will appear here after you review your answer.');
    speakBox.append(controls,status,transcript,actions,feedback);
    panel.append(task,example,planBox,speakBox);host.append(panel);
    let recognition=null, active=false, finalParts=[];
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    start.addEventListener('click',()=>{
      if(!SR){status.textContent='Speech recognition is unavailable in this browser. You can type your answer in the transcript box and select Review my answer. Try the latest Chrome or Edge.';return;}
      if(active)return;
      try{
        finalParts=[];transcript.value='';recognition=new SR();recognition.lang='en-IN';recognition.continuous=true;recognition.interimResults=true;recognition.maxAlternatives=1;active=true;
        recognition.onstart=()=>{start.disabled=true;stop.disabled=false;status.textContent='● Listening… Speak now. Your words should appear in the transcript box.';status.className='pe-recording';};
        recognition.onresult=e=>{let interim='';for(let i=e.resultIndex;i<e.results.length;i++){const phrase=e.results[i][0]?.transcript||'';if(e.results[i].isFinal)finalParts.push(phrase.trim());else interim+=phrase;}transcript.value=[finalParts.join(' '),interim].filter(Boolean).join(' ').trim();};
        recognition.onerror=e=>{status.textContent=e.error==='not-allowed'?'Microphone permission was denied. Click the lock icon near the website address, allow Microphone, and reload.':`Speech recognition issue: ${e.error}. You can type your answer instead.`;status.className='pe-muted';};
        recognition.onend=()=>{active=false;start.disabled=false;stop.disabled=true;status.textContent=transcript.value.trim()?'Recording stopped. Review your transcript below.':'No speech was recognised. Check microphone permission or type your answer.';status.className='pe-muted';};
        recognition.start();
      }catch(error){active=false;start.disabled=false;stop.disabled=true;status.textContent='Could not start the microphone. Check browser microphone permission and try again.';}
    });
    stop.addEventListener('click',()=>{active=false;try{recognition?.stop();}catch(_){}start.disabled=false;stop.disabled=true;});
    listen.addEventListener('click',()=>{if(!transcript.value.trim()){status.textContent='Please speak or type an answer first.';return;}if('speechSynthesis'in window){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(transcript.value);u.lang='en-IN';speechSynthesis.speak(u);}else status.textContent='Text-to-speech is not supported in this browser.';});
    review.addEventListener('click',()=>{
      const text=transcript.value.trim();if(!text){addFeedback(feedback,'Please speak or type your answer before reviewing it.','error');return;}
      const result=analyse(text);feedback.replaceChildren();feedback.className='pe-feedback';
      const words=text.split(/\s+/).filter(Boolean).length;const sentences=(text.match(/[.!?]+/g)||[]).length;
      feedback.append(make('h4','','Your practice review'));
      feedback.append(make('p','',`Response length: ${words} words · Sentence endings detected: ${sentences}.`));
      if(result.findings.length){feedback.append(make('strong','','Language points to review'));const list=make('ul','pe-correction-list');result.findings.forEach(f=>{const li=make('li');li.append(make('span','pe-error',f.wrong+' '),make('span','pe-correct','→ '+f.right),make('div','pe-muted',f.why));list.append(li)});feedback.append(list);feedback.append(make('p','','Suggested text: '+result.corrected));}
      else feedback.append(make('p','','No matching common grammar patterns were detected. This does not guarantee that every sentence is correct.'));
      const checklist=make('ul','pe-speaking-checklist');['Did I answer the task?','Did I use complete sentences?','Did I give at least one reason or example?','Did I finish with a clear concluding sentence?'].forEach(item=>checklist.append(make('li','',item)));feedback.append(make('strong','','Reflect on your attempt'));feedback.append(checklist);
      feedback.append(make('p','pe-muted','This is practice guidance, not a validated pronunciation or fluency score. Review the suggestions, then try again.'));
    });
    retry.addEventListener('click',()=>{transcript.value='';feedback.textContent='Ready for another attempt. Use your plan and try to make your answer clearer.';status.textContent='Ready to practise again.';});
  }
  function buildWritingCoach(){
    const host=$('#stage3WritingPanel');if(!host||$('#peWritingCoach'))return;
    const panel=make('section','practice-enhancement');panel.id='peWritingCoach';panel.append(make('h3','','Detailed writing feedback'));
    panel.append(make('p','pe-muted','Check selected common grammar patterns, capitalisation, punctuation and paragraph development.'));
    const out=make('div','pe-feedback','Write at least one complete sentence, then review your work.');const button=make('button','btn btn-light-outline','Check common language errors');button.type='button';panel.append(button,out);host.append(panel);
    button.addEventListener('click',()=>{const text=safeText($('#stage3WritingResponse')?.value);if(!text){addFeedback(out,'Please write something in the Writing Workshop first.','error');return;}const r=analyse(text);out.replaceChildren();out.className='pe-feedback';out.append(make('strong','','Writing review'));const count=text.split(/\s+/).length;out.append(make('p','',`Word count: ${count}. Sentence endings: ${(text.match(/[.!?](?=\s|$)/g)||[]).length}.`));if(r.findings.length){const ul=make('ul','pe-correction-list');r.findings.forEach(f=>{const li=make('li');li.append(make('span','pe-error',f.wrong+' '),make('span','pe-correct','→ '+f.right),make('div','pe-muted',f.why));ul.append(li)});out.append(ul);out.append(make('p','','Suggested text: '+r.corrected));}else out.append(make('p','','No matching common errors were detected. Review meaning, paragraph structure and evidence as well.'));});
  }
  function buildExtraGrammar(){
    const host=$('#stage3GrammarPanel');if(!host||$('#peGrammarDrill'))return;
    const panel=make('section','practice-enhancement');panel.id='peGrammarDrill';panel.append(make('h3','','More grammar practice'));
    panel.append(make('p','pe-muted','Practise additional sentence-correction questions. Each new question gives an explanation.'));
    const question=make('div','pe-paragraph');const options=make('div','pe-options');const feedback=make('div','pe-feedback','Choose the correct version.');const next=make('button','btn btn-light-outline','Another question →');next.type='button';panel.append(question,options,next,feedback);host.append(panel);let current=-1,order=[];
    function draw(){if(order.length===0)order=grammar.map((_,i)=>i).sort(()=>Math.random()-.5);current=order.pop();const q=grammar[current];question.textContent=q[0];options.replaceChildren();[q[0],q[1],q[1].replace(/\.$/,'')+' incorrectly.'].sort(()=>Math.random()-.5).forEach(opt=>{const b=make('button','',opt);b.type='button';b.addEventListener('click',()=>{options.querySelectorAll('button').forEach(x=>x.disabled=true);const ok=opt===q[1];b.setAttribute('aria-pressed','true');addFeedback(feedback,(ok?'Correct. ':'Not quite. Correct sentence: '+q[1]+' ')+q[2],ok?'success':'error');});options.append(b)});addFeedback(feedback,'Select the grammatically correct sentence.');}
    next.addEventListener('click',draw);draw();
  }
  function init(){buildParagraphPanel();buildReadingErrorPanel();buildSpeakingFeedback();buildWritingCoach();buildExtraGrammar();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
