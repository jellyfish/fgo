/* ==========================================================================
   FindGuys.online — Real Song Preview Player (HTML5 Audio + iTunes Lookup)
   Plays official 30-second AAC song clips in the classic MySpace MP3 player,
   with automatic fresh URL lookup via iTunes API if a cached URL ever fails.
   ========================================================================== */

window.FG_AUDIO = (function () {
  let audioEl = null;
  let currentKey = null;
  let activeCallback = null;
  let timeTimer = null;

  function formatSec(sec) {
    if (!isFinite(sec) || sec < 0) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, "0")}`;
  }

  function notify(state, detail) {
    if (typeof activeCallback === "function") {
      activeCallback(state, detail || "");
    }
  }

  function stop() {
    if (timeTimer) {
      clearInterval(timeTimer);
      timeTimer = null;
    }
    if (audioEl) {
      audioEl.onplaying = null;
      audioEl.onpause = null;
      audioEl.onerror = null;
      audioEl.onended = null;
      try {
        audioEl.pause();
        audioEl.removeAttribute("src");
        audioEl.load();
      } catch (e) {}
      audioEl = null;
    }
    const prevCb = activeCallback;
    currentKey = null;
    activeCallback = null;
    if (typeof prevCb === "function") {
      prevCb("stopped", "");
    }
  }

  async function lookupFreshPreviewUrl(song) {
    if (!song) return null;
    try {
      const url = song.trackId
        ? `https://itunes.apple.com/lookup?id=${encodeURIComponent(song.trackId)}`
        : `https://itunes.apple.com/search?term=${encodeURIComponent(song.title + " " + song.artist)}&media=music&entity=song&limit=1`;
      const resp = await fetch(url);
      if (!resp.ok) return null;
      const data = await resp.json();
      const hit = data && data.results && data.results.find((r) => r.previewUrl);
      if (hit && hit.previewUrl) {
        song.previewUrl = hit.previewUrl;
        return hit.previewUrl;
      }
    } catch (e) {
      // Ignore network/CORS errors gracefully
    }
    return null;
  }

  function resolveSong(song) {
    if (!song) return window.FG_DATA.SONGS[0];
    if (song.previewUrl) return song;
    // Upgrade older saved user-profile songs stored in localStorage without previewUrl
    const match = window.FG_DATA.SONGS.find(
      (s) =>
        s.title === song.title ||
        s.artist === song.artist ||
        song.title.toLowerCase().includes(s.title.toLowerCase().split("(")[0].trim())
    );
    return match || window.FG_DATA.SONGS[0];
  }

  function startPlayback(url, song, key, retried) {
    const el = new Audio();
    el.preload = "auto";
    el.loop = true;
    el.volume = 0.72;
    el.src = url;
    audioEl = el;

    el.onplaying = () => {
      if (currentKey !== key) return;
      notify("playing", `0:00 / ${formatSec(el.duration || 30)}`);
      clearInterval(timeTimer);
      timeTimer = setInterval(() => {
        if (!audioEl || currentKey !== key || audioEl.paused) return;
        notify("playing", `${formatSec(audioEl.currentTime)} / ${formatSec(audioEl.duration || 30)}`);
      }, 300);
    };

    el.onerror = async () => {
      if (currentKey !== key) return;
      if (!retried) {
        notify("loading", "Fetching clip...");
        const fresh = await lookupFreshPreviewUrl(song);
        if (fresh && currentKey === key) {
          startPlayback(fresh, song, key, true);
          return;
        }
      }
      stop();
      notify("error", "Audio unavailable");
    };

    const p = el.play();
    if (p && typeof p.catch === "function") {
      p.catch(() => {
        if (currentKey === key && !retried) {
          el.onerror();
        }
      });
    }
  }

  function toggle(rawSong, key, onStateChange) {
    if (currentKey === key && audioEl) {
      stop();
      return false;
    }
    stop();
    const song = resolveSong(rawSong);
    currentKey = key;
    activeCallback = onStateChange || null;
    notify("loading", "Loading clip...");
    startPlayback(song.previewUrl, song, key, false);
    return true;
  }

  function isPlaying(key) {
    return currentKey === key && !!audioEl && !audioEl.paused;
  }

  return { toggle, stop, isPlaying };
})();
