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

  if (!WORDS.some(w=>w.word.toLowerCase()==='face')) WORDS.push({id:Math.max(...WORDS.map(w=>w.id))+1,word:'face',hi:'चेहरा; सामना करना',meaning:'The front part of a person’s head; also, to deal with a difficult situation.',example:'The students face new challenges when they begin university.',level:'A1',category:'General',ipa:'/feɪs/',synonym:'confront; appearance',collocation:'face a challenge',commonError:'Face can be a noun (the face) or a verb (to face a problem).'});

  // Additional curated bilingual vocabulary (academic, agriculture and career).
  const EXTRA_WORDS = [["adapt","अनुकूल होना","to change behaviour or approach to suit a new situation","New students adapt to college life by building a regular study routine.","B1","General"],["advice","सलाह","a suggestion about what someone should do","My teacher gave me useful advice about preparing for the presentation.","A2","General"],["approach","दृष्टिकोण; तरीका","a way of dealing with a task or problem","A practical approach makes a difficult topic easier to understand.","B1","General"],["avoid","बचना","to keep away from something or prevent it","Avoid using your phone while crossing the road.","A2","General"],["confident","आत्मविश्वासी","feeling sure about your abilities","She felt more confident after practising her introduction.","A2","General"],["consider","विचार करना","to think carefully about something","Please consider all the options before making a decision.","B1","General"],["curious","जिज्ञासु","eager to know or learn something","Curious students ask questions and explore new ideas.","B1","General"],["decision","निर्णय","a choice made after thinking","The group reached a decision after discussing the evidence.","A2","General"],["depend","निर्भर होना","to be affected or determined by something","The best planting date may depend on local weather conditions.","A2","General"],["encourage","प्रोत्साहित करना","to give someone support or confidence","Teachers encourage students to participate in discussions.","B1","General"],["experience","अनुभव","knowledge or skill gained by doing something","Field visits provide valuable learning experience.","A2","General"],["familiar","परिचित","known or easily recognised","I am familiar with the basic steps of the experiment.","B1","General"],["flexible","लचीला","able to change or adapt easily","A flexible study plan helps students manage unexpected tasks.","B1","General"],["goal","लक्ष्य","something a person wants to achieve","Set one realistic language-learning goal for this week.","A2","General"],["habit","आदत","something done regularly","Reading for ten minutes daily can become a useful habit.","A2","General"],["identify","पहचानना","to recognise or name something","Identify the main idea before answering the questions.","B1","General"],["include","शामिल करना","to make something part of a group or whole","Include one relevant example in your answer.","A2","General"],["manage","प्रबंध करना; संभालना","to organise or control something successfully","She manages her study time with a weekly plan.","B1","General"],["notice","ध्यान देना; सूचना","to become aware of something; or an announcement","Did you notice the change in the timetable?","A2","General"],["opportunity","अवसर","a situation that makes it possible to do something","An internship is an opportunity to gain practical experience.","B1","General"],["patient","धैर्यवान","able to wait calmly without becoming upset","Be patient when learning unfamiliar pronunciation patterns.","A2","General"],["prepare","तैयारी करना","to make or get something ready","Prepare your notes before the group discussion.","A2","General"],["prevent","रोकना","to stop something from happening","Handwashing can help prevent the spread of infection.","B1","General"],["purpose","उद्देश्य","the reason why something is done","Explain the purpose of your project in one clear sentence.","A2","General"],["reduce","कम करना","to make something smaller or less","Mulching can reduce water loss from the soil surface.","A2","General"],["respect","सम्मान करना","to treat someone or something with consideration","Respect different opinions during a classroom discussion.","A2","General"],["solution","समाधान","an answer to a problem","The team suggested a low-cost solution to the problem.","A2","General"],["support","सहायता; समर्थन","to help or encourage someone or something","Peer groups support students during speaking practice.","A2","General"],["useful","उपयोगी","helpful for a particular purpose","A dictionary is useful when checking word meaning and usage.","A2","General"],["volunteer","स्वयंसेवक; स्वेच्छा से काम करना","a person who offers to help without being required","Students volunteer to organise the campus literacy event.","B1","General"],["abstract","सारांश","a brief summary of the purpose, method and findings of a study","The abstract summarises the research in a concise form.","B2","Academic"],["assumption","धारणा","something accepted as true without complete proof","The researcher stated the assumptions behind the model.","C1","Academic"],["cite","उद्धृत करना","to refer to a source as evidence or acknowledgement","Cite the original study when using its findings.","B2","Academic"],["conclusion","निष्कर्ष","a judgement or finding reached after considering evidence","The conclusion should follow from the results.","B1","Academic"],["consistent","संगत; एकसमान","staying the same in behaviour, quality or method","Use a consistent format for all references.","B2","Academic"],["context","संदर्भ","the circumstances that help explain meaning","Interpret the result in the context of the study.","B1","Academic"],["dataset","डेटा समुच्चय","a collection of related data","The dataset contains observations from several villages.","B2","Academic"],["derive","व्युत्पन्न करना; प्राप्त करना","to obtain something from a source or process","The team derived the indicator from the survey responses.","C1","Academic"],["discuss","चर्चा करना","to examine a topic by presenting different points","Discuss the findings with reference to earlier studies.","B1","Academic"],["emphasis","ज़ोर; महत्व","special importance given to something","The report places emphasis on practical outcomes.","B2","Academic"],["framework","रूपरेखा; ढाँचा","a structure used to organise ideas or guide analysis","The framework connects the research questions with the methods.","C1","Academic"],["indicate","संकेत करना","to show or suggest that something is true","The results indicate a difference between the two groups.","B2","Academic"],["investigate","जाँच करना; अनुसंधान करना","to study a question or problem systematically","The project will investigate farmers' information needs.","B2","Academic"],["literature","साहित्य; प्रकाशित शोध","published writing on a particular subject","Review relevant literature before finalising the research gap.","B2","Academic"],["parameter","प्राचल; मानदंड","a measurable factor or characteristic","Soil pH is one parameter recorded in the experiment.","C1","Academic"],["procedure","प्रक्रिया","an established series of steps for doing something","Follow the laboratory procedure carefully.","B1","Academic"],["qualitative","गुणात्मक","related to qualities, experiences or descriptions rather than numerical measurement","The interview data were analysed using a qualitative approach.","C1","Academic"],["quantitative","मात्रात्मक","related to numbers, quantities or measurement","The study used quantitative data from the field survey.","C1","Academic"],["quotation","उद्धरण","a passage or statement taken from another source","Use a short quotation only when the exact wording matters.","B2","Academic"],["reference","संदर्भ; संदर्भ सूची","a source of information or a citation to it","Check every in-text citation against the reference list.","B1","Academic"],["significant","महत्वपूर्ण; सांख्यिकीय रूप से सार्थक","important, or unlikely to be due to chance in statistical testing","The authors reported a statistically significant difference.","B2","Academic"],["specific","विशिष्ट","clearly defined or identified","Write a specific research question rather than a broad topic.","B1","Academic"],["survey","सर्वेक्षण","a method of collecting information from a group of people","The survey collected responses from 120 students.","B1","Academic"],["theoretical","सैद्धांतिक","based on ideas or principles rather than practical application","The theoretical framework guides the interpretation.","C1","Academic"],["variable","चर","a factor that can change or take different values","The researcher measured each variable using a defined method.","B2","Academic"],["verify","सत्यापित करना","to check that information is true or accurate","Verify the data before preparing the final table.","B2","Academic"],["whereas","जबकि","used to compare or show a contrast","The first group used drip irrigation, whereas the second used furrow irrigation.","B2","Academic"],["withstand","सहन करना","to resist damage or pressure","Some varieties can withstand short periods of moisture stress.","C1","Academic"],["interpretation","व्याख्या","an explanation of the meaning of information or results","The interpretation should acknowledge the study limitations.","C1","Academic"],["agroforestry","कृषि वानिकी","integrating trees with crops or livestock on the same land","Agroforestry can diversify farm products and improve land use.","B2","Agriculture"],["arable","कृषि योग्य","suitable for growing crops","The survey recorded the area of arable land in each village.","C1","Agriculture"],["biofertilizer","जैव उर्वरक","a product containing beneficial microorganisms that support nutrient availability","A suitable biofertilizer can support nutrient management in crops.","B2","Agriculture"],["biodiversity","जैव विविधता","the variety of living organisms in an area","Field margins can provide habitat that supports biodiversity.","B2","Agriculture"],["canopy","पादप छत्र","the upper layer formed by the leaves and branches of plants","A dense crop canopy can influence light penetration.","B2","Agriculture"],["compost","कम्पोस्ट; जैव खाद","decomposed organic material used to improve soil","Mature compost can add organic matter to the soil.","A2","Agriculture"],["drainage","जल निकास","the removal of excess water from soil or land","Good drainage is important in fields prone to waterlogging.","B1","Agriculture"],["drought","सूखा","a prolonged period of unusually low rainfall","Drought can reduce crop growth and water availability.","A2","Agriculture"],["erosion","अपरदन; कटाव","the wearing away or removal of soil by water or wind","Vegetative cover helps reduce soil erosion.","B1","Agriculture"],["fallow","परती","land left uncultivated for a period","The farmer left the plot fallow for a planned period.","B2","Agriculture"],["fertility","उर्वरता","the ability of soil to support plant growth","Soil fertility depends on physical, chemical and biological properties.","B1","Agriculture"],["germination","अंकुरण","the process by which a seed begins to grow","Adequate moisture and temperature support seed germination.","B1","Agriculture"],["hybrid","संकर","an organism produced by crossing genetically different parents","The hybrid was evaluated for yield and disease response.","B1","Agriculture"],["inoculation","टीकाकरण; सूक्ष्मजीव संवर्धन","introducing a microorganism or agent to a host or material","Seed inoculation may introduce beneficial rhizobia to legumes.","C1","Agriculture"],["legume","दलहनी फसल","a plant in the pea family, many of which form nitrogen-fixing associations","A legume can be included in a crop rotation.","B1","Agriculture"],["livestock","पशुधन","farm animals kept for use or profit","Livestock records help monitor animal health and production.","A2","Agriculture"],["micro-irrigation","सूक्ष्म सिंचाई","irrigation methods that apply water in small, controlled amounts near plants","Micro-irrigation can improve water-use efficiency when properly managed.","C1","Agriculture"],["mulch","आच्छादन सामग्री","material spread over soil to protect its surface","Organic mulch can reduce evaporation and suppress weeds.","B1","Agriculture"],["pathogen","रोगजनक","an organism or agent that causes disease","The laboratory identified a plant pathogen in the sample.","C1","Agriculture"],["pollination","परागण","transfer of pollen that enables fertilisation in flowering plants","Pollination is essential for fruit and seed formation in many crops.","B2","Agriculture"],["poultry","कुक्कुट पालन; मुर्गीपालन","domestic birds raised for eggs or meat","The extension officer discussed poultry housing and nutrition.","A2","Agriculture"],["residue","अवशेष","material remaining after a process or harvest","Crop residue can be managed as mulch or incorporated into soil.","B1","Agriculture"],["salinity","लवणता","the concentration of dissolved salts in soil or water","High soil salinity can affect water uptake by plants.","C1","Agriculture"],["seedling","पौध","a young plant grown from a seed","Healthy seedlings should be selected for transplanting.","A2","Agriculture"],["soil profile","मृदा परिच्छेदिका","a vertical section showing soil horizons","The soil profile was examined to describe its horizons.","B2","Agriculture"],["transplant","रोपाई करना","to move a young plant from one place to another for continued growth","Transplant seedlings carefully to reduce root damage.","B1","Agriculture"],["weed","खरपतवार","a plant growing where it is not wanted","Timely weed management reduces competition with crops.","A2","Agriculture"],["waterlogging","जलभराव","saturation of soil with excess water","Waterlogging can restrict oxygen supply to plant roots.","B2","Agriculture"],["watershed","जलागम क्षेत्र","an area of land that drains water to a common outlet","Watershed management combines soil and water conservation measures.","C1","Agriculture"],["vermicompost","केंचुआ खाद","compost produced with the help of earthworms","Vermicompost is prepared from suitable biodegradable organic materials.","B2","Agriculture"],["accomplishment","उपलब्धि","something successfully completed through effort","Mention one measurable accomplishment in your resume.","B2","Career"],["agenda","कार्यसूची","a list of topics to be discussed at a meeting","The meeting agenda was shared with all participants.","B1","Career"],["applicant","आवेदक","a person who formally applies for a job or opportunity","Each applicant should submit an updated resume.","B1","Career"],["briefing","संक्षिप्त जानकारी","a short meeting or explanation giving essential information","The supervisor gave a safety briefing before the field visit.","B2","Career"],["collaborate","सहयोग करना","to work jointly with others on a task","Researchers collaborate across departments on the project.","B2","Career"],["competency","क्षमता; दक्षता","the ability to perform a task to a required standard","Communication is an important workplace competency.","B2","Career"],["deadline","अंतिम तिथि","the latest time or date by which something must be completed","Please confirm the deadline for the internship application.","B1","Career"],["delegate","कार्य सौंपना","to assign responsibility or authority to another person","A team leader may delegate tasks according to each member's skills.","C1","Career"],["feedback","प्रतिक्रिया","information about performance that can help improvement","Ask for specific feedback after your presentation.","B1","Career"],["initiative","पहल","the ability to act independently and take the first step","Taking initiative can help solve routine workplace problems.","B2","Career"],["interpersonal","पारस्परिक","relating to relationships or communication between people","Interpersonal skills are useful in teamwork and customer service.","C1","Career"],["negotiate","बातचीत करके तय करना","to discuss in order to reach an agreement","The team negotiated a practical schedule with the field partner.","B2","Career"],["portfolio","कार्य-संग्रह","a collection showing a person's work, skills or achievements","Build a portfolio with selected projects and certificates.","B2","Career"],["professionalism","व्यावसायिकता","the behaviour and standards expected in a profession","Professionalism includes punctuality, respect and accountability.","C1","Career"],["proposal","प्रस्ताव","a formal plan or suggestion for consideration","The student submitted a project proposal to the supervisor.","B1","Career"],["qualification","योग्यता","an achievement, skill or credential that makes someone suitable","List relevant qualifications clearly in your resume.","B1","Career"],["recruitment","भर्ती","the process of finding and selecting people for a job","The recruitment notice explains eligibility and selection stages.","B2","Career"],["responsibility","जिम्मेदारी","a duty or task that a person is expected to handle","Describe your responsibilities during the internship.","B1","Career"],["resume","बायोडाटा; जीवनवृत्त","a concise document summarising education, skills and experience","Tailor your resume to the role you are applying for.","B1","Career"],["stakeholder","हितधारक","a person or group affected by or interested in an activity","Farmers are key stakeholders in agricultural extension programmes.","C1","Career"],["supervise","पर्यवेक्षण करना","to oversee a task or person to ensure it is done properly","The faculty member will supervise the student project.","B2","Career"],["teamwork","दल भावना; टीमवर्क","working effectively with others toward a shared goal","Teamwork requires communication and shared responsibility.","A2","Career"],["timeline","समय-सीमा; कार्य-समयरेखा","a schedule showing when tasks or events should happen","Prepare a timeline for completing each project activity.","B1","Career"],["transferable","अन्य क्षेत्रों में उपयोगी","able to be used in different jobs or situations","Presentation and data skills are transferable across many roles.","C1","Career"],["update","अद्यतन करना; नवीन जानकारी","to make something current or provide new information","Send your supervisor a brief weekly project update.","A2","Career"],["workload","कार्यभार","the amount of work a person is expected to complete","Discuss your workload if several deadlines overlap.","B2","Career"],["workplace","कार्यस्थल","a place where people do their jobs","Clear communication is important in every workplace.","A2","Career"],["strength","क्षमता; मजबूत पक्ष","a quality or skill that gives someone an advantage","Give an example that demonstrates one of your strengths.","A2","Career"],["achievement","उपलब्धि","a result gained through effort or skill","Quantify an achievement when describing your project work.","B1","Career"],["eligibility","पात्रता","the state of meeting the conditions required for something","Check the eligibility criteria before applying for the post.","B2","Career"]];

  const EXTRA_COLLOCATIONS = {
    abstract:'research abstract', cite:'cite a source', conclusion:'draw a conclusion',
    dataset:'analyse a dataset', framework:'conceptual framework', investigate:'investigate a problem',
    literature:'review the literature', procedure:'follow a procedure', variable:'independent variable',
    agroforestry:'agroforestry system', biodiversity:'conserve biodiversity', compost:'mature compost',
    drainage:'improve drainage', drought:'drought tolerance', erosion:'soil erosion',
    fertility:'soil fertility', germination:'seed germination', legume:'legume crop',
    livestock:'livestock management', mulch:'organic mulch', pathogen:'plant pathogen',
    pollination:'insect pollination', salinity:'soil salinity', seedling:'healthy seedlings',
    watershed:'watershed management', accomplishment:'key accomplishment', agenda:'meeting agenda',
    applicant:'eligible applicant', briefing:'safety briefing', collaborate:'collaborate with colleagues',
    competency:'core competency', deadline:'meet a deadline', feedback:'constructive feedback',
    initiative:'take initiative', negotiate:'negotiate an agreement', portfolio:'professional portfolio',
    proposal:'submit a proposal', recruitment:'recruitment process', resume:'update a resume',
    stakeholder:'engage stakeholders', teamwork:'effective teamwork', timeline:'project timeline',
    workload:'manage workload', eligibility:'eligibility criteria'
  };
  const EXTRA_SYNONYMS = {
    adapt:'adjust', advice:'guidance', approach:'method', avoid:'prevent', confident:'self-assured',
    consider:'think about', curious:'inquisitive', decision:'choice', encourage:'motivate',
    experience:'practice', flexible:'adaptable', goal:'aim', identify:'recognise', manage:'organise',
    opportunity:'chance', prepare:'get ready', purpose:'aim', reduce:'decrease', solution:'answer',
    support:'assist', abstract:'summary', assumption:'presumption', cite:'refer to',
    conclusion:'finding', consistent:'uniform', context:'setting', derive:'obtain',
    discuss:'examine', emphasis:'importance', framework:'structure', indicate:'show',
    investigate:'examine', parameter:'factor', procedure:'process', qualitative:'descriptive',
    quantitative:'numerical', reference:'source', significant:'important', specific:'particular',
    survey:'questionnaire study', theoretical:'conceptual', variable:'factor', verify:'confirm',
    agroforestry:'integrated tree-crop farming', arable:'cultivable', biodiversity:'biological variety',
    compost:'organic manure', drainage:'water removal', drought:'dry spell', erosion:'soil loss',
    fertility:'productivity potential', germination:'sprouting', hybrid:'cross-bred variety',
    legume:'pulse crop', livestock:'farm animals', mulch:'soil cover', pathogen:'disease-causing agent',
    pollination:'pollen transfer', residue:'remaining material', salinity:'salt content',
    seedling:'young plant', weed:'unwanted plant', waterlogging:'excess soil water',
    accomplishment:'achievement', applicant:'candidate', collaborate:'work together',
    competency:'capability', deadline:'due date', feedback:'response', negotiate:'discuss terms',
    portfolio:'work collection', proposal:'plan', qualification:'credential', recruitment:'hiring',
    responsibility:'duty', resume:'CV', stakeholder:'interested party', supervise:'oversee',
    teamwork:'collaboration', timeline:'schedule', workload:'work volume'
  };
  EXTRA_WORDS.forEach(entry=>{
    const [word,hi,meaning,example,level,category]=entry;
    WORDS.push({id:WORDS.length+1,word,hi,meaning,example,level,category,ipa:'',
      synonym:EXTRA_SYNONYMS[word]||'Related term',
      collocation:EXTRA_COLLOCATIONS[word]||`${word} in practice`,
      commonError:`Use “${word}” in the context shown. Check that a similar word does not change the meaning.`});
  });

  // Core lookup terms: exact headwords commonly needed in agricultural English.
  const CORE_LOOKUP_WORDS = [
    ['agriculture','कृषि','The science, practice and business of cultivating soil, producing crops and raising livestock.','Agriculture supports food security, rural livelihoods and the national economy.','A2','Agriculture','/ˈæɡ.rɪ.kʌl.tʃər/','farming; cultivation','sustainable agriculture','Do not confuse agriculture (the broad field) with farming (the practical activity).'],
    ['agricultural','कृषि संबंधी','Related to agriculture or farming.','The university offers agricultural education and research programmes.','B1','Agriculture','/ˌæɡ.rɪˈkʌl.tʃər.əl/','farming-related','agricultural research','Use agricultural before a noun, as in agricultural science.'],
    ['farmer','किसान','A person who cultivates land or raises animals for food or other products.','The extension officer discussed improved practices with the farmer.','A1','Agriculture','/ˈfɑː.mər/','grower; cultivator','smallholder farmer','Farmer refers to a person; farm refers to the land or business.'],
    ['farm','खेत; कृषि फार्म','An area of land used for growing crops or raising animals.','The students visited a farm to observe crop management practices.','A1','Agriculture','/fɑːm/','agricultural holding','farm management','Use farm as a noun or verb depending on the sentence.'],
    ['cultivate','खेती करना; जोतना','To prepare land and grow crops, or to develop a skill or quality.','Farmers cultivate suitable varieties according to local conditions.','B1','Agriculture','/ˈkʌl.tɪ.veɪt/','grow; till','cultivate the soil','Cultivate can refer to growing crops or developing something abstract.']
  ];
  CORE_LOOKUP_WORDS.push(['face','चेहरा; सामना करना','The front part of a person’s head; also, to deal with or confront a situation.','She washed her face before the class. The students must face new challenges with confidence.','A1','General','/feɪs/','countenance; confront','face a challenge','Face is a noun in “her face” and a verb in “face a challenge”.']);
  CORE_LOOKUP_WORDS.forEach(([word,hi,meaning,example,level,category,ipa,synonym,collocation,commonError])=>{
    if(!WORDS.some(w=>w.word.toLowerCase()===word.toLowerCase())) WORDS.push({id:WORDS.length+1,word,hi,meaning,example,level,category,ipa,synonym,collocation,commonError});
  });

  const STORE = 'jnkvv-stage1-resource-progress-v1';
  let state = {level:'A1', known:[], saved:[], reviews:{}, lastCardId:null};
  try { state = {...state,...JSON.parse(localStorage.getItem(STORE)||'{}')}; } catch(_) {}
  const save = () => localStorage.setItem(STORE,JSON.stringify(state));
  // Remove the old browser-only export/import panel if an older cached page still contains it.
  document.querySelectorAll('.resource-progress-tools, #resourceProgressTools, [data-local-progress-panel]').forEach(el=>el.remove());
  const escapeHTML = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const levelSelect = $('#cefrLevelSelect');
  if (levelSelect) {
    levelSelect.value = state.level;
    levelSelect.addEventListener('change',()=>{state.level=levelSelect.value;if($('#dictionaryLevel'))$('#dictionaryLevel').value=state.level;save();renderLevel();renderDictionary();renderFlashcard();renderResourceDashboard();makeQuiz();});
  }
  const VOCABULARY_TARGETS = {
    general:{label:'General English',target:4000,aliases:['general','general english']},
    academic:{label:'Academic English',target:3000,aliases:['academic','academic english']},
    agriculture:{label:'Agriculture & Allied Sciences',target:5000,aliases:['agriculture','agricultural','agriculture english','agriculture & allied sciences']},
    scientific:{label:'Scientific Terminology',target:2500,aliases:['scientific','scientific terminology']},
    professional:{label:'Professional & Workplace English',target:3000,aliases:['professional','career','workplace','career & workplace english','professional & workplace english']},
    interview:{label:'Interview & Communication',target:1500,aliases:['interview','communication','interview & communication']},
    competitive:{label:'Competitive Examination Vocabulary',target:3000,aliases:['competitive','competitive examination','competitive examination vocabulary','exam']},
    idioms:{label:'Idioms, Phrases & Expressions',target:3000,aliases:['idiom','idioms','phrases','idioms, phrases & expressions']}
  };
  const categoryKey = value => {
    const normalized=String(value||'').toLowerCase().replace(/[^a-z]/g,'');
    return Object.keys(VOCABULARY_TARGETS).find(key=>VOCABULARY_TARGETS[key].aliases.some(alias=>alias.toLowerCase().replace(/[^a-z]/g,'')===normalized))||'';
  };
  function renderVocabularyTargets(){
    const actualTotal=$('#resourceActualTotal');if(actualTotal)actualTotal.textContent=WORDS.length.toLocaleString();
    Object.entries(VOCABULARY_TARGETS).forEach(([key,item])=>{
      const actual=WORDS.filter(w=>categoryKey(w.category)===key).length;
      const count=$(`[data-target-actual="${key}"]`);if(count)count.textContent=actual.toLocaleString();
      const bar=$(`[data-target-progress="${key}"]`);if(bar)bar.style.width=`${Math.min(100,actual/item.target*100)}%`;
      const explore=$(`[data-explore-category="${key}"]`);
      const practise=$(`[data-practise-category="${key}"]`);
      if(explore){explore.disabled=actual===0;explore.textContent=actual===0?'No words yet':'Explore words';}
      if(practise){const questionCount=VOCABULARY_QUESTION_BANK.filter(q=>q.category===key).length;practise.disabled=questionCount<4;practise.textContent=questionCount<4?'Practice unavailable':`Practise (${questionCount} bank questions)`;}
    });
  }
  function renderResourceDashboard(){
    // The former personal dashboard has been removed. Keep the collection counts current.
    renderVocabularyTargets();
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
    const q=($('#dictionarySearch')?.value||'').trim().toLocaleLowerCase();
    const cat=$('#dictionaryCategory')?.value||'all';
    const lvl=$('#dictionaryLevel')?.value||'all';
    const norm=v=>String(v||'').toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    const rows=WORDS.filter(w=>(cat==='all'||categoryKey(w.category)===cat)&&(lvl==='all'||w.level===lvl)&&(!q||[w.word,w.hi,w.meaning,w.example,w.category,w.synonym,w.collocation].some(v=>norm(v).includes(norm(q)))))
      .sort((a,b)=>{if(!q)return a.word.localeCompare(b.word);const score=w=>norm(w.word)===norm(q)?0:norm(w.word).startsWith(norm(q))?1:norm(w.hi)===norm(q)?2:3;return score(a)-score(b)||a.word.localeCompare(b.word);});
    const list=$('#dictionaryResults');if(!list)return;list.replaceChildren();
    const count=document.createElement('p');count.className='dictionary-result-count';count.textContent=q?`${rows.length} matching ${rows.length===1?'entry':'entries'} · ${WORDS.length} words in this collection`:`Showing ${Math.min(rows.length,30)} of ${rows.length} entries · ${WORDS.length} words in this collection`;list.append(count);
    if(!rows.length){const empty=document.createElement('div');empty.className='resource-empty';empty.innerHTML='<strong>No matching entry found.</strong><p>Try a shorter spelling, an English word, a Hindi meaning or clear the filters.</p><button type="button" class="resource-small-button" data-clear-dictionary>Clear search and filters</button>';list.append(empty);return;}
    const visible=q?rows.slice(0,40):rows.slice(0,30);
    for(const w of visible){
      const card=document.createElement('article');card.className='dictionary-entry';
      const family=w.word.endsWith('e')?`${w.word} · ${w.word}d · ${w.word}ing`:`${w.word} · ${w.word}s`;
      card.innerHTML=`<div class="dictionary-entry-top"><div><h3>${escapeHTML(w.word)}</h3><p class="dictionary-hindi">${escapeHTML(w.hi)}</p><small class="dictionary-ipa">${escapeHTML(w.ipa||'Pronunciation guide not supplied')}</small></div><span class="resource-level">${escapeHTML(w.level)}</span></div>
      <p><strong>Meaning:</strong> ${escapeHTML(w.meaning)}</p><p class="dictionary-example"><strong>Example:</strong> <em>${escapeHTML(w.example)}</em></p>
      <div class="dictionary-detail-grid"><p><strong>Category</strong><span>${escapeHTML(w.category)}</span></p><p><strong>Related words</strong><span>${escapeHTML(w.synonym||'See related vocabulary')}</span></p><p><strong>Common phrase</strong><span>${escapeHTML(w.collocation||'Explore usage in the example')}</span></p><p><strong>Word forms</strong><span>${escapeHTML(w.wordFamily||family)}</span></p></div>
      <p class="dictionary-common-error"><strong>Usage guidance:</strong> ${escapeHTML(w.commonError||'Use the example sentence as a guide and check the word in context.')}</p>
      <div class="dictionary-entry-foot"><small>${escapeHTML(w.category)} · ${escapeHTML(w.level)}</small><button type="button" class="resource-small-button" data-say="${escapeHTML(w.word)}">▶ Listen</button><button type="button" class="resource-small-button" data-add-card="${w.id}">${state.saved.includes(w.id)?'✓ Saved':'＋ Save word'}</button><button type="button" class="resource-small-button" data-copy-example="${escapeHTML(w.example)}">Copy example</button></div>`;list.append(card);
    }
    if(rows.length>visible.length){const more=document.createElement('p');more.className='resource-results-more';more.textContent=`Refine your search to narrow ${rows.length} matching entries.`;list.append(more);}
  }
  $('#dictionarySearch')?.addEventListener('input',renderDictionary);
  $('#dictionaryCategory')?.addEventListener('change',renderDictionary);
  $('#dictionaryLevel')?.addEventListener('change',renderDictionary);
  $('#dictionaryResults')?.addEventListener('click',async e=>{
    const say=e.target.closest('[data-say]'),add=e.target.closest('[data-add-card]'),clear=e.target.closest('[data-clear-dictionary]'),copy=e.target.closest('[data-copy-example]');
    if(say)speak(say.dataset.say);
    if(add){const id=Number(add.dataset.addCard);if(!state.saved.includes(id)){state.saved.push(id);save();}add.textContent='✓ Saved';renderSavedFlashcards();renderResourceDashboard();}
    if(clear){if($('#dictionarySearch'))$('#dictionarySearch').value='';if($('#dictionaryCategory'))$('#dictionaryCategory').value='all';if($('#dictionaryLevel'))$('#dictionaryLevel').value='all';renderDictionary();}
    if(copy){try{await navigator.clipboard.writeText(copy.dataset.copyExample);copy.textContent='Copied';}catch(_){copy.textContent='Copy unavailable';}}
  });
  let currentCard=null;
  const LEVEL_ORDER={A1:1,A2:2,B1:3,B2:4,C1:5,C2:6};
  function dueCards(){const now=Date.now();return WORDS.filter(w=>(!state.reviews[w.id]||state.reviews[w.id].due<=now)).sort((a,b)=>(LEVEL_ORDER[a.level]-LEVEL_ORDER[b.level])||a.id-b.id);}
  function showCard(card){if(!card)return;currentCard=card;state.lastCardId=card.id;save();if($('#flashcardFront'))$('#flashcardFront').textContent=card.word;if($('#flashcardLevel'))$('#flashcardLevel').textContent=`${card.level} · ${card.category}`;if($('#flashcardBack'))$('#flashcardBack').innerHTML=`<strong>${escapeHTML(card.hi)}</strong><p>${escapeHTML(card.meaning)}</p><em>${escapeHTML(card.example)}</em><small>${escapeHTML(card.ipa)}</small>`;if($('#flashcardBack'))$('#flashcardBack').hidden=true;if($('#flashcardReveal'))$('#flashcardReveal').hidden=false;if($('#flashcardRate'))$('#flashcardRate').hidden=true;}
  function renderSavedFlashcards(){const box=$('#savedFlashcardsList');const count=$('#savedFlashcardsCount');if(!box)return;const saved=WORDS.filter(w=>state.saved.includes(w.id));if(count)count.textContent=`${saved.length} saved`;box.replaceChildren();if(!saved.length){box.innerHTML='<p class="resource-empty">No flashcards saved yet. Use + Flashcard beside a dictionary word to add it here.</p>';return;}for(const w of saved){const row=document.createElement('div');row.className='saved-flashcard-row';row.innerHTML=`<div><strong>${escapeHTML(w.word)}</strong><span>${escapeHTML(w.hi)} · ${w.level}</span></div><button type="button" class="resource-small-button" data-review-saved="${w.id}">Review</button>`;box.append(row);}}
  function renderFlashcard(){const due=dueCards();if($('#flashcardDueCount'))$('#flashcardDueCount').textContent=`${due.length} due now`;if($('#flashcardMasteredCount'))$('#flashcardMasteredCount').textContent=`${state.saved.length} saved`;const previous=Number(state.lastCardId);const next=due.find(w=>w.id!==previous)||due[0]||WORDS.find(w=>!state.known.includes(w.id)&&w.id!==previous)||WORDS[0];showCard(next);if($('#flashcardStatus'))$('#flashcardStatus').textContent=due.length?'Review the card, then rate how well you remembered it.':'No cards are due. You can still browse the dictionary or add words.';renderSavedFlashcards();}
  $('#flashcardReveal')?.addEventListener('click',()=>{if($('#flashcardBack'))$('#flashcardBack').hidden=false;if($('#flashcardReveal'))$('#flashcardReveal').hidden=true;if($('#flashcardRate'))$('#flashcardRate').hidden=false;});
  $('#flashcardSpeak')?.addEventListener('click',()=>{if(currentCard)speak(currentCard.word);});
  $('#savedFlashcardsList')?.addEventListener('click',e=>{const b=e.target.closest('[data-review-saved]');if(!b)return;const card=WORDS.find(w=>w.id===Number(b.dataset.reviewSaved));if(card){showCard(card);if($('#flashcardStatus'))$('#flashcardStatus').textContent='Reviewing your saved vocabulary card.';}});
  $('#flashcardRate')?.addEventListener('click',e=>{const b=e.target.closest('[data-rating]');if(!b||!currentCard)return;const rating=b.dataset.rating;const old=state.reviews[currentCard.id]||{interval:0};const interval=rating==='again'?0.001:old.interval?Math.min(old.interval*2,30):1;if(rating==='good') state.known=Array.from(new Set([...state.known,currentCard.id]));state.reviews[currentCard.id]={interval,due:Date.now()+interval*86400000,lastRating:rating};save();renderFlashcard();renderResourceDashboard();});
  $('#flashcardNext')?.addEventListener('click',()=>{if(!currentCard)return;state.reviews[currentCard.id]={interval:0,due:Date.now()+60*60*1000,lastRating:'later'};save();renderFlashcard();});
  $('#resourceExportProgress')?.addEventListener('click',()=>{const blob=new Blob([JSON.stringify({level:state.level,known:state.known,reviews:state.reviews},null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='jnkvv-language-learning-progress.json';a.click();URL.revokeObjectURL(a.href);});
  $('#resourceImportProgress')?.addEventListener('change',async e=>{const f=e.target.files?.[0];if(!f)return;try{const incoming=JSON.parse(await f.text());if(!Array.isArray(incoming.known)||typeof incoming.reviews!=='object')throw new Error('Invalid progress file');state={...state,...incoming};save();renderFlashcard();renderResourceDashboard();alert('Learning progress imported.');}catch(err){alert('Could not import this progress file.');}e.target.value='';});

  $('#resource-centre')?.addEventListener('click',e=>{
    const explore=e.target.closest('[data-explore-category]');
    const practise=e.target.closest('[data-practise-category]');
    if(explore){
      const key=explore.dataset.exploreCategory;
      const search=$('#dictionarySearch'), category=$('#dictionaryCategory'), level=$('#dictionaryLevel');
      if(search)search.value='';
      if(category)category.value=key;
      if(level)level.value='all';
      renderDictionary();
      $('#dictionaryResults')?.scrollIntoView({behavior:'smooth',block:'start'});
      return;
    }
    if(practise){
      const key=practise.dataset.practiseCategory;
      const count=VOCABULARY_QUESTION_BANK.filter(q=>q.category===key).length;
      if(count<4)return;
      activePracticeCategory=key;
      makeQuiz();
      $('#resourceVocabularyQuiz')?.scrollIntoView({behavior:'smooth',block:'center'});
    }
  });

  // Build a 500-item question bank from the loaded dictionary entries.
  // Four question formats per word: definition, Hindi meaning, identify the word,
  // and sentence completion. Each question is a distinct word/format combination.
  function buildVocabularyQuestionBank(){
    const bank=[];
    const makeOptions=(correct,field,word)=>{
      const candidates=WORDS.filter(w=>w.id!==word.id && String(w[field]||'').trim())
        .map(w=>({id:w.id,label:String(w[field]).trim(),word:w}));
      const unique=[];const seen=new Set();
      for(const item of candidates){const key=item.label.toLowerCase();if(!seen.has(key)){seen.add(key);unique.push(item);}}
      const distractors=unique.sort(()=>Math.random()-.5).slice(0,3);
      return [{id:word.id,label:String(correct),word},...distractors].sort(()=>Math.random()-.5);
    };
    WORDS.forEach(word=>{
      const formats=[
        {type:'meaning',prompt:`What does “${word.word}” mean?`,field:'meaning',correct:word.meaning,explanation:`Hindi meaning: ${word.hi}. Example: ${word.example}`},
        {type:'hindi',prompt:`Which English word matches the Hindi meaning “${word.hi}”?`,field:'word',correct:word.word,explanation:`${word.word}: ${word.meaning} Example: ${word.example}`},
        {type:'definition',prompt:`Which word matches this definition: “${word.meaning}”?`,field:'word',correct:word.word,explanation:`Hindi meaning: ${word.hi}. Example: ${word.example}`},
        {type:'sentence',prompt:(String(word.example||'').toLowerCase().includes(word.word.toLowerCase()) ? `Choose the correct word to complete: “${String(word.example).replace(new RegExp(word.word.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'i'),'_____')}”` : `Which vocabulary word is illustrated by this example: “${word.example}”?`),field:'word',correct:word.word,explanation:`The correct word is ${word.word}. ${word.meaning}`}
      ];
      formats.forEach(format=>{
        if(!format.correct || !String(format.correct).trim())return;
        const options=makeOptions(format.correct,format.field,word);
        if(options.length===4 && options.some(o=>o.id===word.id)){
          bank.push({id:`${word.id}-${format.type}`,word,kind:format.type,prompt:format.prompt,options,correctId:word.id,explanation:format.explanation,category:categoryKey(word.category),level:word.level});
        }
      });
    });
    // Order from easiest to toughest: CEFR level, then question format.
    const levelRank={A1:1,A2:2,B1:3,B2:4,C1:5,C2:6};
    const kindRank={meaning:1,hindi:2,definition:3,sentence:4};
    bank.sort((a,b)=>(levelRank[a.level]||3)-(levelRank[b.level]||3)
      ||(kindRank[a.kind]||9)-(kindRank[b.kind]||9)
      ||a.word.word.localeCompare(b.word.word));
    return bank.slice(0,500);
  }
  const VOCABULARY_QUESTION_BANK=buildVocabularyQuestionBank();
  const bankCountLabel=$('#resourceQuestionBankCount');
  if(bankCountLabel)bankCountLabel.textContent=VOCABULARY_QUESTION_BANK.length.toLocaleString();
  const quizState={index:0,score:0,answered:false,questions:[]};
  let activePracticeCategory='all';
  function makeQuiz(){
    const source=activePracticeCategory==='all'
      ? VOCABULARY_QUESTION_BANK.slice()
      : VOCABULARY_QUESTION_BANK.filter(q=>q.category===activePracticeCategory);
    // Main test runs through the complete 500-question bank in easiest-to-toughest order.
    // Category-specific practice uses every available question in that collection.
    quizState.questions=source;
    quizState.index=0;quizState.score=0;quizState.answered=false;renderQuiz();
  }
  function renderQuiz(){
    const root=$('#resourceVocabularyQuiz');if(!root)return;
    if(quizState.index>=quizState.questions.length){
      root.innerHTML=`<div class="resource-quiz-result"><strong>Practice test complete</strong><p>Your score: ${quizState.score} / ${quizState.questions.length}</p><p>${quizState.score>=quizState.questions.length*0.8?'Excellent recall.':quizState.score>=quizState.questions.length*0.6?'Good progress. Review the explanations.':'Keep practising. Revisit the dictionary examples and try again.'}</p><p>You have completed every question in this practice set. Review your mistakes and try again.</p><button type="button" class="btn btn-teal" id="restartResourceQuiz">Restart the full practice test</button></div>`;
      $('#restartResourceQuiz')?.addEventListener('click',makeQuiz);return;
    }
    const q=quizState.questions[quizState.index];
    root.innerHTML=`<div class="resource-quiz-head"><span>${activePracticeCategory==='all'?'VOCABULARY PRACTICE TEST':escapeHTML(VOCABULARY_TARGETS[activePracticeCategory]?.label||'VOCABULARY PRACTICE TEST')}</span><span>QUESTION ${quizState.index+1} OF ${quizState.questions.length}</span></div><div class="resource-quiz-progress"><span style="width:${(quizState.index+1)/quizState.questions.length*100}%"></span></div><h3>${escapeHTML(q.prompt)}</h3><div class="resource-quiz-options">${q.options.map((option,i)=>`<button type="button" class="resource-quiz-option" data-quiz-answer="${option.id}">${String.fromCharCode(65+i)}. ${escapeHTML(option.label)}</button>`).join('')}</div><p id="resourceQuizFeedback" class="resource-quiz-feedback" aria-live="polite">Choose the best answer to receive feedback.</p><div class="resource-quiz-bottom"><span>Score: ${quizState.score}</span><button type="button" class="btn btn-teal" id="resourceQuizNext" disabled>${quizState.index===quizState.questions.length-1?'Finish test':'Next question →'}</button></div>`;
    root.querySelectorAll('[data-quiz-answer]').forEach(btn=>btn.addEventListener('click',()=>{
      if(quizState.answered)return;quizState.answered=true;
      const correct=Number(btn.dataset.quizAnswer)===q.correctId;if(correct)quizState.score++;
      root.querySelectorAll('[data-quiz-answer]').forEach(option=>{
        option.disabled=true;
        if(Number(option.dataset.quizAnswer)===q.correctId)option.classList.add('is-correct');
        else if(option===btn)option.classList.add('is-wrong');
      });
      const feedback=$('#resourceQuizFeedback');
      if(feedback)feedback.innerHTML=`<strong>${correct?'Correct.':'Not quite.'}</strong> ${escapeHTML(q.explanation)}`;
      const next=$('#resourceQuizNext');if(next)next.disabled=false;
    }));
    $('#resourceQuizNext')?.addEventListener('click',()=>{quizState.index++;quizState.answered=false;renderQuiz();});
  }

  $('#resource-centre')?.addEventListener('click',async e=>{
    const button=e.target.closest('[data-resource-phrase]');if(!button)return;
    const phrase=button.dataset.resourcePhrase||'';
    try{
      if(navigator.clipboard&&window.isSecureContext) await navigator.clipboard.writeText(phrase);
      else {const area=document.createElement('textarea');area.value=phrase;document.body.append(area);area.select();document.execCommand('copy');area.remove();}
      if('speechSynthesis' in window){speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(phrase);utterance.lang='en-GB';utterance.rate=Number($('#dictionarySpeechRate')?.value||1);speechSynthesis.speak(utterance);}
      const status=$('#resourcePhraseStatus');if(status)status.textContent=`Copied and playing: “${phrase}”`;
    }catch(_){const status=$('#resourcePhraseStatus');if(status)status.textContent=`Phrase: ${phrase}`;}
  });

  // Initialise every dashboard metric as well as the interactive learning panels.
  renderLevel();renderResourceDashboard();renderDictionary();renderFlashcard();makeQuiz();
  // Offline/PWA caching is intentionally disabled for the current online-only release.
})();
