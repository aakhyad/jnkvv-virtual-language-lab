vocabulary: (() => {
  const contexts = [
    ["The student reads the research paper.", "Students read research papers."],
    ["The farmer checks the soil.", "Farmers check the soil."],
    ["The teacher explains the lesson.", "Teachers explain lessons."],
    ["The library provides digital resources.", "Libraries provide digital resources."],
    ["The researcher records the observations.", "Researchers record observations."],
    ["The college organises a seminar.", "Colleges organise seminars."],
    ["The team prepares the report.", "Teams prepare reports."],
    ["The student writes an assignment.", "Students write assignments."],
    ["The scientist analyses the sample.", "Scientists analyse samples."],
    ["The farmer uses drip irrigation.", "Farmers use drip irrigation."],
    ["The lecturer gives feedback.", "Lecturers give feedback."],
    ["The experiment produces useful results.", "Experiments produce useful results."],
    ["The student attends the workshop.", "Students attend workshops."],
    ["The department maintains the records.", "Departments maintain records."],
    ["The researcher collects the data.", "Researchers collect data."],
    ["The student improves communication skills.", "Students improve communication skills."],
    ["The farmer adopts a new method.", "Farmers adopt new methods."],
    ["The library offers a quiet study space.", "Libraries offer quiet study spaces."],
    ["The group discusses the findings.", "Groups discuss the findings."],
    ["The university supports innovation.", "Universities support innovation."],
  ];
  const topics = [
    {name:"Sentence construction", level:"BEGINNER", instruction:"Arrange the words into a complete sentence with a subject, verb and suitable object.", prompt:"Reorder these words to make a correct sentence: {a}"},
    {name:"Capitalisation", level:"BEGINNER", instruction:"Rewrite the sentence using correct capital letters.", prompt:"Correct the capitalisation: {a}"},
    {name:"Full stops and question marks", level:"BEGINNER", instruction:"Add the correct end punctuation and rewrite the sentence.", prompt:"Punctuate this sentence: {a}"},
    {name:"Articles: a, an and the", level:"BEGINNER", instruction:"Insert the appropriate article where needed. Use the model to check article choice.", prompt:"Rewrite with suitable articles: {a}"},
    {name:"Subject\u2013verb agreement", level:"BEGINNER", instruction:"Make the subject and verb agree in number and person.", prompt:"Check subject\u2013verb agreement and correct if needed: {a}"},
    {name:"Present simple tense", level:"BEGINNER", instruction:"Rewrite the idea in the present simple tense.", prompt:"Express this as a present-simple fact: {a}"},
    {name:"Present continuous tense", level:"BEGINNER", instruction:"Rewrite the sentence to describe an action happening now.", prompt:"Change this to present continuous: {a}"},
    {name:"Past simple tense", level:"BEGINNER", instruction:"Rewrite the sentence as an action completed in the past.", prompt:"Change this to past simple: {a}"},
    {name:"Future forms", level:"INTERMEDIATE", instruction:"Express the sentence as a planned future action using an appropriate future form.", prompt:"Rewrite as a future plan: {a}"},
    {name:"Present perfect tense", level:"INTERMEDIATE", instruction:"Use the present perfect to connect a past action with the present.", prompt:"Rewrite using the present perfect: {a}"},
    {name:"Pronouns and reference", level:"BEGINNER", instruction:"Replace repeated nouns with clear pronouns without changing the meaning.", prompt:"Improve this sentence by using suitable pronouns: {a}"},
    {name:"Prepositions", level:"INTERMEDIATE", instruction:"Check and improve the prepositions used in the sentence.", prompt:"Review the prepositions and rewrite clearly: {a}"},
    {name:"Conjunctions and linking words", level:"INTERMEDIATE", instruction:"Join the ideas using an appropriate conjunction or linking expression.", prompt:"Connect the ideas logically: {a}"},
    {name:"Adjectives and adverbs", level:"INTERMEDIATE", instruction:"Choose an adjective or adverb form that makes the meaning precise.", prompt:"Improve the description using an appropriate adjective or adverb: {a}"},
    {name:"Comparatives and superlatives", level:"INTERMEDIATE", instruction:"Use a correct comparative or superlative form to make a comparison.", prompt:"Make a clear comparison based on this idea: {a}"},
    {name:"Quantifiers", level:"INTERMEDIATE", instruction:"Choose a suitable quantifier for the noun and meaning.", prompt:"Improve the quantity expression: {a}"},
    {name:"Modal verbs", level:"INTERMEDIATE", instruction:"Use a modal verb to express advice, ability, obligation or possibility.", prompt:"Rewrite using an appropriate modal verb: {a}"},
    {name:"Active and passive voice", level:"ADVANCED", instruction:"Change the sentence from active to passive voice while preserving its tense.", prompt:"Rewrite this sentence in the passive voice: {a}"},
    {name:"Reported speech", level:"ADVANCED", instruction:"Report the statement using appropriate tense and pronoun changes.", prompt:"Change this statement into reported speech: {a}"},
    {name:"Conditional sentences", level:"ADVANCED", instruction:"Create a meaningful conditional sentence using an appropriate conditional form.", prompt:"Express this situation as a conditional: {a}"},
    {name:"Relative clauses", level:"ADVANCED", instruction:"Combine the ideas using who, which or that where appropriate.", prompt:"Add a suitable relative clause: {a}"},
    {name:"Gerunds and infinitives", level:"ADVANCED", instruction:"Choose the correct gerund or infinitive pattern after the verb.", prompt:"Complete the verb pattern correctly: {a}"},
    {name:"Word formation", level:"INTERMEDIATE", instruction:"Use a suitable noun, verb, adjective or adverb form of the key word.", prompt:"Change the word form to fit the sentence: {a}"},
    {name:"Academic vocabulary", level:"INTERMEDIATE", instruction:"Rewrite the idea using precise academic vocabulary without changing its meaning.", prompt:"Make this sentence more precise and academic: {a}"},
    {name:"Paragraph cohesion", level:"ADVANCED", instruction:"Develop the idea with a logical link and a supporting detail.", prompt:"Expand and connect this idea into a short coherent paragraph: {a}"},
  ];
  const items = [];
  topics.forEach((topic, topicIndex) => {
    contexts.forEach(([sentence, pluralVersion], variantIndex) => {
      const prompt = topic.prompt.replace("{a}", sentence);
      const modelAnswers = [
        sentence,
      ];
      let model = sentence;
      switch (topicIndex) {
        case 0: model = sentence; break;
        case 1: model = sentence; break;
        case 2: model = sentence.replace(/[.!?]*$/, "."); break;
        case 3: model = sentence.toLowerCase().startsWith("the ") ? sentence : "The " + sentence.charAt(0).toLowerCase() + sentence.slice(1); break;
        case 4: model = sentence; break;
        case 5: model = pluralVersion; break;
        case 6: model = sentence.replace(/^The student reads the research paper\.$/, "The student is reading the research paper now.").replace(/^The farmer checks the soil\.$/, "The farmer is checking the soil now."); break;
        case 7: model = sentence.replace(/^The student reads the research paper\.$/, "The student read the research paper yesterday.").replace(/^The farmer checks the soil\.$/, "The farmer checked the soil yesterday."); break;
        case 8: model = sentence.replace(/^The student reads the research paper\.$/, "The student will read the research paper tomorrow.").replace(/^The farmer checks the soil\.$/, "The farmer will check the soil tomorrow."); break;
        case 9: model = sentence.replace(/^The student reads the research paper\.$/, "The student has read the research paper.").replace(/^The farmer checks the soil\.$/, "The farmer has checked the soil."); break;
        case 10: model = sentence.replace(/^The student reads the research paper\.$/, "They read the research paper.").replace(/^The farmer checks the soil\.$/, "They check the soil."); break;
        case 11: model = sentence.replace(/\.$/, " in the field."); break;
        case 12: model = sentence.replace(/\.$/, " because it supports learning."); break;
        case 13: model = sentence.replace(/\.$/, " carefully."); break;
        case 14: model = "This method is more effective than the earlier approach."; break;
        case 15: model = "The researcher collected several samples for the study."; break;
        case 16: model = sentence.replace(/^The student reads/, "The student should read").replace(/^The farmer checks/, "The farmer should check").replace(/\.$/, " carefully."); break;
        case 17: model = sentence.replace(/^The student reads the research paper\.$/, "The research paper is read by the student.").replace(/^The farmer checks the soil\.$/, "The soil is checked by the farmer."); break;
        case 18: model = "The teacher said that the students needed to review the lesson."; break;
        case 19: model = "If the farmer checks the soil, the farmer can select a suitable fertiliser."; break;
        case 20: model = sentence.replace(/^The student reads the research paper\.$/, "The student who reads the research paper develops a better understanding.").replace(/^The farmer checks the soil\.$/, "The farmer who checks the soil can make informed decisions."); break;
        case 21: model = "The student enjoys reading the research paper."; break;
        case 22: model = "The study provides valuable information for academic work."; break;
        case 23: model = "The researcher conducted a detailed analysis of the sample."; break;
        case 24: model = sentence + " This supports informed decisions and strengthens understanding."; break;
      }
      const title = `${topic.name} – Practice ${String(variantIndex + 1).padStart(2, "0")}`;
      const level = topic.level;
      items.push([title, topic.instruction, prompt, model, level]);
    });
  });
  return {
    title: "Grammar & Vocabulary Centre",
    description: "Master English grammar, sentence construction, vocabulary and academic writing through 500 progressive practice activities.",
    tip: "Write your own answer first. Select Check my answer to compare it with the model, review highlighted differences and improve your sentence.",
    items
  };
})(),