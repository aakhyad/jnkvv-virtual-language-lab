import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./supabase-config.js";

const $ = (id) => document.getElementById(id);
const panel = $("aiTutorPanel");
if (panel) {
  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
  const chat = $("aiTutorChat"), form = $("aiTutorForm"), input = $("aiTutorMessage"), send = $("aiTutorSend"), status = $("aiTutorStatus");
  let lastReply = "", busy = false, recognition = null;
  const setStatus = (text, kind="info") => { status.textContent=text; status.dataset.kind=kind; };
  const addMessage = (role, content) => {
    $("aiTutorEmpty")?.remove();
    const article=document.createElement("article"); article.className=`ai-chat-message ${role}`;
    const label=document.createElement("small"); label.textContent=role==="user"?"YOU":"AI LANGUAGE TUTOR";
    const body=document.createElement("div"); body.textContent=content; article.append(label,body); chat.append(article); chat.scrollTop=chat.scrollHeight;
  };
  const loadHistory = async () => {
    const {data:{session}}=await supabase.auth.getSession();
    if(!session){setStatus("Please sign in with an approved student or teacher account to use the AI tutor.","error");return;}
    const {data,error}=await supabase.from("lab_ai_tutor_messages").select("role,content,created_at").eq("user_id",session.user.id).order("created_at",{ascending:false}).limit(30);
    if(error){setStatus("Chat history is not available yet. Please ask the administrator to apply the Stage 6 database setup.","error");return;}
    chat.replaceChildren();
    const rows=(data||[]).reverse();
    if(!rows.length){const empty=document.createElement("div");empty.className="ai-chat-empty";empty.id="aiTutorEmpty";empty.innerHTML="<strong>Namaste! I am your English practice tutor.</strong><p>Ask a question or start a conversation in English.</p>";chat.append(empty);}
    rows.forEach(row=>addMessage(row.role,row.content));
    setStatus("Your private tutoring history is ready.","success");
  };
  form?.addEventListener("submit",async event=>{
    event.preventDefault(); if(busy)return; const message=input.value.trim(); if(!message)return;
    const {data:{session}}=await supabase.auth.getSession(); if(!session){setStatus("Please sign in first. The AI tutor is available to approved accounts only.","error");return;}
    busy=true;send.disabled=true;input.disabled=true;addMessage("user",message);input.value="";setStatus("Your tutor is preparing a response…");
    try{
      const {data,error}=await supabase.functions.invoke("ai-language-tutor",{body:{message,level:$("aiTutorLevel").value,focus:$("aiTutorFocus").value}});
      if(error)throw error; if(!data?.reply)throw new Error(data?.error||"The tutor did not return a response.");
      lastReply=data.reply;addMessage("assistant",lastReply);$("aiTutorReadReply").disabled=false;setStatus("Response received. Keep practising and ask a follow-up question.","success");
    }catch(error){setStatus(error?.message||"Could not reach the AI tutor. Check the Stage 6 setup and try again.","error");}
    finally{busy=false;send.disabled=false;input.disabled=false;input.focus();}
  });
  $("aiTutorReadReply")?.addEventListener("click",()=>{if(!lastReply||!("speechSynthesis" in window))return;window.speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(lastReply);utterance.lang="en-IN";window.speechSynthesis.speak(utterance);});
  const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
  $("aiTutorVoiceInput")?.addEventListener("click",()=>{
    if(!SpeechRecognition){setStatus("Voice input is not supported in this browser. Please type your message instead.","error");return;}
    if(recognition){recognition.stop();recognition=null;return;}
    recognition=new SpeechRecognition();recognition.lang="en-IN";recognition.interimResults=false;recognition.maxAlternatives=1;
    recognition.onresult=event=>{input.value=(input.value?input.value+" ":"")+event.results[0][0].transcript;input.focus();setStatus("Voice input added. Review your words, then send them to the tutor.","success");};
    recognition.onerror=()=>setStatus("Voice input could not be captured. Check microphone permission or type your message.","error");
    recognition.onend=()=>{recognition=null;}; recognition.start();setStatus("Listening… speak clearly into your microphone.");
  });
  document.addEventListener("click",event=>{if(event.target.closest('[data-learning-module="ai-tutor"]'))loadHistory();});
  loadHistory();
}
