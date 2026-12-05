// Dezenten Lied-Player: startet nicht von allein. Play/Pause und Sprung zum Klagelied (170,2 s).
(function () {
  const KLAGE = 170.2;
  function fmt(t) {
    if (!isFinite(t) || t < 0) t = 0;
    const m = Math.floor(t / 60), s = Math.floor(t % 60);
    return m + ':' + String(s).padStart(2, '0');
  }
  function bind() {
    const a = document.getElementById('liedAudio');
    const play = document.getElementById('liedPlay');
    const klage = document.getElementById('liedKlage');
    const zeit = document.getElementById('liedZeit');
    if (!a || !play) return;
    a.preload = 'none';
    a.autoplay = false;
    function sync() {
      play.textContent = a.paused ? '▶ Lied' : '❚❚ Pause';
      play.setAttribute('aria-pressed', a.paused ? 'false' : 'true');
      if (zeit) {
        const d = isFinite(a.duration) && a.duration > 0 ? a.duration : 235.7;
        zeit.textContent = fmt(a.currentTime) + ' / ' + fmt(d);
      }
    }
    function wait(ev, ms) {
      return Promise.race([
        new Promise((res) => a.addEventListener(ev, res, { once: true })),
        new Promise((res) => setTimeout(res, ms || 4000))
      ]);
    }
    function covers(t) {
      const end = t + 0.4;
      for (let i = 0; i < a.seekable.length; i++) if (a.seekable.start(i) <= t && a.seekable.end(i) >= end) return true;
      for (let i = 0; i < a.buffered.length; i++) if (a.buffered.start(i) <= t && a.buffered.end(i) >= end) return true;
      return false;
    }
    function waitCover(t, ms) {
      if (covers(t)) return Promise.resolve();
      return new Promise((res) => {
        const to = setTimeout(done, ms || 20000);
        function done() { a.removeEventListener('progress', onp); a.removeEventListener('canplaythrough', onp); clearTimeout(to); res(); }
        function onp() { if (covers(t)) done(); }
        a.addEventListener('progress', onp);
        a.addEventListener('canplaythrough', onp);
      });
    }
    async function ensureMeta() {
      if (a.readyState >= 1) return;
      const p = wait('loadedmetadata', 8000);
      try { a.load(); } catch (e) {}
      await p;
    }
    async function playFrom(t) {
      await ensureMeta();
      if (!covers(t)) await waitCover(t, 25000);
      a.currentTime = t;
      if (Math.abs(a.currentTime - t) > 1) await wait('seeked', 3000);
      await a.play();
      if (Math.abs(a.currentTime - t) > 3) {
        a.currentTime = t;
        await wait('seeked', 2000);
      }
    }
    play.addEventListener('click', () => { if (a.paused) a.play(); else a.pause(); });
    if (klage) klage.addEventListener('click', () => { playFrom(KLAGE); });
    ['play', 'pause', 'timeupdate', 'loadedmetadata', 'ended', 'seeked'].forEach((ev) => a.addEventListener(ev, sync));
    sync();
    window.__lied = { audio: a, klage: KLAGE, playFrom };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind);
  else bind();
})();
