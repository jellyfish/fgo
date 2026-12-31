/* ==========================================================================
   FindGuys.online — Main SPA Router & Retro 2006 MySpace Views
   ========================================================================== */

(function () {
  const root = document.getElementById("app-root");
  const headerUtil = document.getElementById("header-user-util");
  const navUnreadBadge = document.getElementById("nav-unread-badge");
  const navProfileAction = document.getElementById("nav-profile-action");
  const subbarOnlineCount = document.getElementById("subbar-online-count");

  // Shared UI state
  const uiState = {
    homeShuffleSeed: 1,
    browse: {
      query: "",
      archetype: "all",
      ageBand: "all",
      onlineOnly: false,
      sort: "default",
      page: 1,
      perPage: 24,
      shuffleOrder: null
    },
    eventsFilter: "All",
    activeChatGuyId: null,
    openBulletinId: null
  };

  // ---- Utilities ----
  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function guyImgHtml(url, alt, extraClass) {
    const fallback = window.FG_DATA.FALLBACK_AVATAR_SVG;
    const safeUrl = url && !/^file:/i.test(String(url).trim()) ? url : fallback;
    const cls = extraClass ? ` class="${esc(extraClass)}"` : "";
    return `<img src="${esc(safeUrl)}" alt="${esc(alt || "Guy photo")}"${cls} loading="lazy" onerror="this.onerror=null;this.src='${fallback}';">`;
  }

  let toastTimer = null;
  function showToast(message) {
    const el = document.getElementById("ms-toast");
    el.textContent = message;
    el.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add("hidden"), 2800);
  }

  function openModal(title, bodyHtml) {
    document.getElementById("ms-modal-title").textContent = title;
    document.getElementById("ms-modal-body").innerHTML = bodyHtml;
    document.getElementById("ms-modal-backdrop").classList.remove("hidden");
  }

  function closeModal() {
    document.getElementById("ms-modal-backdrop").classList.add("hidden");
  }

  function updateHeaderChrome() {
    const me = window.FG_DB.getUserProfile();
    const unread = window.FG_DB.getUnreadCount();

    if (unread > 0) {
      navUnreadBadge.textContent = String(unread);
      navUnreadBadge.classList.remove("hidden");
    } else {
      navUnreadBadge.classList.add("hidden");
    }

    if (me) {
      navProfileAction.textContent = "My Profile";
      navProfileAction.setAttribute("href", "#profile/me");
      headerUtil.innerHTML =
        `<span>Hello, <a href="#profile/me">${esc(me.displayName)}</a>!</span>` +
        `<span>|</span>` +
        `<a href="#create">Edit Profile</a>` +
        `<span>|</span>` +
        `<a href="#messages">Mail (${unread})</a>`;
    } else {
      navProfileAction.textContent = "Create Profile";
      navProfileAction.setAttribute("href", "#create");
      headerUtil.innerHTML =
        `<a href="#create">Sign Up (Free!)</a> | <a href="#messages">Mail (${unread})</a>`;
    }

    const allGuys = window.FG_DB.getAllGuys();
    const onlineCount = allGuys.filter((g) => g.online).length;
    subbarOnlineCount.innerHTML = `<span class="online-dot"></span> ${onlineCount} of ${allGuys.length.toLocaleString()} Guys Online Now!`;
  }

  function setActiveNav(routeKey) {
    document.querySelectorAll("#ms-nav a[data-route]").forEach((a) => {
      a.classList.toggle("active", a.getAttribute("data-route") === routeKey);
    });
  }

  // ---- Router ----
  function parseRoute() {
    const hash = (window.location.hash || "#home").replace(/^#/, "");
    const parts = hash.split("/");
    return { view: parts[0] || "home", param: parts[1] || null };
  }

  function navigate(hash) {
    if (window.location.hash === hash) {
      render();
    } else {
      window.location.hash = hash;
    }
  }

  function render() {
    window.FG_AUDIO.stop();
    updateHeaderChrome();
    const { view, param } = parseRoute();

    if (view === "random") {
      const randId = Math.floor(Math.random() * window.FG_GEN.TOTAL_GENERATED) + 1;
      window.location.replace(`#profile/${randId}`);
      return;
    }

    if (view === "browse") {
      setActiveNav("browse");
      renderBrowse();
    } else if (view === "profile") {
      setActiveNav(param === "0" ? "founder" : param === "me" ? "create" : "");
      renderProfile(param || "0");
    } else if (view === "events") {
      setActiveNav("events");
      renderEvents();
    } else if (view === "bulletins") {
      setActiveNav("bulletins");
      renderBulletins();
    } else if (view === "messages") {
      setActiveNav("messages");
      renderMessages(param);
    } else if (view === "create") {
      setActiveNav("create");
      renderCreateProfile();
    } else {
      setActiveNav("home");
      renderHome();
    }

    window.scrollTo(0, 0);
  }

  // ========================================================================
  // 1. HOME / LANDING PAGE
  // ========================================================================
  function renderHome() {
    const allGuys = window.FG_DB.getAllGuys();
    const me = window.FG_DB.getUserProfile();
    const featured = window.FG_GEN.getFeaturedGuyOfTheDay();
    const events = window.FG_DB.getAllEvents();
    const bulletins = window.FG_DB.getAllBulletins();
    const ad = window.FG_DATA.FAKE_ADS[uiState.homeShuffleSeed % window.FG_DATA.FAKE_ADS.length];

    // Pick 8 Cool New Guys (always show user first if they created a profile!)
    const pool = allGuys.filter((g) => g.id !== "0" && g.id !== "me");
    const coolGuys = [];
    if (me) coolGuys.push(me);
    const step = 13 + (uiState.homeShuffleSeed * 29) % 97;
    let cursor = (uiState.homeShuffleSeed * 41) % pool.length;
    while (coolGuys.length < 8 && coolGuys.length < pool.length) {
      const candidate = pool[cursor % pool.length];
      if (!coolGuys.includes(candidate)) coolGuys.push(candidate);
      cursor += step;
    }

    const memberBoxHtml = me
      ? `
        <div class="ms-box">
          <div class="ms-box-header">
            <span>Hello, ${esc(me.displayName)}!</span>
            <a href="#create">Edit</a>
          </div>
          <div class="ms-box-body">
            <div class="member-panel-top">
              ${guyImgHtml(me.photo, me.displayName, "member-panel-thumb")}
              <div>
                <div style="font-weight:bold;margin-bottom:3px;">${esc(me.age)} / ${esc(me.city)}, ${esc(me.state)}</div>
                <div style="font-size:10px;color:#555;margin-bottom:6px;"><em>"${esc(me.headline)}"</em></div>
                <a href="#profile/me" class="ms-btn-small">View My Profile</a>
              </div>
            </div>
            <div class="member-quick-links">
              <a href="#messages">📥 Mail (${window.FG_DB.getUnreadCount()} new)</a>
              <a href="#profile/me">👥 Top 8 (${window.FG_DB.getTop8().length})</a>
              <a href="#events">📅 Events (${events.length})</a>
              <a href="#bulletins">📢 Post Bulletin</a>
            </div>
          </div>
        </div>`
      : `
        <div class="ms-box">
          <div class="ms-box-header">
            <span>Member Login / Join Free</span>
          </div>
          <div class="ms-box-body">
            <p style="margin:0 0 8px 0;">
              <strong>Tired of sitting on your patio alone?</strong> Create your FindGuys.online profile in 30 seconds — 100% free, zero spam, pure camaraderie.
            </p>
            <div style="background:#FFF7EB;border:1px solid #FFCC99;padding:6px;margin-bottom:8px;font-size:10px;">
              <strong>Bonus:</strong> Dave (our founder) is automatically added as your Friend #1 so you're never lonely!
            </div>
            <a href="#create" class="ms-btn-orange" style="display:block;text-align:center;">CREATE YOUR GUY PROFILE &raquo;</a>
            <div style="text-align:center;margin-top:6px;font-size:10px;">
              Already have a bro in mind? <a href="#browse">Browse 1,001 Guys</a>
            </div>
          </div>
        </div>`;

    const coolGuysHtml = coolGuys
      .map(
        (g) => `
      <div class="guy-mini-card">
        <a href="#profile/${esc(g.id)}" class="guy-mini-name">${esc(g.displayName)}</a>
        <a href="#profile/${esc(g.id)}">
          <div class="guy-mini-photo-wrap ${esc(g.photoClass || "")}">
            ${guyImgHtml(g.photo, g.displayName)}
          </div>
        </a>
        <div class="guy-mini-meta">
          ${g.online ? `<span class="online-dot"></span>` : ""}${esc(g.age)}, ${esc(g.city)}
        </div>
        <div class="guy-mini-tagline">${esc(g.archetype)}</div>
      </div>`
      )
      .join("");

    const homeEventsHtml = events
      .slice(0, 5)
      .map((evt) => renderEventRowHtml(evt, true))
      .join("");

    const homeBulletinsHtml = bulletins
      .slice(0, 4)
      .map((b) => {
        const author = window.FG_DB.getGuyById(b.authorId);
        const name = author ? author.displayName : b.authorName || "Local Guy";
        return `
          <tr>
            <td style="width:110px;">${author ? `<a href="#profile/${esc(author.id)}">${esc(name)}</a>` : esc(name)}</td>
            <td><a href="#bulletins" data-open-bul="${esc(b.id)}">${esc(b.subject)}</a></td>
            <td style="width:95px;color:#666;font-size:10px;">${esc(b.date)}</td>
          </tr>`;
      })
      .join("");

    root.innerHTML = `
      <div class="retro-ad-banner" id="home-retro-ad" data-route="${esc(ad.route)}">
        <span class="retro-ad-tag">${esc(ad.tag)}</span>
        <div class="retro-ad-copy">${esc(ad.headline)} <span>${esc(ad.sub)}</span></div>
        <span class="retro-ad-cta">${esc(ad.cta)}</span>
      </div>

      <div class="home-welcome-banner">
        <h1>Welcome to FindGuys.online — A Place For Guys Who Need Other Guys</h1>
        <p>
          Making adult male friends shouldn't feel impossible. Whether you're looking for a dependable guy to stand behind you while you squat, a sturdy buddy to share a 2-man tent in the woods, or 14 strangers to sweat with in a dimly lit cedar sauna — <strong>FindGuys.online</strong> connects regular, totally normal guys looking for quality one-on-one male bonding.
        </p>
        <div class="home-cta-row">
          <a href="#browse" class="ms-btn">Browse All ${allGuys.length.toLocaleString()} Guys</a>
          <a href="#events" class="ms-btn-orange">See Upcoming Guys-Only Events (${events.length})</a>
          <a href="#create" class="ms-btn">${me ? "Edit My Profile" : "Create Your Profile"}</a>
          <a href="#random" class="ms-btn">Surprise Me (Random Guy)</a>
        </div>
      </div>

      <div class="home-grid">
        <!-- Left Column -->
        <div>
          ${memberBoxHtml}

          <div class="ms-box-orange">
            <div class="ms-box-header">
              <span>Featured Guy of the Day</span>
              <a href="#profile/${esc(featured.id)}">View &raquo;</a>
            </div>
            <div class="ms-box-body">
              <div class="featured-guy-card">
                <a href="#profile/${esc(featured.id)}">
                  <div class="${esc(featured.photoClass || "")}" style="position:relative;overflow:hidden;">
                    ${guyImgHtml(featured.photo, featured.displayName, "featured-guy-photo")}
                  </div>
                </a>
                <div>
                  <a href="#profile/${esc(featured.id)}" style="font-size:13px;">${esc(featured.displayName)}</a>
                  <div style="font-size:10px;color:#555;">${esc(featured.age)} yrs old &bull; ${esc(featured.city)}, ${esc(featured.state)}</div>
                  <div class="featured-guy-quote">"${esc(featured.headline)}"</div>
                  <div style="font-size:10px;"><strong>Here For:</strong> ${esc(featured.hereFor)}</div>
                </div>
              </div>
            </div>
          </div>

          <div class="ms-box">
            <div class="ms-box-header">
              <span>FindGuys.online Pledge</span>
            </div>
            <div class="ms-box-body" style="font-size:10.5px;">
              <ul style="margin:0;padding-left:16px;">
                <li style="margin-bottom:5px;"><strong>100% Real Bros:</strong> Over 1,000 regular guys across the US &amp; Canada looking to link up.</li>
                <li style="margin-bottom:5px;"><strong>Strictly Platonic*:</strong> Firm handshakes, intense eye contact, and backyard meat rubbing. Nothing weird.</li>
                <li style="margin-bottom:5px;"><strong>Build Your Brotherhood:</strong> Create your profile, curate your Top 8, RSVP to events, and message guys directly.</li>
              </ul>
              <div style="margin-top:6px;text-align:right;font-size:10px;">
                <a href="#" id="home-faq-trigger">*Wait, is this a gay site? Read FAQ &raquo;</a>
              </div>
            </div>
          </div>

          <div class="ms-box">
            <div class="ms-box-header">
              <span>Meet The Founder</span>
              <a href="#profile/0">Dave's Page</a>
            </div>
            <div class="ms-box-body" style="display:flex;gap:8px;align-items:center;">
              <a href="#profile/0">
                ${guyImgHtml(window.FG_DATA.FOUNDER_DAVE.photo, "Dave", "member-panel-thumb")}
              </a>
              <div style="font-size:10.5px;">
                <strong>Dave (Founder)</strong><br>
                <em>"Don't overthink the domain name. Just grab a cold one and meet some fellas."</em><br>
                <a href="#profile/0" style="display:inline-block;margin-top:4px;">Visit Dave's Profile &raquo;</a>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Column -->
        <div>
          <div class="ms-box">
            <div class="ms-box-header">
              <span>Cool New Guys (${allGuys.length.toLocaleString()} Total)</span>
              <span>
                <a href="#" id="shuffle-cool-guys" style="margin-right:8px;">[Shuffle 8]</a>
                <a href="#browse">View All &raquo;</a>
              </span>
            </div>
            <div class="ms-box-body">
              <div class="cool-guys-grid">
                ${coolGuysHtml}
              </div>
            </div>
          </div>

          <div class="ms-box-orange">
            <div class="ms-box-header">
              <span>Upcoming Guys-Only Events</span>
              <a href="#events">See All ${events.length} Events &amp; Host One &raquo;</a>
            </div>
            <div class="ms-box-body">
              ${homeEventsHtml}
            </div>
          </div>

          <div class="ms-box">
            <div class="ms-box-header">
              <span>Latest Guy Bulletins</span>
              <a href="#bulletins">View All / Post Bulletin &raquo;</a>
            </div>
            <div class="ms-box-body" style="padding:0;">
              <table class="ms-table">
                <thead>
                  <tr>
                    <th>From</th>
                    <th>Subject</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  ${homeBulletinsHtml}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    `;

    // Wire Home events
    document.getElementById("shuffle-cool-guys").addEventListener("click", (e) => {
      e.preventDefault();
      uiState.homeShuffleSeed++;
      renderHome();
    });

    document.getElementById("home-retro-ad").addEventListener("click", (e) => {
      navigate(e.currentTarget.getAttribute("data-route"));
    });

    const faqTrigger = document.getElementById("home-faq-trigger");
    if (faqTrigger) {
      faqTrigger.addEventListener("click", (e) => {
        e.preventDefault();
        openFaqModal();
      });
    }

    wireRsvpButtons();

    root.querySelectorAll("[data-open-bul]").forEach((link) => {
      link.addEventListener("click", () => {
        uiState.openBulletinId = link.getAttribute("data-open-bul");
      });
    });
  }

  // ========================================================================
  // 2. BROWSE & SEARCH ALL 1,001+ GUYS
  // ========================================================================
  function renderBrowse() {
    const allGuys = window.FG_DB.getAllGuys();
    const b = uiState.browse;
    const q = b.query.trim().toLowerCase();

    let filtered = allGuys.filter((g) => {
      if (b.onlineOnly && !g.online) return false;
      if (b.archetype !== "all") {
        if (b.archetype === "user" && !g.isUser) return false;
        else if (b.archetype !== "user" && g.archetypeKey !== b.archetype) return false;
      }
      if (b.ageBand === "20s" && (g.age < 20 || g.age > 29)) return false;
      if (b.ageBand === "30s" && (g.age < 30 || g.age > 39)) return false;
      if (b.ageBand === "40s" && (g.age < 40 || g.age > 49)) return false;
      if (b.ageBand === "50plus" && g.age < 50) return false;
      if (q) {
        const hay = [
          g.displayName,
          g.name,
          g.handle,
          g.city,
          g.state,
          g.country,
          g.headline,
          g.archetype,
          g.hereFor,
          g.aboutMe,
          g.occupation
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (b.sort === "views") {
      filtered = [...filtered].sort((x, y) => (y.views || 0) - (x.views || 0));
    } else if (b.sort === "youngest") {
      filtered = [...filtered].sort((x, y) => x.age - y.age);
    } else if (b.sort === "oldest") {
      filtered = [...filtered].sort((x, y) => y.age - x.age);
    } else if (b.sort === "alpha") {
      filtered = [...filtered].sort((x, y) => x.displayName.localeCompare(y.displayName));
    } else if (b.sort === "shuffle") {
      filtered = [...filtered].sort((x, y) => {
        const hx = ((Number(x.id) || 777) * (b.shuffleOrder || 17)) % 997;
        const hy = ((Number(y.id) || 777) * (b.shuffleOrder || 17)) % 997;
        return hx - hy;
      });
    }

    const totalPages = Math.max(1, Math.ceil(filtered.length / b.perPage));
    if (b.page > totalPages) b.page = totalPages;
    const startIdx = (b.page - 1) * b.perPage;
    const slice = filtered.slice(startIdx, startIdx + b.perPage);

    const archOptions = window.FG_DATA.ARCHETYPES.map(
      (a) => `<option value="${esc(a.key)}" ${b.archetype === a.key ? "selected" : ""}>${esc(a.label)}</option>`
    ).join("");

    const cardsHtml = slice.length
      ? slice
          .map(
            (g) => `
        <div class="browse-card ${g.isUser ? "is-user-card" : ""}">
          <div>
            <a href="#profile/${esc(g.id)}" style="font-size:12px;">${esc(g.displayName)}</a>
            ${g.isUser ? `<div style="font-size:9px;color:#FF6600;font-weight:bold;">★ YOUR PROFILE ★</div>` : ""}
            <a href="#profile/${esc(g.id)}">
              <div class="browse-photo-wrap ${esc(g.photoClass || "")}">
                ${guyImgHtml(g.photo, g.displayName)}
              </div>
            </a>
            <div style="font-size:10px;color:#333;">
              <strong>${esc(g.age)}</strong> &bull; ${esc(g.city)}, ${esc(g.state)}
            </div>
            <div style="margin:3px 0;">
              ${g.online ? `<span style="color:#008800;font-weight:bold;font-size:9.5px;"><span class="online-dot"></span>Online Now!</span>` : `<span style="color:#777;font-size:9.5px;">Last login: ${esc(g.lastLogin)}</span>`}
            </div>
            <div style="font-size:9.5px;color:#003399;background:#EEF5FF;padding:1px 4px;display:inline-block;margin-bottom:4px;">
              ${esc(g.archetype)}
            </div>
            <div style="font-size:10px;color:#444;font-style:italic;margin-bottom:6px;">
              "${esc(g.headline)}"
            </div>
          </div>
          <div style="border-top:1px dotted #CCDDEE;padding-top:5px;font-size:10px;">
            <a href="#profile/${esc(g.id)}">View Profile</a> |
            <a href="#" class="quick-add-friend" data-guy-id="${esc(g.id)}">${window.FG_DB.isFriend(g.id) ? "✓ Friend" : "+ Add Friend"}</a>
          </div>
        </div>`
          )
          .join("")
      : `<div style="grid-column:1/-1;text-align:center;padding:30px;background:#FFF8EE;border:1px solid #FFCC99;">
           <strong>No guys matched those exact filters!</strong> Broaden your search — there are over 1,000 quality fellas waiting to hang.
         </div>`;

    // Pagination buttons
    const pageButtons = [];
    pageButtons.push(`<button class="page-btn" data-page="1" ${b.page === 1 ? "disabled" : ""}>&laquo; First</button>`);
    pageButtons.push(`<button class="page-btn" data-page="${b.page - 1}" ${b.page === 1 ? "disabled" : ""}>&lsaquo; Prev</button>`);
    const pStart = Math.max(1, b.page - 3);
    const pEnd = Math.min(totalPages, b.page + 3);
    for (let p = pStart; p <= pEnd; p++) {
      pageButtons.push(`<button class="page-btn ${p === b.page ? "active" : ""}" data-page="${p}">${p}</button>`);
    }
    pageButtons.push(`<button class="page-btn" data-page="${b.page + 1}" ${b.page === totalPages ? "disabled" : ""}>Next &rsaquo;</button>`);
    pageButtons.push(`<button class="page-btn" data-page="${totalPages}" ${b.page === totalPages ? "disabled" : ""}>Last &raquo;</button>`);

    root.innerHTML = `
      <div class="ms-box">
        <div class="ms-box-header">
          <span>Browse Local Guys (${allGuys.length.toLocaleString()} Active Members)</span>
          <a href="#random">Feeling Lucky? Random Guy &raquo;</a>
        </div>
        <div class="ms-box-body">
          <form class="browse-filters" id="browse-filter-form">
            <div class="filter-field">
              <label for="bf-query">Keyword / City / Country</label>
              <input type="text" id="bf-query" value="${esc(b.query)}" placeholder="e.g. Canada, brisket, sauna, Chad..." />
            </div>
            <div class="filter-field">
              <label for="bf-arch">Guy Vibe</label>
              <select id="bf-arch">
                <option value="all" ${b.archetype === "all" ? "selected" : ""}>All Vibes (10 Types)</option>
                ${archOptions}
              </select>
            </div>
            <div class="filter-field">
              <label for="bf-age">Age Range</label>
              <select id="bf-age">
                <option value="all" ${b.ageBand === "all" ? "selected" : ""}>All Ages (20–65)</option>
                <option value="20s" ${b.ageBand === "20s" ? "selected" : ""}>20 – 29</option>
                <option value="30s" ${b.ageBand === "30s" ? "selected" : ""}>30 – 39</option>
                <option value="40s" ${b.ageBand === "40s" ? "selected" : ""}>40 – 49</option>
                <option value="50plus" ${b.ageBand === "50plus" ? "selected" : ""}>50+</option>
              </select>
            </div>
            <div class="filter-field">
              <label for="bf-sort">Sort By</label>
              <select id="bf-sort">
                <option value="default" ${b.sort === "default" ? "selected" : ""}>Featured / Newest</option>
                <option value="views" ${b.sort === "views" ? "selected" : ""}>Most Viewed Guys</option>
                <option value="youngest" ${b.sort === "youngest" ? "selected" : ""}>Youngest First</option>
                <option value="oldest" ${b.sort === "oldest" ? "selected" : ""}>Most Seasoned First</option>
                <option value="alpha" ${b.sort === "alpha" ? "selected" : ""}>A – Z</option>
                <option value="shuffle" ${b.sort === "shuffle" ? "selected" : ""}>Random Shuffle</option>
              </select>
            </div>
            <div class="filter-field" style="padding-bottom:4px;">
              <label class="inline-check">
                <input type="checkbox" id="bf-online" ${b.onlineOnly ? "checked" : ""}> Online Now
              </label>
            </div>
            <div class="filter-field" style="display:flex;gap:5px;white-space:nowrap;">
              <button type="submit" class="ms-btn">Filter</button>
              <button type="button" id="bf-reset" class="ms-btn-small">Reset</button>
            </div>
          </form>

          <div class="browse-toolbar">
            <div>
              Showing <strong>${filtered.length ? startIdx + 1 : 0}&ndash;${Math.min(startIdx + b.perPage, filtered.length)}</strong> of <strong>${filtered.length.toLocaleString()}</strong> guys (Page ${b.page} of ${totalPages})
            </div>
            <div>
              <button type="button" id="bf-shuffle-now" class="ms-btn-small">🎲 Shuffle All Guys</button>
            </div>
          </div>

          <div class="browse-grid">
            ${cardsHtml}
          </div>

          <div class="pagination-bar">
            ${pageButtons.join("")}
          </div>
        </div>
      </div>
    `;

    document.getElementById("browse-filter-form").addEventListener("submit", (e) => {
      e.preventDefault();
      b.query = document.getElementById("bf-query").value;
      b.archetype = document.getElementById("bf-arch").value;
      b.ageBand = document.getElementById("bf-age").value;
      b.sort = document.getElementById("bf-sort").value;
      b.onlineOnly = document.getElementById("bf-online").checked;
      if (b.sort === "shuffle" && !b.shuffleOrder) b.shuffleOrder = Math.floor(Math.random() * 500) + 13;
      b.page = 1;
      renderBrowse();
    });

    document.getElementById("bf-reset").addEventListener("click", () => {
      b.query = "";
      b.archetype = "all";
      b.ageBand = "all";
      b.onlineOnly = false;
      b.sort = "default";
      b.page = 1;
      renderBrowse();
    });

    document.getElementById("bf-shuffle-now").addEventListener("click", () => {
      b.sort = "shuffle";
      b.shuffleOrder = Math.floor(Math.random() * 900) + 11;
      b.page = 1;
      renderBrowse();
    });

    root.querySelectorAll(".page-btn[data-page]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextP = Number(btn.getAttribute("data-page"));
        if (nextP >= 1 && nextP <= totalPages) {
          b.page = nextP;
          renderBrowse();
          window.scrollTo(0, 0);
        }
      });
    });

    root.querySelectorAll(".quick-add-friend").forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        const gid = a.getAttribute("data-guy-id");
        if (gid === "me") {
          showToast("You're already your own best bro!");
          return;
        }
        const added = window.FG_DB.toggleFriend(gid);
        const g = window.FG_DB.getGuyById(gid);
        showToast(added ? `Added ${g.displayName} to your Friends & Top 8!` : `Removed ${g.displayName} from Friends.`);
        renderBrowse();
      });
    });
  }

  // ========================================================================
  // 3. AUTHENTIC 2006 MYSPACE GUY PROFILE
  // ========================================================================
  function renderProfile(id) {
    const guy = window.FG_DB.getGuyById(id);
    if (!guy) {
      root.innerHTML = `
        <div class="ms-box">
          <div class="ms-box-header"><span>Profile Not Found</span></div>
          <div class="ms-box-body">
            <p>Whoa bro — we couldn't find that guy! Maybe you haven't created your profile yet?</p>
            <a href="#create" class="ms-btn-orange">Create Your Profile</a>
            <a href="#browse" class="ms-btn" style="margin-left:6px;">Browse 1,001 Guys</a>
          </div>
        </div>`;
      return;
    }

    const isMe = guy.id === "me";
    const isFriend = window.FG_DB.isFriend(guy.id);
    const isFav = window.FG_DB.isFavorite(guy.id);
    const isBlocked = window.FG_DB.isBlocked(guy.id);
    const myRating = window.FG_DB.getRating(guy.id);
    const comments = window.FG_DB.getCommentsForGuy(guy.id);

    const totalFriendsDisplay = isMe
      ? window.FG_DB.getFriendsList().length
      : guy.id === "0"
      ? 1001 + (window.FG_DB.getUserProfile() ? 1 : 0)
      : 18 + ((Number(guy.id) * 19) % 420);

    const rawTop8Ids = isMe ? window.FG_DB.getTop8() : guy.top8 || [];
    const top8Ids = rawTop8Ids.slice(0, Math.min(8, totalFriendsDisplay));
    const top8Guys = top8Ids.map((fid) => window.FG_DB.getGuyById(fid)).filter(Boolean);

    const themeClass = guy.theme && guy.theme !== "classic" ? `profile-theme-${guy.theme}` : "";
    const song = guy.song || window.FG_DATA.SONGS[0];
    const songKey = `profile-${guy.id}`;

    const top8Html = top8Guys
      .map(
        (f) => `
      <div class="top8-item">
        <a href="#profile/${esc(f.id)}" class="top8-name">${esc(f.displayName)}</a>
        <a href="#profile/${esc(f.id)}">
          <div class="top8-photo-wrap ${esc(f.photoClass || "")}">
            ${guyImgHtml(f.photo, f.displayName)}
          </div>
        </a>
        ${isMe ? `<button type="button" class="top8-remove-btn" data-remove-top8="${esc(f.id)}">[remove]</button>` : ""}
      </div>`
      )
      .join("");

    const commentsHtml = comments
      .map((c) => {
        const author = c.authorId && c.authorId !== "guest" ? window.FG_DB.getGuyById(c.authorId) : null;
        const aName = author ? author.displayName : c.authorName || "Anonymous Guy";
        const aPhoto = author ? author.photo : c.authorPhoto || window.FG_DATA.FALLBACK_AVATAR_SVG;
        const aClass = author && author.photoClass ? author.photoClass : "";
        return `
          <tr>
            <td class="comment-author">
              ${author ? `<a href="#profile/${esc(author.id)}">${esc(aName)}</a>` : `<strong>${esc(aName)}</strong>`}
              <div class="${esc(aClass)}" style="position:relative;overflow:hidden;width:76px;height:76px;margin:4px auto;">
                ${author ? `<a href="#profile/${esc(author.id)}">${guyImgHtml(aPhoto, aName, "comment-avatar")}</a>` : guyImgHtml(aPhoto, aName, "comment-avatar")}
              </div>
            </td>
            <td class="comment-body">
              <div class="comment-date">${esc(c.date)}</div>
              <div>${esc(c.text)}</div>
            </td>
          </tr>`;
      })
      .join("");

    const profileUrl = `https://findguys.online/#profile/${guy.id}`;

    root.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-size:10px;">
        <div>
          <a href="#browse">&laquo; Back to Browse Guys</a>
          ${!isMe && Number(guy.id) > 0 ? ` | <a href="#profile/${Math.max(0, Number(guy.id) - 1)}">&lsaquo; Prev Guy</a> | <a href="#profile/${Number(guy.id) < window.FG_GEN.TOTAL_GENERATED ? Number(guy.id) + 1 : 0}">Next Guy &rsaquo;</a>` : ""}
        </div>
        <div>
          <a href="#random" class="ms-btn-small">🎲 Random Guy</a>
          ${isMe ? `<a href="#create" class="ms-btn-orange" style="margin-left:5px;">Edit My Profile</a>` : ""}
        </div>
      </div>

      ${isBlocked ? `<div style="background:#FFE5E5;border:1px solid #CC0000;padding:8px;margin-bottom:10px;color:#990000;"><strong>You have blocked ${esc(guy.displayName)}</strong> (too intense at the gym?). Click "Unblock User" below if you want to patch things up.</div>` : ""}

      <div class="profile-wrap ${esc(themeClass)}">
        <div class="profile-grid">
          <!-- LEFT COLUMN (Classic 300px MySpace Column) -->
          <div>
            <h1 class="profile-name-heading">${esc(guy.displayName)}</h1>

            <div class="profile-top-card">
              <div class="profile-main-photo-wrap ${esc(guy.photoClass || "")}">
                ${guyImgHtml(guy.photo, guy.displayName)}
              </div>
              <div class="profile-basic-info">
                <div class="profile-headline">"${esc(guy.headline)}"</div>
                <div>Male</div>
                <div>${esc(guy.age)} years old</div>
                <div>${esc(guy.city)}, ${esc(guy.state)}</div>
                <div>${esc(guy.country || "United States")}</div>
                ${guy.online ? `<div class="profile-online-badge"><span class="online-dot"></span> Online Now!</div>` : ""}
                <div class="profile-last-login">
                  Last Login:<br><strong>${esc(guy.lastLogin)}</strong>
                </div>
              </div>
            </div>

            <div class="profile-mood-line">
              <strong>Mood:</strong> ${esc(guy.mood)}
            </div>

            <!-- Contacting [Name] Box -->
            <table class="contact-table">
              <thead>
                <tr><th colspan="2">Contacting ${esc(guy.displayName)}</th></tr>
              </thead>
              <tbody>
                <tr>
                  <td><span class="contact-action" id="act-message">✉️ Send Message</span></td>
                  <td><span class="contact-action" id="act-forward">📨 Forward to Friend</span></td>
                </tr>
                <tr>
                  <td><span class="contact-action ${isFriend ? "active-state" : ""}" id="act-friend">${isFriend ? "✓ In Your Friends" : "➕ Add to Friends"}</span></td>
                  <td><span class="contact-action ${isFav ? "active-state" : ""}" id="act-fav">${isFav ? "★ Favorited Bro" : "☆ Add to Favorites"}</span></td>
                </tr>
                <tr>
                  <td><span class="contact-action" id="act-im">💬 Instant Message</span></td>
                  <td><span class="contact-action" id="act-block">${isBlocked ? "🔓 Unblock User" : "🚫 Block User"}</span></td>
                </tr>
                <tr>
                  <td><span class="contact-action" id="act-top8">🏆 Pin to Top 8</span></td>
                  <td><span class="contact-action" id="act-rank">🔥 Rank Bro ${myRating ? `(${myRating}/10)` : ""}</span></td>
                </tr>
              </tbody>
            </table>

            <!-- FindGuys URL Box -->
            <div class="ms-url-box">
              <strong>FindGuys.online URL:</strong>
              <span>${esc(profileUrl)}</span>
            </div>

            <!-- Retro MySpace Profile Song Player -->
            <div class="ms-audio-player" id="profile-audio-player">
              <div class="ms-audio-top">
                <button type="button" class="ms-audio-play-btn" id="profile-audio-btn" title="Play Profile Song">▶</button>
                <div class="ms-audio-screen">
                  <div class="ms-audio-track">${esc(song.title)}</div>
                  <div class="ms-audio-artist">${esc(song.artist)} &bull; <span id="profile-audio-status">Click Play</span></div>
                  <div class="ms-audio-bars">
                    <span></span><span></span><span></span><span></span><span></span>
                    <span></span><span></span><span></span><span></span><span></span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Interests Table -->
            <table class="ms-detail-table">
              <thead>
                <tr><th colspan="2">${esc(guy.displayName)}'s Interests</th></tr>
              </thead>
              <tbody>
                <tr><td class="label-cell">General</td><td class="val-cell">${esc(guy.interests.general)}</td></tr>
                <tr><td class="label-cell">Music</td><td class="val-cell">${esc(guy.interests.music)}</td></tr>
                <tr><td class="label-cell">Movies</td><td class="val-cell">${esc(guy.interests.movies)}</td></tr>
                <tr><td class="label-cell">Television</td><td class="val-cell">${esc(guy.interests.tv)}</td></tr>
                <tr><td class="label-cell">Heroes</td><td class="val-cell">${esc(guy.interests.heroes)}</td></tr>
              </tbody>
            </table>

            <!-- Details Table -->
            <table class="ms-detail-table">
              <thead>
                <tr><th colspan="2">${esc(guy.displayName)}'s Details</th></tr>
              </thead>
              <tbody>
                <tr><td class="label-cell">Status:</td><td class="val-cell">${esc(guy.status)}</td></tr>
                <tr><td class="label-cell">Here for:</td><td class="val-cell">${esc(guy.hereFor)}</td></tr>
                <tr><td class="label-cell">Orientation:</td><td class="val-cell">${esc(guy.orientation)}</td></tr>
                <tr><td class="label-cell">Body type:</td><td class="val-cell">${esc(guy.bodyType)}</td></tr>
                <tr><td class="label-cell">Hometown:</td><td class="val-cell">${esc(guy.hometown)}</td></tr>
                <tr><td class="label-cell">Zodiac Sign:</td><td class="val-cell">${esc(guy.zodiac)}</td></tr>
                <tr><td class="label-cell">Smoke / Drink:</td><td class="val-cell">${esc(guy.smokeDrink)}</td></tr>
                <tr><td class="label-cell">Occupation:</td><td class="val-cell">${esc(guy.occupation)}</td></tr>
                <tr><td class="label-cell">Ideal Hangout:</td><td class="val-cell">${esc(guy.idealHangout)}</td></tr>
                <tr><td class="label-cell">Profile Views:</td><td class="val-cell">${Number(guy.views || 100).toLocaleString()}</td></tr>
              </tbody>
            </table>
          </div>

          <!-- RIGHT COLUMN (Classic 500px MySpace Column) -->
          <div>
            <div class="extended-network-box">
              ${isMe
                ? "This is YOUR FindGuys.online profile! You are officially in the brotherhood."
                : `${esc(guy.displayName)} is in your extended network`}
            </div>

            <!-- Blurbs -->
            <div class="ms-section-bar">${esc(guy.displayName)}'s Blurbs</div>
            <div class="blurb-block">
              <h3 class="blurb-subhead">About me:</h3>
              <p class="blurb-text">${esc(guy.aboutMe)}</p>

              <h3 class="blurb-subhead">Who I'd like to meet:</h3>
              <p class="blurb-text">${esc(guy.whoIdLikeToMeet)}</p>
            </div>

            <!-- Friend Space (Top 8) -->
            <div class="ms-section-bar">${esc(guy.displayName)}'s Friend Space</div>
            <div class="friends-count-line">
              ${esc(guy.displayName)} has <span>${totalFriendsDisplay.toLocaleString()}</span> ${totalFriendsDisplay === 1 ? "friend" : "friends"}.
              ${isMe ? `<span style="font-weight:normal;font-size:10px;margin-left:6px;"><a href="#browse">[+ Find More Guys For Your Top 8]</a></span>` : ""}
            </div>
            <div class="top8-grid">
              ${top8Html || `<div style="grid-column:1/-1;padding:12px;">No guys in Top 8 yet — <a href="#browse">browse guys</a> and pin some bros!</div>`}
            </div>

            <!-- Friends Comments -->
            <div class="ms-section-bar">${esc(guy.displayName)}'s Friends Comments</div>
            <div class="friends-count-line">
              Displaying <span>${comments.length}</span> of <span>${comments.length}</span> comments
            </div>

            <table class="comments-table">
              <tbody>
                ${commentsHtml}
              </tbody>
            </table>

            <div class="comment-form-box">
              <strong>Leave a Comment on ${esc(guy.displayName)}'s Wall:</strong>
              <div class="glitter-bar" style="margin-top:5px;">
                <button type="button" class="glitter-chip" data-insert="Thx 4 the add bro!! Hype me back 💪">Thx 4 the add bro!!</button>
                <button type="button" class="glitter-chip" data-insert="★ Instant Top 8 Material ★">★ Top 8 Material ★</button>
                <button type="button" class="glitter-chip" data-insert="Strictly platonic respect, king!! Let's hit the sauna soon.">Strictly Platonic 💪</button>
                <button type="button" class="glitter-chip" data-insert="Yo ur brisket looks insane, count me in Sunday!!">Brisket Respect 🍖</button>
              </div>
              <form id="profile-comment-form">
                <textarea id="profile-comment-input" placeholder="Write something supportive and totally not weird on ${esc(guy.displayName)}'s wall..."></textarea>
                <button type="submit" class="ms-btn-orange">Post Comment</button>
              </form>
            </div>
          </div>
        </div>
      </div>
    `;

    // Wire Profile Song Player
    const audioBtn = document.getElementById("profile-audio-btn");
    const audioBox = document.getElementById("profile-audio-player");
    const audioStatus = document.getElementById("profile-audio-status");
    audioBtn.addEventListener("click", () => {
      const started = window.FG_AUDIO.toggle(song, songKey, (state, detail) => {
        if (!document.body.contains(audioBtn)) return;
        if (state === "loading") {
          audioBtn.textContent = "…";
          audioStatus.textContent = detail || "Loading...";
          audioBox.classList.remove("playing");
        } else if (state === "playing") {
          audioBtn.textContent = "■";
          audioStatus.textContent = detail || "Playing";
          audioBox.classList.add("playing");
        } else if (state === "error") {
          audioBtn.textContent = "▶";
          audioStatus.textContent = "Could not load clip";
          audioBox.classList.remove("playing");
          showToast("Couldn't load audio clip — try again!");
        } else {
          audioBtn.textContent = "▶";
          audioStatus.textContent = "Click Play";
          audioBox.classList.remove("playing");
        }
      });
      if (started) showToast(`Now Playing: ${song.title} — ${song.artist}`);
    });

    // Wire Contact Box Actions
    document.getElementById("act-message").addEventListener("click", () => {
      if (isMe) {
        showToast("That's your own profile! Check your Mail tab.");
        return;
      }
      navigate(`#messages/${guy.id}`);
    });

    document.getElementById("act-forward").addEventListener("click", () => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(profileUrl).then(
          () => showToast(`Copied ${guy.displayName}'s profile link! Send it to the boys.`),
          () => showToast(`Share link: ${profileUrl}`)
        );
      } else {
        showToast(`Share link: ${profileUrl}`);
      }
    });

    document.getElementById("act-friend").addEventListener("click", () => {
      if (isMe) {
        showToast("You're already your own #1 bro!");
        return;
      }
      const added = window.FG_DB.toggleFriend(guy.id);
      showToast(added ? `${guy.displayName} added to Friends & Top 8!` : `Removed ${guy.displayName} from Friends.`);
      renderProfile(guy.id);
    });

    document.getElementById("act-fav").addEventListener("click", () => {
      const added = window.FG_DB.toggleFavorite(guy.id);
      showToast(added ? `Bookmarked ${guy.displayName} as a Favorite Bro!` : `Removed from Favorites.`);
      renderProfile(guy.id);
    });

    document.getElementById("act-top8").addEventListener("click", () => {
      if (isMe) {
        showToast("You can't put yourself in your own Top 8, bro!");
        return;
      }
      window.FG_DB.addToTop8(guy.id);
      showToast(`Pinned ${guy.displayName} to #1 in your Top 8!`);
      renderProfile(guy.id);
    });

    document.getElementById("act-block").addEventListener("click", () => {
      if (isMe) return;
      const blocked = window.FG_DB.toggleBlocked(guy.id);
      showToast(blocked ? `Blocked ${guy.displayName}.` : `Unblocked ${guy.displayName}.`);
      renderProfile(guy.id);
    });

    document.getElementById("act-im").addEventListener("click", () => {
      if (isMe) {
        showToast("Talking to yourself in IM? Go message a real guy!");
        return;
      }
      openInstantMessageModal(guy);
    });

    document.getElementById("act-rank").addEventListener("click", () => {
      openRankModal(guy);
    });

    // Wire Top 8 remove buttons on own profile
    root.querySelectorAll("[data-remove-top8]").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.FG_DB.removeFromTop8(btn.getAttribute("data-remove-top8"));
        showToast("Removed from Top 8 (hope he doesn't notice!).");
        renderProfile("me");
      });
    });

    // Wire Comment chips & form
    root.querySelectorAll(".glitter-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const ta = document.getElementById("profile-comment-input");
        ta.value = (ta.value ? ta.value + " " : "") + chip.getAttribute("data-insert");
        ta.focus();
      });
    });

    document.getElementById("profile-comment-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const ta = document.getElementById("profile-comment-input");
      const text = ta.value.trim();
      if (!text) return;
      window.FG_DB.addComment(guy.id, text);
      showToast(`Comment posted on ${guy.displayName}'s wall!`);
      renderProfile(guy.id);
    });
  }

  // ========================================================================
  // 4. EVENTS PAGE
  // ========================================================================
  function renderEventRowHtml(evt, compact) {
    const rsvped = window.FG_DB.isRsvped(evt.id);
    const count = evt.baseRsvps + (rsvped ? 1 : 0);
    const host = window.FG_DB.getGuyById(evt.hostId);
    const me = window.FG_DB.getUserProfile();

    let attendeesHtml = "";
    if (!compact) {
      const links = (evt.attendeeIds || [])
        .map((aid) => window.FG_DB.getGuyById(aid))
        .filter(Boolean)
        .map((g) => `<a href="#profile/${esc(g.id)}">${esc(g.displayName)}</a>`);
      if (rsvped) {
        links.unshift(`<strong style="color:#FF6600;">${esc(me ? me.displayName : "You!")}</strong>`);
      }
      attendeesHtml = `<div style="margin-top:5px;font-size:10px;color:#444;"><strong>Guys Going:</strong> ${links.join(", ")} + ${Math.max(0, count - links.length)} other local fellas</div>`;
    }

    return `
      <div class="event-row">
        <div class="event-date-pill">
          <span class="month">${esc(evt.month)}</span>
          <span class="day">${esc(evt.day)}</span>
        </div>
        <div class="event-info">
          <h3 class="event-title">${esc(evt.title)}</h3>
          <div class="event-meta">
            <strong>When:</strong> ${esc(evt.time)} &bull; <strong>Where:</strong> ${esc(evt.location)}
            ${host ? ` &bull; <strong>Host:</strong> <a href="#profile/${esc(host.id)}">${esc(host.displayName)}</a>` : ""}
          </div>
          <p class="event-desc">${esc(evt.description)}</p>
          <div>
            ${(evt.vibes || []).map((v) => `<span class="event-vibe-tag">${esc(v)}</span>`).join("")}
          </div>
          ${attendeesHtml}
        </div>
        <div class="event-rsvp-col">
          <button type="button" class="${rsvped ? "ms-btn-green" : "ms-btn-orange"} rsvp-toggle-btn" data-event-id="${esc(evt.id)}">
            ${rsvped ? "✓ I'm Going!" : "Count Me In!"}
          </button>
          <div class="event-attendee-count"><strong>${count}</strong> guys attending</div>
        </div>
      </div>`;
  }

  function wireRsvpButtons() {
    root.querySelectorAll(".rsvp-toggle-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const eid = btn.getAttribute("data-event-id");
        const going = window.FG_DB.toggleRsvp(eid);
        showToast(going ? "RSVP'd! Grab a folding chair and see the boys there!" : "Cancelled RSVP (wife made you go to Target?).");
        render();
      });
    });
  }

  function renderEvents() {
    const allEvents = window.FG_DB.getAllEvents();
    const cats = ["All", ...Array.from(new Set(allEvents.map((e) => e.category)))];
    const filtered = uiState.eventsFilter === "All" ? allEvents : allEvents.filter((e) => e.category === uiState.eventsFilter);

    root.innerHTML = `
      <div class="ms-box-orange">
        <div class="ms-box-header">
          <span>FindGuys.online Guys-Only Events Calendar (${allEvents.length} Events)</span>
          <a href="#create-event-box">Host Your Own Event &darr;</a>
        </div>
        <div class="ms-box-body">
          <p style="margin:0 0 10px 0;">
            Real adult male friendship happens offline! RSVP to any gathering below to lock in your spot and let the boys know you're coming. Strictly platonic brotherhood.
          </p>

          <div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:12px;">
            ${cats
              .map(
                (c) =>
                  `<button type="button" class="page-btn ${uiState.eventsFilter === c ? "active" : ""}" data-evt-cat="${esc(c)}">${esc(c)}</button>`
              )
              .join("")}
          </div>

          ${filtered.map((e) => renderEventRowHtml(e, false)).join("")}
        </div>
      </div>

      <div class="ms-box" id="create-event-box">
        <div class="ms-box-header">
          <span>Host Your Own Guys-Only Event</span>
        </div>
        <div class="ms-box-body">
          <form id="host-event-form" class="form-grid">
            <div class="form-field full-width">
              <label for="ev-title">Event Title</label>
              <input type="text" id="ev-title" required placeholder="e.g. Shirtless Deck Staining & Cold Plunge Mixer" />
            </div>
            <div class="form-field">
              <label for="ev-loc">Location</label>
              <input type="text" id="ev-loc" required placeholder="e.g. My Garage / Behind The Elks Lodge" />
            </div>
            <div class="form-field">
              <label for="ev-cat">Category</label>
              <select id="ev-cat">
                <option value="Food & Grill">Food &amp; Grill</option>
                <option value="Wellness & Sweat">Wellness &amp; Sweat</option>
                <option value="Sports & Balls">Sports &amp; Balls</option>
                <option value="Outdoors & Tents">Outdoors &amp; Tents</option>
                <option value="Fitness & Spotting">Fitness &amp; Spotting</option>
                <option value="DIY & Hands-On">DIY &amp; Hands-On</option>
                <option value="Social & Dining">Social &amp; Dining</option>
              </select>
            </div>
            <div class="form-field">
              <label for="ev-month">Month &amp; Day (e.g. MAR / 15)</label>
              <div style="display:flex;gap:6px;">
                <input type="text" id="ev-month" value="MAR" maxlength="3" style="width:70px;" />
                <input type="number" id="ev-day" value="15" min="1" max="31" style="width:70px;" />
                <input type="text" id="ev-time" value="6:00 PM – Late" placeholder="Time" style="flex:1;" />
              </div>
            </div>
            <div class="form-field full-width">
              <label for="ev-desc">Event Description (Clarify that it's totally platonic!)</label>
              <textarea id="ev-desc" rows="3" required placeholder="Describe what the boys should bring, dress code (shirts optional?), and refreshments..."></textarea>
            </div>
            <div class="form-field full-width">
              <button type="submit" class="ms-btn-orange">Post Event To Calendar</button>
            </div>
          </form>
        </div>
      </div>
    `;

    root.querySelectorAll("[data-evt-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        uiState.eventsFilter = btn.getAttribute("data-evt-cat");
        renderEvents();
      });
    });

    wireRsvpButtons();

    document.getElementById("host-event-form").addEventListener("submit", (e) => {
      e.preventDefault();
      window.FG_DB.createCustomEvent({
        title: document.getElementById("ev-title").value,
        location: document.getElementById("ev-loc").value,
        category: document.getElementById("ev-cat").value,
        month: document.getElementById("ev-month").value,
        day: document.getElementById("ev-day").value,
        time: document.getElementById("ev-time").value,
        description: document.getElementById("ev-desc").value
      });
      uiState.eventsFilter = "All";
      showToast("Your Guys-Only Event is live! Dave & 2 guys already RSVP'd.");
      renderEvents();
    });
  }

  // ========================================================================
  // 5. BULLETINS BOARD
  // ========================================================================
  function renderBulletins() {
    const bulletins = window.FG_DB.getAllBulletins();

    const rowsHtml = bulletins
      .map((b) => {
        const author = window.FG_DB.getGuyById(b.authorId);
        const name = author ? author.displayName : b.authorName || "Local Guy";
        const isOpen = uiState.openBulletinId === b.id;
        return `
          <tr>
            <td style="width:130px;">
              ${author ? `<a href="#profile/${esc(author.id)}">${esc(name)}</a>` : `<strong>${esc(name)}</strong>`}
            </td>
            <td>
              <a href="#" class="bul-toggle" data-bul-id="${esc(b.id)}">${esc(b.subject)}</a>
              ${isOpen ? `<div style="margin-top:6px;padding:8px;background:#FFFDF5;border:1px solid #FFCC99;white-space:pre-line;">${esc(b.body)}</div>` : ""}
            </td>
            <td style="width:110px;color:#555;font-size:10px;">${esc(b.date)}</td>
          </tr>`;
      })
      .join("");

    root.innerHTML = `
      <div class="ms-box">
        <div class="ms-box-header">
          <span>Guy Bulletin Space (Click any subject to read)</span>
        </div>
        <div class="ms-box-body" style="padding:0;">
          <table class="ms-table">
            <thead>
              <tr>
                <th>From</th>
                <th>Bulletin Subject</th>
                <th>Date Posted</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </div>
      </div>

      <div class="ms-box-orange">
        <div class="ms-box-header"><span>Post a Bulletin to All Your Bros</span></div>
        <div class="ms-box-body">
          <form id="post-bulletin-form">
            <div class="form-field">
              <label for="bul-subj">Subject (ALL CAPS encouraged for 2006 authenticity)</label>
              <input type="text" id="bul-subj" required placeholder="e.g. WHO'S FREE FOR HOT TUB & WINGS TONIGHT?!" />
            </div>
            <div class="form-field">
              <label for="bul-body">Message</label>
              <textarea id="bul-body" rows="3" required placeholder="Tell the fellas what's going on..."></textarea>
            </div>
            <button type="submit" class="ms-btn-orange">Post Bulletin</button>
          </form>
        </div>
      </div>
    `;

    root.querySelectorAll(".bul-toggle").forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        const bid = a.getAttribute("data-bul-id");
        uiState.openBulletinId = uiState.openBulletinId === bid ? null : bid;
        renderBulletins();
      });
    });

    document.getElementById("post-bulletin-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const b = window.FG_DB.postBulletin(
        document.getElementById("bul-subj").value,
        document.getElementById("bul-body").value
      );
      uiState.openBulletinId = b.id;
      showToast("Bulletin blasted to all local guys!");
      renderBulletins();
    });
  }

  // ========================================================================
  // 6. MAIL / THREADED CHAT FEED
  // ========================================================================
  let activeReadTimer = null;
  let activeTypingTimer = null;

  function renderMessages(paramGuyId) {
    clearTimeout(activeReadTimer);
    clearTimeout(activeTypingTimer);
    const threads = window.FG_DB.getThreads();

    // Choose which guy's thread is active
    if (paramGuyId && paramGuyId !== "me" && window.FG_DB.getGuyById(paramGuyId)) {
      uiState.activeChatGuyId = String(paramGuyId);
    } else if (!uiState.activeChatGuyId || !window.FG_DB.getGuyById(uiState.activeChatGuyId)) {
      uiState.activeChatGuyId = threads.length ? threads[0].guyId : "0";
    }

    const activeId = uiState.activeChatGuyId;
    const activeGuy = window.FG_DB.getGuyById(activeId);
    if (activeGuy) {
      window.FG_DB.markThreadRead(activeId);
      updateHeaderChrome();
    }

    // Re-fetch threads after marking active read
    const updatedThreads = window.FG_DB.getThreads();
    const activeMessages = activeGuy ? window.FG_DB.getThreadMessages(activeId) : [];

    // Ensure the active guy appears in the sidebar even if you haven't sent the first message yet
    const sidebarThreads = [...updatedThreads];
    if (activeGuy && !sidebarThreads.some((t) => t.guyId === activeId)) {
      sidebarThreads.unshift({
        guyId: activeId,
        messages: [],
        lastMessage: null,
        unreadCount: 0
      });
    }

    const me = window.FG_DB.getUserProfile();
    const myPhoto = me ? me.photo : window.FG_DATA.FALLBACK_AVATAR_SVG;
    const myName = me ? me.displayName : "You";

    const sidebarHtml = sidebarThreads
      .map((t) => {
        const g = window.FG_DB.getGuyById(t.guyId);
        if (!g) return "";
        const isActive = t.guyId === activeId;
        const preview = t.lastMessage
          ? (t.lastMessage.fromId === "me" ? "You: " : "") + t.lastMessage.body.replace(/\s+/g, " ")
          : "Start a conversation...";
        return `
          <a href="#messages/${esc(g.id)}" class="chat-thread-item ${isActive ? "active" : ""} ${t.unreadCount ? "has-unread" : ""}">
            ${guyImgHtml(g.photo, g.displayName, "chat-thread-avatar")}
            <div class="chat-thread-info">
              <div class="chat-thread-top">
                <span class="chat-thread-name">${g.online ? `<span class="online-dot"></span>` : ""}${esc(g.displayName)}</span>
                ${t.unreadCount ? `<span class="unread-badge">${t.unreadCount}</span>` : ""}
              </div>
              <div class="chat-thread-preview">${esc(preview)}</div>
            </div>
          </a>`;
      })
      .join("");

    const feedHtml = activeMessages.length
      ? activeMessages
          .map((m) => {
            const isOut = m.fromId === "me";
            const senderPhoto = isOut ? myPhoto : activeGuy.photo;
            const senderName = isOut ? myName : activeGuy.displayName;
            return `
              <div class="chat-msg-row ${isOut ? "outgoing" : "incoming"}">
                ${guyImgHtml(senderPhoto, senderName, "chat-msg-avatar")}
                <div>
                  <div class="chat-bubble">${esc(m.body)}</div>
                  <div class="chat-meta">${esc(senderName)} &bull; ${esc(m.date)}</div>
                </div>
              </div>`;
          })
          .join("")
      : `<div class="chat-empty-state">
           <div style="font-weight:bold;color:#003399;margin-bottom:4px;">Say hey to ${esc(activeGuy.displayName)}!</div>
           <div>Send a message below to kick off a strictly platonic chat with ${esc(activeGuy.displayName)} (${esc(activeGuy.city)}, ${esc(activeGuy.state)}).</div>
         </div>`;

    root.innerHTML = `
      <div class="chat-layout">
        <!-- Left Sidebar: Conversations -->
        <div class="ms-box chat-sidebar-box">
          <div class="ms-box-header">
            <span>Messages (${sidebarThreads.length})</span>
            <a href="#" id="chat-new-btn">[+ New Chat]</a>
          </div>
          <div class="chat-thread-list">
            ${sidebarHtml}
          </div>
        </div>

        <!-- Right Pane: Active Chat Thread -->
        <div class="ms-box chat-pane-box">
          <div class="ms-box-header">
            <span>Chat with ${esc(activeGuy ? activeGuy.displayName : "Guy")}</span>
            ${activeGuy ? `<a href="#profile/${esc(activeGuy.id)}">View Full Profile &raquo;</a>` : ""}
          </div>

          ${activeGuy ? `
          <div class="chat-partner-bar">
            <div class="chat-partner-left">
              <a href="#profile/${esc(activeGuy.id)}">${guyImgHtml(activeGuy.photo, activeGuy.displayName, "chat-partner-avatar")}</a>
              <div style="min-width:0;">
                <div>
                  <a href="#profile/${esc(activeGuy.id)}" style="font-size:12px;">${esc(activeGuy.displayName)}</a>
                  <span style="font-size:10px;color:#555;"> &bull; ${esc(activeGuy.age)} &bull; ${esc(activeGuy.city)}, ${esc(activeGuy.state)}</span>
                </div>
                <div style="font-size:10px;color:#444;font-style:italic;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">"${esc(activeGuy.headline)}"</div>
              </div>
            </div>
            <div style="font-size:10px;flex-shrink:0;">
              ${activeGuy.online ? `<span style="color:#008800;font-weight:bold;"><span class="online-dot"></span>Online Now</span>` : `<span style="color:#666;">Last seen: ${esc(activeGuy.lastLogin)}</span>`}
            </div>
          </div>` : ""}

          <div class="chat-feed" id="chat-feed">
            ${feedHtml}
          </div>

          <form class="chat-composer" id="chat-composer-form">
            <textarea id="chat-input" placeholder="Message ${esc(activeGuy ? activeGuy.displayName : "a guy")}... (Enter to send)" rows="2" required></textarea>
            <button type="submit" class="ms-btn-orange" style="padding:8px 14px;">Send</button>
          </form>
        </div>
      </div>
    `;

    // Scroll feed to bottom
    const feedEl = document.getElementById("chat-feed");
    if (feedEl) feedEl.scrollTop = feedEl.scrollHeight;

    // New Chat Picker Modal
    document.getElementById("chat-new-btn").addEventListener("click", (e) => {
      e.preventDefault();
      const friendIds = window.FG_DB.getFriendsList();
      const friends = friendIds.map((id) => window.FG_DB.getGuyById(id)).filter(Boolean);
      const moreGuys = window.FG_DB.getAllGuys()
        .filter((g) => g.id !== "me" && !friendIds.includes(g.id))
        .slice(0, 24);
      const list = [...friends, ...moreGuys];

      openModal(
        "Start a New Chat",
        `<p style="margin:0 0 8px 0;">Pick a guy to message (or visit any of the 1,001 profiles and click <strong>Send Message</strong>):</p>
         <div style="max-height:300px;overflow-y:auto;border:1px solid #B1D0F0;">
           ${list
             .map(
               (g) => `
             <a href="#messages/${esc(g.id)}" class="chat-thread-item" data-pick-chat="${esc(g.id)}">
               ${guyImgHtml(g.photo, g.displayName, "chat-thread-avatar")}
               <div class="chat-thread-info">
                 <div class="chat-thread-name">${esc(g.displayName)} <span style="font-weight:normal;font-size:10px;color:#555;">(${esc(g.city)}, ${esc(g.state)})</span></div>
                 <div class="chat-thread-preview">"${esc(g.headline)}"</div>
               </div>
             </a>`
             )
             .join("")}
         </div>`
      );
      document.querySelectorAll("[data-pick-chat]").forEach((el) => {
        el.addEventListener("click", () => closeModal());
      });
    });

    // Send message with live typing indicator & reply
    const inputEl = document.getElementById("chat-input");
    const formEl = document.getElementById("chat-composer-form");

    inputEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        formEl.requestSubmit();
      }
    });

    formEl.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!activeGuy) return;
      const text = inputEl.value.trim();
      if (!text) return;

      window.FG_DB.appendOutgoingMessage(activeGuy.id, text);
      inputEl.value = "";

      // Re-render immediately to show outgoing bubble
      renderMessages(activeGuy.id);

      // Natural read beat (0.7–1.1s), then show typing indicator for 2.6–4.2s before reply lands
      const targetId = activeGuy.id;
      const targetName = activeGuy.displayName;
      const readDelayMs = 700 + Math.floor(Math.random() * 450);
      const typingDurationMs = 2600 + Math.floor(Math.random() * 1600);

      activeReadTimer = setTimeout(() => {
        const stillHere =
          parseRoute().view === "messages" && uiState.activeChatGuyId === targetId;
        if (stillHere) {
          const liveFeed = document.getElementById("chat-feed");
          if (liveFeed && !document.getElementById("chat-typing-indicator")) {
            const typing = document.createElement("div");
            typing.className = "chat-typing";
            typing.id = "chat-typing-indicator";
            typing.textContent = `${targetName} is typing...`;
            liveFeed.appendChild(typing);
            liveFeed.scrollTop = liveFeed.scrollHeight;
          }
        }

        activeTypingTimer = setTimeout(() => {
          const stillOnSameThread =
            parseRoute().view === "messages" && uiState.activeChatGuyId === targetId;
          window.FG_DB.generateGuyReply(targetId, text, stillOnSameThread);
          updateHeaderChrome();
          if (stillOnSameThread) {
            renderMessages(targetId);
            const inp = document.getElementById("chat-input");
            if (inp) inp.focus();
          } else {
            showToast(`New message from ${targetName}!`);
          }
        }, typingDurationMs);
      }, readDelayMs);
    });
  }

  // ========================================================================
  // 7. CREATE / EDIT PROFILE (Stored in localStorage)
  // ========================================================================
  function renderCreateProfile() {
    const existing = window.FG_DB.getUserProfile();
    const p = existing || {
      displayName: "",
      handle: "",
      age: 30,
      city: "Toronto",
      state: "ON",
      country: "Canada",
      photo: window.FG_DATA.STOCK_PHOTOS[5],
      headline: "Just a regular guy looking for regular guys to hang out with. Nothing weird.",
      mood: "looking for bros 🤝",
      status: window.FG_DATA.STATUSES[0],
      hereFor: "Friends, Cold Ones, Cornhole, Spotting",
      orientation: window.FG_DATA.ORIENTATIONS[0],
      bodyType: window.FG_DATA.BODY_TYPES[0],
      hometown: "Suburbia, USA",
      zodiac: "Taurus",
      smokeDrink: window.FG_DATA.SMOKE_DRINK[0],
      occupation: "Account Manager",
      idealHangout: "Two beers, a firm handshake, and splitting a Triple Dipper at Chili's.",
      theme: "classic",
      song: window.FG_DATA.SONGS[0],
      aboutMe: "",
      whoIdLikeToMeet: "",
      interests: {
        general: "Grilling, spotting, firm handshakes, backyard hangouts",
        music: "Creed, Steely Dan, Kenny Loggins, Classic Rock",
        movies: "Top Gun, Predator, I Love You Man",
        tv: "King of the Hill, Band of Brothers",
        heroes: "Dave from FindGuys.online"
      }
    };

    const currentSongIdx = Math.max(
      0,
      window.FG_DATA.SONGS.findIndex((s) => p.song && s.title === p.song.title)
    );

    root.innerHTML = `
      <div class="ms-box">
        <div class="ms-box-header">
          <span>${existing ? "Edit Your FindGuys.online Profile" : "Create Your FindGuys.online Profile"}</span>
          <a href="#" id="autofill-random-bro">[Auto-Fill Hilarious Starter Profile]</a>
        </div>
        <div class="ms-box-body">
          <p style="margin:0 0 10px 0;background:#EEF5FF;border:1px solid #B1D0F0;padding:7px;">
            <strong>Free Membership:</strong> Set up your profile in seconds — no credit card, no hoops, no email spam. Once published, you'll appear in Browse Guys, get your own full profile page, and can start curating your Top 8!
          </p>

          <form id="profile-builder-form" class="form-grid">
            <div class="form-field full-width">
              <label>Profile Photo</label>
              <div class="photo-picker-preview">
                <img id="pb-photo-preview" src="${esc(p.photo)}" alt="Preview" onerror="this.src='${window.FG_DATA.FALLBACK_AVATAR_SVG}';">
                <div style="flex:1;">
                  <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px;">
                    <button type="button" id="pb-pick-stock" class="ms-btn">Pick a Preset Photo</button>
                    <label class="ms-btn" style="display:inline-block;margin:0;cursor:pointer;">
                      Upload Your Own Photo
                      <input type="file" id="pb-upload-file" accept="image/*" style="display:none;">
                    </label>
                  </div>
                  <input type="url" id="pb-photo-url" value="${esc(p.photo)}" placeholder="Or paste an image URL..." style="width:100%;" />
                </div>
              </div>
            </div>

            <div class="form-field">
              <label for="pb-name">Display Name *</label>
              <input type="text" id="pb-name" required value="${esc(p.displayName)}" placeholder="e.g. Big Greg, xX_KyleLifts_Xx" />
            </div>

            <div class="form-field">
              <label for="pb-handle">Handle / URL Slug</label>
              <input type="text" id="pb-handle" value="${esc(p.handle)}" placeholder="e.g. greg_just_a_guy" />
            </div>

            <div class="form-field">
              <label for="pb-age">Age *</label>
              <input type="number" id="pb-age" min="18" max="99" required value="${esc(p.age)}" />
            </div>

            <div class="form-field">
              <label for="pb-city">City, Prov/State &amp; Country *</label>
              <div style="display:flex;gap:6px;">
                <input type="text" id="pb-city" required value="${esc(p.city)}" placeholder="City" style="flex:2;" />
                <input type="text" id="pb-state" required value="${esc(p.state)}" placeholder="ON / IL" maxlength="4" style="width:60px;" />
                <select id="pb-country" style="width:108px;">
                  <option value="Canada" ${(p.country || "Canada") === "Canada" ? "selected" : ""}>Canada</option>
                  <option value="United States" ${p.country === "United States" ? "selected" : ""}>United States</option>
                </select>
              </div>
            </div>

            <div class="form-field full-width">
              <label for="pb-headline">Profile Quote / Headline *</label>
              <input type="text" id="pb-headline" required value="${esc(p.headline)}" />
            </div>

            <div class="form-field">
              <label for="pb-mood">Current Mood</label>
              <input type="text" id="pb-mood" value="${esc(p.mood)}" />
            </div>

            <div class="form-field">
              <label for="pb-status">Status</label>
              <input type="text" id="pb-status" value="${esc(p.status)}" list="status-presets" />
              <datalist id="status-presets">
                ${window.FG_DATA.STATUSES.map((s) => `<option value="${esc(s)}">`).join("")}
              </datalist>
            </div>

            <div class="form-field">
              <label for="pb-orient">Orientation (Keep It Ambiguous)</label>
              <input type="text" id="pb-orient" value="${esc(p.orientation)}" list="orient-presets" />
              <datalist id="orient-presets">
                ${window.FG_DATA.ORIENTATIONS.map((o) => `<option value="${esc(o)}">`).join("")}
              </datalist>
            </div>

            <div class="form-field">
              <label for="pb-herefor">Here For</label>
              <input type="text" id="pb-herefor" value="${esc(p.hereFor)}" />
            </div>

            <div class="form-field">
              <label for="pb-body">Body Type</label>
              <input type="text" id="pb-body" value="${esc(p.bodyType)}" list="body-presets" />
              <datalist id="body-presets">
                ${window.FG_DATA.BODY_TYPES.map((b) => `<option value="${esc(b)}">`).join("")}
              </datalist>
            </div>

            <div class="form-field">
              <label for="pb-occ">Occupation</label>
              <input type="text" id="pb-occ" value="${esc(p.occupation)}" />
            </div>

            <div class="form-field">
              <label for="pb-song">MySpace Profile Song</label>
              <select id="pb-song">
                ${window.FG_DATA.SONGS.map((s, idx) => `<option value="${idx}" ${idx === currentSongIdx ? "selected" : ""}>${esc(s.title)} — ${esc(s.artist)}</option>`).join("")}
              </select>
            </div>

            <div class="form-field">
              <label for="pb-theme">Profile Theme (Pimp My Profile!)</label>
              <select id="pb-theme">
                <option value="classic" ${p.theme === "classic" ? "selected" : ""}>Classic 2006 MySpace Blue</option>
                <option value="emo" ${p.theme === "emo" ? "selected" : ""}>2006 Emo Black &amp; Crimson</option>
                <option value="gold" ${p.theme === "gold" ? "selected" : ""}>Gold Bling Brotherhood</option>
                <option value="camo" ${p.theme === "camo" ? "selected" : ""}>Cabin Camo Bro</option>
                <option value="matrix" ${p.theme === "matrix" ? "selected" : ""}>LAN Party Matrix Green</option>
              </select>
            </div>

            <div class="form-field full-width">
              <label for="pb-about">About Me *</label>
              <textarea id="pb-about" rows="4" required placeholder="Tell the boys what you're into — grilling, spotting, hot tubs, totally platonic bonding...">${esc(p.aboutMe)}</textarea>
            </div>

            <div class="form-field full-width">
              <label for="pb-meet">Who I'd Like To Meet *</label>
              <textarea id="pb-meet" rows="3" required placeholder="Describe your ideal buddy (e.g. sturdy guy who shows up on time and brings ice)...">${esc(p.whoIdLikeToMeet)}</textarea>
            </div>

            <div class="form-field">
              <label for="pb-int-gen">General Interests</label>
              <input type="text" id="pb-int-gen" value="${esc(p.interests.general)}" />
            </div>

            <div class="form-field">
              <label for="pb-int-music">Music</label>
              <input type="text" id="pb-int-music" value="${esc(p.interests.music)}" />
            </div>

            <div class="form-field">
              <label for="pb-int-movies">Movies</label>
              <input type="text" id="pb-int-movies" value="${esc(p.interests.movies)}" />
            </div>

            <div class="form-field">
              <label for="pb-hangout">Ideal Hangout</label>
              <input type="text" id="pb-hangout" value="${esc(p.idealHangout)}" />
            </div>

            <div class="form-field full-width" style="display:flex;gap:10px;align-items:center;margin-top:6px;">
              <button type="submit" class="ms-btn-orange" style="padding:7px 16px;font-size:12px;">
                ${existing ? "Save Profile Changes" : "Publish My Profile & Join FindGuys.online!"}
              </button>
              ${existing ? `<a href="#profile/me" class="ms-btn">Cancel &amp; View My Profile</a>` : ""}
            </div>
          </form>
        </div>
      </div>
    `;

    const photoInput = document.getElementById("pb-photo-url");
    const photoPreview = document.getElementById("pb-photo-preview");

    photoInput.addEventListener("input", () => {
      photoPreview.src = photoInput.value || window.FG_DATA.FALLBACK_AVATAR_SVG;
    });

    // Upload & resize local image into compact dataURL for localStorage
    document.getElementById("pb-upload-file").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function (ev) {
        const img = new Image();
        img.onload = function () {
          const canvas = document.createElement("canvas");
          const size = 240;
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext("2d");
          const minDim = Math.min(img.width, img.height);
          const sx = (img.width - minDim) / 2;
          const sy = (img.height - minDim) / 2;
          ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);
          const dataUrl = canvas.toDataURL("image/jpeg", 0.78);
          photoInput.value = dataUrl;
          photoPreview.src = dataUrl;
          showToast("Photo uploaded & cropped to 2006 MySpace square!");
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });

    // Preset Photo Picker Modal
    document.getElementById("pb-pick-stock").addEventListener("click", () => {
      const picks = window.FG_DATA.STOCK_PHOTOS.slice(0, 48);
      openModal(
        "Pick a Preset Profile Photo",
        `<p style="margin:0 0 8px 0;">Don't have a webcam handy? Pick a placeholder photo for now:</p>
         <div class="stock-gallery-grid">
           ${picks
             .map((u) => `<img src="${esc(u)}" data-pick-url="${esc(u)}" alt="Preset photo" loading="lazy">`)
             .join("")}
         </div>`
      );
      document.querySelectorAll("[data-pick-url]").forEach((img) => {
        img.addEventListener("click", () => {
          const u = img.getAttribute("data-pick-url");
          photoInput.value = u;
          photoPreview.src = u;
          closeModal();
          showToast("Profile photo selected!");
        });
      });
    });

    // One-click Auto-Fill starter profile
    document.getElementById("autofill-random-bro").addEventListener("click", (e) => {
      e.preventDefault();
      const randId = Math.floor(Math.random() * window.FG_GEN.TOTAL_GENERATED) + 1;
      const sample = window.FG_GEN.getBaseGuyById(randId);
      document.getElementById("pb-name").value = sample.displayName;
      document.getElementById("pb-handle").value = sample.handle;
      document.getElementById("pb-age").value = sample.age;
      document.getElementById("pb-city").value = sample.city;
      document.getElementById("pb-state").value = sample.state;
      document.getElementById("pb-country").value = sample.country || "Canada";
      document.getElementById("pb-headline").value = sample.headline;
      document.getElementById("pb-mood").value = sample.mood;
      document.getElementById("pb-status").value = sample.status;
      document.getElementById("pb-orient").value = sample.orientation;
      document.getElementById("pb-herefor").value = sample.hereFor;
      document.getElementById("pb-body").value = sample.bodyType;
      document.getElementById("pb-occ").value = sample.occupation;
      document.getElementById("pb-about").value = sample.aboutMe;
      document.getElementById("pb-meet").value = sample.whoIdLikeToMeet;
      document.getElementById("pb-int-gen").value = sample.interests.general;
      document.getElementById("pb-int-music").value = sample.interests.music;
      document.getElementById("pb-int-movies").value = sample.interests.movies;
      document.getElementById("pb-hangout").value = sample.idealHangout;
      photoInput.value = sample.photo;
      photoPreview.src = sample.photo;
      showToast("Auto-filled with a fresh guy template! Tweak anything you like.");
    });

    // Save Profile
    document.getElementById("profile-builder-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const nameVal = document.getElementById("pb-name").value.trim();
      const handleVal =
        document.getElementById("pb-handle").value.trim() ||
        nameVal.toLowerCase().replace(/[^a-z0-9]+/g, "_") + "_guy";
      const songIdx = Number(document.getElementById("pb-song").value) || 0;

      window.FG_DB.saveUserProfile({
        name: nameVal,
        displayName: nameVal,
        handle: handleVal,
        age: Number(document.getElementById("pb-age").value) || 30,
        city: document.getElementById("pb-city").value.trim(),
        state: document.getElementById("pb-state").value.trim().toUpperCase(),
        country: document.getElementById("pb-country").value,
        photo: photoInput.value.trim() || window.FG_DATA.STOCK_PHOTOS[5],
        headline: document.getElementById("pb-headline").value.trim(),
        mood: document.getElementById("pb-mood").value.trim(),
        status: document.getElementById("pb-status").value.trim(),
        orientation: document.getElementById("pb-orient").value.trim(),
        hereFor: document.getElementById("pb-herefor").value.trim(),
        bodyType: document.getElementById("pb-body").value.trim(),
        hometown: p.hometown || "Suburbia, USA",
        zodiac: p.zodiac || "Taurus",
        smokeDrink: p.smokeDrink || "No / Cold Ones Only",
        occupation: document.getElementById("pb-occ").value.trim(),
        idealHangout: document.getElementById("pb-hangout").value.trim(),
        theme: document.getElementById("pb-theme").value,
        song: window.FG_DATA.SONGS[songIdx],
        aboutMe: document.getElementById("pb-about").value.trim(),
        whoIdLikeToMeet: document.getElementById("pb-meet").value.trim(),
        interests: {
          general: document.getElementById("pb-int-gen").value.trim(),
          music: document.getElementById("pb-int-music").value.trim(),
          movies: document.getElementById("pb-int-movies").value.trim(),
          tv: p.interests.tv || "King of the Hill, Band of Brothers",
          heroes: p.interests.heroes || "Dave from FindGuys.online"
        }
      });

      showToast("Profile published! Welcome to FindGuys.online, bro!");
      navigate("#profile/me");
    });
  }

  // ========================================================================
  // MODALS (Send Message, Instant Message, Rank Bro, FAQ)
  // ========================================================================
  function openSendMessageModal(guy, defaultSubj) {
    openModal(
      `Send Message to ${guy.displayName}`,
      `<form id="modal-msg-form">
         <div class="form-field">
           <label>Subject:</label>
           <input type="text" id="mm-subj" required value="${esc(defaultSubj || "Hey bro, let's hang!")}" />
         </div>
         <div class="form-field">
           <label>Message:</label>
           <textarea id="mm-body" rows="4" required placeholder="Hey ${esc(guy.name)}, saw your profile on FindGuys.online..."></textarea>
         </div>
         <button type="submit" class="ms-btn-orange">Send Message</button>
       </form>`
    );
    document.getElementById("modal-msg-form").addEventListener("submit", (e) => {
      e.preventDefault();
      window.FG_DB.sendMessage(
        guy.id,
        document.getElementById("mm-subj").value,
        document.getElementById("mm-body").value
      );
      closeModal();
      updateHeaderChrome();
      showToast(`Sent to ${guy.displayName}! Check Mail — he already wrote back!`);
    });
  }

  function openInstantMessageModal(guy) {
    const me = window.FG_DB.getUserProfile();
    const myLabel = me ? me.displayName : "You";
    openModal(
      `FindGuys IM — Chatting with ${guy.displayName}`,
      `<div id="im-log" style="height:170px;overflow-y:auto;border:1px solid #999;background:#FFFFFF;padding:8px;margin-bottom:8px;font-family:Arial,sans-serif;font-size:11px;">
         <div style="color:#666;font-size:10px;margin-bottom:6px;"><em>${esc(guy.displayName)} signed on (${esc(guy.lastLogin)}). Strictly platonic chat enabled.</em></div>
         <div><strong style="color:#003399;">${esc(guy.displayName)}:</strong> yo what's up bro!! glad u pinged me, was just about to hop in the cold plunge</div>
       </div>
       <form id="im-form" style="display:flex;gap:6px;">
         <input type="text" id="im-input" required placeholder="Type an instant message..." style="flex:1;" autocomplete="off" />
         <button type="submit" class="ms-btn-orange">Send</button>
       </form>`
    );
    const imReplies = [
      "haha totally man!! u free Saturday to help me move a heavy dresser and grab beers?",
      "respect bro 💪 nothing weird, just awesome to talk to a real guy on here",
      "yo hold on gotta flip my pork butt brb... ok back. what's ur squat PR?",
      "dude u gotta come to the Cedar Sauna mixer next week, we're getting 14 guys in there",
      `a/s/l? lol jk I already know ur a guy looking for guys!! let's hit ${guy.country === "Canada" ? "Boston Pizza" : "Chili's"} soon`
    ];
    let replyIdx = 0;
    document.getElementById("im-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const inp = document.getElementById("im-input");
      const txt = inp.value.trim();
      if (!txt) return;
      const log = document.getElementById("im-log");
      log.innerHTML += `<div style="margin-top:4px;"><strong style="color:#CC3300;">${esc(myLabel)}:</strong> ${esc(txt)}</div>`;
      inp.value = "";
      log.scrollTop = log.scrollHeight;
      const readDelay = 600 + Math.floor(Math.random() * 450);
      const typingDelay = 2400 + Math.floor(Math.random() * 1400);
      setTimeout(() => {
        const currentLog = document.getElementById("im-log");
        if (!currentLog) return;
        const typingEl = document.createElement("div");
        typingEl.style.cssText = "margin-top:4px;color:#666;font-style:italic;font-size:10px;";
        typingEl.textContent = `${guy.displayName} is typing...`;
        currentLog.appendChild(typingEl);
        currentLog.scrollTop = currentLog.scrollHeight;
        setTimeout(() => {
          if (typingEl.parentNode) typingEl.parentNode.removeChild(typingEl);
          const logNow = document.getElementById("im-log");
          if (!logNow) return;
          const reply = imReplies[replyIdx++ % imReplies.length];
          logNow.innerHTML += `<div style="margin-top:4px;"><strong style="color:#003399;">${esc(guy.displayName)}:</strong> ${esc(reply)}</div>`;
          logNow.scrollTop = logNow.scrollHeight;
        }, typingDelay);
      }, readDelay);
    });
  }

  function openRankModal(guy) {
    const current = window.FG_DB.getRating(guy.id) || 10;
    openModal(
      `Rank ${guy.displayName} on the Bro Scale`,
      `<p style="margin:0 0 8px 0;">How solid of a strictly platonic guy is <strong>${esc(guy.displayName)}</strong>? (1 = Flakes on moving day, 10 = Instant Top 8 / World-Class Spotter)</p>
       <div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:10px;">
         ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
           .map(
             (n) =>
               `<button type="button" class="page-btn ${n === current ? "active" : ""}" data-rank-val="${n}">${n}</button>`
           )
           .join("")}
       </div>`
    );
    document.querySelectorAll("[data-rank-val]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = Number(btn.getAttribute("data-rank-val"));
        window.FG_DB.setRating(guy.id, val);
        closeModal();
        showToast(`Ranked ${guy.displayName} a ${val}/10 on the Bro Scale!`);
        renderProfile(guy.id);
      });
    });
  }

  function openFaqModal() {
    openModal(
      "FAQ: Wait... Is FindGuys.online A Gay Site?",
      `<p style="margin-top:0;"><strong>Short answer:</strong> No! Well — not <em>necessarily</em>! Look, we're just regular guys who want to find other guys online to spend quality, intimate, one-on-one time with. Why does everyone make that weird?</p>
       <p><strong>Q: Why are so many events shirtless or in hot tubs?</strong><br>
       A: Have you ever tried moving a 300-pound oak dresser in August with a shirt on? Or sitting in a 195&deg;F Finnish cedar barrel sauna in jeans? It's basic thermodynamics, bro.</p>
       <p><strong>Q: My wife/girlfriend saw "findguys.online" in my browser history. What do I tell her?</strong><br>
       A: Just calmly explain that you're meeting 14 strangers behind the Elks Lodge for a Backyard Meat Rub &amp; Brisket Smoke-Off and then sharing a two-man tent in the woods. That always clears things right up.</p>
       <p><strong>Q: What's the catch? How much does membership cost?</strong><br>
       A: Zero dollars! Dave runs FindGuys.online out of his finished basement on pure brotherhood and banner-ad revenue from local moving crews. Create a profile, build your Top 8, and go make a friend.</p>`
    );
  }

  // ========================================================================
  // GLOBAL EVENT WIRING & INIT
  // ========================================================================
  document.getElementById("ms-modal-close").addEventListener("click", closeModal);
  document.getElementById("ms-modal-backdrop").addEventListener("click", (e) => {
    if (e.target.id === "ms-modal-backdrop") closeModal();
  });

  document.getElementById("global-search-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const val = document.getElementById("global-search-input").value.trim();
    const scope = document.querySelector('input[name="searchScope"]:checked').value;
    if (scope === "events") {
      navigate("#events");
    } else {
      uiState.browse.query = val;
      uiState.browse.page = 1;
      navigate("#browse");
    }
  });

  document.getElementById("nav-random-guy").addEventListener("click", (e) => {
    e.preventDefault();
    const randId = Math.floor(Math.random() * window.FG_GEN.TOTAL_GENERATED) + 1;
    navigate(`#profile/${randId}`);
  });

  document.getElementById("footer-faq-link").addEventListener("click", (e) => {
    e.preventDefault();
    openFaqModal();
  });

  document.getElementById("footer-reset-link").addEventListener("click", (e) => {
    e.preventDefault();
    if (confirm("Start fresh and clear your FindGuys.online profile, Top 8, comments, RSVPs, and messages?")) {
      window.FG_DB.resetAll();
      showToast("Account cleared! Fresh start, bro.");
      navigate("#home");
    }
  });

  window.addEventListener("hashchange", render);

  // Boot!
  window.FG_GEN.getAllBaseGuys();
  render();
})();
