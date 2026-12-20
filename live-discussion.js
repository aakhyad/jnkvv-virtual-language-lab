import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./supabase-config.js";

const $ = (id) => document.getElementById(id);
const panel = $("liveGroupDiscussionCentre");
if (panel) {
  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  const state = {
    id: crypto.randomUUID(), name: "", code: "", topic: "", schedule: "",
    host: false, approved: false, channel: null, stream: null,
    peers: new Map(), pending: new Map(), participants: new Map(), iceQueue: new Map(),
    chat: [], hands: new Set(), startedAt: null, mediaStarted: false,
    micOn: true, cameraOn: true, joined: false
  };
  const status = (message) => { const el=$("liveGdStatus"); if(el) el.textContent=message; };
  const safe = (value) => String(value ?? "").replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const showRoom = () => {
    $("liveGdSetup").hidden=true; $("liveGdRoom").hidden=false;
    $("liveGdRoomCode").textContent=state.code;
    $("liveGdRoomTopic").textContent=state.topic || "Open discussion";
    $("liveGdRoomSchedule").textContent=state.schedule ? `Planned session: ${new Date(state.schedule).toLocaleString()}` : "Session is available now.";
    $("liveGdWaiting").hidden=state.host || state.approved;
    $("liveGdApprovals").hidden=!state.host;
    $("liveGdStartMedia").disabled=!state.approved;
    $("liveGdChatInput").disabled=!state.approved;
    $("liveGdSendChat").disabled=!state.approved;
    $("liveGdMute").disabled=!state.mediaStarted;
    $("liveGdCamera").disabled=!state.mediaStarted;
    $("liveGdHand").disabled=!state.approved;
    renderParticipants();
  };
  const renderParticipants = () => {
    const list=[{id:state.id,name:state.name,host:state.host,hand:state.hands.has(state.id)}];
    for(const [id,p] of state.participants) if(id!==state.id) list.push({id,name:p.name||"Student",host:p.host,hand:state.hands.has(id)});
    $("liveGdParticipants").textContent=`Participants: ${list.length} / 5`;
    $("liveGdParticipantList").textContent=list.map(p=>`${p.name}${p.host?" (host)":""}${p.hand?" ✋":""}`).join(" · ");
    $("liveGdApprovals").hidden=!state.host;
    $("liveGdPendingList").innerHTML="";
    for(const [id,p] of state.pending){
      const row=document.createElement("div"); row.style.cssText="display:flex;gap:8px;align-items:center;justify-content:space-between;margin-top:8px";
      const label=document.createElement("span"); label.textContent=p.name||"Student";
      const approve=document.createElement("button"); approve.type="button";approve.className="btn btn-teal";approve.textContent="Approve";
      approve.addEventListener("click",()=>approveParticipant(id));
      row.append(label,approve);$("liveGdPendingList").append(row);
    }
    if(state.host && state.pending.size===0) $("liveGdPendingList").textContent="No pending requests.";
  };
  const broadcast = async (event,payload) => {
    if(!state.channel) return;
    await state.channel.send({type:"broadcast",event,payload:{...payload,from:state.id}});
  };
  const addChat = (name,message) => {
    const line=document.createElement("p");line.style.cssText="margin:4px 0;padding:5px 7px;border-bottom:1px solid #edf2f0";
    line.textContent=`${name}: ${message}`;$("liveGdChat").append(line);$("liveGdChat").scrollTop=$("liveGdChat").scrollHeight;
    state.chat.push(`${new Date().toLocaleTimeString()} ${name}: ${message}`);
  };
  const videoTile = (id,name,stream,local=false) => {
    let tile=$(`liveGdTile_${id}`);
    if(!tile){tile=document.createElement("div");tile.id=`liveGdTile_${id}`;tile.style.cssText="padding:8px;border:1px solid #dce7e4;border-radius:10px;background:#fff";
      const video=document.createElement("video");video.autoplay=true;video.playsInline=true;video.muted=local;video.style.cssText="width:100%;aspect-ratio:4/3;object-fit:cover;background:#172d38;border-radius:7px";
      const label=document.createElement("div");label.className="live-gd-name";label.style.cssText="font-size:.85rem;font-weight:700;margin-top:6px";
      tile.append(video,label);$("liveGdVideos").append(tile);}
    tile.querySelector("video").srcObject=stream;tile.querySelector(".live-gd-name").textContent=local?`${name} (You)`:name;
  };
  const removePeer = (id) => {const pc=state.peers.get(id);if(pc){pc.close();state.peers.delete(id);} $(`liveGdTile_${id}`)?.remove();};
  const sendSignal = (id,data) => broadcast("signal",{to:id,data});
  const createPeer = (remoteId) => {
    if(state.peers.has(remoteId)) return state.peers.get(remoteId);
    const pc=new RTCPeerConnection({iceServers:[{urls:"stun:stun.l.google.com:19302"},{urls:"stun:stun1.l.google.com:19302"}]});
    state.peers.set(remoteId,pc);
    state.stream?.getTracks().forEach(track=>pc.addTrack(track,state.stream));
    pc.onicecandidate=e=>{if(e.candidate)sendSignal(remoteId,{type:"candidate",candidate:e.candidate});};
    pc.ontrack=e=>{
      const remote=state.participants.get(remoteId);
      videoTile(remoteId,remote?.name||"Participant",e.streams[0]||new MediaStream(e.track));
    };
    pc.onconnectionstatechange=()=>{if(["failed","closed"].includes(pc.connectionState))removePeer(remoteId);};
    return pc;
  };
  const connectPeer = async (remoteId) => {
    if(!state.mediaStarted || remoteId===state.id) return;
    const pc=createPeer(remoteId);
    if(state.id.localeCompare(remoteId)<0 && pc.signalingState==="stable"){
      const offer=await pc.createOffer();await pc.setLocalDescription(offer);
      await sendSignal(remoteId,{type:"offer",description:pc.localDescription});
    }
  };
  const startMedia = async () => {
    if(!state.approved){status("Wait until the host approves your room request.");return;}
    try{
      state.stream=await navigator.mediaDevices.getUserMedia({audio:true,video:true});
      state.mediaStarted=true;state.startedAt=state.startedAt||Date.now();
      videoTile(state.id,state.name,state.stream,true);
      $("liveGdStartMedia").disabled=true;$("liveGdMute").disabled=false;$("liveGdCamera").disabled=false;
      status("Camera and microphone are ready. Connecting to approved participants…");
      for(const id of state.participants.keys()) await connectPeer(id);
      await broadcast("hello",{name:state.name,host:state.host});
      status("Media started. If a participant joins later, they will connect after approval.");
    }catch(error){
      status(`Could not start camera/microphone: ${error.message||"Permission denied"}. Check browser permissions and use the HTTPS website.`);
    }
  };
  const handleSignal = async (payload) => {
    if(payload.to!==state.id || !payload.from) return;
    const remoteId=payload.from, data=payload.data||{};
    const pc=createPeer(remoteId);
    try{
      if(data.type==="offer"){
        await pc.setRemoteDescription(data.description);
        const answer=await pc.createAnswer();await pc.setLocalDescription(answer);
        await sendSignal(remoteId,{type:"answer",description:pc.localDescription});
      }else if(data.type==="answer" && pc.signalingState==="have-local-offer"){
        await pc.setRemoteDescription(data.description);
      }else if(data.type==="candidate" && data.candidate){
        if(pc.remoteDescription) await pc.addIceCandidate(data.candidate);
        else {const queue=state.iceQueue.get(remoteId)||[];queue.push(data.candidate);state.iceQueue.set(remoteId,queue);}
      }
      if((data.type==="offer"||data.type==="answer")&&pc.remoteDescription){
        const queue=state.iceQueue.get(remoteId)||[];
        for(const candidate of queue){try{await pc.addIceCandidate(candidate);}catch{}}
        state.iceQueue.delete(remoteId);
      }
    }catch(error){console.warn("Live GD signalling error",error);}
  };
  const handleBroadcast = async ({event,payload}) => {
    if(!payload || payload.from===state.id) return;
    const from=payload.from;
    if(event==="room-info" && !state.host && (!payload.to || payload.to===state.id)){state.topic=payload.topic||"Group discussion";state.schedule=payload.schedule||"";$("liveGdRoomTopic").textContent=state.topic;$("liveGdRoomSchedule").textContent=state.schedule?`Planned session: ${new Date(state.schedule).toLocaleString()}`:"Session is available now.";}
    if(event==="join-request" && state.host){
      await broadcast("room-info",{to:from,topic:state.topic,schedule:state.schedule});
      if(state.participants.size>=4){await broadcast("room-full",{to:from});return;}
      state.pending.set(from,{name:payload.name||"Student"});renderParticipants();
    }
    if(event==="approved" && payload.to===state.id){
      state.approved=true;$("liveGdWaiting").hidden=true;showRoom();
      status("Your request was approved. Start your camera and microphone when ready.");
    }
    if(event==="denied" && payload.to===state.id){status("The room host did not approve this request.");await leaveRoom();}
    if(event==="room-full" && payload.to===state.id){status("This room has reached its five-participant limit.");await leaveRoom();}
    if(event==="hello" && state.approved){
      state.participants.set(from,{name:payload.name||"Student",host:!!payload.host});renderParticipants();
      if(state.mediaStarted) await connectPeer(from);
    }
    if(event==="signal") await handleSignal(payload);
    if(event==="chat") addChat(payload.name||"Student",payload.message||"");
    if(event==="hand"){if(payload.raised)state.hands.add(from);else state.hands.delete(from);renderParticipants();}
    if(event==="leave"){state.participants.delete(from);state.pending.delete(from);state.hands.delete(from);removePeer(from);renderParticipants();}
  };
  const subscribeRoom = async (code,host) => {
    state.code=code;state.host=host;state.approved=host;state.joined=true;
    state.channel=supabase.channel(`gd-room-${code}`,{config:{broadcast:{self:false},presence:{key:state.id}}})
      .on("broadcast",{event:"join-request"},handleBroadcast)
      .on("broadcast",{event:"room-info"},handleBroadcast)
      .on("broadcast",{event:"approved"},handleBroadcast)
      .on("broadcast",{event:"denied"},handleBroadcast)
      .on("broadcast",{event:"room-full"},handleBroadcast)
      .on("broadcast",{event:"hello"},handleBroadcast)
      .on("broadcast",{event:"signal"},handleBroadcast)
      .on("broadcast",{event:"chat"},handleBroadcast)
      .on("broadcast",{event:"hand"},handleBroadcast)
      .on("broadcast",{event:"leave"},handleBroadcast)
      .subscribe(async statusValue=>{
        if(statusValue==="SUBSCRIBED"){
          await state.channel.track({id:state.id,name:state.name,host:state.host,joined_at:new Date().toISOString()});
          if(!host) await broadcast("join-request",{name:state.name});
          else status("Room created. Share the six-digit code and approve participants as they request access.");
        }
      });
    showRoom();
  };
  const approveParticipant = async (id) => {
    if(!state.host || !state.pending.has(id)) return;
    if(state.participants.size>=4){status("The room is full. The maximum is five people including the host.");return;}
    const person=state.pending.get(id);state.pending.delete(id);state.participants.set(id,person);
    await broadcast("approved",{to:id});renderParticipants();
    if(state.mediaStarted) await broadcast("hello",{name:state.name,host:true});
    status(`${person.name} was approved.`);
  };
  const leaveRoom = async () => {
    if(state.channel){await broadcast("leave",{});try{await supabase.removeChannel(state.channel);}catch{}}
    for(const id of [...state.peers.keys()])removePeer(id);
    state.stream?.getTracks().forEach(track=>track.stop());
    state.stream=null;state.channel=null;state.joined=false;state.mediaStarted=false;state.approved=false;
    state.participants.clear();state.pending.clear();state.hands.clear();state.iceQueue.clear();state.host=false;
    $("liveGdVideos").innerHTML="";$("liveGdChat").innerHTML="";
    $("liveGdRoom").hidden=true;$("liveGdSetup").hidden=false;
    $("liveGdStartMedia").disabled=true;status("You left the discussion room.");
  };
  $("liveGdCreate")?.addEventListener("click",async()=>{
    state.name=$("liveGdName").value.trim();state.topic=$("liveGdTopic").value.trim();state.schedule=$("liveGdSchedule").value;
    if(!state.name){status("Enter your display name first.");return;}
    const code=String(Math.floor(100000+Math.random()*900000));
    status("Creating a secure discussion channel…");
    await subscribeRoom(code,true);
  });
  $("liveGdJoin")?.addEventListener("click",async()=>{
    state.name=$("liveGdName").value.trim();state.code=$("liveGdCode").value.trim();state.topic="Group discussion";
    if(!state.name){status("Enter your display name first.");return;}
    if(!/^\d{6}$/.test(state.code)){status("Enter a valid six-digit room code.");return;}
    status("Requesting access to the room…");await subscribeRoom(state.code,false);
  });
  $("liveGdStartMedia")?.addEventListener("click",startMedia);
  $("liveGdMute")?.addEventListener("click",()=>{
    if(!state.stream)return;state.micOn=!state.micOn;state.stream.getAudioTracks().forEach(t=>t.enabled=state.micOn);
    $("liveGdMute").textContent=state.micOn?"Mute microphone":"Unmute microphone";
  });
  $("liveGdCamera")?.addEventListener("click",()=>{
    if(!state.stream)return;state.cameraOn=!state.cameraOn;state.stream.getVideoTracks().forEach(t=>t.enabled=state.cameraOn);
    $("liveGdCamera").textContent=state.cameraOn?"Turn camera off":"Turn camera on";
  });
  $("liveGdHand")?.addEventListener("click",async()=>{
    const raised=!state.hands.has(state.id);if(raised)state.hands.add(state.id);else state.hands.delete(state.id);
    $("liveGdHand").textContent=raised?"Lower hand":"Raise hand";await broadcast("hand",{raised});renderParticipants();
  });
  $("liveGdSendChat")?.addEventListener("click",async()=>{
    const message=$("liveGdChatInput").value.trim();if(!message)return;
    addChat(state.name,message);$("liveGdChatInput").value="";
    await broadcast("chat",{name:state.name,message});
  });
  $("liveGdChatInput")?.addEventListener("keydown",e=>{if(e.key==="Enter")$("liveGdSendChat").click();});
  $("liveGdCopyCode")?.addEventListener("click",async()=>{
    try{await navigator.clipboard.writeText(state.code);status("Room code copied.");}catch{status(`Share this room code: ${state.code}`);}
  });
  $("liveGdLeave")?.addEventListener("click",leaveRoom);
  $("liveGdReport")?.addEventListener("click",()=>{
    const duration=state.startedAt?Math.max(0,Math.round((Date.now()-state.startedAt)/60000)):0;
    const report=["JNKVV Group Discussion Session Summary",`Room: ${state.code}`,`Topic: ${state.topic||"Not specified"}`,`Host: ${state.host?state.name:"Participant"}`,`Duration: ${duration} minute(s)`,`Local chat entries: ${state.chat.length}`,"","Chat log:",...state.chat].join("\n");
    const url=URL.createObjectURL(new Blob([report],{type:"text/plain"}));const a=document.createElement("a");a.href=url;a.download=`GD-session-${state.code}-summary.txt`;a.click();URL.revokeObjectURL(url);
  });
  window.addEventListener("beforeunload",()=>{state.stream?.getTracks().forEach(t=>t.stop());});
}
