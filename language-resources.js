/* JNKVV Stage 1 learning resources. Dictionary content is an initial curated sample; expand only with licensed, reviewed data. */
(() => {
  const $ = (s, r=document) => r.querySelector(s);
  const LEVELS = {
    A1: {name:'Beginner', desc:'Understand and use familiar everyday expressions and very basic phrases.'},
    A2: {name:'Elementary', desc:'Communicate in simple routine tasks and describe familiar aspects of your background.'},
    B1: {name:'Intermediate', desc:'Handle familiar situations, describe experiences and give brief reasons for opinions.'},
    B2: {name:'Upper Intermediate', desc:'Interact with fluency and explain viewpoints on a range of academic and professional topics.'},
    C1: {name:'Advanced', desc:'Use language flexibly and effectively for academic, social and professional purposes.'},
    C2: {name:'Proficient', desc:'Understand virtually everything heard or read and express nuanced meaning precisely.'}
  };
  const WORDS = [
    ['ability','क्षमता','The power or skill to do something.','She has the ability to explain complex ideas clearly.','A2','General','/əˈbɪləti/'],
    ['accurate','सटीक','Correct and free from errors.','Accurate records help researchers compare results.','B1','Academic','/ˈækjərət/'],
    ['achieve','प्राप्त करना','To succeed in doing or reaching something.','Students can achieve fluency through regular practice.','A2','General','/əˈtʃiːv/'],
    ['analyse','विश्लेषण करना','To examine information carefully.','The researcher will analyse the soil samples.','B1','Academic','/ˈænəlaɪz/'],
    ['application','अनुप्रयोग; आवेदन','A practical use, or a formal request.','This application helps farmers access weather information.','B1','Academic','/ˌæplɪˈkeɪʃən/'],
    ['beneficial','लाभदायक','Producing a good or helpful effect.','Organic matter is beneficial to soil health.','B2','Agriculture','/ˌbenɪˈfɪʃəl/'],
    ['climate','जलवायु','The usual weather conditions of a region.','Climate influences crop selection and farm planning.','A2','Agriculture','/ˈklaɪmət/'],
    ['communicate','संवाद करना','To share information, ideas or feelings.','Extension workers communicate new practices to farmers.','A2','General','/kəˈmjuːnɪkeɪt/'],
    ['conservation','संरक्षण','The protection of something from loss or damage.','Water conservation is essential in dry regions.','B2','Agriculture','/ˌkɒnsəˈveɪʃən/'],
    ['cultivation','खेती; कृषि','The process of preparing land and growing crops.','Wheat cultivation requires suitable soil and temperature.','B1','Agriculture','/ˌkʌltɪˈveɪʃən/'],
    ['data','आँकड़े; डेटा','Facts or information collected for reference or analysis.','The team collected data from twenty farms.','A2','Academic','/ˈdeɪtə/'],
    ['demonstrate','प्रदर्शित करना','To show clearly how something works or is done.','The scientist will demonstrate the new irrigation method.','B1','Academic','/ˈdemənstreɪt/'],
    ['efficient','कुशल; दक्ष','Working well without wasting time or resources.','Drip irrigation can be an efficient method of water use.','B1','Agriculture','/ɪˈfɪʃənt/'],
    ['environment','पर्यावरण','The natural world and the conditions around us.','Farm practices can affect the environment.','A2','Agriculture','/ɪnˈvaɪrənmənt/'],
    ['evidence','साक्ष्य; प्रमाण','Information that supports whether something is true.','The report presents evidence from field experiments.','B2','Academic','/ˈevɪdəns/'],
    ['fertilizer','उर्वरक','A substance added to soil to support plant growth.','Apply fertilizer according to soil-test recommendations.','A2','Agriculture','/ˈfɜːtəlaɪzə/'],
    ['fluent','धाराप्रवाह','Able to speak or write a language smoothly.','Daily conversation can help learners become more fluent.','B1','General','/ˈfluːənt/'],
    ['harvest','फसल; कटाई','The crop gathered from a field, or the act of gathering it.','Farmers harvest the crop when it reaches maturity.','A2','Agriculture','/ˈhɑːvɪst/'],
    ['hypothesis','परिकल्पना','A proposed explanation that can be tested.','The experiment was designed to test the hypothesis.','C1','Academic','/haɪˈpɒθəsɪs/'],
    ['improve','सुधारना','To make or become better.','Feedback helps students improve their writing.','A2','General','/ɪmˈpruːv/'],
    ['irrigation','सिंचाई','The artificial supply of water to land or crops.','Irrigation scheduling can reduce water wastage.','B1','Agriculture','/ˌɪrɪˈɡeɪʃən/'],
    ['methodology','कार्यप्रणाली','The system of methods used in a study or activity.','The paper explains the research methodology.','C1','Academic','/ˌmeθəˈdɒlədʒi/'],
    ['moisture','नमी','A small amount of water present in something.','Soil moisture should be monitored regularly.','B1','Agriculture','/ˈmɔɪstʃə/'],
    ['nutrient','पोषक तत्व','A substance needed for growth and health.','Nitrogen is an important plant nutrient.','B1','Agriculture','/ˈnjuːtriənt/'],
    ['objective','उद्देश्य','A goal or purpose of an activity or study.','The main objective is to improve water productivity.','B1','Academic','/əbˈdʒektɪv/'],
    ['participate','भाग लेना','To take part in an activity.','All students are encouraged to participate in discussions.','A2','General','/pɑːˈtɪsɪpeɪt/'],
    ['precipitation','वर्षण','Water that falls from the atmosphere as rain, snow or hail.','Precipitation records support crop planning.','C1','Agriculture','/prɪˌsɪpɪˈteɪʃən/'],
    ['reliable','विश्वसनीय','Able to be trusted or depended on.','Use reliable sources when preparing an assignment.','B2','Academic','/rɪˈlaɪəbəl/'],
    ['research','अनुसंधान; शोध','A systematic study to discover or confirm information.','The students presented their research findings.','B1','Academic','/rɪˈsɜːtʃ/'],
    ['resilience','लचीलापन; सहनशीलता','The ability to recover or adapt after difficulty.','Climate resilience is important for sustainable farming.','C1','Agriculture','/rɪˈzɪliəns/'],
    ['sustainable','सतत; टिकाऊ','Able to continue without exhausting resources or causing serious harm.','Sustainable agriculture protects natural resources.','B2','Agriculture','/səˈsteɪnəbəl/'],
    ['technique','तकनीक; विधि','A way of carrying out a particular task.','The trainer explained the sampling technique.','B1','Academic','/tekˈniːk/'],
    ['valid','वैध; मान्य','Well-founded, acceptable or logically sound.','The questionnaire must produce valid results.','B2','Academic','/ˈvælɪd/'],
    ['variety','किस्म; विविधता','A type or form of something; also the quality of being diverse.','This variety performs well under limited rainfall.','A2','Agriculture','/vəˈraɪəti/'],
    ['yield','उपज; उत्पादन','The amount of crop or product produced.','The new practice increased crop yield.','B1','Agriculture','/jiːld/'],
    ['allocate','आवंटित करना','To distribute something for a particular purpose.','The project will allocate funds for field demonstrations.','C1','Academic','/ˈæləkeɪt/'],
    ['coherent','सुसंगत','Logical, clear and well organised.','A coherent paragraph develops one central idea.','C1','Academic','/kəʊˈhɪərənt/'],
    ['facilitate','सुगम बनाना','To make an action or process easier.','Visual aids facilitate understanding during a lecture.','C1','Academic','/fəˈsɪlɪteɪt/'],
    ['mitigate','कम करना; प्रभाव घटाना','To make a harmful effect less severe.','Crop diversification may mitigate climate-related risks.','C1','Agriculture','/ˈmɪtɪɡeɪt/'],
    ['synthesize','संश्लेषित करना; समेकित करना','To combine ideas or information into a coherent whole.','The conclusion synthesizes the major research findings.','C2','Academic','/ˈsɪnθəsaɪz/']
  ].map(([word,hi,meaning,example,level,category,ipa],i)=>({id:i+1,word,hi,meaning,example,level,category,ipa}));
  const STORE = 'jnkvv-stage1-resource-progress-v1';
  let state = {level:'A1', known:[], saved:[], reviews:{}};
  try { state = {...state,...JSON.parse(localStorage.getItem(STORE)||'{}')}; } catch(_) {}
  const save = () => localStorage.setItem(STORE,JSON.stringify(state));
  const escapeHTML = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const levelSelect = $('#cefrLevelSelect');
  if (levelSelect) {
    levelSelect.value = state.level;
    levelSelect.addEventListener('change',()=>{state.level=levelSelect.value;save();renderLevel();renderDictionary();renderFlashcard();});
  }
  function renderLevel(){
    const item=LEVELS[state.level];
    if($('#cefrLevelName')) $('#cefrLevelName').textContent=`${state.level} · ${item.name}`;
    if($('#cefrLevelDescription')) $('#cefrLevelDescription').textContent=item.desc;
    if($('#cefrLevelTip')) $('#cefrLevelTip').textContent=`Suggested focus: ${state.level==='A1'||state.level==='A2'?'basic communication and everyday vocabulary':state.level==='B1'||state.level==='B2'?'independent communication, reading and structured writing':'academic fluency, critical reading and precise expression'}.`;
  }
  function speak(text,lang='en-GB'){
    if(!('speechSynthesis' in window)){alert('Text-to-speech is not available in this browser.');return;}
    speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=lang;u.rate=Number($('#dictionarySpeechRate')?.value||1);speechSynthesis.speak(u);
  }
  function renderDictionary(){
    const q=($('#dictionarySearch')?.value||'').trim().toLowerCase();
    const cat=$('#dictionaryCategory')?.value||'all';
    const lvl=$('#dictionaryLevel')?.value||'all';
    const rows=WORDS.filter(w=>(cat==='all'||w.category.toLowerCase()===cat)&&(lvl==='all'||w.level===lvl)&&(!q||[w.word,w.hi,w.meaning,w.example,w.category].join(' ').toLowerCase().includes(q)));
    const list=$('#dictionaryResults');if(!list)return;list.replaceChildren();
    if(!rows.length){list.innerHTML='<p class="resource-empty">No matching words. Try another spelling or filter.</p>';return;}
    for(const w of rows){const card=document.createElement('article');card.className='dictionary-entry';card.innerHTML=`<div class="dictionary-entry-top"><div><h3>${escapeHTML(w.word)}</h3><p class="dictionary-hindi">${escapeHTML(w.hi)}</p></div><span class="resource-level">${w.level}</span></div><p>${escapeHTML(w.meaning)}</p><p class="dictionary-example"><em>${escapeHTML(w.example)}</em></p><div class="dictionary-entry-foot"><small>${escapeHTML(w.category)} · ${escapeHTML(w.ipa)}</small><button type="button" class="resource-small-button" data-say="${escapeHTML(w.word)}">▶ Listen</button><button type="button" class="resource-small-button" data-add-card="${w.id}">＋ Flashcard</button></div>`;list.append(card);}
  }
  $('#dictionarySearch')?.addEventListener('input',renderDictionary);
  $('#dictionaryCategory')?.addEventListener('change',renderDictionary);
  $('#dictionaryLevel')?.addEventListener('change',renderDictionary);
  let currentCard=null;
  const levelOrder={A1:1,A2:2,B1:3,B2:4,C1:5,C2:6};
  const lastCardKey='jnkvv-flashcard-last-session-v1';
  function renderSavedCards(){
    const list=$('#savedVocabularyList');if(!list)return;
    const saved=WORDS.filter(w=>state.saved.includes(w.id));
    if($('#savedVocabularyCount'))$('#savedVocabularyCount').textContent=`${saved.length} saved`;
    list.replaceChildren();
    if(!saved.length){const empty=document.createElement('p');empty.className='resource-empty';empty.textContent='You have not saved any words yet. Select + Flashcard beside a dictionary word.';list.append(empty);return;}
    saved.forEach(w=>{const row=document.createElement('article');row.className='saved-word-card';const info=document.createElement('div');const word=document.createElement('strong');word.textContent=w.word;const meaning=document.createElement('small');meaning.textContent=`${w.hi} · ${w.level}`;info.append(word,meaning);const actions=document.createElement('div');const listen=document.createElement('button');listen.type='button';listen.textContent='▶ Listen';listen.addEventListener('click',()=>speak(w.word));const review=document.createElement('button');review.type='button';review.textContent='Review';review.addEventListener('click',()=>{currentCard=w;showCurrentCard();document.querySelector('.flashcard-panel')?.scrollIntoView({behavior:'smooth',block:'center'});});actions.append(listen,review);row.append(info,actions);list.append(row);});
  }
  $('#dictionaryResults')?.addEventListener('click',e=>{const say=e.target.closest('[data-say]');const add=e.target.closest('[data-add-card]');if(say)speak(say.dataset.say);if(add){const id=Number(add.dataset.addCard);if(!state.saved.includes(id)){state.saved.push(id);save();}add.textContent='✓ Saved';add.disabled=true;renderSavedCards();}});
  function dueCards(){const now=Date.now();return WORDS.filter(w=>(!state.reviews[w.id]||state.reviews[w.id].due<=now)).sort((a,b)=>levelOrder[a.level]-levelOrder[b.level]||a.id-b.id);}
  function showCurrentCard(){
    if(!currentCard)return;
    if($('#flashcardFront'))$('#flashcardFront').textContent=currentCard.word;
    if($('#flashcardLevel'))$('#flashcardLevel').textContent=`${currentCard.level} · ${currentCard.category}`;
    if($('#flashcardBack'))$('#flashcardBack').innerHTML=`<strong>${escapeHTML(currentCard.hi)}</strong><p>${escapeHTML(currentCard.meaning)}</p><em>${escapeHTML(currentCard.example)}</em><small>${escapeHTML(currentCard.ipa)}</small>`;
    if($('#flashcardBack'))$('#flashcardBack').hidden=true;
    if($('#flashcardReveal'))$('#flashcardReveal').hidden=false;
    if($('#flashcardRate'))$('#flashcardRate').hidden=true;
    try{sessionStorage.setItem(lastCardKey,String(currentCard.id));}catch(_){}
  }
  function renderFlashcard(){
    const due=dueCards();
    if($('#flashcardDueCount'))$('#flashcardDueCount').textContent=`${due.length} due now`;
    if($('#flashcardMasteredCount'))$('#flashcardMasteredCount').textContent=`${state.saved.length} saved`;
    let last='';try{last=sessionStorage.getItem(lastCardKey)||'';}catch(_){}
    const candidates=due.length>1?due.filter(w=>String(w.id)!==last):due;
    currentCard=(candidates.length?candidates:due)[0]||WORDS.find(w=>!state.known.includes(w.id))||WORDS[0];
    showCurrentCard();
    if($('#flashcardStatus'))$('#flashcardStatus').textContent=due.length?'Review the card, then rate your memory. A different due word is selected on refresh.':'No words are due. Browse the dictionary or save a word to your collection.';
    renderSavedCards();
    // Reflect saved state in dictionary search results after each render.
    $('#dictionaryResults')?.querySelectorAll('[data-add-card]').forEach(btn=>{if(state.saved.includes(Number(btn.dataset.addCard))){btn.textContent='✓ Saved';btn.disabled=true;}});
  }
  $('#flashcardReveal')?.addEventListener('click',()=>{if($('#flashcardBack'))$('#flashcardBack').hidden=false;if($('#flashcardReveal'))$('#flashcardReveal').hidden=true;if($('#flashcardRate'))$('#flashcardRate').hidden=false;});
  $('#flashcardSpeak')?.addEventListener('click',()=>{if(currentCard)speak(currentCard.word);});
  $('#flashcardRate')?.addEventListener('click',e=>{const b=e.target.closest('[data-rating]');if(!b||!currentCard)return;const rating=b.dataset.rating;const old=state.reviews[currentCard.id]||{interval:0};const interval=rating==='again'?10/1440:rating==='good'?(old.interval?Math.min(old.interval*2,30):1):1;if(rating==='good') state.known=Array.from(new Set([...state.known,currentCard.id]));state.reviews[currentCard.id]={interval,due:Date.now()+interval*86400000,lastRating:rating};save();renderFlashcard();});
  $('#flashcardNext')?.addEventListener('click',()=>{if(!currentCard)return;state.reviews[currentCard.id]={interval:0,due:Date.now()+60*60*1000,lastRating:'later'};save();renderFlashcard();});
  renderLevel();renderDictionary();renderFlashcard();
  // Offline/PWA caching is intentionally disabled for the current online-only release.
})();
