import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./supabase-config.js";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
const $ = id => document.getElementById(id);
const cleanText = value => String(value || "").trim();
const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

function highlightOriginal(original, issues){
  let html=escapeHTML(original);
  const candidates=[...(issues||[])].filter(x=>x.original).sort((a,b)=>String(b.original).length-String(a.original).length);
  for(const issue of candidates){
    const raw=String(issue.original).trim(); if(!raw) continue;
    const escaped=escapeHTML(raw);
    const idx=html.toLowerCase().indexOf(escaped.toLowerCase());
    if(idx>=0) html=html.slice(0,idx)+`<mark class="feedback-error">${html.slice(idx,idx+escaped.length)}</mark>`+html.slice(idx+escaped.length);
  }
  return html;
}
function renderPanel(panel, original, result, sourceLabel){
  if(!panel)return;
  const issues=Array.isArray(result.issues)?result.issues:[];
  const issueHTML=issues.length?issues.map(item=>`<div class="feedback-issue"><strong>${escapeHTML(item.original||"Review")}</strong> → <em>${escapeHTML(item.correction||"")}</em><div>${escapeHTML(item.explanation||"")}</div><small class="feedback-meta">${escapeHTML(item.category||"Language")}</small></div>`).join(""):'<p>No clear grammar or word-choice errors were identified. Keep practising!</p>';
  const tips=Array.isArray(result.tips)?result.tips:[];
  panel.innerHTML=`<h4>Language feedback · ${escapeHTML(sourceLabel)}</h4><p><strong>Your response (errors highlighted):</strong></p><div class="feedback-original">${highlightOriginal(original,issues)}</div><div class="feedback-corrected"><strong>Suggested correction</strong><br>${escapeHTML(result.corrected_text||original)}</div><div><strong>What to improve</strong>${issueHTML}</div>${tips.length?`<ul>${tips.map(t=>`<li>${escapeHTML(t)}</li>`).join("")}</ul>`:""}<p class="feedback-meta">${escapeHTML(result.note||"AI suggestions are learning support. Review the context before adopting a change.")}</p>`;
  panel.hidden=false;
}
async function reviewText(text, panel, source, context=""){
  text=cleanText(text);
  if(!text){if(panel){panel.innerHTML='<p class="feedback-error-message">Please enter or speak a sentence first.</p>';panel.hidden=false;}return;}
  if(!panel)return;
  panel.hidden=false;panel.innerHTML='<p class="feedback-loading">Checking your language… Please wait.</p>';
  try{
    const {data:{session},error:sessionError}=await supabase.auth.getSession();
    if(sessionError||!session){throw new Error("Please sign in with your approved college account to use AI language correction.");}
    const {data,error}=await supabase.functions.invoke("language-feedback",{body:{text,source,context,level:document.querySelector('[id$="Level"]')?.value||"B1"}});
    if(error)throw error;
    if(!data||!data.corrected_text)throw new Error(data?.error||"The feedback service returned an incomplete response.");
    renderPanel(panel,text,data,source);
  }catch(error){panel.innerHTML=`<p class="feedback-error-message"><strong>Correction service unavailable.</strong> ${escapeHTML(error?.message||"Please try again later.")}</p><p class="feedback-meta">The secure language-feedback Edge Function must be deployed and the OPENAI_API_KEY secret configured. No API key belongs in this browser.</p>`;panel.hidden=false;}
}

$("moduleWrittenReview")?.addEventListener("click",()=>reviewText($("moduleWrittenResponse")?.value,$("moduleWrittenCorrection"),"Written response","Correct this learner response for the currently selected learning path. Preserve the intended meaning."));
$("stage3WritingReview")?.addEventListener("click",()=>reviewText($("stage3WritingResponse")?.value,$("stage3WritingCorrection"),"Writing","Correct grammar, spelling, punctuation, sentence structure and academic clarity."));
$("stage3DiscussionReview")?.addEventListener("click",()=>reviewText($("stage3DiscussionNotes")?.value,$("stage3DiscussionCorrection"),"Group discussion","Improve spoken-discussion notes, clarity, relevance and respectful academic expression."));
window.addEventListener("lab:speech-transcript",event=>{
  const d=event.detail||{}; const transcript=cleanText(d.transcript); if(!transcript)return;
  if(d.source==="module-speaking"){
    reviewText(transcript,$("moduleSpeechCorrection"),"Speaking transcript","Review the learner's spoken English transcript for grammar, vocabulary, sentence completeness and clarity. Distinguish possible speech-recognition errors from language errors. Do not claim phoneme-level pronunciation scoring.");
  }else if(d.source==="pronunciation"){
    reviewText(transcript,$("pronunciationCorrection"),"Pronunciation transcript",`Target sentence: ${d.target||"not supplied"}. Compare the transcript with the target and point out likely word differences. Do not claim phoneme-level scoring.`);
  }else{
    reviewText(transcript,$("stage3SpeakingCorrection"),"Speaking transcript","Correct the learner's spoken English transcript. Distinguish likely speech-recognition errors from grammar errors where possible.");
    reviewText(transcript,$("moduleSpeechCorrection"),"Speaking transcript","Correct the learner's spoken English transcript. Distinguish likely speech-recognition errors from grammar errors where possible.");
  }
});
