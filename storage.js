/* ==========================================================================
   FindGuys.online — Pure localStorage Pseudo-Database
   Zero server required. Persists user profile, friends/Top 8, comments,
   messages, event RSVPs, custom events, bulletins, favorites, & ratings.
   ========================================================================== */

window.FG_DB = (function () {
  const STORAGE_KEY = "findguys_online_db_v1";

  function defaultState() {
    return {
      userProfile: null,
      friends: ["0"], // Just like 2006 MySpace: Dave (Founder) is your automatic Friend #1!
      top8: ["0"],
      favorites: [],
      blocked: [],
      ratings: {}, // { guyId: 1..10 }
      commentsByGuy: {}, // { guyId: [ { authorId, authorName, authorPhoto, date, text } ] }
      eventRsvps: {}, // { eventId: true }
      customEvents: [],
      customBulletins: [],
      inbox: [
        {
          id: "msg-welcome-dave",
          fromId: "0",
          toId: "me",
          ts: 1000,
          date: formatNow(),
          subject: "Welcome to FindGuys.online, bro! (Strictly Platonic)",
          body:
            "Hey man! Dave here, Founder of FindGuys.online. Saw you browsing around and wanted to welcome you personally.\n\n" +
            "Go ahead and create your profile, RSVP to a backyard Meat Rub-Off or Cedar Sauna Night, and start adding guys to your Top 8. Hit me back right here if you need anything!",
          read: false
        }
      ],
      sent: []
    };
  }

  let _memFallback = null;

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const init = defaultState();
        save(init);
        return init;
      }
      const parsed = JSON.parse(raw);
      return Object.assign(defaultState(), parsed);
    } catch (e) {
      if (!_memFallback) _memFallback = defaultState();
      return _memFallback;
    }
  }

  function save(state) {
    _memFallback = state;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage quota / private mode errors gracefully
    }
  }

  function formatNow() {
    const d = new Date();
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    let hr = d.getHours();
    const ampm = hr >= 12 ? "PM" : "AM";
    hr = hr % 12 || 12;
    const min = String(d.getMinutes()).padStart(2, "0");
    return `${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()} ${hr}:${min} ${ampm}`;
  }

  // ---- User Profile ----
  function getUserProfile() {
    return load().userProfile;
  }

  function saveUserProfile(profileData) {
    const st = load();
    const existing = st.userProfile || {};
    const profile = Object.assign(
      {
        id: "me",
        isUser: true,
        online: true,
        lastLogin: "Online Now!",
        views: existing.views || 12,
        photoClass: "",
        archetype: "Local Guy (You!)",
        archetypeKey: "user",
        comments: existing.comments || [
          {
            authorId: "0",
            date: formatNow(),
            text: "WELCOME TO FINDGUYS.ONLINE!! Glad you finally joined the brotherhood man. Hit me up if you need a gym spotter or someone to split a rack of ribs with!!"
          }
        ]
      },
      existing,
      profileData
    );
    st.userProfile = profile;
    // Ensure Dave is always in friends
    if (!st.friends.includes("0")) st.friends.unshift("0");
    save(st);
    return profile;
  }

  // ---- Unified Directory Lookups (1,001 Generated Guys + User Profile) ----
  function getAllGuys() {
    const base = window.FG_GEN.getAllBaseGuys();
    const me = getUserProfile();
    if (me) {
      return [me, ...base];
    }
    return base;
  }

  function getGuyById(id) {
    const key = String(id);
    if (key === "me") {
      return getUserProfile();
    }
    return window.FG_GEN.getBaseGuyById(key);
  }

  // ---- Friends & Top 8 ----
  function isFriend(guyId) {
    const st = load();
    return st.friends.includes(String(guyId));
  }

  function toggleFriend(guyId) {
    const id = String(guyId);
    if (id === "me") return false;
    const st = load();
    const idx = st.friends.indexOf(id);
    let added = false;
    if (idx === -1) {
      st.friends.unshift(id);
      // Also bump into Top 8 if there's room or replace the last slot
      if (!st.top8.includes(id)) {
        if (st.top8.length < 8) {
          st.top8.push(id);
        } else {
          // Insert right after Dave (#0) so user sees them immediately in Top 8!
          st.top8.splice(1, 0, id);
          st.top8 = st.top8.slice(0, 8);
        }
      }
      added = true;
    } else {
      st.friends.splice(idx, 1);
      st.top8 = st.top8.filter((x) => x !== id);
      added = false;
    }
    save(st);
    return added;
  }

  function getTop8() {
    const st = load();
    const friendSet = new Set(st.friends.map(String));
    // Only show guys who are actually in your friends list (never more than friends.length)
    const validTop = st.top8.map(String).filter((id) => friendSet.has(id));
    return validTop.slice(0, Math.min(8, st.friends.length));
  }

  function removeFromTop8(guyId) {
    const st = load();
    st.top8 = st.top8.filter((x) => x !== String(guyId));
    save(st);
  }

  function addToTop8(guyId) {
    const id = String(guyId);
    const st = load();
    if (!st.friends.includes(id)) st.friends.unshift(id);
    st.top8 = [id, ...st.top8.filter((x) => x !== id)].slice(0, 8);
    save(st);
  }

  function getFriendsList() {
    return load().friends;
  }

  // ---- Favorites, Blocked, Ratings ----
  function toggleFavorite(guyId) {
    const id = String(guyId);
    const st = load();
    const idx = st.favorites.indexOf(id);
    const added = idx === -1;
    if (added) st.favorites.push(id);
    else st.favorites.splice(idx, 1);
    save(st);
    return added;
  }

  function isFavorite(guyId) {
    return load().favorites.includes(String(guyId));
  }

  function toggleBlocked(guyId) {
    const id = String(guyId);
    const st = load();
    const idx = st.blocked.indexOf(id);
    const blocked = idx === -1;
    if (blocked) st.blocked.push(id);
    else st.blocked.splice(idx, 1);
    save(st);
    return blocked;
  }

  function isBlocked(guyId) {
    return load().blocked.includes(String(guyId));
  }

  function setRating(guyId, score) {
    const st = load();
    st.ratings[String(guyId)] = score;
    save(st);
  }

  function getRating(guyId) {
    return load().ratings[String(guyId)] || null;
  }

  // ---- Comments ----
  function getCommentsForGuy(guyId) {
    const id = String(guyId);
    const guy = getGuyById(id);
    const baseComments = guy && guy.comments ? guy.comments : [];
    const st = load();
    const userAdded = st.commentsByGuy[id] || [];
    return [...userAdded, ...baseComments];
  }

  function addComment(guyId, text) {
    const id = String(guyId);
    const st = load();
    const me = st.userProfile;
    const comment = {
      authorId: me ? "me" : "guest",
      authorName: me ? me.displayName : "Anonymous Guy (No Profile Yet)",
      authorPhoto: me ? me.photo : window.FG_DATA.STOCK_PHOTOS[0],
      date: formatNow(),
      text: text.trim()
    };
    if (!st.commentsByGuy[id]) st.commentsByGuy[id] = [];
    st.commentsByGuy[id].unshift(comment);
    save(st);
    return comment;
  }

  const DAVE_CHAT_REPLIES = [
    "Haha appreciate you writing back bro!! Seriously, it means a lot seeing real guys actually using FindGuys.online.",
    "You free this weekend? Trying to get 6 or 7 fellas together to move my hot tub cover and split some ribs.",
    "Just checked the basement servers — traffic is booming today! Let me know if you've added anyone good to your Top 8 yet.",
    "Firm handshake through the screen right now 🤝. Don't hesitate to RSVP to one of the Events on the calendar, the boys are super welcoming!",
    "My wife literally just walked downstairs and asked why I'm grinning at my laptop so hard. Told her I'm just bonding with the guys!",
    "You're an absolute legend man. Remember: strong eye contact, cold beers, zero weird stuff."
  ];

  // ---- Messages / Threaded Chat ----
  function getInbox() {
    return load().inbox;
  }

  function getSent() {
    return load().sent;
  }

  function getUnreadCount() {
    return load().inbox.filter((m) => !m.read).length;
  }

  function markMessageRead(msgId) {
    const st = load();
    const m = st.inbox.find((x) => x.id === msgId);
    if (m) {
      m.read = true;
      save(st);
    }
  }

  function markThreadRead(guyId) {
    const id = String(guyId);
    const st = load();
    let changed = false;
    st.inbox.forEach((m) => {
      if (String(m.fromId) === id && !m.read) {
        m.read = true;
        changed = true;
      }
    });
    if (changed) save(st);
  }

  function getAllMessagesFlat() {
    const st = load();
    const combined = [];
    // Assign fallback monotonic ts for any legacy messages without ts
    const inboxLen = st.inbox.length;
    st.inbox.forEach((m, i) => {
      combined.push(Object.assign({ ts: (inboxLen - i) * 1000, direction: "in" }, m));
    });
    const sentLen = st.sent.length;
    st.sent.forEach((m, i) => {
      combined.push(Object.assign({ ts: (sentLen - i) * 1000 + 500, direction: "out" }, m));
    });
    return combined;
  }

  function getThreads() {
    const all = getAllMessagesFlat();
    const map = {};
    all.forEach((m) => {
      const otherId = String(m.fromId === "me" ? m.toId : m.fromId);
      if (!otherId || otherId === "me") return;
      if (!map[otherId]) {
        map[otherId] = { guyId: otherId, messages: [], unreadCount: 0, lastTs: 0 };
      }
      map[otherId].messages.push(m);
      if (m.fromId !== "me" && !m.read) map[otherId].unreadCount++;
      if ((m.ts || 0) > map[otherId].lastTs) map[otherId].lastTs = m.ts || 0;
    });
    const threads = Object.values(map);
    threads.forEach((t) => {
      t.messages.sort((a, b) => (a.ts || 0) - (b.ts || 0));
      t.lastMessage = t.messages[t.messages.length - 1] || null;
    });
    threads.sort((a, b) => b.lastTs - a.lastTs);
    return threads;
  }

  function getThreadMessages(guyId) {
    const id = String(guyId);
    const t = getThreads().find((x) => x.guyId === id);
    return t ? t.messages : [];
  }

  function appendOutgoingMessage(toGuyId, body, subject) {
    const st = load();
    const toId = String(toGuyId);
    const nowTs = Date.now();
    const msg = {
      id: "sent-" + nowTs + "-" + Math.floor(Math.random() * 999),
      fromId: "me",
      toId,
      ts: nowTs,
      date: formatNow(),
      subject: (subject || "").trim() || "Chat",
      body: body.trim()
    };
    st.sent.unshift(msg);
    save(st);
    return msg;
  }

  function generateGuyReply(fromGuyId, userBody, markAsRead) {
    const toId = String(fromGuyId);
    const guy = getGuyById(toId);
    if (!guy || toId === "me") return null;

    const st = load();
    const priorFromGuy = st.inbox.filter((m) => String(m.fromId) === toId).length;
    let pool;
    if (toId === "0") {
      pool = DAVE_CHAT_REPLIES;
    } else if (guy.country === "Canada") {
      pool = window.FG_DATA.CA_AUTO_REPLIES;
    } else {
      pool = window.FG_DATA.US_AUTO_REPLIES;
    }

    const idx = (Number(toId) + priorFromGuy + (userBody ? userBody.length : 0)) % pool.length;
    const nowTs = Date.now();
    const replyMsg = {
      id: "reply-" + nowTs + "-" + Math.floor(Math.random() * 999),
      fromId: toId,
      toId: "me",
      ts: nowTs,
      date: formatNow(),
      subject: "Chat",
      body: pool[idx],
      read: !!markAsRead
    };
    st.inbox.unshift(replyMsg);
    save(st);
    return replyMsg;
  }

  function sendMessage(toGuyId, subject, body) {
    appendOutgoingMessage(toGuyId, body, subject);
    return generateGuyReply(toGuyId, body, false);
  }

  // ---- Events & RSVPs ----
  function getAllEvents() {
    const st = load();
    return [...st.customEvents, ...window.FG_DATA.EVENTS];
  }

  function isRsvped(eventId) {
    return !!load().eventRsvps[eventId];
  }

  function toggleRsvp(eventId) {
    const st = load();
    const next = !st.eventRsvps[eventId];
    if (next) st.eventRsvps[eventId] = true;
    else delete st.eventRsvps[eventId];
    save(st);
    return next;
  }

  function createCustomEvent(evt) {
    const st = load();
    const me = st.userProfile;
    const newEvt = {
      id: "evt-user-" + Date.now(),
      month: (evt.month || "FEB").toUpperCase().slice(0, 3),
      day: String(evt.day || "15").padStart(2, "0"),
      time: evt.time || "7:00 PM – Late",
      title: evt.title.trim(),
      location: evt.location.trim(),
      hostId: me ? "me" : "0",
      category: evt.category || "Guys Night",
      vibes: ["Member Hosted", "Strictly Platonic", "BYOB"],
      baseRsvps: 3,
      attendeeIds: ["0", "14", "23"],
      description: evt.description.trim()
    };
    st.customEvents.unshift(newEvt);
    st.eventRsvps[newEvt.id] = true;
    save(st);
    return newEvt;
  }

  // ---- Bulletins ----
  function getAllBulletins() {
    const st = load();
    return [...st.customBulletins, ...window.FG_DATA.BULLETINS];
  }

  function postBulletin(subject, body) {
    const st = load();
    const me = st.userProfile;
    const bul = {
      id: "bul-user-" + Date.now(),
      authorId: me ? "me" : "guest",
      authorName: me ? me.displayName : "Anonymous Guy",
      date: formatNow(),
      subject: subject.trim(),
      body: body.trim()
    };
    st.customBulletins.unshift(bul);
    save(st);
    return bul;
  }

  // ---- Reset ----
  function resetAll() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {}
    _memFallback = null;
    save(defaultState());
  }

  return {
    getUserProfile,
    saveUserProfile,
    getAllGuys,
    getGuyById,
    isFriend,
    toggleFriend,
    getTop8,
    addToTop8,
    removeFromTop8,
    getFriendsList,
    toggleFavorite,
    isFavorite,
    toggleBlocked,
    isBlocked,
    setRating,
    getRating,
    getCommentsForGuy,
    addComment,
    getInbox,
    getSent,
    getUnreadCount,
    markMessageRead,
    markThreadRead,
    getThreads,
    getThreadMessages,
    appendOutgoingMessage,
    generateGuyReply,
    sendMessage,
    getAllEvents,
    isRsvped,
    toggleRsvp,
    createCustomEvent,
    getAllBulletins,
    postBulletin,
    resetAll,
    formatNow
  };
})();
