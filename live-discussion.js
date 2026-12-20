import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./supabase-config.js";

(() => {
  const $ = (id) => document.getElementById(id);
  const panel = $("liveGroupDiscussionCentre");
  if (!panel) return;

  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  const state = {
    channel: null, roomCode: "", roomName: "", displayName: "",
    host: false, approved: false, jitsi: null, pending: new Map(),
    participants: new Map(), topic: "", schedule: "", duration: 15,
    timer: null, startedAt: null
  };
  const status = (message) => { const el=$("liveGdStatus"); if(el) el.textContent=message; };
  const clean = (s) => String(s || "").trim();
  const makeCode = () => Math.random().toString(36).slice(2,8).toUpperCase();
  const setRoomView = (inside) => {
    if ($("liveGdSetup")) $("liveGdSetup").hidden=inside;
    if ($("liveGdRoom")) $("liveGdRoom").hidden=!inside;
    if ($("liveGdRoomCode")) $("liveGdRoomCode").textContent=state.roomCode;
    if ($("liveGdRoomTopic")) $("liveGdRoomTopic").textContent=state.topic;
    if ($("liveGdRoomSchedule")) $("liveGdRoomSchedule").textContent=state.schedule ? new Date(state.schedule).toLocaleString() : "Available now";
  };
  const renderPeople = () => {
    const names=[state.displayName+" (host)"];
    state.participants.forEach(p=>names.push(p.name || "Student"));
    if($("liveGdParticipants")) $("liveGdParticipants").textContent=`Approved participants: ${names.length}`;
    if($("liveGdParticipantList")) $("liveGdParticipantList").textContent=names.join(" · ");
    if($("liveGdPendingList")){
      $("liveGdPendingList").replaceChildren();
      state.pending.forEach((p,id)=>{
        const row=document.createElement("div");
        const label=document.createElement("span"); label.textContent=p.name;
        const yes=document.createElement("button"); yes.type="button"; yes.textContent="Approve"; yes.className="btn btn-teal";
        yes.addEventListener("click",()=>approve(id,p));
        row.style.cssText="display:flex;justify-content:space-between;align-items:center;gap:8px;margin:6px 0";
        row.append(label,yes); $("liveGdPendingList").append(row);
      });
      if(!state.pending.size) $("liveGdPendingList").textContent="No pending requests.";
    }
  };
  const send = async (event,payload={}) => {
    if(state.channel) await state.channel.send({type:"broadcast",event,payload:{...payload,sender:state.displayName}});
  };
  const approve = async (id,p) => {
    if(!state.host || state.participants.size>=4) { status("The room is full (maximum five people including the host)."); return; }
    state.pending.delete(id); state.participants.set(id,p); renderPeople();
    await send("approved",{to:id,room:state.roomName,topic:state.topic,schedule:state.schedule,duration:state.duration});
    status(`${p.name} approved. They can now enter the Jitsi meeting.`);
  };
  const joinChannel = async (code,host) => {
    state.roomCode=code; state.roomName="jnkvv-gd-"+code.toLowerCase();
    state.host=host; state.approved=host;
    state.channel=supabase.channel("jnkvv-gd-lobby-"+code,{config:{broadcast:{self:false},presence:{key:crypto.randomUUID()}}})
      .on("broadcast",{event:"join-request"},({payload})=>{
        if(state.host && payload?.id){state.pending.set(payload.id,{name:payload.name||"Student"});renderPeople();}
      })
      .on("broadcast",{event:"approved"},({payload})=>{
        if(payload?.to===state.clientId){state.approved=true;state.topic=payload.topic||state.topic;state.schedule=payload.schedule||"";state.duration=payload.duration||15;setRoomView(true);status("Your request was approved. Select Join Jitsi Meeting.");}
      })
      .on("broadcast",{event:"room-info"},({payload})=>{
        if(!state.host && payload?.to===state.clientId){state.topic=payload.topic||"Group discussion";state.schedule=payload.schedule||"";state.duration=payload.duration||15;}
      })
      .on("broadcast",{event:"denied"},({payload})=>{
        if(payload?.to===state.clientId){status("The host declined your request.");leave(false);}
      })
      .subscribe(async s=>{
        if(s==="SUBSCRIBED"){
          if(host){
            await state.channel.track({host:true,name:state.displayName});
            setRoomView(true); status("Room created. Share the code with your group. Approve join requests below.");
            renderPeople();
          } else {
            await send("join-request",{id:state.clientId,name:state.displayName});
            status("Join request sent. Please wait for the host to approve you.");
          }
        }
      });
  };
  const startJitsi = () => {
    if(!state.approved){status("Wait for the room host to approve your request.");return;}
    if(!window.JitsiMeetExternalAPI){status("Jitsi is still loading. Please wait a moment and try again.");return;}
    const mount=$("liveGdJitsiMount");
    if(!mount){status("Jitsi meeting area is missing from this page. Please refresh the site.");return;}
    if(state.jitsi){state.jitsi.dispose();state.jitsi=null;}
    mount.replaceChildren();
    const domain="meet.jit.si";
    state.jitsi=new window.JitsiMeetExternalAPI(domain,{
      roomName:state.roomName,
      parentNode:mount,
      width:"100%",
      height:560,
      userInfo:{displayName:state.displayName},
      configOverwrite:{
        prejoinPageEnabled:false,
        startWithAudioMuted:true,
        startWithVideoMuted:true,
        disableDeepLinking:true,
        enableWelcomePage:false
      },
      interfaceConfigOverwrite:{
        TOOLBAR_BUTTONS:["microphone","camera","closedcaptions","desktop","fullscreen","fodeviceselection","hangup","chat","raisehand","tileview","settings"],
        SHOW_JITSI_WATERMARK:false,
        SHOW_BRAND_WATERMARK:false,
        DEFAULT_BACKGROUND:"#102f3b"
      }
    });
    state.startedAt=Date.now();
    state.jitsi.addEventListener("videoConferenceJoined",()=>status("You have joined the Jitsi discussion. Please follow the selected topic and speak respectfully."));
    state.jitsi.addEventListener("participantJoined",e=>{
      if(state.host && state.participants.size>=4){status("Participant limit reached. Remove any additional participant from the Jitsi moderator controls.");}
    });
    state.jitsi.addEventListener("readyToClose",()=>{status("You left the Jitsi meeting.");});
    if($("liveGdStartJitsi")) $("liveGdStartJitsi").hidden=true;
    if($("liveGdLeaveMeeting")) $("liveGdLeaveMeeting").hidden=false;
    if(state.duration>0){
      clearTimeout(state.timer);
      state.timer=setTimeout(()=>{status("The planned discussion time has ended. Please conclude and leave the meeting.");},state.duration*60000);
    }
  };
  const leave = async (sendLeave=true) => {
    clearTimeout(state.timer);
    if(state.jitsi){state.jitsi.dispose();state.jitsi=null;}
    if($("liveGdJitsiMount")) $("liveGdJitsiMount").replaceChildren();
    if(state.channel){try{if(sendLeave) await send("leave",{name:state.displayName});await supabase.removeChannel(state.channel);}catch{}}
    state.channel=null;state.pending.clear();state.participants.clear();state.approved=false;
    if($("liveGdStartJitsi")) $("liveGdStartJitsi").hidden=false;
    if($("liveGdLeaveMeeting")) $("liveGdLeaveMeeting").hidden=true;
    if($("liveGdRoom")) $("liveGdRoom").hidden=true;
    if($("liveGdSetup")) $("liveGdSetup").hidden=false;
    status("You have left the discussion room.");
  };
  $("liveGdCreate")?.addEventListener("click",async()=>{
    state.displayName=clean($("liveGdName")?.value);
    state.topic=clean($("liveGdCustomTopic")?.value)||clean($("liveGdTopic")?.value);
    state.schedule=clean($("liveGdSchedule")?.value);
    state.duration=Number($("liveGdDuration")?.value||15);
    const cap=Number($("liveGdCapacity")?.value||5);
    if(!state.displayName||!state.topic){status("Enter your display name and select or enter a discussion topic.");return;}
    if(cap<4||cap>5){status("Choose a room capacity of four or five participants.");return;}
    state.clientId=crypto.randomUUID();
    const code=makeCode();
    status("Creating your Jitsi discussion room…");
    await joinChannel(code,true);
  });
  $("liveGdJoin")?.addEventListener("click",async()=>{
    state.displayName=clean($("liveGdName")?.value);
    const code=clean($("liveGdCode")?.value).toUpperCase();
    if(!state.displayName||!/^[A-Z0-9]{6}$/.test(code)){status("Enter your display name and a valid six-character room code.");return;}
    state.clientId=crypto.randomUUID();
    status("Connecting to the room lobby…");
    await joinChannel(code,false);
  });
  $("liveGdStartJitsi")?.addEventListener("click",startJitsi);
  $("liveGdLeaveMeeting")?.addEventListener("click",()=>leave());
  $("liveGdLeave")?.addEventListener("click",()=>leave());
  $("liveGdCopyCode")?.addEventListener("click",async()=>{
    try{await navigator.clipboard.writeText(state.roomCode);status("Room code copied.");}
    catch{status("Room code: "+state.roomCode);}
  });
  $("liveGdReport")?.addEventListener("click",()=>{
    const mins=state.startedAt?Math.round((Date.now()-state.startedAt)/60000):0;
    const content=["JNKVV Group Discussion Session",`Topic: ${state.topic}`,`Room code: ${state.roomCode}`,`Participant: ${state.displayName}`,`Duration: ${mins} minutes`,`Planned duration: ${state.duration} minutes`,`Scheduled: ${state.schedule||"Not scheduled"}`].join("\n");
    const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([content],{type:"text/plain"}));a.download=`JNKVV-GD-${state.roomCode}-summary.txt`;a.click();URL.revokeObjectURL(a.href);
  });
  $("liveGdRefresh")?.addEventListener("click",()=>status("Rooms are joined using a room code. Ask the room host or teacher for an active code."));
  window.addEventListener("beforeunload",()=>{clearTimeout(state.timer);if(state.jitsi)state.jitsi.dispose();});
})();
