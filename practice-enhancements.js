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
  const additionalPassages = [
    {level:'A1',title:'A Visit to the Library',text:'Ravi visits the college library after his classes. He returns the book he borrowed last week and chooses a new book about plants. The librarian helps him find the correct shelf. Ravi sits at a desk and reads for thirty minutes before going home.',qs:[['When does Ravi visit the library?',['After his classes','Before breakfast','At midnight'],0,'Ravi visits the library after his classes.'],['Who helps him find the shelf?',['His friend','The librarian','The bus driver'],1,'The librarian helps Ravi find the correct shelf.']]},
    {level:'A1',title:'The Morning at the Farm',text:'Meena reaches the farm at eight in the morning. She checks the young plants with her teacher. Some leaves are dry, so the group waters the plants carefully. They clean the tools and put them away before lunch.',qs:[['What time does Meena reach the farm?',['Eight in the morning','Two in the afternoon','Six in the evening'],0,'The passage says she reaches the farm at eight.'],['Why do the students water some plants?',['The leaves are dry','The soil is frozen','The plants are too tall'],0,'Some leaves are dry, so they water the plants.']]},
    {level:'A1',title:'Buying Seeds',text:'A farmer goes to the village shop to buy vegetable seeds. He asks the shopkeeper for tomato and okra seeds. The shopkeeper shows him two packets and explains the sowing season. The farmer checks the labels and pays for the seeds.',qs:[['Which seeds does the farmer buy?',['Tomato and okra','Wheat and rice','Mango and banana'],0,'He asks for tomato and okra seeds.'],['What does the shopkeeper explain?',['The sowing season','The bus route','The price of land'],0,'The shopkeeper explains the sowing season.']]},
    {level:'A2',title:'Preparing a Field Record',text:'The students are preparing a field record for their practical class. They note the crop variety, date of sowing and number of plants in each row. Their teacher asks them to write observations clearly and use the same units throughout the record. Accurate notes will help them compare the plots later.',qs:[['What details do students record?',['Crop variety and sowing date','Only market prices','Names of visitors'],0,'They record the crop variety, date of sowing and plant numbers.'],['Why should they use the same units?',['To compare plots accurately','To make the record longer','To avoid taking observations'],0,'Consistent units make comparisons more reliable.']]},
    {level:'A2',title:'Composting Farm Waste',text:'Farm waste such as dry leaves and vegetable remains can be used to prepare compost. The materials are collected in a suitable place and kept moist. Over time, microorganisms break them down into a dark material that can improve soil organic matter. Farmers should avoid adding plastic or other non-biodegradable waste.',qs:[['What materials can be composted?',['Dry leaves and vegetable remains','Plastic bags','Glass bottles'],0,'Dry leaves and vegetable remains are suitable compost materials.'],['What should farmers keep out of compost?',['Plastic waste','Dry leaves','Vegetable remains'],0,'The passage says to avoid non-biodegradable waste such as plastic.']]},
    {level:'A2',title:'Checking the Weather',text:'Before sowing, farmers often check the weather forecast. Information about expected rainfall can help them decide when to prepare the field and plant seeds. A forecast is not always exact, so farmers also observe local conditions and seek advice from agricultural officers when needed.',qs:[['How can rainfall information help farmers?',['It helps them plan sowing','It tells them the market price','It replaces field preparation'],0,'Expected rainfall helps farmers decide when to prepare and sow.'],['Why should farmers also observe local conditions?',['Forecasts are not always exact','Weather never changes','Local observations are unnecessary'],0,'Forecasts may not be exact, so local conditions matter.']]},
    {level:'B1',title:'Soil Testing and Crop Production',text:'Soil testing is an important practice in modern agriculture. It helps farmers understand the nutrient status of their soil and determine suitable fertiliser applications. Farmers collect representative samples from different parts of a field and send them to a recognised laboratory. Based on the results, experts can recommend nutrient management practices. Regular testing can improve productivity and reduce unnecessary input costs.',qs:[['What does soil testing help farmers understand?',['Soil nutrient status','Market prices only','Weather forecasts'],0,'Soil testing provides information about soil nutrient status.'],['Why are representative samples collected?',['To avoid laboratory work','To reflect field conditions more reliably','To increase fertiliser use'],1,'Representative samples help provide a more reliable picture of the field.']]},
    {level:'B1',title:'Managing Crop Pests',text:'Integrated pest management combines several methods to keep crop pests below damaging levels. Farmers may monitor fields regularly, use resistant crop varieties, encourage beneficial insects and apply pesticides only when necessary. This approach can reduce unnecessary chemical use while protecting crop health. Successful pest management depends on timely observation and informed decisions.',qs:[['What is the purpose of integrated pest management?',['To keep pests below damaging levels','To remove all insects from farms','To apply pesticides every day'],0,'The approach aims to keep pests below damaging levels.'],['When should pesticides be applied?',['Only when necessary','Every morning','Before checking the field'],0,'The passage recommends applying pesticides only when necessary.']]},
    {level:'B1',title:'Choosing Quality Seeds',text:'Seed quality has a strong influence on crop establishment and yield. Farmers should select varieties suited to their local climate and soil conditions. They should also check the seed label for details such as variety name, lot number, germination percentage and validity date. Buying certified seed from a reliable source can reduce the risk of poor crop establishment.',qs:[['Which information should farmers check on a seed label?',['Germination percentage','Shop decoration','Transport timetable'],0,'The seed label includes the germination percentage.'],['Why choose a locally suitable variety?',['It matches local climate and soil','It always costs more','It removes the need for irrigation'],0,'Varieties should suit local climate and soil conditions.']]},
    {level:'B1',title:'Post-Harvest Storage',text:'After harvesting, grains must be dried properly before storage. High moisture can encourage mould growth and insect activity, leading to quality losses. Farmers should use clean, dry storage structures and inspect stored grain at regular intervals. Good storage practices help maintain grain quality until it is transported or sold.',qs:[['Why should grains be dried before storage?',['To reduce mould and insect problems','To increase moisture','To change the grain variety'],0,'High moisture encourages mould and insects.'],['How often should stored grain be inspected?',['At regular intervals','Only after one year','Never'],0,'The passage recommends regular inspection.']]},
    {level:'B1',title:'Learning Through Field Demonstrations',text:'A field demonstration allows farmers to observe a recommended practice under local conditions. An extension worker may compare two plots, explain the method and invite farmers to discuss the results. Seeing the practice directly can make technical information easier to understand. Farmers can then decide whether the method is appropriate for their own fields.',qs:[['What can farmers observe during a field demonstration?',['A recommended practice','A classroom examination','A market auction'],0,'The demonstration shows a recommended practice in the field.'],['What helps farmers decide whether to adopt a method?',['Discussion and local results','A poster alone','Guesswork'],0,'They can consider the results and discuss local suitability.']]},
    {level:'B2',title:'Efficient Irrigation Scheduling',text:'Irrigation scheduling aims to supply water when crops need it rather than following a fixed routine. Decisions can be informed by crop growth stage, soil moisture, weather conditions and the availability of water. Applying water at the appropriate time may improve water-use efficiency and reduce losses. However, the schedule should be adjusted when rainfall or field conditions change.',qs:[['What should guide irrigation timing?',['Crop needs and field conditions','A fixed calendar alone','The market distance'],0,'Scheduling considers crop stage, soil moisture and weather.'],['Why must schedules be adjusted?',['Rainfall and field conditions can change','Crops never need water','Water availability is constant'],0,'Changing rainfall and field conditions require adjustments.']]},
    {level:'B2',title:'The Role of Agricultural Cooperatives',text:'Agricultural cooperatives can help small farmers access inputs, services and markets. By working collectively, members may improve their bargaining position and share facilities such as storage or processing equipment. The effectiveness of a cooperative, however, depends on transparent governance, member participation and sound financial management. Collective organisation alone does not guarantee success.',qs:[['What may cooperatives help farmers access?',['Inputs, services and markets','Only private transport','Weather control'],0,'The passage lists inputs, services and markets.'],['What does cooperative effectiveness depend on?',['Transparent governance and participation','Membership numbers alone','Avoiding financial records'],0,'Governance, participation and financial management are important.']]},
    {level:'B2',title:'Reading Agricultural Research',text:'When reading a research paper, readers should examine the research question, methods and evidence before accepting its conclusions. The sample size, study location and duration can affect how widely findings may be applied. A result from one region may not transfer directly to another with different soils or climate. Careful reading helps practitioners judge the relevance of research to local decisions.',qs:[['What should readers examine before accepting conclusions?',['Question, methods and evidence','Only the paper title','The number of references alone'],0,'The passage identifies the question, methods and evidence.'],['Why may findings not transfer to another region?',['Soil and climate may differ','Research has no location','All regions are identical'],0,'Different local conditions can limit transferability.']]},
    {level:'B2',title:'Digital Advisory Services',text:'Digital agricultural advisory services can deliver weather alerts, market information and crop-management guidance to farmers. Their usefulness depends on the accuracy of the information, language accessibility and the ability of users to interpret recommendations. Providers should also consider farmers who have limited internet access or digital skills. Combining digital messages with local extension support can improve reach and understanding.',qs:[['What information can digital advisory services provide?',['Weather and crop guidance','Only entertainment','Personal examination results'],0,'The passage lists weather alerts, market information and crop guidance.'],['Why combine digital messages with extension support?',['To improve reach and understanding','To remove all human support','To reduce information quality'],0,'Local support can help users access and interpret advice.']]},
    {level:'C1',title:'Balancing Productivity and Sustainability',text:'Agricultural policy frequently faces the challenge of reconciling immediate production goals with long-term environmental integrity. Intensification may raise output, yet its consequences depend on how land, water, nutrients and biodiversity are managed. Policy instruments should therefore account for local ecological limits and distributional effects, rather than relying on aggregate yield indicators alone. A credible sustainability assessment must consider both measurable outcomes and the communities that experience them.',qs:[['What tension does the passage identify?',['Immediate production and long-term environmental integrity','Research and teaching','Storage and transport'],0,'The passage discusses balancing production with environmental integrity.'],['Why are yield indicators alone insufficient?',['They may overlook ecological and social effects','They always measure biodiversity','They describe every community equally'],0,'A broader assessment includes ecological limits and distributional effects.']]},
    {level:'C1',title:'Interpreting Agricultural Data',text:'Agricultural datasets often combine measurements collected across seasons, locations and management systems. Before drawing conclusions, analysts should investigate missing observations, inconsistent measurement protocols and possible sources of bias. Statistical precision cannot compensate for weak data quality or an inappropriate sampling design. Clear documentation of data processing enables other researchers to evaluate the robustness of the findings and reproduce the analysis.',qs:[['What should analysts investigate before drawing conclusions?',['Missing data and measurement inconsistencies','Only the chart colours','The paper length'],0,'The passage names missing observations and inconsistent protocols.'],['What does clear documentation enable?',['Evaluation and reproduction of analysis','Automatic proof of causation','Removal of all uncertainty'],0,'Documentation helps others evaluate and reproduce the analysis.']]},
    {level:'C1',title:'Participatory Technology Development',text:'Technologies intended for farming communities are more likely to be useful when intended users contribute to their design and evaluation. Farmers can identify practical constraints that may be overlooked in laboratory settings, including labour availability, repair costs and compatibility with existing practices. Participation should not be treated as a ceremonial consultation; it requires meaningful opportunities to influence decisions. Such engagement can improve both relevance and the prospects of sustained adoption.',qs:[['What can farmers identify through participation?',['Practical constraints in real settings','Only laboratory results','Unrelated market trends'],0,'Farmers can identify labour, repair and compatibility constraints.'],['What makes participation meaningful?',['Users can influence decisions','Users only attend a launch','Feedback is never considered'],0,'Meaningful participation gives users influence over decisions.']]},
    {level:'C2',title:'Uncertainty in Climate Projections',text:'Climate projections provide conditional estimates rather than precise descriptions of future local weather. Their interpretation requires attention to emissions assumptions, model structure, spatial resolution and natural variability. For agricultural planning, the most defensible use of projections is often to test the robustness of strategies across a range of plausible futures. This approach shifts attention from predicting a single outcome to preparing for uncertainty while avoiding false confidence.',qs:[['How should climate projections be understood?',['As conditional estimates','As exact daily forecasts','As observations of the past only'],0,'The passage describes projections as conditional estimates.'],['What is a defensible planning approach?',['Test strategies across plausible futures','Depend on one predicted outcome','Ignore uncertainty'],0,'The passage recommends testing robustness across plausible futures.']]},
    {level:'C2',title:'Research Integrity and Reproducibility',text:'Research integrity is sustained through transparent methods, responsible data stewardship and accurate representation of evidence. Reproducibility is not merely a technical convenience; it enables scrutiny, correction and cumulative knowledge building. Where datasets cannot be shared because of legal, ethical or practical restrictions, researchers should explain the constraints and provide sufficient methodological detail for meaningful assessment. Trust is strengthened when limitations are disclosed rather than concealed.',qs:[['Why is reproducibility important?',['It enables scrutiny and cumulative knowledge','It guarantees every hypothesis is correct','It removes the need for peer review'],0,'Reproducibility supports scrutiny, correction and knowledge building.'],['What should researchers do when data cannot be shared?',['Explain restrictions and provide methodological detail','Ignore the limitation','Claim the data are public'],0,'The passage recommends explaining constraints and methods.']]},
    {level:'C2',title:'Equity in Agricultural Innovation',text:'The success of agricultural innovation should not be judged solely by aggregate productivity gains. An intervention may generate substantial benefits while distributing costs and opportunities unevenly among farmers, workers and rural households. Evaluation should therefore examine who can access the technology, who bears its risks and whether institutional arrangements enable meaningful participation. A more comprehensive account of innovation places equity alongside efficiency and environmental performance.',qs:[['Why are aggregate productivity gains insufficient?',['Benefits and costs may be unevenly distributed','They always measure equity','They show every household outcome'],0,'The passage notes that costs and opportunities may be unevenly distributed.'],['What dimensions should evaluation consider?',['Access, risks and participation','Only purchase price','Only total production'],0,'The passage highlights access, risk and participation.']]}
  ];
  passages.push(...additionalPassages);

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
    let currentIndex=0,shown=false;
    const nav=make('div','pe-toolbar pe-paragraph-navigation');
    const previous=make('button','btn btn-light-outline','← Previous paragraph');previous.type='button';
    const count=make('span','pe-task-count','Paragraph 1');
    nav.append(previous,count);actions.append(nav);
    function choose(nextIndex=0){
      const pool=passages.filter(p=>p.level===select.value);
      if(!pool.length){title.textContent='No paragraphs available';paragraph.textContent='Please choose another level.';questions.replaceChildren();return;}
      currentIndex=((nextIndex%pool.length)+pool.length)%pool.length;
      const current=pool[currentIndex];
      title.textContent=current.title;paragraph.textContent=current.text;paragraph.hidden=true;shown=false;reveal.textContent='Show transcript';
      count.textContent=`Paragraph ${currentIndex+1} of ${pool.length}`;
      previous.disabled=currentIndex===0;next.textContent=currentIndex===pool.length-1?'Restart paragraphs ↻':'Next paragraph →';
      questions.replaceChildren();current.qs.forEach((q,i)=>{const block=make('div','pe-question');block.append(make('strong','',`${i+1}. ${q[0]}`));const opts=make('div','pe-options');q[1].forEach((option,j)=>{const b=make('button','',option);b.type='button';b.addEventListener('click',()=>{opts.querySelectorAll('button').forEach(x=>x.disabled=true);b.setAttribute('aria-pressed','true');addFeedback(feedback,(j===q[2]?'Correct. ':'Not quite. ')+q[3],j===q[2]?'success':'error');});opts.append(b)});block.append(opts);questions.append(block)});
      addFeedback(feedback,'Listen first, then answer the questions.');
    }
    function speak(){const pool=passages.filter(p=>p.level===select.value);const current=pool[currentIndex];if(!current)return;if(!('speechSynthesis'in window)){addFeedback(feedback,'Text-to-speech is unavailable in this browser.');return;}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(current.text);u.lang='en-IN';u.rate=.9;speechSynthesis.speak(u);}
    play.addEventListener('click',speak);repeat.addEventListener('click',speak);reveal.addEventListener('click',()=>{shown=!shown;paragraph.hidden=!shown;reveal.textContent=shown?'Hide transcript':'Show transcript';});
    next.addEventListener('click',()=>choose(currentIndex+1));previous.addEventListener('click',()=>choose(currentIndex-1));select.addEventListener('change',()=>choose(0));choose(0);
  }
  function buildReadingErrorPanel(){
    const host=$('#stage3WritingPanel');
    if(!host || $('#peProofreadingLab')) return;

    const panel=make('section','practice-enhancement');
    panel.id='peProofreadingLab';
    panel.append(make('h3','','Proofreading challenge'));
    panel.append(make('p','pe-muted','Read the paragraph and rewrite it correctly. After you check, each sentence will be marked so you can see what needs correction and compare it with the model answer.'));

    const originalSentences=[
      'Farmers uses modern technologies to improve agricultural production.',
      'Soil testing help farmers identify nutrient deficiencies.',
      'Many farmers does not follow the recommended fertiliser application methods.',
      'This practices can reduce crop productivity.'
    ];
    const correctSentences=[
      'Farmers use modern technologies to improve agricultural production.',
      'Soil testing helps farmers identify nutrient deficiencies.',
      'Many farmers do not follow the recommended fertiliser application methods.',
      'These practices can reduce crop productivity.'
    ];
    const prompt=make('div','pe-paragraph');
    prompt.setAttribute('aria-label','Paragraph containing four sentences to correct');
    originalSentences.forEach((sentence,i)=>{
      const line=make('p','pe-proofread-original',`${i+1}. ${sentence}`);
      prompt.append(line);
    });

    const answer=make('textarea','pe-writing-input');
    answer.rows=5;
    answer.style.width='100%';
    answer.placeholder='Rewrite all four sentences here, one after another...';
    answer.setAttribute('aria-label','Your corrected paragraph');

    const check=make('button','btn btn-teal','Check my corrections');
    check.type='button';
    const reset=make('button','btn btn-light-outline','Try again');
    reset.type='button';
    const toolbar=make('div','pe-toolbar');
    toolbar.append(check,reset);

    const out=make('div','pe-feedback','Write your corrected paragraph, then select “Check my corrections”.');
    const review=make('div','pe-proofread-review');
    panel.append(prompt,answer,toolbar,out,review);
    host.append(panel);

    const normalize=s=>String(s||'')
      .toLowerCase()
      .replace(/[’']/g,"'")
      .replace(/[^a-z0-9\s']/g,' ')
      .replace(/\s+/g,' ')
      .trim();

    function splitSentences(value){
      return String(value||'').match(/[^.!?]+[.!?]?/g)?.map(s=>s.trim()).filter(Boolean) || [];
    }

    check.addEventListener('click',()=>{
      const typed=answer.value.trim();
      if(!typed){
        addFeedback(out,'Please write your corrected paragraph before checking it.','error');
        review.replaceChildren();
        return;
      }
      const submitted=splitSentences(typed);
      review.replaceChildren();
      out.replaceChildren();
      out.className='pe-feedback';

      let correctCount=0;
      const heading=make('h4','','Sentence-by-sentence result');
      review.append(heading);

      for(let i=0;i<Math.max(correctSentences.length,submitted.length);i++){
        const expected=correctSentences[i];
        const actual=submitted[i];
        const isCorrect=Boolean(expected && actual && normalize(actual)===normalize(expected));
        if(isCorrect) correctCount++;

        const card=make('article',`pe-proofread-result ${isCorrect?'is-correct':'is-incorrect'}`);
        card.style.cssText=`border:1px solid ${isCorrect?'#b9dfcc':'#efc2be'};border-left:4px solid ${isCorrect?'#16845b':'#c84b4b'};border-radius:10px;padding:12px 14px;margin:10px 0;background:${isCorrect?'#f2faf6':'#fff7f6'};`;
        const status=make('strong',isCorrect?'pe-correct':'pe-error',
          isCorrect?`✓ Sentence ${i+1}: Correct`:`✗ Sentence ${i+1}: Needs correction`);
        card.append(status);

        if(actual){
          const learnerLine=make('p','');
          learnerLine.append(make('strong','','Your sentence: '),document.createTextNode(actual));
          card.append(learnerLine);
        } else {
          card.append(make('p','pe-error','Your sentence: Not provided.'));
        }

        if(expected){
          const answerLine=make('p','');
          answerLine.append(make('strong','','Correct sentence: '),document.createTextNode(expected));
          card.append(answerLine);
        } else {
          card.append(make('p','pe-error','Extra sentence: this exercise has four sentences. Check whether you have combined or added a sentence.'));
        }

        if(!isCorrect && expected){
          const why=[
            'Use the base verb “use” with the plural subject “Farmers”.',
            '“Soil testing” is singular, so use “helps”.',
            'Use “do not” with the plural subject “farmers”.',
            'Use the plural demonstrative “These” with “practices”.'
          ][i];
          card.append(make('p','pe-muted',why));
        }
        review.append(card);
      }

      const score=Math.round((correctCount/correctSentences.length)*100);
      out.append(make('h4','',`Your result: ${correctCount} of 4 sentences correct (${score}%).`));
      out.append(make('p','',correctCount===4
        ?'Excellent. All four sentences match the model correction.'
        :'The red-marked sentences need revision. Read the correct sentence and explanation under each one, then try again.'));
      if(submitted.length!==correctSentences.length){
        out.append(make('p','pe-muted',`You entered ${submitted.length} sentence(s). This task contains four sentences; check that you have rewritten all four separately.`));
      }
    });

    reset.addEventListener('click',()=>{
      answer.value='';
      review.replaceChildren();
      out.className='pe-feedback';
      out.textContent='Write your corrected paragraph, then select “Check my corrections”.';
      answer.focus();
    });
  }
  function buildSpeakingFeedback(){
    const host=$('#stage3SpeakingPanel'); if(!host || $('#peSpeakingCoach')) return;
    const panel=make('section','practice-enhancement');panel.id='peSpeakingCoach';
    const speakingTasks=["Introduce yourself and describe your educational background.", "Describe your family and one value you have learned from them.", "Talk about your daily routine on a college day.", "Describe your college and one facility students find useful.", "Talk about your favourite subject and why you enjoy it.", "Describe a teacher who has influenced you positively.", "Explain one skill you want to develop and why it matters.", "Talk about a hobby that helps you relax or learn.", "Describe a memorable day and explain why you remember it.", "Explain how you prepare for an examination.", "Describe a challenge you faced and how you handled it.", "Talk about a book or article that taught you something useful.", "Describe a place you would like to visit and explain why.", "Explain how you manage your time during a busy week.", "Talk about a person you admire and the qualities you respect.", "Describe a useful habit you want to develop.", "Explain why communication skills are important for students.", "Talk about the benefits of learning English.", "Describe how you use technology for learning.", "Explain how students can maintain a healthy lifestyle.", "Describe a group project and the role you played.", "Explain the importance of teamwork in college.", "Describe how you deal with nervousness before speaking.", "Talk about a time you helped someone.", "Describe a goal you hope to achieve this year.", "Explain what makes a good friend.", "Describe a festival you celebrate and what it means to you.", "Explain how you would welcome a new student to college.", "Describe one positive change you would make on your campus.", "Discuss the importance of reading newspapers.", "Explain how social media can support or distract students.", "Describe the qualities of an effective leader.", "Explain why punctuality matters in academic life.", "Describe how you would organise a college event.", "Discuss advantages and disadvantages of online learning.", "Explain how students can reduce examination stress.", "Talk about the importance of asking questions in class.", "Describe a subject you find difficult and how you practise it.", "Explain how agriculture contributes to everyday life.", "Describe one problem farmers face and suggest a solution.", "Talk about soil and water conservation.", "Explain how technology can help farmers.", "Describe the benefits of sustainable agriculture.", "Discuss why food security matters to society.", "Explain how climate change affects agriculture.", "Describe a simple way to reduce food waste.", "Talk about the role of young people in rural development.", "Discuss how colleges can become more environmentally friendly.", "Explain how artificial intelligence can help students learn responsibly.", "Give a short presentation about your future career goal."];
    let taskIndex=0;
    try {
      const previousRaw=localStorage.getItem('jnkvv_stage3_last_task');
      const previous=previousRaw===null?-1:Number(previousRaw);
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
    const taskNav=make('div','pe-toolbar pe-task-navigation');
    const previousTask=make('button','btn btn-light-outline','← Previous task');previousTask.type='button';
    const nextTask=make('button','btn btn-teal','Next task →');nextTask.type='button';
    const taskCount=make('span','pe-task-count',`Task 1 of ${speakingTasks.length}`);
    taskNav.append(previousTask,nextTask,taskCount);task.append(taskNav);
    const example=make('div','pe-model-box');example.append(make('h4','','2. Study this example response'));
    const modelText=make('p','', '');
    function refreshTask(){
      const question=prompt();
      taskText.textContent=question;
      const mainPrompt=$('#stage3SpeakingPrompt'); if(mainPrompt) mainPrompt.textContent=question;
      taskCount.textContent=`Task ${taskIndex+1} of ${speakingTasks.length}`;
      const levelIndex=Math.min(5,Math.floor(taskIndex*6/speakingTasks.length));
      const levels=[
        {name:'A1 · Beginner',sentences:[
          'Today I want to talk about this topic.',
          'It is important to me.',
          'I think about it in my daily life.',
          'I have some simple ideas about it.',
          'First, I want to share one idea.',
          'Next, I can give a small example.',
          'This example helps me explain my thought.',
          'I can learn more by practising.',
          'I will try to speak clearly and slowly.',
          'That is why this topic matters to me.'
        ]},
        {name:'A2 · Elementary',sentences:[
          'I would like to talk about this topic because it is part of everyday life.',
          'I have some experience or ideas that are connected with it.',
          'First, I think it is useful to understand the main point.',
          'It can affect students, families or people in the community.',
          'For example, I have seen how it can make a difference.',
          'Another important point is that people can learn from experience.',
          'We can improve by asking questions and practising regularly.',
          'I believe small steps can lead to better results.',
          'In the future, I would like to learn more about this subject.',
          'To conclude, this topic is useful and worth discussing.'
        ]},
        {name:'B1 · Intermediate',sentences:[
          'The topic I would like to discuss is important in both personal and academic life.',
          'In my view, it deserves attention because it can influence the choices people make.',
          'One reason for this is that it helps us understand situations more clearly.',
          'A second reason is that it encourages us to take practical action.',
          'For instance, students can apply this idea during their studies or daily activities.',
          'This experience can also help them develop confidence and responsibility.',
          'However, it is important to consider possible difficulties as well.',
          'These difficulties can often be managed through planning, cooperation and regular practice.',
          'I would like to use what I learn to improve my own actions.',
          'Overall, I believe this topic has a positive value when approached thoughtfully.'
        ]},
        {name:'B2 · Upper intermediate',sentences:[
          'This topic deserves careful consideration because it has consequences for individuals and the wider community.',
          'I believe its importance can be understood by looking at both practical and long-term effects.',
          'To begin with, it can help people make more informed decisions.',
          'Furthermore, it encourages the development of skills that are valuable in education and employment.',
          'A relevant example can be found in college life, where students often need to apply ideas in real situations.',
          'When people work together, they can compare perspectives and identify more effective solutions.',
          'Nevertheless, challenges such as limited resources or a lack of awareness should not be ignored.',
          'These challenges can be addressed through clear communication, evidence and consistent effort.',
          'In my opinion, the benefits are strongest when individuals take responsibility for improvement.',
          'For these reasons, I consider this subject highly relevant to personal and social development.'
        ]},
        {name:'C1 · Advanced',sentences:[
          'The issue raised by this topic is significant because it connects individual experience with broader institutional and social priorities.',
          'A convincing discussion should therefore consider its causes, implications and possible responses.',
          'One central consideration is the extent to which informed choices can improve outcomes.',
          'Equally important is the role of education, collaboration and access to reliable information.',
          'For example, a well-planned initiative can translate general principles into measurable improvements.',
          'At the same time, its success may depend on context, available resources and the participation of stakeholders.',
          'It would be simplistic to overlook competing interests or unintended consequences.',
          'A balanced approach should assess evidence, acknowledge limitations and remain open to revision.',
          'I would argue that sustainable progress requires both individual commitment and supportive systems.',
          'Ultimately, thoughtful engagement with this topic can contribute to more effective and responsible decisions.'
        ]},
        {name:'C2 · Proficient',sentences:[
          'This subject invites a nuanced examination of how personal judgement interacts with complex social and professional realities.',
          'Rather than treating it as an isolated concern, it is useful to situate it within its wider historical and institutional context.',
          'A compelling argument must distinguish between immediate outcomes and structural consequences.',
          'It should also evaluate the assumptions on which proposed solutions are based.',
          'Consider, for instance, how an evidence-informed intervention might produce benefits while introducing new ethical or practical questions.',
          'Such tensions do not invalidate the approach, but they do require transparent reasoning and careful evaluation.',
          'Moreover, meaningful progress depends on the inclusion of perspectives that might otherwise remain underrepresented.',
          'The strongest response is therefore one that combines analytical rigour with an awareness of local circumstances.',
          'I would support a proportionate strategy that is adaptable, accountable and guided by credible evidence.',
          'In conclusion, the issue calls for sustained reflection rather than a simplistic or one-dimensional answer.'
        ]}
      ];
      const level=levels[levelIndex];
      // Keep CEFR labels out of the response text; learners focus on the task and model.
      modelText.textContent=level.sentences.join(' ');
      plan.value='';
      transcript.value='';
      feedback.textContent='Your feedback will appear here after you review your answer.';
      status.textContent='New task ready. Read the question and plan your ideas.';
    }
    previousTask.addEventListener('click',()=>{
      taskIndex=(taskIndex-1+speakingTasks.length)%speakingTasks.length;
      try{localStorage.setItem('jnkvv_stage3_last_task',String(taskIndex));}catch(_){}
      refreshTask();
    });
    nextTask.addEventListener('click',()=>{
      taskIndex=(taskIndex+1)%speakingTasks.length;
      try{localStorage.setItem('jnkvv_stage3_last_task',String(taskIndex));}catch(_){}
      refreshTask();
    });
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
    refreshTask();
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

  function buildCareerProofreadingPanel(){
    const screen=$('#learningModuleScreen');
    if(!screen || !screen.querySelector('#moduleWrittenResponse')) return;
    const title=screen.querySelector('#moduleActivityTitle');
    const moduleLabel=screen.querySelector('#moduleActivityLevel');
    const careerActive=/career|academic|professional/i.test((title?.textContent||'')+' '+(moduleLabel?.textContent||'')+' '+(screen.textContent||''));
    if(!careerActive) return;
    if($('#peCareerProofreading',screen)) return;

    const response=$('#moduleWrittenResponse',screen);
    const panel=make('section','practice-enhancement');
    panel.id='peCareerProofreading';
    panel.style.cssText='margin:16px 0;padding:16px;border:1px solid #d7e7e2;border-radius:12px;background:#f5fbf9';
    panel.append(make('h3','','Writing review — Academic & Career Skills Centre'));
    panel.append(make('p','pe-muted','Write your answer in the response box above. Select Check my writing to review each sentence. Common grammar errors will be highlighted with a suggested correction and explanation.'));
    const check=make('button','btn btn-teal','Check my writing');check.type='button';
    const clear=make('button','btn btn-light-outline','Clear review');clear.type='button';
    const actions=make('div','pe-toolbar');actions.append(check,clear);
    const result=make('div','pe-feedback','Your sentence-by-sentence feedback will appear here.');
    panel.append(actions,result);
    response.insertAdjacentElement('afterend',panel);

    const rules=[
      {re:/\b(farmers|students|researchers|teachers)\s+(uses|does|has|is)\b/gi,fix:m=>m.replace(/\buses\b/i,'use').replace(/\bdoes\b/i,'do').replace(/\bhas\b/i,'have').replace(/\bis\b/i,'are'),why:'A plural subject normally takes a plural verb.'},
      {re:/\b(soil testing|research|communication|education|technology)\s+(help|improve|provide|support)\b/gi,fix:m=>m.replace(/\bhelp\b/i,'helps').replace(/\bimprove\b/i,'improves').replace(/\bprovide\b/i,'provides').replace(/\bsupport\b/i,'supports'),why:'This singular subject needs a singular verb.'},
      {re:/\bthis\s+(practices|methods|skills|results|findings)\b/gi,fix:m=>m.replace(/^this\b/i,'These'),why:'Use “these” with a plural noun.'},
      {re:/\bi\b/g,fix:()=> 'I',why:'The pronoun “I” is always capitalised.'},
      {re:/\s+([,.!?;:])/g,fix:m=>m.replace(/\s+/g,''),why:'Do not leave a space before punctuation.'}
    ];
    check.addEventListener('click',()=>{
      const text=safeText(response.value);
      result.replaceChildren();
      if(!text){addFeedback(result,'Please write your answer in the response box first.','error');return;}
      const sentences=text.match(/[^.!?]+[.!?]?/g)?.map(s=>s.trim()).filter(Boolean)||[text];
      let errors=0;
      sentences.forEach((sentence,i)=>{
        let corrected=sentence;const reasons=[];
        rules.forEach(rule=>{
          rule.re.lastIndex=0;
          if(rule.re.test(corrected)){rule.re.lastIndex=0;const next=corrected.replace(rule.re,m=>rule.fix(m));if(next!==corrected)reasons.push(rule.why);corrected=next;}
          rule.re.lastIndex=0;
        });
        const wrong=corrected!==sentence;if(wrong)errors++;
        const card=make('article','');
        card.style.cssText=`margin:8px 0;padding:12px;border-radius:9px;border-left:4px solid ${wrong?'#c84b4b':'#16845b'};background:${wrong?'#fff7f6':'#f2faf6'};border:1px solid ${wrong?'#efc2be':'#b9dfcc'}`;
        card.append(make('strong','',wrong?`✗ Sentence ${i+1}: Needs correction`:`✓ Sentence ${i+1}: No listed common error detected`));
        card.append(make('p','',`Your sentence: ${sentence}`));
        if(wrong){card.append(make('p','',`Suggested correction: ${corrected}`));card.append(make('p','pe-muted',reasons.join(' ')));}
        result.append(card);
      });
      result.append(make('strong','',`${errors} of ${sentences.length} sentence(s) contain a detected issue.`));
      result.append(make('p','pe-muted','This checker identifies selected common grammar patterns only. It cannot guarantee that all grammar, meaning or factual errors have been found.'));
    });
    clear.addEventListener('click',()=>{result.replaceChildren();result.textContent='Review cleared. Your answer is unchanged.';});
  }

  function watchCareerModule(){
    const screen=$('#learningModuleScreen');
    if(!screen || screen.dataset.peCareerObserver) return;
    screen.dataset.peCareerObserver='1';
    const observer=new MutationObserver(()=>buildCareerProofreadingPanel());
    observer.observe(screen,{childList:true,subtree:true,characterData:true});
    buildCareerProofreadingPanel();
  }

  function init(){buildParagraphPanel();buildReadingErrorPanel();buildSpeakingFeedback();buildWritingCoach();buildExtraGrammar();}
  watchCareerModule();
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
