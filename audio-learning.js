/* JNKVV shared Text-to-Speech player. Uses the browser's speech synthesis; no API key required. */
(() => {
  const $ = (id) => document.getElementById(id);
  const panel = $('jnkvvAudioPanel');
  if (!panel || !('speechSynthesis' in window)) {
    const toggle = $('jnkvvAudioToggle');
    if (toggle) toggle.addEventListener('click', () => { const status=$('jnkvvAudioStatus'); if(status) status.textContent='Text-to-speech is not supported by this browser. Please try an updated Chrome or Edge browser.'; });
    return;
  }
  const synth = window.speechSynthesis;
  const textBox = $('jnkvvAudioText');
  const voiceSelect = $('jnkvvAudioVoice');
  const rateSelect = $('jnkvvAudioRate');
  const status = $('jnkvvAudioStatus');
  let activeUtterance = null;
  let availableVoices = [];
  const setStatus = (message) => { if (status) status.textContent = message; };
  const setControls = (playing) => {
    $('jnkvvAudioPause').disabled = !playing;
    $('jnkvvAudioResume').disabled = playing || !synth.paused;
    $('jnkvvAudioStop').disabled = !playing && !synth.paused;
  };
  function loadVoices() {
    availableVoices = synth.getVoices().filter(v => /^en([-_]|$)/i.test(v.lang));
    if (!voiceSelect) return;
    const previous = voiceSelect.value;
    voiceSelect.replaceChildren(new Option('Default English voice', ''));
    availableVoices.forEach((voice, i) => {
      const option = new Option(`${voice.name} (${voice.lang})`, String(i));
      voiceSelect.add(option);
    });
    if (previous && [...voiceSelect.options].some(o => o.value === previous)) voiceSelect.value = previous;
  }
  loadVoices();
  if (typeof synth.onvoiceschanged !== 'undefined') synth.onvoiceschanged = loadVoices;
  function speak(text) {
    const clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (!clean) { setStatus('Please type text above or select text on the page first.'); textBox?.focus(); return; }
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.lang = 'en-IN';
    utterance.rate = Number(rateSelect?.value || 1);
    const chosen = voiceSelect?.value;
    if (chosen !== '' && availableVoices[Number(chosen)]) {
      utterance.voice = availableVoices[Number(chosen)];
      utterance.lang = utterance.voice.lang;
    } else {
      const preferred = availableVoices.find(v => /^en-IN$/i.test(v.lang)) || availableVoices.find(v => /^en-GB/i.test(v.lang)) || availableVoices[0];
      if (preferred) { utterance.voice = preferred; utterance.lang = preferred.lang; }
    }
    activeUtterance = utterance;
    utterance.onstart = () => { setStatus('Playing your text…'); setControls(true); };
    utterance.onend = () => { setStatus('Finished. You can listen again or change the speed.'); setControls(false); activeUtterance = null; };
    utterance.onerror = (event) => { setStatus(`Audio could not be played (${event.error || 'speech error'}). Try another available voice.`); setControls(false); activeUtterance = null; };
    synth.speak(utterance);
  }
  $('jnkvvAudioToggle')?.addEventListener('click', () => {
    const open = panel.hidden; panel.hidden = !open;
    $('jnkvvAudioToggle').setAttribute('aria-expanded', String(open));
    $('jnkvvAudioTool').setAttribute('aria-expanded', String(open));
    if (open) textBox?.focus(); else { synth.cancel(); setControls(false); }
  });
  $('jnkvvAudioClose')?.addEventListener('click', () => { panel.hidden = true; $('jnkvvAudioToggle')?.setAttribute('aria-expanded','false'); synth.cancel(); setControls(false); });
  $('jnkvvAudioPlay')?.addEventListener('click', () => speak(textBox?.value));
  $('jnkvvAudioPause')?.addEventListener('click', () => { if (synth.speaking && !synth.paused) { synth.pause(); setStatus('Paused. Select Resume to continue.'); setControls(false); } });
  $('jnkvvAudioResume')?.addEventListener('click', () => { if (synth.paused) { synth.resume(); setStatus('Resuming playback…'); setControls(true); } });
  $('jnkvvAudioStop')?.addEventListener('click', () => { synth.cancel(); activeUtterance = null; setStatus('Playback stopped.'); setControls(false); });
  $('jnkvvAudioSelection')?.addEventListener('click', () => {
    const selected = window.getSelection()?.toString().trim();
    if (selected) { textBox.value = selected; speak(selected); }
    else { setStatus('First highlight some text on the page, then click this button.'); }
  });
  // Expose a small safe helper for future module buttons to read dynamically generated text.
  window.JNKVVAudio = Object.freeze({ speak, stop: () => { synth.cancel(); setControls(false); },
    readElement: (selector) => { const el=document.querySelector(selector); if(el) speak(el.innerText || el.value || ''); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && synth.speaking) synth.pause(); });
})();
