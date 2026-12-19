/* Speaking & Writing Practice Studio: browser-side recording, live transcript and read-aloud. */
(() => {
  const $ = id => document.getElementById(id);
  let recognition = null, stream = null, recorder = null, chunks = [], timer = null, seconds = 0, recordingUrl = '';
  const status = $('moduleRecordingStatus'), transcript = $('moduleSpeechTranscript');
  const start = $('moduleStartSpeaking'), stop = $('moduleStopSpeaking');
  const timerLabel = $('moduleRecordingTimer');
  const setStatus = message => { if (status) status.textContent = message; };
  const setTime = () => { if (timerLabel) timerLabel.textContent = `Recording time: ${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`; };
  function say(text) {
    const value = String(text || '').trim(); if (!value) return;
    if (!('speechSynthesis' in window)) { setStatus('Text-to-speech is not supported by this browser.'); return; }
    window.speechSynthesis.cancel(); const utterance = new SpeechSynthesisUtterance(value); utterance.lang = 'en-IN'; window.speechSynthesis.speak(utterance);
  }
  function selectedModel() {
    const prompt = $('moduleActivityPrompt')?.textContent || '';
    const title = $('moduleActivityTitle')?.textContent || 'Speaking practice';
    return `Hello. My name is Ananya. I am currently studying at college. I am interested in learning new things and developing my communication skills. My educational background has helped me become curious and hardworking. In the future, I hope to use my knowledge and skills to make a positive contribution. Thank you.\n\nUse this as a structure for “${title}”: answer the task, add two or three relevant details, and finish with your goal or main point.`;
  }
  async function begin() {
    if (!navigator.mediaDevices?.getUserMedia) { setStatus('Microphone access is unavailable. Please use a supported browser over HTTPS.'); return; }
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) { setStatus('Live speech recognition is not supported in this browser. Try the latest Chrome or Edge. Microphone recording may still be available, but a live transcript cannot be shown here.'); return; }
    try {
      stream = await navigator.mediaDevices.getUserMedia({audio:true});
      chunks = []; seconds = 0; setTime();
      if (window.MediaRecorder) {
        recorder = new MediaRecorder(stream);
        recorder.ondataavailable = e => { if (e.data?.size) chunks.push(e.data); };
        recorder.onstop = () => {
          if (!chunks.length) return;
          if (recordingUrl) URL.revokeObjectURL(recordingUrl);
          recordingUrl = URL.createObjectURL(new Blob(chunks, {type: recorder.mimeType || 'audio/webm'}));
          const audio = $('moduleRecordedAudio'); if (audio) { audio.src = recordingUrl; audio.hidden = false; }
          const play = $('modulePlayRecording'); if (play) play.disabled = false;
        };
        recorder.start();
      }
      recognition = new Recognition(); recognition.lang = 'en-IN'; recognition.continuous = true; recognition.interimResults = true; recognition.maxAlternatives = 1;
      let finalText = transcript?.value || '';
      recognition.onresult = event => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const phrase = event.results[i][0]?.transcript || '';
          if (event.results[i].isFinal) finalText += (finalText && !finalText.endsWith(' ') ? ' ' : '') + phrase.trim();
          else interim += phrase;
        }
        if (transcript) transcript.value = [finalText.trim(), interim.trim() ? `… ${interim.trim()}` : ''].filter(Boolean).join(' ');
      };
      recognition.onerror = event => setStatus(`Speech recognition issue: ${event.error}. Check microphone permission and try again.`);
      recognition.onend = () => { if (start && start.dataset.active === 'true') { try { recognition.start(); } catch (_) {} } };
      recognition.start();
      if (start) { start.disabled = true; start.dataset.active = 'true'; }
      if (stop) stop.disabled = false;
      setStatus('Recording and listening. Speak naturally; your words will appear below.');
      timer = setInterval(() => { seconds++; setTime(); }, 1000);
    } catch (error) {
      setStatus(error?.name === 'NotAllowedError' ? 'Microphone permission was denied. Allow microphone access in your browser site settings, then try again.' : `Could not start the microphone: ${error?.message || 'Please check your device and browser settings.'}`);
      stream?.getTracks().forEach(track => track.stop()); stream = null;
    }
  }
  function finish() {
    if (timer) clearInterval(timer); timer = null;
    if (start) { start.disabled = false; start.dataset.active = 'false'; }
    if (stop) stop.disabled = true;
    try { recognition?.stop(); } catch (_) {} recognition = null;
    if (recorder?.state === 'recording') recorder.stop();
    stream?.getTracks().forEach(track => track.stop()); stream = null;
    setStatus('Recording stopped. Review your transcript and play your recording.');
  }
  start?.addEventListener('click', begin); stop?.addEventListener('click', finish);
  $('modulePlayRecording')?.addEventListener('click', () => $('moduleRecordedAudio')?.play());
  $('moduleListenWriting')?.addEventListener('click', () => say($('moduleWrittenResponse')?.value));
  $('moduleListenTranscript')?.addEventListener('click', () => say(transcript?.value));
  $('moduleListenImproved')?.addEventListener('click', () => {
    const panel = $('moduleSpeechCorrection'); const corrected = panel?.querySelector('.feedback-corrected')?.innerText || $('moduleWrittenCorrection')?.querySelector('.feedback-corrected')?.innerText;
    say(corrected || 'Please check your writing or speaking first. Your improved answer will be read aloud after feedback is available.');
  });
  $('moduleRetryPractice')?.addEventListener('click', () => { if (transcript) transcript.value = ''; if ($('moduleSpeechCorrection')) $('moduleSpeechCorrection').hidden = true; setStatus('Ready for another attempt. Your written answer has been kept.'); setTime(); });
  $('moduleReviewSpeech')?.addEventListener('click', () => {
    const text = transcript?.value?.replace(/…\s*/g,'').trim();
    if (!text) { setStatus('No transcript yet. Start speaking, or type your transcript before checking it.'); return; }
    window.dispatchEvent(new CustomEvent('lab:speech-transcript', {detail:{transcript:text,source:'module-speaking',target:$('moduleActivityPrompt')?.textContent || ''}}));
  });
  $('moduleHearModel')?.addEventListener('click', () => {
    const item = window.learningModules?.[window.activeLearningModule]?.items?.[window.activeModuleItem];
    const model = item?.[3] || selectedModel();
    let panel = $('moduleModelAnswer');
    if (!panel) { panel = document.createElement('div'); panel.id = 'moduleModelAnswer'; panel.className = 'module-model-answer'; $('moduleHearModel')?.closest('.studio-option')?.append(panel); }
    panel.innerHTML = `<h4>Sample answer</h4><p></p><small>Listen, notice the structure, then create your own answer.</small>`;
    panel.querySelector('p').textContent = model;
    say(model);
  });
  window.addEventListener('beforeunload', () => { finish(); if (recordingUrl) URL.revokeObjectURL(recordingUrl); });
})();
