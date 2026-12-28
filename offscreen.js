// Um apito só: dois tons curtos (ding-ding), sem repetir.
chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type !== "PLAY_BEEP") return;
  const volume = Math.min(1, Math.max(0, msg.volume ?? 0.8));
  const ctx = new AudioContext();
  const tone = (freq, start, dur) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, ctx.currentTime + start);
    gain.gain.exponentialRampToValueAtTime(Math.max(volume, 0.0002), ctx.currentTime + start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(ctx.currentTime + start);
    osc.stop(ctx.currentTime + start + dur + 0.05);
  };
  tone(880, 0, 0.22);
  tone(1318, 0.24, 0.32);
  setTimeout(() => ctx.close().catch(() => {}), 1200);
});
