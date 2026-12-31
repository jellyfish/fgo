/* ==========================================================================
   FindGuys.online — Real Song Preview Player (194 Tracks)
   Plays pre-baked Apple CDN 30-second AAC clips immediately, and transparently
   resolves live clips via iTunes Search API (with Deezer JSONP fallback) for
   any track without a cached URL, caching resolved URLs in localStorage.
   ========================================================================== */

window.FG_AUDIO = (function () {
  const CACHE_KEY = "findguys_preview_cache_v1";
  let audioEl = null;
  let currentKey = null;
  let activeCallback = null;
  let timeTimer = null;
  let urlCache = {};

  try {
    urlCache = JSON.parse(localStorage.getItem(CACHE_KEY) || "{}") || {};
  } catch (e) {
    urlCache = {};
  }

  function cacheKeyFor(song) {
    return `${song.artist}::${song.title}`.toLowerCase();
  }

  function saveUrlCache(song, url) {
    if (!url || /dzcdn\.net/i.test(url)) return; // Don't persist short-lived Deezer signed URLs
    urlCache[cacheKeyFor(song)] = url;
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(urlCache));
    } catch (e) {}
  }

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

  function cleanQueryTitle(title) {
    return String(title || "").replace(/\s*\([^)]*\)/g, "").trim();
  }

  async function lookupItunes(song) {
    if (!song) return null;
    try {
      const url = song.trackId
        ? `https://itunes.apple.com/lookup?id=${encodeURIComponent(song.trackId)}`
        : `https://itunes.apple.com/search?term=${encodeURIComponent(
            cleanQueryTitle(song.title) + " " + song.artist
          )}&media=music&entity=song&limit=8`;
      const resp = await fetch(url);
      if (!resp.ok) return null;
      const data = await resp.json();
      const results = (data && data.results) || [];
      const badRe = /\b(karaoke|tribute|lullaby|ringtone|8-bit|in the style of)\b/i;
      const artistKey = song.artist.toLowerCase().split("&")[0].trim().split(" ").pop();
      const exact = results.find(
        (r) =>
          r.previewUrl &&
          !badRe.test(r.artistName || "") &&
          !badRe.test(r.trackName || "") &&
          (r.artistName || "").toLowerCase().includes(artistKey)
      );
      const hit = exact || results.find((r) => r.previewUrl && !badRe.test(r.artistName || ""));
      if (hit && hit.previewUrl) {
        song.previewUrl = hit.previewUrl;
        saveUrlCache(song, hit.previewUrl);
        return hit.previewUrl;
      }
    } catch (e) {}
    return null;
  }

  function lookupDeezerJsonp(song) {
    return new Promise((resolve) => {
      const cbName = "__fgDzCb_" + Date.now() + "_" + Math.floor(Math.random() * 10000);
      const script = document.createElement("script");
      let settled = false;
      const cleanup = (result) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        delete window[cbName];
        if (script.parentNode) script.parentNode.removeChild(script);
        resolve(result);
      };
      const timer = setTimeout(() => cleanup(null), 6000);
      window[cbName] = function (data) {
        const list = (data && data.data) || [];
        const artistKey = song.artist.toLowerCase().split("&")[0].trim().split(" ").pop();
        const hit =
          list.find((r) => r.preview && ((r.artist && r.artist.name) || "").toLowerCase().includes(artistKey)) ||
          list.find((r) => r.preview);
        cleanup(hit ? hit.preview : null);
      };
      const q = encodeURIComponent(`${cleanQueryTitle(song.title)} ${song.artist}`);
      script.src = `https://api.deezer.com/search?q=${q}&limit=6&output=jsonp&callback=${cbName}`;
      script.onerror = () => cleanup(null);
      document.head.appendChild(script);
    });
  }

  async function resolveLiveUrl(song) {
    const itunesUrl = await lookupItunes(song);
    if (itunesUrl) return itunesUrl;
    return await lookupDeezerJsonp(song);
  }

  function resolveSong(song) {
    if (!song) return window.FG_DATA.SONGS[0];
    if (song.previewUrl) return song;
    const cached = urlCache[cacheKeyFor(song)];
    if (cached) {
      song.previewUrl = cached;
      return song;
    }
    // Check if an exact match exists in catalog with a pre-baked URL
    const match = window.FG_DATA.SONGS.find(
      (s) => s.title === song.title && s.artist === song.artist
    );
    return match || song;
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
        const fresh = await resolveLiveUrl(song);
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
    if (currentKey === key && (audioEl || activeCallback)) {
      stop();
      return false;
    }
    stop();
    const song = resolveSong(rawSong);
    currentKey = key;
    activeCallback = onStateChange || null;
    notify("loading", "Loading clip...");

    if (song.previewUrl) {
      startPlayback(song.previewUrl, song, key, false);
    } else {
      resolveLiveUrl(song).then((freshUrl) => {
        if (currentKey !== key) return;
        if (freshUrl) {
          startPlayback(freshUrl, song, key, true);
        } else {
          stop();
          notify("error", "Audio unavailable");
        }
      });
    }
    return true;
  }

  function isPlaying(key) {
    return currentKey === key && !!audioEl && !audioEl.paused;
  }

  return { toggle, stop, isPlaying };
})();
