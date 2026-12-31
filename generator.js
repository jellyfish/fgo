/* ==========================================================================
   FindGuys.online — Deterministic 1,000-Guy Generator (Seeded PRNG)
   Generates 1,000 unique profiles (IDs 1..1000) + Founder Dave (ID 0) = 1,001
   ========================================================================== */

window.FG_GEN = (function () {
  const TOTAL_GENERATED = 1000;

  // Fast deterministic PRNG (Mulberry32)
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function pick(rng, arr) {
    return arr[Math.floor(rng() * arr.length)];
  }

  function randInt(rng, min, max) {
    return Math.floor(rng() * (max - min + 1)) + min;
  }

  function buildHandle(rng, firstName, arch, id) {
    const clean = firstName.toLowerCase();
    const word = pick(rng, arch.handleWords);
    const yr = String(randInt(rng, 78, 99));
    const patterns = [
      () => `${clean}_${word}${yr}`,
      () => `xX_${firstName}${word.charAt(0).toUpperCase() + word.slice(1)}_Xx`,
      () => `just_a_guy_${clean}`,
      () => `${word}_${clean}_${id}`,
      () => `big_${clean}_${yr}`,
      () => `${clean}4bros${yr}`,
      () => `real_${clean}_${word}`,
      () => `${clean}_loves_${word}`,
      () => `bro_${clean}${id}`,
      () => `${word}master_${clean}`
    ];
    return pick(rng, patterns)();
  }

  function buildDisplayName(rng, firstName, arch, id, isCanadian) {
    const style = rng();
    if (style < 0.45) return firstName;
    if (style < 0.68) {
      let prefix = pick(rng, window.FG_DATA.NICKNAME_PREFIXES);
      if (isCanadian && prefix === "Midwest") prefix = "True North";
      return `${prefix} ${firstName}`;
    }
    if (style < 0.82) return `${firstName} "${pick(rng, arch.handleWords).toUpperCase()}"`;
    if (style < 0.92) return `xX_${firstName}_Xx`;
    return `${firstName} (${pick(rng, ["Just A Guy", "Platonic", "No Weird Stuff", "Bro", "King"])})`;
  }

  function buildLastLogin(rng, isOnline) {
    if (isOnline) return "Online Now!";
    const choices = [
      "Today",
      "Yesterday",
      "2 days ago",
      "3 days ago",
      "Dec 28, 2026",
      "Dec 24, 2026",
      "Dec 19, 2026",
      "12/14/2026"
    ];
    return pick(rng, choices);
  }

  function buildPhotoInfo(id, rng, archKey) {
    const catalog = window.FG_DATA.STOCK_PHOTO_CATALOG;
    // Keep 2006 emo / LAN bros out of the 50+ bracket, and suburban dads out of early-20s
    let pool = catalog;
    if (archKey === "emo") {
      pool = catalog.filter((p) => p.maxAge <= 39);
    } else if (archKey === "dad") {
      pool = catalog.filter((p) => p.minAge >= 29);
    }
    // Spread across the pool cleanly using a coprime-ish stride so adjacent IDs never repeat
    const photoIndex = (id * 37 + 11) % pool.length;
    const entry = pool[photoIndex];
    const cycle = Math.floor(id / pool.length); // 0..4
    const classes = [];
    if (cycle === 1) classes.push("cam-flip");
    if (cycle === 2) classes.push("cam-warm");
    if (cycle === 3) classes.push("cam-flip", "cam-flash");
    if (cycle >= 4) classes.push("cam-cool");

    // Sprinkle subtle 2006 digicam touches for extra realism
    const camRoll = rng();
    if (camRoll < 0.08) classes.push("cam-stamp");
    else if (camRoll < 0.14 && cycle === 0) classes.push("cam-cool");
    else if (camRoll < 0.18 && cycle === 0) classes.push("cam-vintage");
    else if (camRoll < 0.21) classes.push("cam-bw");

    return {
      photo: entry.url,
      minAge: entry.minAge,
      maxAge: entry.maxAge,
      photoClass: classes.join(" ")
    };
  }

  function buildCommentDates(rng) {
    const months = ["Dec", "Nov", "Oct"];
    const month = pick(rng, months);
    const day = randInt(rng, 1, 28);
    const hr = randInt(rng, 1, 12);
    const min = String(randInt(rng, 0, 59)).padStart(2, "0");
    const ampm = rng() < 0.55 ? "PM" : "AM";
    return `${month} ${day}, 2026 ${hr}:${min} ${ampm}`;
  }

  let _cache = null;
  let _byId = null;

  // Localize US-centric brand/cultural references on Canadian profiles so Canadian guys
  // read authentically Canadian (and never reference Target, Chili's, Elks Lodge, etc.)
  function localizeTextForCanada(str) {
    if (!str) return str;
    return str
      .replace(/\bChili's\b/g, "Boston Pizza")
      .replace(/\bTriple Dipper\b/g, "Bandera Bread & Wings")
      .replace(/\bApplebee's\b/g, "Boston Pizza")
      .replace(/\bBloomin' Onion\b/g, "plate of loaded nachos")
      .replace(/\bOutback\b/g, "Montana's")
      .replace(/\bAce Hardware\b/g, "Canadian Tire")
      .replace(/\bHome Depot\b/g, "Canadian Tire")
      .replace(/\bHarbor Freight\b/g, "Princess Auto")
      .replace(/\bDenny's\b/g, "24-hour Tim Hortons")
      .replace(/\bElks Lodges\b/g, "Royal Canadian Legions")
      .replace(/\bElks Lodge\b/g, "Royal Canadian Legion")
      .replace(/\bMiller Lites\b/g, "Molson Canadians")
      .replace(/\bMiller High Life\b/g, "Labatt Blue")
      .replace(/\bCoors Banquet\b/g, "Molson Canadian")
      .replace(/\bMichelob Ultra\b/g, "Sleeman Honey Brown")
      .replace(/\bLittle Caesars\b/g, "Pizza Pizza")
      .replace(/\bHonest American carpentry\b/g, "Honest Canadian carpentry")
      .replace(/\bBoy Scout\b/g, "Scouts Canada")
      .replace(/\bmoved to Florida\b/g, "moved to Victoria")
      .replace(/\bCollege Football\b/g, "Hockey Night in Canada")
      .replace(/\bESPN RedZone, SportsCenter, Pat McAfee, Cornhole Nationals\b/g, "Hockey Night in Canada, TSN SportsCentre, Curling Brier, Cornhole")
      .replace(/\bMLB\b/g, "NHL")
      .replace(/\bTarget\b/g, "Canadian Tire")
      .replace(/\b30 degrees\b/g, "-2°C")
      .replace(/\b102 degrees\b/g, "39°C")
      .replace(/\b103°\b/g, "40°C")
      .replace(/\b195°F\b/g, "90°C")
      .replace(/\b39°F\b/g, "4°C")
      .replace(/\b82 degrees\b/g, "28°C")
      .replace(/\b11,000 feet\b/g, "2,500 metres")
      .replace(/\b40 miles\b/g, "60 kilometres")
      .replace(/\b24-pack\b/g, "two-four")
      .replace(/\bcabin\b/g, "cottage")
      .replace(/\bCabin\b/g, "Cottage");
  }

  function sampleUnique(rng, list, count, excludeSet) {
    const out = [];
    const seen = excludeSet || new Set();
    const pool = list.filter((item) => !seen.has(item.toLowerCase()));
    const copy = pool.slice();
    while (out.length < count && copy.length > 0) {
      const idx = Math.floor(rng() * copy.length);
      const picked = copy.splice(idx, 1)[0];
      const key = picked.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        out.push(picked);
      }
    }
    return out;
  }

  // Map signature About Me / archetype themes directly to guaranteed General interests
  const CORE_INTEREST_BY_ARCH = {
    gym: "Heavy lifting & spotting",
    bbq: "Backyard smoking & dry rubs",
    sauna: "Cedar saunas & cold plunges",
    cabin: "Backcountry camping",
    dad: "Hot tubbing",
    recleague: "Rec league sports",
    diy: "DIY & woodworking",
    craftbrew: "Homebrewing & craft beer",
    emo: "Late night drives",
    lan: "LAN parties & couch co-op"
  };

  function detectBioCoreInterest(archKey, aboutMe, headline, hereFor) {
    const text = `${headline} ${hereFor} ${aboutMe}`.toLowerCase();
    if (archKey === "gym") return "Heavy lifting & spotting";
    if (archKey === "bbq") return "Smoking meats & dry rubs";
    if (archKey === "sauna") return /cold plunge|ice bath/.test(text) ? "Cedar saunas & cold plunges" : "Cedar saunas";
    if (archKey === "cabin") return /cottage/.test(text) ? "Cottage weekends & camping" : "Backcountry camping";
    if (archKey === "dad") return /hot tub|jacuzzi|bubbling tub/.test(text) ? "Hot tubbing" : "Suburban patio hangs & hot tubs";
    if (archKey === "recleague") {
      if (/curling|bonspiel/.test(text)) return "Curling bonspiels";
      if (/cornhole/.test(text)) return "Cornhole";
      if (/pickleball/.test(text)) return "Pickleball";
      return "Rec league sports";
    }
    if (archKey === "diy") return /hardwood|woodworking|lathe/.test(text) ? "Woodworking & DIY projects" : "DIY projects & heavy lifting";
    if (archKey === "craftbrew") return /vinyl|record/.test(text) ? "Homebrewing & vinyl records" : "Homebrewing & craft beer";
    if (archKey === "emo") return "Late night drives & emo jams";
    if (archKey === "lan") return "LAN parties & couch co-op";
    return CORE_INTEREST_BY_ARCH[archKey] || null;
  }

  function buildInterests(rng, arch, isCanadian, song, coreInterest) {
    const D = window.FG_DATA;
    const shared = D.SHARED_INTERESTS;
    const caShared = D.CA_SHARED_INTERESTS;
    const loc = (s) => (isCanadian ? localizeTextForCanada(s) : s);

    function assemble(field, archMin, archMax, sharedCount, caCount, pinnedItem) {
      const seen = new Set();
      const items = [];
      if (pinnedItem) {
        seen.add(pinnedItem.toLowerCase());
        items.push(pinnedItem);
      }

      // Avoid near-duplicate general entries when coreInterest already covers the keyword
      const pinnedKey = pinnedItem ? pinnedItem.toLowerCase() : "";
      const archPool = (arch.interests[field] || [])
        .map(loc)
        .filter((item) => {
          if (!pinnedKey || field !== "general") return true;
          const low = item.toLowerCase();
          if (pinnedKey.includes("hot tub") && low.includes("hot tub")) return false;
          if (pinnedKey.includes("sauna") && low.includes("sauna")) return false;
          if (pinnedKey.includes("cornhole") && low === "cornhole") return false;
          if (pinnedKey.includes("pickleball") && low === "pickleball") return false;
          if (pinnedKey.includes("camping") && low.includes("camping")) return false;
          if (pinnedKey.includes("lan parties") && (low === "lan parties" || low === "couch co-op")) return false;
          if (pinnedKey.includes("woodworking") && low === "woodworking") return false;
          if (pinnedKey.includes("homebrewing") && low === "homebrewing") return false;
          if (pinnedKey.includes("late night drives") && low === "late night drives") return false;
          if (pinnedKey.includes("spotting") && (low === "heavy squats" || low === "tight spotting")) return false;
          return true;
        });

      const nArch = randInt(rng, archMin, archMax);
      items.push(...sampleUnique(rng, archPool, nArch, seen));

      if (isCanadian && caCount > 0 && caShared[field]) {
        const nCa = rng() < 0.7 ? caCount : Math.max(0, caCount - 1);
        items.push(...sampleUnique(rng, caShared[field], nCa, seen));
      }

      if (sharedCount > 0 && shared[field]) {
        const sharedPool = shared[field].map(loc);
        items.push(...sampleUnique(rng, sharedPool, sharedCount, seen));
      }

      return items.join(", ");
    }

    return {
      general: assemble("general", 2, 3, 1, 1, coreInterest),
      music: assemble("music", 2, 3, 1, 1, song && song.artist ? song.artist : null),
      movies: assemble("movies", 2, 3, 1, 1, null),
      tv: assemble("tv", 2, 3, 1, 1, null),
      heroes: assemble("heroes", 1, 2, 1, 1, null)
    };
  }

  function generateAll() {
    if (_cache) return _cache;

    const D = window.FG_DATA;
    const list = [D.FOUNDER_DAVE];
    const byId = { "0": D.FOUNDER_DAVE };
    const caIds = [];
    const usIds = ["0"];

    for (let id = 1; id <= TOTAL_GENERATED; id++) {
      const rng = mulberry32(id * 2654435761 ^ 0x5f3759df);
      const arch = D.ARCHETYPES[(id - 1) % D.ARCHETYPES.length];
      const firstName = pick(rng, D.FIRST_NAMES);
      const isCanadian = rng() < 0.5;
      const displayName = buildDisplayName(rng, firstName, arch, id, isCanadian);
      const handle = buildHandle(rng, firstName, arch, id);
      const cityPool = isCanadian ? D.CA_CITIES : D.US_CITIES;
      const country = isCanadian ? "Canada" : "United States";
      const [city, state] = pick(rng, cityPool);
      const [homeCity, homeState] = pick(rng, cityPool);
      const { photo, minAge, maxAge, photoClass } = buildPhotoInfo(id, rng, arch.key);
      const age = randInt(rng, minAge, maxAge);
      const isOnline = rng() < 0.28;

      if (isCanadian) caIds.push(String(id));
      else usIds.push(String(id));

      // Build deterministic Top 8 (always includes Dave #0 for 70% of guys!)
      const top8Set = new Set();
      if (rng() < 0.72) top8Set.add("0");
      while (top8Set.size < 8) {
        const fid = String(randInt(rng, 1, TOTAL_GENERATED));
        if (fid !== String(id)) top8Set.add(fid);
      }

      // Slight theme variety (mostly classic 2006 MySpace blue, occasional emo/gold/camo/matrix)
      let theme = pick(rng, D.PROFILE_THEMES);
      if (arch.key === "emo" && rng() < 0.65) theme = "emo";
      if (arch.key === "cabin" && rng() < 0.35) theme = "camo";
      if (arch.key === "lan" && rng() < 0.35) theme = "matrix";

      let headline = pick(rng, arch.headlines);
      let mood = pick(rng, arch.moods);
      let hereFor = pick(rng, arch.hereFor);
      let idealHangout = arch.idealHangout;
      let aboutMe =
        pick(rng, arch.aboutIntros) +
        "\n\n" +
        pick(rng, arch.aboutMiddles) +
        "\n\n" +
        pick(rng, arch.aboutDisclaimers);
      let whoIdLikeToMeet = pick(rng, arch.meetLines);
      let smokeDrink = pick(rng, D.SMOKE_DRINK);

      // Pick a profile song shuffled across all 194 tracks matching this guy's archetype & country
      const matchedSongs = D.SONGS.filter((s) => {
        if (s.tags && !s.tags.includes(arch.key)) return false;
        if (!isCanadian && s.caFavorite) return false;
        return true;
      });
      const songPool = matchedSongs.length ? matchedSongs : D.SONGS;
      let song;
      if (isCanadian && rng() < 0.25) {
        const caMatched = songPool.filter((s) => s.caFavorite);
        song = caMatched.length ? caMatched[(id * 17 + Math.floor(rng() * caMatched.length)) % caMatched.length] : pick(rng, songPool);
      } else {
        song = songPool[(id * 29 + Math.floor(rng() * songPool.length)) % songPool.length];
      }

      // Rare Easter-egg glaze roll (~2% of BBQ guys only -> ~2 guys out of 1,000)
      if (arch.key === "bbq") {
        const glazeRoll = rng();
        if (glazeRoll < 0.015) mood = "glazed (honey chipotle)";
        else if (glazeRoll < 0.03) headline = "Nothing beats wiping sticky glaze off your chin with 5 other guys on a deck.";
      }

      if (isCanadian) {
        headline = localizeTextForCanada(headline);
        mood = localizeTextForCanada(mood);
        hereFor = localizeTextForCanada(hereFor);
        idealHangout = localizeTextForCanada(idealHangout);
        aboutMe = localizeTextForCanada(aboutMe);
        whoIdLikeToMeet = localizeTextForCanada(whoIdLikeToMeet);
        smokeDrink = localizeTextForCanada(smokeDrink);

        // Give Canadian rec-league / outdoors / dad guys extra authentic Canadian activities
        if (arch.key === "recleague" && rng() < 0.45) {
          hereFor = "Curling Bonspiels, Pond Hockey, Shinny, Cold Ones After";
          mood = "sweeping hard 🥌 (bonspiel)";
        } else if (arch.key === "cabin" && rng() < 0.45) {
          hereFor = "Cottage Weekends, Tandem Canoeing, Crown Land Camping, Fishing";
        } else if (arch.key === "dad" && rng() < 0.4) {
          mood = "snowblowing in New Balances ❄️";
        }
      }

      // Procedurally generate varied interests from seed, pinning the profile's core About Me interest & song artist!
      const coreInterest = detectBioCoreInterest(arch.key, aboutMe, headline, hereFor);
      const interests = buildInterests(rng, arch, isCanadian, song, coreInterest);

      const profile = {
        id: String(id),
        name: firstName,
        displayName,
        handle,
        age,
        city,
        state,
        country,
        photo,
        photoClass,
        online: isOnline,
        lastLogin: buildLastLogin(rng, isOnline),
        headline,
        mood,
        status: pick(rng, D.STATUSES),
        hereFor,
        orientation: isCanadian ? localizeTextForCanada(pick(rng, D.ORIENTATIONS)) : pick(rng, D.ORIENTATIONS),
        bodyType: pick(rng, D.BODY_TYPES),
        hometown: `${homeCity}, ${homeState}`,
        zodiac: pick(rng, D.ZODIACS),
        smokeDrink,
        occupation: pick(rng, arch.occupations),
        idealHangout,
        archetype: arch.label,
        archetypeKey: arch.key,
        views: randInt(rng, 42, 18420),
        theme,
        song,
        aboutMe,
        whoIdLikeToMeet,
        interests,
        top8: Array.from(top8Set),
        comments: []
      };

      list.push(profile);
      byId[profile.id] = profile;
    }

    // Second pass: assign country-matched comments & same-country commenters
    for (let id = 1; id <= TOTAL_GENERATED; id++) {
      const profile = byId[String(id)];
      const rng = mulberry32(id * 1597334677 ^ 0x9e3779b9);
      const isCanadian = profile.country === "Canada";
      const countryPool = isCanadian ? D.CA_COMMENTS : D.US_COMMENTS;
      const peerIds = isCanadian ? caIds : usIds;

      const commentCount = randInt(rng, 3, 5);
      const countrySpecificTarget = randInt(rng, 1, 2);
      const includeRareGlaze = rng() < 0.015; // ~1.5% rare Easter-egg chance (~15 of 1,000 guys)
      const usedCountryIdx = new Set();
      const usedCommonIdx = new Set();
      const usedDaveIdx = new Set();
      const comments = [];
      let daveCommented = false;

      // ~22% of profiles get a personal founder welcome/check-in comment from Dave!
      const includeDave = rng() < 0.22;

      for (let c = 0; c < commentCount; c++) {
        let authorId;
        if (includeDave && c === 0) {
          authorId = "0";
        } else if (rng() < 0.85) {
          authorId = pick(rng, peerIds);
        } else {
          authorId = String(randInt(rng, 1, TOTAL_GENERATED));
        }
        if (authorId === String(id)) authorId = isCanadian ? caIds[0] : usIds[1];
        if (authorId === "0" && daveCommented) {
          authorId = pick(rng, peerIds);
          if (authorId === String(id) || authorId === "0") authorId = isCanadian ? caIds[0] : usIds[1];
        }

        let text;
        if (authorId === "0") {
          daveCommented = true;
          let idx = randInt(rng, 0, D.DAVE_COMMENTS.length - 1);
          while (usedDaveIdx.has(idx)) idx = (idx + 1) % D.DAVE_COMMENTS.length;
          usedDaveIdx.add(idx);
          text = D.DAVE_COMMENTS[idx];
        } else if (includeRareGlaze && c === commentCount - 1) {
          text = pick(rng, D.RARE_GLAZE_COMMENTS);
        } else if (c < countrySpecificTarget) {
          let idx = randInt(rng, 0, countryPool.length - 1);
          while (usedCountryIdx.has(idx)) idx = (idx + 1) % countryPool.length;
          usedCountryIdx.add(idx);
          text = countryPool[idx];
        } else {
          let idx = randInt(rng, 0, D.COMMON_COMMENTS.length - 1);
          while (usedCommonIdx.has(idx)) idx = (idx + 1) % D.COMMON_COMMENTS.length;
          usedCommonIdx.add(idx);
          text = D.COMMON_COMMENTS[idx];
        }

        comments.push({
          authorId,
          date: buildCommentDates(rng),
          text
        });
      }

      // Shuffle comment order deterministically so country-specific comments aren't always first
      for (let i = comments.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        const tmp = comments[i];
        comments[i] = comments[j];
        comments[j] = tmp;
      }

      profile.comments = comments;
    }

    _cache = list;
    _byId = byId;
    return _cache;
  }

  function getAllBaseGuys() {
    return generateAll();
  }

  function getBaseGuyById(id) {
    generateAll();
    return _byId[String(id)] || null;
  }

  function getFeaturedGuyOfTheDay() {
    const all = generateAll();
    const now = new Date();
    const daySeed = now.getFullYear() * 1000 + (now.getMonth() + 1) * 40 + now.getDate();
    const idx = (daySeed * 73) % TOTAL_GENERATED + 1;
    return all[idx];
  }

  return {
    TOTAL_GENERATED,
    getAllBaseGuys,
    getBaseGuyById,
    getFeaturedGuyOfTheDay
  };
})();
