/* ==========================================================================
   FindGuys.online — Comedic Data Pools, Archetypes, Events & Bulletins
   Tone: Plausibly wholesome adult male friendship / suspiciously ambiguous
   ========================================================================== */

window.FG_DATA = (function () {
  // Helper to resolve a portrait pool index (0..278) to its CDN URL
  function resolvePhotoUrl(idx) {
    if (idx < 100) {
      return `https://cdn.jsdelivr.net/gh/faker-js/assets-person-portrait/male/256/${idx}.jpg`;
    }
    if (idx < 200) {
      return `https://randomuser.me/api/portraits/men/${idx - 100}.jpg`;
    }
    return `https://xsgames.co/randomusers/assets/avatars/male/${idx - 200}.jpg`;
  }

  // Visually audited, deduplicated catalog of 239 adult male stock portraits
  // Each entry: [sourceIndex, minApparentAge, maxApparentAge]
  // Excludes visibly 65+ seniors, teenagers, clipart, and cross-pool duplicates.
  const VERIFIED_PHOTO_SPECS = [
    // Pool 1: faker-js (0..99)
    [0,38,48], [1,55,64], [2,29,37], [4,21,26], [5,21,26], [6,55,64], [7,22,28], [8,44,54], [9,29,37],
    [10,54,63], [12,29,38], [13,42,51], [16,28,36], [18,23,30], [19,30,39],
    [21,21,27], [24,42,51], [25,40,50], [26,30,39], [27,21,27], [28,54,63],
    [30,28,37], [31,32,41], [32,25,33], [33,34,44], [34,22,29], [35,44,53], [36,38,48], [37,21,27], [39,36,46],
    [40,34,43], [41,32,41], [42,28,36], [43,24,32], [45,21,26], [46,24,31], [48,23,30], [49,24,32],
    [51,24,32], [52,38,48], [53,42,52], [54,42,52], [55,38,48], [58,23,30], [59,54,63],
    [60,32,41], [61,36,46], [62,36,46], [63,21,26], [64,30,39], [66,23,30], [68,32,41],
    [70,21,27], [71,21,26], [72,25,33], [74,28,36], [75,32,41], [76,30,39], [77,38,48], [78,22,28], [79,33,42],
    [80,42,52], [81,33,42], [82,27,35], [83,27,36], [84,28,37], [86,32,41], [87,22,29], [88,27,35],
    [90,42,52], [91,22,28], [93,36,46], [94,44,54], [96,36,46], [97,21,27], [98,20,25], [99,54,63],
    // Pool 2: randomuser.me (100..199, deduplicated)
    [100,28,37], [101,21,26], [102,24,32], [103,24,32], [104,24,32], [105,36,46], [106,21,27], [107,30,39], [108,32,41], [109,26,34],
    [110,24,32], [111,30,39], [112,22,29], [113,54,64], [114,22,28], [115,26,34], [116,24,32], [118,24,32], [119,30,39],
    [120,30,39], [121,55,65], [122,25,33], [123,42,52], [124,42,52], [125,32,42], [126,32,42], [127,25,33], [128,26,34], [129,29,38],
    [130,28,37], [131,32,42], [132,25,33], [133,24,31], [134,30,39], [135,23,30], [136,28,36], [137,24,32], [138,24,31], [139,25,33],
    [140,25,33], [141,25,33], [142,21,27], [143,26,34], [144,26,34], [145,20,25], [146,24,32], [147,21,27], [148,38,48], [149,27,36],
    [150,30,39], [151,21,27], [153,30,39], [154,30,39], [155,28,37], [156,22,29], [157,24,32], [158,25,33], [159,27,36],
    [160,20,25], [161,28,37], [162,21,27], [163,28,37], [164,21,27], [165,22,29], [168,25,33], [169,28,38],
    [170,27,36], [171,27,35], [172,30,39], [173,25,33], [174,32,41], [175,30,39], [176,26,35], [177,22,29], [178,32,42], [179,28,37],
    [180,30,40], [181,24,32], [182,30,40], [183,38,48], [185,25,33], [186,23,30], [188,26,34], [189,24,32],
    [190,24,32], [191,30,40], [192,25,33], [194,24,32], [195,24,32], [196,22,29], [197,24,31],
    // Pool 3: xsgames.co (200..278, deduplicated)
    [200,22,29], [201,21,27], [202,28,37], [203,26,34], [204,42,52], [205,24,32], [206,27,35], [207,26,34], [208,24,32], [209,23,30],
    [210,29,38], [211,27,36], [212,29,38], [213,35,45], [214,30,39], [215,30,40], [216,28,38], [217,36,46], [218,27,35], [219,28,37],
    [220,26,34], [221,26,34], [223,30,39], [224,38,48], [225,52,62], [226,34,44], [227,30,39], [229,28,37],
    [230,34,44], [231,29,38], [232,50,60], [234,34,44], [235,32,42], [237,26,34], [238,26,35], [239,28,37],
    [240,28,37], [241,40,50], [242,25,33], [245,36,46], [246,24,32], [247,28,37], [248,21,26], [249,24,32],
    [251,24,31], [252,27,36], [253,26,34], [254,22,29], [255,25,33], [256,33,43], [257,26,34], [259,20,26],
    [260,25,33], [262,40,50], [263,24,32], [264,26,35], [265,24,32], [266,24,32], [267,32,41], [268,33,42], [269,28,37],
    [270,27,35], [271,25,33], [272,29,38], [273,24,32], [274,22,29], [275,38,48], [276,27,36], [277,25,33], [278,23,30]
  ];

  const STOCK_PHOTO_CATALOG = VERIFIED_PHOTO_SPECS.map(([idx, minAge, maxAge]) => ({
    url: resolvePhotoUrl(idx),
    minAge,
    maxAge
  }));

  const STOCK_PHOTOS = STOCK_PHOTO_CATALOG.map((p) => p.url);

  // Fallback inline SVG portrait if offline or blocked
  const FALLBACK_AVATAR_SVG =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'%3E%3Crect width='120' height='120' fill='%23d5e8fb'/%3E%3Ccircle cx='60' cy='44' r='22' fill='%236699cc'/%3E%3Cpath d='M20 112c0-22 18-38 40-38s40 16 40 38' fill='%236699cc'/%3E%3Ctext x='60' y='114' text-anchor='middle' font-family='Verdana' font-size='10' fill='%23ffffff'%3EJUST A GUY%3C/text%3E%3C/svg%3E";

  // Founder Profile #0 — The "Tom Anderson" of FindGuys.online
  const FOUNDER_DAVE = {
    id: "0",
    name: "Dave",
    handle: "dave_founder",
    displayName: "Dave (Founder)",
    age: 34,
    city: "Columbus",
    state: "OH",
    country: "United States",
    photo: "https://cdn.jsdelivr.net/gh/faker-js/assets-person-portrait/male/256/14.jpg",
    photoClass: "",
    online: true,
    lastLogin: "Online Now!",
    headline: "Just a guy who built a place for guys to find other guys. Don't make it weird.",
    mood: "welcoming 🤝 (and slightly sweaty from moving servers)",
    status: "Married (wife encouraged this)",
    hereFor: "Friends, Networking, Backyard Hangouts, Spotting",
    orientation: "Straight (just really values male intimacy... emotionally)",
    bodyType: "6'0\" — Built for helping you move a fridge",
    hometown: "Akron, OH",
    zodiac: "Taurus",
    smokeDrink: "No / Cold Ones Only",
    occupation: "Founder & Chief Guy Officer",
    idealHangout: "Two beers, a firm handshake, and 45 minutes of talking about lawn mowers.",
    archetype: "Founder",
    views: 148920,
    theme: "classic",
    song: {
      title: "Playing With the Boys",
      artist: "Kenny Loggins",
      trackId: 387193994,
      previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/d5/f0/21/d5f021ac-5a98-c33d-7a9b-c10508001de9/mzaf_8636439497235260634.plus.aac.p.m4a"
    },
    aboutMe:
      "Hey man! I'm Dave, and I'm automatically your first friend on FindGuys.online.\n\n" +
      "I started this website because making friends as an adult guy is brutally hard. You hit 28 and suddenly you don't know where to find a solid dude to split a rack of ribs with, spot you on incline bench, or sit quietly in a hot tub while we unpack our childhoods.\n\n" +
      "Look — a couple people have asked me about the domain name and the vibe of some of our events. Let me be 100% clear: FindGuys.online is a strictly platonic brotherhood for regular guys looking for regular guys to spend quality one-on-one time with. Nothing sexual (unless you consider a well-marbled brisket sensual, which honestly, fair). Welcome aboard, king.",
    whoIdLikeToMeet:
      "Regular, dependable guys who aren't afraid to show up on time, hold eye contact during a firm handshake, and bring a folding chair. If you've ever stood in a Home Depot lumber aisle thinking 'man, I wish I had another guy here to admire this 2x4 with me,' you're in the right place.",
    interests: {
      general: "Connecting men, grilling thick cuts of meat, firm handshakes, organizing guys-only weekend retreats, retro web design",
      music: "Kenny Loggins, Creed, Foo Fighters, Steely Dan, Hall & Oates, anything that hits right in a garage with the door open",
      movies: "Top Gun (the volleyball scene is pure camaraderie), Predator (epic handshake), Fight Club, I Love You Man",
      tv: "King of the Hill, Band of Brothers, Diners Drive-Ins and Dives",
      heroes: "My dad, Tom from MySpace, every guy who helps another guy jump-start his Honda Civic"
    },
    top8: ["1", "2", "3", "4", "5", "6", "7", "8"],
    comments: [
      {
        authorId: "12",
        date: "Dec 29, 2026 9:14 PM",
        text: "thanks for the add Dave!! met 3 awesome guys on here already. we're sharing a 1-bedroom cabin next weekend to watch football and work on our glutes. this site changed my life bro"
      },
      {
        authorId: "47",
        date: "Dec 27, 2026 6:42 PM",
        text: "Yo Dave!! my wife saw 'findguys.online' in my browser history and had a LOT of questions lol. showed her the Meat Rub-Off flyer and honestly i think she has even more questions now"
      },
      {
        authorId: "103",
        date: "Dec 24, 2026 11:08 PM",
        text: "You're the man Dave. Still sore from helping you move that sectional last Saturday, you really know how to work a tight staircase!"
      }
    ]
  };

  const FIRST_NAMES = [
    "Chad", "Brad", "Kyle", "Brent", "Trevor", "Derek", "Tyler", "Greg", "Kevin", "Scott",
    "Todd", "Craig", "Shane", "Keith", "Travis", "Jared", "Cody", "Dustin", "Brandon", "Justin",
    "Brett", "Bryce", "Tanner", "Garrett", "Grant", "Blake", "Chase", "Cole", "Connor", "Dylan",
    "Austin", "Logan", "Hunter", "Caleb", "Ryan", "Matt", "Mike", "Chris", "Dan", "Steve",
    "Mark", "Jeff", "Eric", "Brian", "Jason", "Josh", "Nick", "Alex", "Zach", "Luke",
    "Marcus", "Carlos", "Devon", "Darius", "Hector", "Andre", "Omar", "Raj", "Kenji", "Mateo",
    "Vince", "Tony", "Gabe", "Mitch", "Wade", "Troy", "Lance", "Brock", "Dirk", "Rory",
    "Gavin", "Nolan", "Seth", "Joel", "Sean", "Ian", "Owen", "Reid", "Drew", "Ross",
    "Pat", "Pete", "Doug", "Ray", "Walt", "Hank", "Dale", "Carl", "Dean", "Paul"
  ];

  const NICKNAME_PREFIXES = [
    "Big", "Lil", "Coach", "DJ", "Chief", "Bro", "King", "Sir", "Captain", "Grillmaster",
    "Papa", "Swole", "Chill", "Real", "Just", "Friendly", "Sturdy", "Honest", "Midwest", "Certified"
  ];

  const US_CITIES = [
    ["Columbus", "OH"], ["Naperville", "IL"], ["Plano", "TX"], ["Scottsdale", "AZ"],
    ["Tacoma", "WA"], ["Grand Rapids", "MI"], ["Austin", "TX"], ["Denver", "CO"],
    ["Tampa", "FL"], ["Raleigh", "NC"], ["Nashville", "TN"], ["Kansas City", "MO"],
    ["Minneapolis", "MN"], ["Pittsburgh", "PA"], ["Cincinnati", "OH"], ["Indianapolis", "IN"],
    ["Charlotte", "NC"], ["Portland", "OR"], ["San Diego", "CA"], ["Sacramento", "CA"],
    ["Tempe", "AZ"], ["Boise", "ID"], ["Omaha", "NE"], ["Madison", "WI"],
    ["Milwaukee", "WI"], ["Des Moines", "IA"], ["Louisville", "KY"], ["Lexington", "KY"],
    ["Chattanooga", "TN"], ["Knoxville", "TN"], ["Richmond", "VA"], ["Norfolk", "VA"],
    ["Buffalo", "NY"], ["Rochester", "NY"], ["Syracuse", "NY"], ["Hoboken", "NJ"],
    ["Stamford", "CT"], ["Providence", "RI"], ["Burlington", "VT"], ["Portland", "ME"],
    ["Orlando", "FL"], ["Jacksonville", "FL"], ["St. Petersburg", "FL"], ["Savannah", "GA"],
    ["Atlanta", "GA"], ["Birmingham", "AL"], ["Tulsa", "OK"], ["Wichita", "KS"],
    ["Albuquerque", "NM"], ["Salt Lake City", "UT"], ["Reno", "NV"], ["Spokane", "WA"],
    ["Fort Worth", "TX"], ["San Antonio", "TX"], ["Schaumburg", "IL"], ["Peoria", "IL"],
    ["Ann Arbor", "MI"], ["Toledo", "OH"], ["Cleveland", "OH"], ["Fargo", "ND"]
  ];

  const CA_CITIES = [
    ["Toronto", "ON"], ["Vancouver", "BC"], ["Calgary", "AB"], ["Edmonton", "AB"],
    ["Ottawa", "ON"], ["Montreal", "QC"], ["Winnipeg", "MB"], ["Halifax", "NS"],
    ["Victoria", "BC"], ["Saskatoon", "SK"], ["Regina", "SK"], ["Kelowna", "BC"],
    ["London", "ON"], ["Kitchener", "ON"], ["Waterloo", "ON"], ["Hamilton", "ON"],
    ["Mississauga", "ON"], ["Oakville", "ON"], ["Burlington", "ON"], ["Kingston", "ON"],
    ["Barrie", "ON"], ["Guelph", "ON"], ["St. Catharines", "ON"], ["Windsor", "ON"],
    ["Sudbury", "ON"], ["Thunder Bay", "ON"], ["Peterborough", "ON"], ["Oshawa", "ON"],
    ["Red Deer", "AB"], ["Lethbridge", "AB"], ["Medicine Hat", "AB"], ["Canmore", "AB"],
    ["Banff", "AB"], ["Kamloops", "BC"], ["Nanaimo", "BC"], ["Whistler", "BC"],
    ["Prince George", "BC"], ["Abbotsford", "BC"], ["Surrey", "BC"], ["Burnaby", "BC"],
    ["St. John's", "NL"], ["Moncton", "NB"], ["Fredericton", "NB"], ["Saint John", "NB"],
    ["Charlottetown", "PE"], ["Brandon", "MB"], ["Sherbrooke", "QC"], ["Quebec City", "QC"],
    ["Gatineau", "QC"], ["Whitehorse", "YT"], ["Yellowknife", "NT"], ["Moose Jaw", "SK"]
  ];

  const CITIES = [...US_CITIES, ...CA_CITIES];

  const ZODIACS = [
    "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
    "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"
  ];

  const STATUSES = [
    "Single (and ready to hang)",
    "Married (wife says I need male friends)",
    "In a Bromance (looking for a 3rd for golf)",
    "Single — Strictly Looking For Bros",
    "It's Complicated (my last gym partner moved)",
    "Swinger (pickleball & softball)",
    "Divorced (just me and a 6-person hot tub)",
    "Taken (but weekends are for the boys)",
    "Open to any position (rec softball)",
    "Looking for a quickie (twilight 9 holes)"
  ];

  const ORIENTATIONS = [
    "Straight (just really appreciative of a solid guy)",
    "Guys Only (for hanging out)",
    "Strictly Platonic (unless we're talking BBQ)",
    "Open to whatever (activities-wise)",
    "Bro-curious (about cornhole leagues)",
    "100% Straight (don't mind shirtless wrestling)",
    "Regular Guy Looking For Regular Guys",
    "Straight — No Weird Stuff (firm hugs okay)",
    "Versatile (can pitch OR catch in slow-pitch)",
    "Strict Top (bunk bed at the cabin)",
    "Power Bottom (of the batting order)"
  ];

  const BODY_TYPES = [
    "Athletic (do you even spot?)",
    "Dad Bod (soft to lean on after 18 holes)",
    "Stocky / Built for moving sectionals",
    "Lean & Aerodynamic (fast on the pickleball court)",
    "6'1\" (not that bros care, just saying)",
    "Broad Shoulders (great for slapping)",
    "Muscular — mostly glutes & forearms",
    "Average Guy (fits comfortably in a 2-man tent)",
    "Husky / Good smoker physique",
    "5'10\" of pure reliability",
    "Flexible (doing Bro-Ga twice a week)",
    "Sturdy / Built for taking heavy loads (pickup truck)"
  ];

  const SMOKE_DRINK = [
    "No / Cold Ones Only",
    "Cigars on the deck / Craft IPAs",
    "Smokes brisket 14 hrs / Light Beer",
    "No / Protein Shakes & Bourbon",
    "Socially / Garage Beers",
    "No / Hard Seltzer (don't judge bro)",
    "No / Loves a stiff one (bourbon on the rocks)",
    "Fat stogies / Thick creamy stouts"
  ];

  const PROFILE_THEMES = [
    "classic", "classic", "classic", "classic", "classic", "classic",
    "emo", "gold", "camo", "matrix"
  ];

  const SONGS = [
    {
      title: "Playing With the Boys",
      artist: "Kenny Loggins",
      tags: ["gym", "recleague", "dad"],
      trackId: 387193994,
      previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/d5/f0/21/d5f021ac-5a98-c33d-7a9b-c10508001de9/mzaf_8636439497235260634.plus.aac.p.m4a"
    },
    {
      title: "Higher",
      artist: "Creed",
      tags: ["gym", "diy", "lan", "bbq"],
      trackId: 1440718218,
      previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/d9/d3/ca/d9d3caa3-f5f9-d0ef-e1b7-686dfd994ca6/mzaf_10042068586970625979.plus.aac.p.m4a"
    },
    {
      title: "Photograph",
      artist: "Nickelback",
      tags: ["gym", "recleague", "diy", "emo", "dad"],
      caFavorite: true,
      trackId: 214403497,
      previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/a2/15/c3/a215c3ca-44d9-ba87-667d-29d647f5614a/mzaf_2399523904982957992.plus.aac.p.m4a"
    },
    {
      title: "In the Air Tonight",
      artist: "Phil Collins",
      tags: ["sauna", "dad", "craftbrew", "cabin"],
      trackId: 1076779225,
      previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/87/dc/e5/87dce590-ff0c-3194-dfc1-1bc9b3aa1fe5/mzaf_1137975488766871124.plus.aac.p.m4a"
    },
    {
      title: "You Make My Dreams (Come True)",
      artist: "Hall & Oates",
      tags: ["dad", "sauna", "craftbrew"],
      trackId: 217764773,
      previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/1f/da/7d/1fda7dcb-54e7-eb3f-163d-808268d31936/mzaf_13167820473751136494.plus.aac.p.m4a"
    },
    {
      title: "Hands Down",
      artist: "Dashboard Confessional",
      tags: ["emo"],
      trackId: 1458487153,
      previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/b7/3e/78/b73e78ac-32b8-b6be-2241-2638ea1471ac/mzaf_14741651699747379462.plus.aac.p.m4a"
    },
    {
      title: "Careless Whisper (Strictly Platonic Sax)",
      artist: "George Michael",
      tags: ["sauna", "dad", "emo"],
      trackId: 429945616,
      previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/7c/bb/d8/7cbbd80c-29a1-6142-d0f3-de33e8569a0e/mzaf_12978360432335063808.plus.aac.p.m4a"
    },
    {
      title: "Eye of the Tiger",
      artist: "Survivor",
      tags: ["gym", "recleague"],
      trackId: 254685026,
      previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/fe/fa/9e/fefa9edd-c023-4d1c-1012-08bfb0ec69e6/mzaf_4651653238471209843.plus.aac.p.m4a"
    },
    {
      title: "Even Flow",
      artist: "Pearl Jam",
      tags: ["bbq", "cabin", "diy", "craftbrew"],
      trackId: 1440902613,
      previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/a5/11/83/a511835b-0eb2-b9cc-3b20-a86a682b6d38/mzaf_15936179498334743320.plus.aac.p.m4a"
    },
    {
      title: "Kryptonite",
      artist: "3 Doors Down",
      tags: ["gym", "recleague", "emo", "lan"],
      trackId: 1440664900,
      previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/4c/12/d7/4c12d750-14f9-6ebd-a4da-a79bc8b83e41/mzaf_17986687241844066254.plus.aac.p.m4a"
    },
    {
      title: "Macho Man (Irony-Free Workout)",
      artist: "Village People",
      tags: ["gym", "recleague"],
      trackId: 1440825642,
      previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/55/cb/18/55cb181b-b285-42c6-275f-751ade530236/mzaf_1928647152584255892.plus.aac.p.m4a"
    },
    {
      title: "Hold the Line",
      artist: "Toto",
      tags: ["bbq", "dad", "diy"],
      trackId: 198227598,
      previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/71/06/ac/7106acdf-fb4c-d5d1-0d14-8f55cc774693/mzaf_10584998606139439194.plus.aac.p.m4a"
    },
    {
      title: "Ocean Avenue",
      artist: "Yellowcard",
      tags: ["emo", "lan"],
      trackId: 725822641,
      previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/10/e7/68/10e76877-174d-7a42-b002-148824891b2f/mzaf_8791734343275536748.plus.aac.p.m4a"
    },
    {
      title: "The Boys Are Back In Town",
      artist: "Thin Lizzy",
      tags: ["bbq", "cabin", "recleague", "diy"],
      trackId: 1443910472,
      previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/8d/47/4c/8d474c08-c704-d516-8b99-6ceecbe4210c/mzaf_6924385419152565098.plus.aac.p.m4a"
    },
    {
      title: "Take My Breath Away (Top Gun Night)",
      artist: "Berlin",
      tags: ["sauna", "dad"],
      trackId: 387194076,
      previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/fb/74/fb/fb74fb0b-83f3-186a-4833-e0ebdb86cf10/mzaf_6965137412837280913.plus.aac.p.m4a"
    },
    {
      title: "Pony (Wait How Do I Change My Song)",
      artist: "Ginuwine",
      tags: ["sauna", "lan", "gym"],
      trackId: 157465470,
      previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/ec/ba/a4/ecbaa46d-f4b4-f42f-1a73-ddd6940fe70b/mzaf_11029564969896829872.plus.aac.p.m4a"
    },
    {
      title: "My Sacrifice",
      artist: "Creed",
      tags: ["gym", "emo", "bbq"],
      trackId: 1440718451,
      previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/34/5c/2e/345c2e6b-5ab0-3c0e-449f-2a296723da8c/mzaf_5684862931746199219.plus.aac.p.m4a"
    },
    {
      title: "Africa",
      artist: "Toto",
      tags: ["dad", "sauna", "bbq", "craftbrew"],
      trackId: 185717604,
      previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/bb/3d/07/bb3d07a3-b3af-2c99-5c9f-eb72796268c2/mzaf_11871467005041854011.plus.aac.p.m4a"
    },
    {
      title: "Sugar, We're Goin Down",
      artist: "Fall Out Boy",
      tags: ["emo", "lan"],
      trackId: 1440725537,
      previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/9d/e6/b6/9de6b67b-d217-283a-d9a0-9e6931b00a90/mzaf_11290436556256391965.plus.aac.p.m4a"
    },
    {
      title: "Danger Zone",
      artist: "Kenny Loggins",
      tags: ["gym", "recleague", "lan"],
      trackId: 387193955,
      previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/8d/c8/19/8dc81935-5620-0b29-3f4c-acc3f6479796/mzaf_14998514993249023640.plus.aac.p.m4a"
    },
    {
      title: "Ahead By a Century",
      artist: "The Tragically Hip",
      tags: ["cabin", "bbq", "craftbrew", "dad"],
      caFavorite: true,
      trackId: 1440856305,
      previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/fd/cd/55/fdcd557d-3014-a903-5a0d-9dcb5848bfcb/mzaf_15238906336211374596.plus.aac.p.m4a"
    },
    {
      title: "Summer Of '69",
      artist: "Bryan Adams",
      tags: ["bbq", "cabin", "dad", "diy", "recleague"],
      caFavorite: true,
      trackId: 1676125928,
      previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/fe/d8/b2/fed8b286-6cb7-64b5-14b9-b09f749c12ac/mzaf_5257546778651691518.plus.aac.p.m4a"
    },
    {
      title: "Tom Sawyer",
      artist: "Rush",
      tags: ["diy", "lan", "craftbrew", "bbq", "cabin"],
      caFavorite: true,
      trackId: 1440656027,
      previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/91/ee/57/91ee5792-055c-dc77-8106-8c445f0fe135/mzaf_7108802000031123204.plus.aac.p.m4a"
    }
  ];

  // 10 Deeply Crafted Archetypes for Combinatorial Generation
  const ARCHETYPES = [
    {
      key: "gym",
      label: "Gym & Spotting",
      handleWords: ["lifts", "spotme", "glutes", "bench", "gains", "squat", "bicep", "swole"],
      occupations: ["Regional Sales Rep", "Personal Trainer (Friends & Family)", "Physical Therapy Aide", "Supplement Store Assistant Mgr", "Commercial Insurance Bro"],
      moods: [
        "sore 💪 (leg day)",
        "pumped (need a spotter)",
        "oiled up (spray tan for rec softball)",
        "cramping (someone rub my calves)",
        "hydrated & tight",
        "ready to get pounded (sparring / heavy bag)"
      ],
      headlines: [
        "Need a reliable guy behind me while I hit depth.",
        "Nothing weird, just two men grunting over iron at 5:30 AM.",
        "Looking for a permanent gym partner who isn't afraid of eye contact during bench.",
        "If you can't slap my traps before a PR, keep scrolling bro.",
        "Bicep flyer energy ONLY. Strictly fitness and brotherhood.",
        "Seeking a sturdy guy to help me stretch my hip flexors after squats.",
        "Need a bro to rub Biofreeze on the middle of my back — I can't reach.",
        "Two guys, one garage squat rack, 90 minutes of heavy breathing.",
        "Looking for a committed lifting partner who'll hold my waist steady on weighted dips.",
        "Pure hypertrophy, zero judgment — let's compare calves in the mirror.",
        "My last spotter got married. Now I'm lifting lonely and sore.",
        "Come get sweaty in my basement gym — towels and protein shakes provided.",
        "Looking for a guy who pushes me hard and tells me 'one more, big boy.'",
        "Strict form check buddies only! Don't be shy about correcting my glutes.",
        "Need a 6 AM workout bro who's down for post-lift steam room talks.",
        "Real men spot each other closely and never let the bar drop."
      ],
      hereFor: [
        "Spotting, Lifting, Post-Workout Sauna, Friends",
        "Guys who push me hard & hold my hips steady on squats",
        "Gym buddies, Protein Shakes, Grappling"
      ],
      aboutIntros: [
        "What's up fellas! I'm a 5am garage-gym guy who's tired of lifting alone with nobody to hype me up or catch the bar when I fail.",
        "Hey bro, thanks for checking out my page. I spend about 14 hours a week chasing a serious pump and honestly it's way better with another sturdy guy in the room.",
        "Not looking for drama, just a dedicated dude who takes hypertrophy seriously and doesn't get awkward when I ask him to check my glute activation."
      ],
      aboutMiddles: [
        "I've got a full squat rack, two tubs of chalk, a Bluetooth speaker blasting Creed, and a cold plunge barrel out back that technically fits two guys if we tuck our knees.",
        "My last lifting partner got married and 'doesn't have time to oil up for pose-downs in my basement anymore.' His loss. I need someone committed.",
        "Big into foam rolling, deep tissue Theragun sessions after deadlifts, and comparing forearm vascularity while we split a rotisserie chicken."
      ],
      aboutDisclaimers: [
        "To be 100% crystal clear: this is strictly about gains and male accountability. If I pat your lower back and say 'good boy, push through it,' that's just coaching.",
        "Nothing sexual!! Just two dudes admiring each other's physiques in good lighting and maybe sharing a towel in the steam room.",
        "Again, totally straight — I just think men need to touch shoulders more and celebrate a thick back."
      ],
      meetLines: [
        "A sturdy guy who can spot 275 without panicking, knows how to apply Biofreeze to hard-to-reach places, and won't flake on Saturday arms.",
        "Someone who brings good energy, tight shorts (for squat mobility!), and isn't shy about grunting together in a dimly lit garage.",
        "Any local dude who wants to get sweaty, hit a PR, and then sit shirtless on my patio drinking electrolyte water."
      ],
      interests: {
        general: [
          "Heavy squats", "tight spotting", "checking each other's form", "post-lift sauna",
          "high-fiving too hard", "comparing forearm vascularity", "deep tissue Theragun sessions",
          "foam rolling with the boys", "chalk dust", "hitting depth", "weighted dips", "protein shake debates"
        ],
        music: [
          "Creed", "Disturbed", "Linkin Park", "Kenny Loggins", "2000s gym rock",
          "Rage Against the Machine", "Foo Fighters", "Metallica", "Three Days Grace", "Breaking Benjamin"
        ],
        movies: [
          "Pumping Iron", "Predator (epic handshake)", "Rocky IV", "Top Gun",
          "300", "Bloodsport", "Gladiator", "Creed", "Commando", "Warrior"
        ],
        tv: [
          "American Gladiators", "UFC Prelims", "Reacher", "Strongman Classics",
          "Physical: 100", "Spartacus", "Ultimate Fighter reruns", "Cobra Kai"
        ],
        heroes: [
          "Arnold", "my high school strength coach", "anyone who re-racks their plates",
          "Ronnie Coleman", "the guy who catches my bar at failure", "Sylvester Stallone",
          "Lou Ferrigno", "Dorian Yates", "whoever invented Biofreeze"
        ]
      },
      idealHangout: "90 minutes of heavy legs followed by 20 minutes of quiet panting in the steam room."
    },
    {
      key: "bbq",
      label: "Backyard Meat & Smoke",
      handleWords: ["brisket", "meats", "rubs", "smoker", "porkbutt", "grill", "sausage", "pellet"],
      occupations: ["Logistics Coordinator", "HVAC Estimator", "Territory Manager", "Municipal Engineer", "Traeger Enthusiast / Accountant"],
      moods: [
        "rubbing my meat 🍖 (14hr smoke)",
        "juicy (brisket rested nicely)",
        "saucy & waiting for the boys",
        "tending my fire 🔥 (3 AM)",
        "basting gently"
      ],
      headlines: [
        "Come taste my meat — 14 hours of slow, tender rubbing.",
        "Looking for 6–8 hungry guys to handle my thick sausages this Sunday.",
        "My wife hates smoke smell so I need guys to come over and admire my rack.",
        "Show me your dry rub and I'll show you mine (strictly BBQ).",
        "Just a lonely pitmaster wanting a guy to stay up all night tending my fire.",
        "Seeking a guy who isn't shy about sliding his probe into my brisket.",
        "18 pounds of juicy pork butt and nobody to share it with. Come over bro.",
        "Looking for a fellow carnivore to stand shoulder-to-shoulder watching my meat sweat.",
        "Nothing beats wiping sticky BBQ sauce off your chin with 5 other guys on a deck.",
        "Need a dependable buddy to baste my ribs while I crack cold ones.",
        "Come over Saturday — I'll stuff the sausages, you bring the buns.",
        "Strictly platonic meat lovers!! Let's compare smoke rings till midnight.",
        "My pork shoulder is fall-off-the-bone tender and begging for a guy's approval.",
        "Looking for a backyard bro who knows how to handle thick tongs.",
        "3 AM fire-tending gets lonely — need a guy to sit in the dark and smell my rub.",
        "Just a guy hoping another guy will tell him his brisket is moist enough."
      ],
      hereFor: [
        "Meat Rubbing, Backyard Grilling, Cold Ones, Friends",
        "Guys who appreciate a tender pork butt & firm bark",
        "Smoking sessions, Patio Beers, Men's Cook-Offs"
      ],
      aboutIntros: [
        "Hey fellas, welcome to the smoke shack. I got a 400-pound offset smoker last spring and realized smoking a 16-pound pork butt for one guy is deeply depressing.",
        "If you're a guy who gets genuinely emotional when you pull a clean bone out of a rack of ribs, we need to link up immediately.",
        "I'm a simple man: I like waking up at 3 AM, gently massaging a thick cut of meat in the dark, and waiting for my buddies to come over and put it in their mouths."
      ],
      aboutMiddles: [
        "I do my own custom dry rubs, stuff my own jalapeno cheddar sausages by hand, and I'm NOT shy about letting another guy stick his probe in to check my internal temp.",
        "Every Sunday I fire up the Weber, put on Steely Dan, tie on my 'Kiss The Pitmaster' apron (just a joke apron guys, don't actually... unless you're thanking me for the burnt ends), and wait for the boys.",
        "I've got a fully stocked garage fridge, four camp chairs, and a giant cooler full of domestic light beer."
      ],
      aboutDisclaimers: [
        "Look, I know how 'come over and let me feed you my hot juicy meat' sounds out of context. It's BARBECUE, man. Grow up (and bring coleslaw).",
        "Strictly platonic carnivores! My buddy told me this bio reads weird, I don't see it, I just love giving guys a good meal.",
        "Nothing weird — just dudes standing around a hot pit, wiping sauce off our chins, and complimenting each other's meat."
      ],
      meetLines: [
        "Hungry, appreciative guys who don't use forks on ribs and will honestly tell me if my brisket is moist enough.",
        "A fellow pitmaster who wants to compare rubs, drink 7 Miller Lites, and talk about pellet blends till midnight.",
        "Honestly any guy who will show up at 4 PM sharp and tell me I'm doing a great job."
      ],
      interests: {
        general: [
          "Dry rubs", "tenderizing pork butts", "checking internal temps", "stuffing homemade sausages",
          "standing by the grill with tongs", "double-clicking tongs for safety", "smoking ribs 14 hours",
          "pellet blend debates", "wood chip soaking", "resting brisket in a cooler", "patio beers", "cast iron seasoning"
        ],
        music: [
          "Steely Dan", "Zac Brown Band", "Lynyrd Skynyrd", "Chris Stapleton", "Classic Rock FM",
          "Allman Brothers", "CCR", "Tom Petty", "Eagles", "Eric Church"
        ],
        movies: [
          "Chef", "Goodfellas (the garlic scene)", "Tombstone", "Smokey and the Bandit",
          "Dazed and Confused", "Big Night", "Cool Hand Luke", "O Brother Where Art Thou", "True Grit"
        ],
        tv: [
          "BBQ Pitmasters", "Diners Drive-Ins & Dives", "MeatEater", "King of the Hill",
          "Barbecue Showdown", "Parts Unknown", "Steven Raichlen's Project Smoke", "Yellowstone"
        ],
        heroes: [
          "Aaron Franklin", "Hank Hill", "Guy Fieri", "Meathead Goldwyn",
          "my uncle who smoked a whole hog in the rain", "Matty Matheson", "Bobby Flay", "Ron Swanson"
        ]
      },
      idealHangout: "12 hours of slow smoking, 6 cold beers, and 3 guys nodding silently while chewing."
    },
    {
      key: "sauna",
      label: "Sauna & Cold Plunge",
      handleWords: ["sauna", "plunge", "steamy", "cedar", "towel", "sweat", "biohack", "icebath"],
      occupations: ["SaaS Account Executive", "Chiropractic Clinic Manager", "Tech Product Manager", "Crypto / Wellness Guy", "Real Estate Broker"],
      moods: [
        "steamy 🧖 (195°F cedar)",
        "dripping wet (cold plunge)",
        "optimized & shirtless",
        "relaxed in a tiny towel",
        "vasodilated (look it up bro)"
      ],
      headlines: [
        "Just two optimized males sweating in a dark wooden box. Pure science.",
        "Looking for guys to plunge with me in tiny shorts at 6 AM.",
        "Leave the shirts at home — let's talk Andrew Huberman and feel the heat.",
        "Built a cedar barrel sauna in my yard and it fits 4 guys knee-to-knee.",
        "Don't knock male contrast therapy until you've shivered next to a bro.",
        "Seeking 3 committed men to get hot, dripping wet, and breathless together.",
        "My cold plunge technically fits two guys if we tuck our knees in.",
        "Nothing weird — just dudes in little towels breathing heavily through the heat.",
        "Looking for a guy to lock eyes with during minute 3 of the ice bath.",
        "Come get steamy in my backyard shed! Eucalyptus oil & electrolytes included.",
        "Real men aren't afraid to sweat shoulder-to-shoulder in 195°F darkness.",
        "Seeking a Thursday night sauna crew who'll unpack their feelings in a towel.",
        "Let's shock our nervous systems together and then sip raw honey water shirtless.",
        "Looking for a bro who respects a 5-inch inseam and a healthy cortisol curve.",
        "Hot rocks, cold water, warm male friendship. Leave the wives at home!",
        "Just a wellness guy wanting another guy to moan through a cold plunge with."
      ],
      hereFor: [
        "Sauna Sessions, Cold Plunging, Deep Male Talks, Networking",
        "Shirtless Biohacking, Breathwork, Friends",
        "Steamy Hangouts (strictly thermal)"
      ],
      aboutIntros: [
        "Sup kings. Six months ago I built a Finnish barrel sauna and a chest-freezer cold plunge in my backyard, and now all I want is a tight crew of guys to get hot and wet with on Tuesday nights.",
        "Modern men have low dopamine and nowhere to sweat together. I'm trying to fix that one 190-degree towel session at a time.",
        "Hey man! I'm really into longevity, breathwork, magnesium, and sitting very close to other guys in a dimly lit cedar room while we push through discomfort."
      ],
      aboutMiddles: [
        "Typical session: 20 minutes in the sauna (towels or 5-inch inseams only, keep it breathable), 3 minutes in the 39°F plunge where we lock eyes and breathe through the shock, then 40 minutes talking about our fathers.",
        "I even bought eucalyptus oil to splash on the rocks so the whole shed smells incredible. My neighbors keep peeking over the fence when 6 shirtless guys walk out into the steam, whatever, they're just jealous of our cortisol levels.",
        "We finish every session with raw honey, sea salt water, and a surprisingly tender hug."
      ],
      aboutDisclaimers: [
        "Zero sexual energy! Just pure Nordic male wellness. If we're rubbing ice cubes on our necks and moaning from the cold, that's vagus nerve stimulation bro.",
        "Totally straight guys optimizing our testosterone together in a small dark wooden room. Read a study!",
        "Strictly platonic heat-shock proteins. Bring your own flip-flops."
      ],
      meetLines: [
        "Open-minded dudes who aren't afraid of 200 degrees, tiny swim trunks, and asking each other 'how are you REALLY doing, man?'",
        "A couple of local guys who want to start a Thursday night Sweat & Plunge brotherhood.",
        "Someone who won't chicken out at minute two of the ice bath and likes holding eye contact to stay grounded."
      ],
      interests: {
        general: [
          "Contrast therapy", "cedar saunas", "breathwork", "5-inch athletic shorts",
          "electrolytes", "intense vulnerability", "ice bath eye contact", "eucalyptus steam",
          "morning sunlight viewing", "magnesium stacks", "red light panels", "barefoot grounding"
        ],
        music: [
          "Ambient spa drones", "Hans Zimmer", "Rufus Du Sol", "smooth 80s synth",
          "Tycho", "Bonobo", "Tame Impala", "Khruangbin", "lo-fi sauna beats", "Enya (unironically)"
        ],
        movies: [
          "The Northman", "Gladiator", "Top Gun Maverick", "Dune",
          "Interstellar", "The Revenant", "Free Solo", "Point Break", "Drive"
        ],
        tv: [
          "3-hour wellness podcasts on YouTube", "Limitless", "Planet Earth", "Chef's Table",
          "Vikings", "Shogun", "Succession", "The Bear"
        ],
        heroes: [
          "Wim Hof", "Marcus Aurelius", "my chiropractor Todd", "Seneca",
          "Laird Hamilton", "every Finnish grandpa in a towel", "David Goggins", "the guy who built my cedar barrel"
        ]
      },
      idealHangout: "3 rounds of hot-to-cold, followed by shirtless herbal tea on the deck."
    },
    {
      key: "cabin",
      label: "Cabin & Outdoors",
      handleWords: ["woods", "tent", "cabin", "angler", "hiker", "lumber", "camp", "trail"],
      occupations: ["Civil Engineer", "Park Maintenance Lead", "Arborist", "Field Technician", "Environmental Consultant"],
      moods: [
        "pitching a tent ⛺ (backcountry)",
        "chopping wood shirtless",
        "bundled up (needs body heat)",
        "casting my rod",
        "lost in the woods (emotionally)"
      ],
      headlines: [
        "Got a two-man tent and only one guy. Do the math.",
        "Looking for a rugged bro to split wood and keep warm in the Rockies.",
        "No Wi-Fi, no wives, just two guys sharing a sleeping pad under the stars.",
        "Who wants to get deep in the bush this weekend? (Backcountry hiking!)",
        "I have two kayaks or one tandem — dealer's choice, fella.",
        "Seeking a sturdy guy to zip our sleeping bags together if temps drop below 30 degrees.",
        "Nothing builds brotherhood like 4 days off-grid in a 44-inch-wide tent.",
        "Looking for a canoe partner who paddles hard and matches my rhythm.",
        "My family cabin has one working bunk bed and zero cell service. You in?",
        "Just a rugged guy wanting another rugged guy to admire my woodpile.",
        "Who's down to cast our rods in silence and share a thermos by the creek?",
        "Seeking a low-maintenance bro for shirtless log-splitting and campfire chili.",
        "Need a guy to share trail mix, body heat, and 18 miles of switchbacks.",
        "Let's get completely lost in the woods together — strictly outdoor survival.",
        "Looking for a buddy to pitch a tent with before sunset. Bring warm socks!",
        "Two guys, one remote cabin, a roaring fire, and zero small talk."
      ],
      hereFor: [
        "Camping, Tandem Kayaking, Cabin Weekends, Fishing",
        "Guys who know how to pitch a tent & share body heat",
        "Backcountry Buddies, Fire-Building, Friends"
      ],
      aboutIntros: [
        "Howdy brother. Nothing beats getting 40 miles off the grid with another capable guy, turning off our phones, and surviving off beef jerky and mutual respect.",
        "My buddies from college all 'prefer hotels now' so I'm on FindGuys.online looking for a real outdoorsman to share my 2-man ultralight tent with.",
        "Hey man — I spend every free weekend chasing trout, splitting firewood, and sitting around a campfire wishing I had a solid dude across from me to pass the flask to."
      ],
      aboutMiddles: [
        "Fair warning: my ultralight tent is VERY snug (44 inches wide), so you gotta be comfortable sleeping shoulder-to-shoulder if it dips below 30 degrees. Pure survival efficiency!",
        "I've got a family cabin up north with a wood stove, two bunk beds (one top bunk is broken so we might have to figure that out), and zero cell service.",
        "I love early morning fly fishing, chopping logs in flannel, and long quiet hikes where we only speak to point out a cool stick."
      ],
      aboutDisclaimers: [
        "Look, everybody makes the Brokeback Mountain joke when two guys rent a remote cabin for four days. We're literally just fishing and eating chili out of a can, relax!",
        "Strictly rugged outdoor fellowship! If we zip our sleeping bags together at 11,000 feet, that's basic Boy Scout hypothermia prevention.",
        "Nothing weird — just men returning to nature together."
      ],
      meetLines: [
        "A sturdy, low-maintenance guy who can carry half the gear, doesn't complain about bugs, and appreciates a warm campfire.",
        "Someone who wants to paddle hard all day and drink cheap whiskey out of tin mugs all night.",
        "A fishing buddy who won't tell anyone about my secret spot (or how much I cried when we saw that elk)."
      ],
      interests: {
        general: [
          "Backcountry camping", "tandem canoeing", "knot-tying", "whittling",
          "wool socks", "star-gazing", "splitting firewood shirtless", "fly fishing",
          "ultralight 2-man tents", "campfire chili", "identifying cool sticks", "portaging"
        ],
        music: [
          "Tyler Childers", "Creedence Clearwater Revival", "Eddie Vedder", "Acoustic Campfire",
          "Neil Young", "Gordon Lightfoot", "Sturgill Simpson", "John Prine", "Fleet Foxes", "Zach Bryan"
        ],
        movies: [
          "Jeremiah Johnson", "The Revenant", "Stand By Me", "A River Runs Through It",
          "Into the Wild", "The Edge", "Deliverance (just the canoeing part)", "Hunt for the Wilderpeople", "First Blood"
        ],
        tv: [
          "Alone", "Dual Survival", "MeatEater", "Survivorman",
          "Mountain Men", "Twin Peaks", "Northern Exposure", "Life Below Zero"
        ],
        heroes: [
          "Teddy Roosevelt", "Les Stroud", "Ron Swanson", "John Muir",
          "my Scout leader who taught me the bowline knot", "Steve Rinella", "Paul Bunyan", "Grizzly Adams"
        ]
      },
      idealHangout: "3 days in the woods, 1 small tent, 2 guys, zero small talk."
    },
    {
      key: "dad",
      label: "Suburban Dad / Hot Tub",
      handleWords: ["hottub", "patio", "lawn", "suburb", "chili", "dad", "deck", "recliner"],
      occupations: ["Senior Financial Analyst", "Regional Fleet Manager", "Dental Supply Sales", "Operations Director", "IT Systems Architect"],
      moods: [
        "soaking in the tub 🛁 (jets on high)",
        "mowing in New Balances",
        "lonely at Chili's",
        "waiting for a guy to text back",
        "cracking a cold one solo"
      ],
      headlines: [
        "Wife's at book club. Hot tub's at 103°. Any local guys free?",
        "Just looking for a guy to split a Bloomin' Onion and stare into the middle distance.",
        "My kids are at soccer and I bought a 24-pack for nobody. Come over bro.",
        "Seeking a dependable male friend to admire my freshly edged driveway.",
        "Honestly just want a guy to sit in my cedar hot tub and listen to Yacht Rock.",
        "8-person Jacuzzi, 1 lonely guy. Somebody come balance the water displacement.",
        "Wife told me to stop chatting up guys at Ace Hardware and get online.",
        "Looking for a bro to sit in folding chairs in my half-open garage till 11 PM.",
        "Who wants to grab a booth at Chili's and split appetizers like two normal men?",
        "Seeking a fellow suburban guy who appreciates good water pressure and cold beer.",
        "My basement kegerator is full and my social calendar is completely empty.",
        "Just want a solid buddy to nod silently at my lawn stripes with me.",
        "Looking for a guy who won't make it weird if we split a Costco rotisserie chicken.",
        "Hot tub jets are cranked, Michael McDonald is queued — where are the boys?",
        "Seeking a reliable Friday night patio pal to solve the world's problems.",
        "Totally straight suburban dad just missing the warmth of male banter."
      ],
      hereFor: [
        "Hot Tubbing, Patio Beers, Splitting Appetizers, Friends",
        "Suburban Guys Night, Lawn Talk, Emotional Support",
        "Someone to go to Costco with"
      ],
      aboutIntros: [
        "Hey there! I'm a regular suburban guy in my 30s who realized last month that I haven't had a male friend come over to my house since 2019.",
        "My wife literally handed me my laptop and said 'please go find guys online, you can't keep talking to the guy at Ace Hardware for 45 minutes.' So here I am!",
        "Just a friendly guy with an immaculate finished basement, an 8-person Jacuzzi that only ever has 1 person in it (me), and a deep need for male banter."
      ],
      aboutMiddles: [
        "I keep the hot tub at a crisp 102 degrees year-round, have a waterproof speaker loaded with Michael McDonald, and I make a killer margarita. Swim trunks optional? No wait — REQUIRED! Definitely required! Typo!! Haha.",
        "Ideal Friday: we walk around Home Depot for an hour, grab boneless wings at Applebee's, and then come back to my garage to sit in folding chairs with the door halfway up.",
        "I'm a great listener, I always keep the kegerator fresh, and I'll never judge you if you want to take your shoes off and put your feet up on my ottoman."
      ],
      aboutDisclaimers: [
        "Happily married! (Or amicably separated, depending on the week!) Totally straight, just desperately miss having a buddy to shoot the breeze with in a bubbling tub.",
        "Zero funny business — just two suburban men decompressing in warm water with a cold Michelob Ultra.",
        "Not a weird thing at all. Guys used to belong to Elks Lodges; now we have FindGuys.online."
      ],
      meetLines: [
        "A fellow suburban guy who appreciates good water pressure, knows his way around a weed-whacker, and won't bail at 7 PM.",
        "Someone who wants to split the Triple Dipper at Chili's without making it feel like a date (even if we sit in a booth).",
        "A guy who replies to texts with 'On my way, bringing ice.'",
        "A buddy who's down for a quickie after work (twilight 9 holes) and a hot soak after."
      ],
      interests: {
        general: [
          "Hot tub maintenance", "lawn striping", "Costco samples", "garage refrigerators",
          "WWII documentaries", "dad jokes", "edging the driveway", "pressure washing",
          "sitting in folding chairs", "thermostat vigilance", "checking the weather radar", "splitting appetizers"
        ],
        music: [
          "Michael McDonald", "Toto", "Bruce Springsteen", "Eagles", "Yacht Rock Radio",
          "Christopher Cross", "Fleetwood Mac", "Dire Straits", "Billy Joel", "Huey Lewis & The News"
        ],
        movies: [
          "Field of Dreams", "Master and Commander", "Shawshank Redemption", "Die Hard",
          "Apollo 13", "The Hunt for Red October", "Saving Private Ryan", "Moneyball", "Air Force One"
        ],
        tv: [
          "Band of Brothers", "Ted Lasso", "This Old House", "College Football",
          "Seinfeld reruns", "The Pacific", "Frazier", "Jeopardy!", "History Channel docs"
        ],
        heroes: [
          "My neighbor Gary before he moved to Florida", "Tom Hanks", "Bobby Flay", "Harrison Ford",
          "the guy at the hardware store who actually knows plumbing", "Phil Dunphy", "Ken Burns", "my dad's 1994 riding mower"
        ]
      },
      idealHangout: "90 minutes in the hot tub solving the world's problems over light beer."
    },
    {
      key: "recleague",
      label: "Rec League & Cornhole",
      handleWords: ["cornhole", "pickle", "balls", "softball", "grip", "stroke", "wingman", "league"],
      occupations: ["Commercial Real Estate", "Pharmaceutical Rep", "High School Asst Coach", "Recruiting Lead", "Beer Distributor Rep"],
      moods: [
        "tossing bags 🎯 (tight hole)",
        "gripping my shaft (golf)",
        "sweaty & competitive",
        "ready for doubles",
        "high-fiving aggressively",
        "willing to pitch or catch (slow-pitch)"
      ],
      headlines: [
        "Looking for a guy who knows how to handle balls — pickleball, softball, whatever.",
        "Need a cornhole partner who stays calm when the hole gets tight.",
        "I play hard, I play tight, and I slap butts after a good inning (pure sportsmanship).",
        "Seeking a reliable doubles partner who won't choke on the back 9.",
        "Show me your stroke! (Golf / bowling / rowing — open to all!)",
        "Looking for a guy with soft hands and quick wrist action for Tuesday league.",
        "Need a competitive bro who won't flinch when I coach his grip from behind.",
        "Seeking a doubles partner who loves sliding it cleanly into the hole.",
        "Two hours of sweaty court time followed by pitchers and aggressive high-fives.",
        "Looking for a guy with serious stamina who goes hard all 9 innings.",
        "My last golf buddy moved away — now I'm gripping my shaft alone at the range.",
        "Need a clutch teammate who loves a celebratory chest-bump in the parking lot.",
        "Looking for a guy who takes rec-league bonding way too seriously.",
        "Come get drenched on the pickleball court — extra paddles & sliding shorts here.",
        "Seeking a steady bro for Saturday scrambles, darts, and firm rear-end pats.",
        "Pure athleticism, zero drama — let's dominate doubles and hug it out after."
      ],
      hereFor: [
        "Cornhole, Pickleball, Co-Ed-Free Softball, Beers After",
        "Doubles Partner, Golf Foursome, Firm Slaps on the Back",
        "Competitive Male Bonding"
      ],
      aboutIntros: [
        "What's good fellas! Captain of two Tuesday night cornhole teams, a Thursday softball squad, and a Sunday morning pickleball crew — and we ALWAYS need another athletic guy.",
        "If you think rec league sports are 'just for fun,' move along. I'm looking for a locked-in guy who wants to sweat, dominate, and scream 'LET'S GO BABY' inches from my face.",
        "Hey bro! Just moved to the area and my biggest priority is finding a solid doubles partner with great wrist action and stamina."
      ],
      aboutMiddles: [
        "I love a guy who takes a firm grip, follows through cleanly, and isn't shy about a celebratory chest-bump or a quick pat on the rear after we sink a 4-bagger.",
        "After games we hit the dive bar down the street for pitchers of Miller High Life, darts, and passionately breaking down every play like we're in the MLB.",
        "I've got extra paddles, extra gloves, and an extra pair of sliding shorts if you forget yours."
      ],
      aboutDisclaimers: [
        "Before anyone gets the wrong idea: 'I love a guy who slides hard into my hole' is literally cornhole terminology. Look up ACL rules!",
        "100% competitive straight bro energy. The locker-room towel snaps are purely about team chemistry.",
        "Strictly sports and cold pitchers! (Though I will hype up your calves in shorts, credit where credit's due.)"
      ],
      meetLines: [
        "A competitive guy with good hand-eye coordination, solid stamina, and zero ego when I coach his grip from behind.",
        "Anyone who wants to play 18 holes at 7 AM, drink 6 beers by hole 11, and hug it out in the parking lot.",
        "A reliable Tuesday night cornhole partner who actually shows up."
      ],
      interests: {
        general: [
          "Cornhole", "pickleball", "slow-pitch softball", "golf scrambles",
          "darts", "fantasy sports", "aggressive high-fives", "batting cages",
          "parking lot tailgates", "comparing golf swings", "bowling leagues", "celebratory chest bumps"
        ],
        music: [
          "AC/DC", "Metallica", "Morgan Wallen", "90s Hip Hop", "Jock Jams",
          "Queen", "Beastie Boys", "Sublime", "Luke Combs", "Thin Lizzy"
        ],
        movies: [
          "Dodgeball", "Happy Gilmore", "Major League", "The Sandlot", "Remember the Titans",
          "Tin Cup", "Caddyshack", "Miracle", "Slap Shot", "Talladega Nights"
        ],
        tv: [
          "ESPN RedZone", "SportsCenter", "Pat McAfee", "Cornhole Nationals",
          "30 for 30", "Hard Knocks", "Formula 1: Drive to Survive", "Inside the NBA"
        ],
        heroes: [
          "Ken Griffey Jr.", "Bo Jackson", "my intramural flag football QB from 2008",
          "John Daly", "Charles Barkley", "Happy Gilmore", "the ref who never calls strikes", "Michael Jordan"
        ]
      },
      idealHangout: "3 sets of sweaty doubles followed by wings and over-analyzing our form."
    },
    {
      key: "diy",
      label: "DIY & Heavy Lifting",
      handleWords: ["caulk", "hardwood", "deck", "stud", "handy", "wrench", "lumber", "drill"],
      occupations: ["General Contractor", "Electrician", "Auto Shop Foreman", "CNC Machinist", "Weekend Woodworker / CPA"],
      moods: [
        "laying hardwood 🪵 (living room)",
        "looking for a stud (wall)",
        "greasy & satisfied",
        "caulking the shower",
        "needs a strong pair of hands",
        "lubed up & ready (garage tracks)"
      ],
      headlines: [
        "Need a strong guy to help me lay some hardwood in my bedroom this Saturday.",
        "Got a heavy oak dresser and a tight stairwell. Who's free?",
        "Looking for a handy dude who knows how to handle a stud finder and a hot glue gun.",
        "Beer & pizza for any sturdy guy who wants to come over and help me mount something.",
        "Two guys, one garage, 14 hours of sanding and staining. Let's get dusty.",
        "Seeking a burly bro to pound nails and dig post holes with me all weekend.",
        "Need a dependable pair of hands to help me caulk the master shower.",
        "Nothing bonds two men faster than getting pinned under a sleeper sofa together.",
        "Looking for a guy who can hold my flashlight steady in tight crawl spaces.",
        "Got 400 sq ft of tongue-and-groove waiting in my bedroom — bring knee pads!",
        "Seeking a handy buddy to help me lubricate my tracks and tune the garage door.",
        "Who's down to turn thick hardwood shafts on my lathe Saturday afternoon?",
        "You help me build my deck, I'll help you haul your heavy load. Guy code.",
        "Looking for a fellow wrench-turner to get greasy with under my truck.",
        "Need a sturdy guy with a pickup who isn't afraid of tight hallways.",
        "Come over, build a shelf with me, and let's stare at it with our hands on our hips."
      ],
      hereFor: [
        "Weekend Projects, Moving Furniture, Tool Borrowing, Friends",
        "Guys who know how to hold a flashlight steady",
        "Garage Tinkering, Deck Building, Cold Beers"
      ],
      aboutIntros: [
        "Hey man! I've got a 3-car garage full of DeWalt tools and a growing list of two-man projects that I physically cannot finish by myself.",
        "Nothing builds a lifelong male bond faster than getting pinned together under a 250-pound sleeper sofa while both of you are drenched in sweat.",
        "I'm a hands-on guy who would way rather spend Saturday pouring concrete, rebuilding a carburetor, or caulking a tub with a buddy than sitting at some fancy brunch."
      ],
      aboutMiddles: [
        "Current projects I need a good man for: mounting my 75-inch TV in the master bedroom, laying tongue-and-groove hardwood, and helping me lubricate my garage door tracks.",
        "You help me build my deck, I'll help you dig your post holes. That's the guy code. Plus I always buy the good pizza and keep ice-cold Coors Banquet in the shop fridge.",
        "I'm also huge into woodworking — turning thick hardwood shafts on my lathe (for custom table legs and baseball bats, get your mind out of the gutter)."
      ],
      aboutDisclaimers: [
        "Every time I ask for 'a burly guy to come over and pound nails with me' somebody smirks. It's framing, man! Honest American carpentry!",
        "Strictly blue-collar camaraderie. If we're grunting together on our knees in my hallway, it's because the baseboards aren't flush.",
        "No weird stuff — just guys, power tools, and mutual admiration for a clean miter joint."
      ],
      meetLines: [
        "A capable guy with a pickup truck (bonus!) or at least two working hands and a willingness to lift from the knees.",
        "Someone who won't judge my cable management and wants to drink 4 beers admiring a freshly built shelf.",
        "Any dude who owns a torque wrench and knows the joy of saying 'that's not going anywhere.'",
        "A sturdy guy willing to come finish inside my basement this weekend (drywall & trim!)."
      ],
      interests: {
        general: [
          "Woodworking", "deck building", "wrenching on trucks", "helping buddies move",
          "browsing Harbor Freight", "clean caulk lines", "miter joints", "ratchet straps",
          "sanding hardwood", "organizing pegboards", "holding a flashlight steady", "pouring concrete"
        ],
        music: [
          "Bob Seger", "Tom Petty", "CCR", "Johnny Cash", "Garage Classic Rock",
          "ZZ Top", "Stevie Ray Vaughan", "Lynyrd Skynyrd", "The Rolling Stones", "Bruce Springsteen"
        ],
        movies: [
          "Gran Torino", "Ford v Ferrari", "Die Hard", "Cool Hand Luke",
          "No Country for Old Men", "The Blues Brothers", "Fury", "Bullitt", "The Martian (pure problem solving)"
        ],
        tv: [
          "This Old House", "Roadkill", "Forged in Fire", "Home Improvement",
          "MythBusters", "Dirty Jobs", "How It's Made", "Top Gear (original trio)"
        ],
        heroes: [
          "Norm Abram", "my grandfather's 1978 Craftsman socket set", "Bob Vila", "Tim the Tool Man Taylor",
          "Nick Offerman", "the guy who invented WD-40", "Mike Rowe", "Carroll Shelby"
        ]
      },
      idealHangout: "6 hours of building something sturdy, then staring at it with our hands on our hips."
    },
    {
      key: "craftbrew",
      label: "Craft Brew & Basement",
      handleWords: ["hops", "stout", "vinyl", "basement", "frothy", "ipa", "barley", "brew"],
      occupations: ["UX Designer", "Brewery Taproom Lead", "Graphic Designer", "Data Analyst", "High School History Teacher"],
      moods: [
        "frothy 🍺 (tasting notes)",
        "spinning vinyl in the dark",
        "sampling thick stouts",
        "fermenting in my basement",
        "curious about your palate"
      ],
      headlines: [
        "Come down to my dimly lit basement and sample my frothy homemade nut brown.",
        "Looking for a sensitive guy to explore thick stouts and rare vinyl with.",
        "Just want a dude to sit on my leather couch, sip barrel-aged barleywine, and really listen.",
        "No light beer — I want a man who appreciates mouthfeel and creamy head.",
        "Hosting an intimate 4-guy bottle share Friday night. Candles optional (for ambiance).",
        "Seeking a bearded bro to split a flight of sours and talk about 90s indie rock.",
        "My basement has warm Edison bulbs, 400 records, and room for two on the loveseat.",
        "Looking for a cultured guy who won't judge me for serving artisanal brie.",
        "Just kegged a velvety chocolate stout — come tell me how smooth it goes down.",
        "Seeking a chill guy for 4-hour Euro board games and lingering nutty finishes.",
        "Tired of loud sports bars — let's whisper tasting notes over 180g jazz vinyl.",
        "Looking for a bottle-share buddy who brings something dark, thick, and boozy.",
        "Come judge my homebrew's aroma and head retention in a cozy basement.",
        "Two bearded guys, one charcuterie board, zero judgment. Pure craft camaraderie.",
        "Seeking a thoughtful bro for Saturday taproom crawls and pour-over coffee.",
        "Looking for a guy whose eyes light up when he takes his first sip of my creation."
      ],
      hereFor: [
        "Bottle Shares, Homebrewing, Vinyl Listening, Deep Talks",
        "Guys who appreciate mouthfeel, aroma, and good lighting",
        "Taproom Crawls, Board Games, Friends"
      ],
      aboutIntros: [
        "Hey fellas. I'm a bearded guy with a meticulously curated basement bar, 400 vinyl records, and zero friends who appreciate a properly poured imperial stout.",
        "Tired of loud sports bars where you can't even hear another man's thoughts. I'm looking for a chill guy to come over, try my latest hazy IPA, and talk about 90s indie rock.",
        "Welcome to my page! I homebrew in small batches and honestly my favorite part of the hobby is watching another guy's eyes light up when he takes his first sip of my creation."
      ],
      aboutMiddles: [
        "I'm big on mouthfeel, creamy head retention, and lingering nutty finishes. Last month I brewed a double-chocolate oatmeal cream stout that made my neighbor Craig whisper 'oh man, that's smooth.'",
        "My basement has warm Edison bulbs, a vintage turntable, a wood-burning fireplace, and a killer charcuterie board setup (yes, guys can eat brie together, grow up).",
        "Also really into heavy Euro board games (Wingspan, Catan, Terraforming Mars) if you're looking for a cozy 4-hour indoor hangout."
      ],
      aboutDisclaimers: [
        "Look, I know 'come into my dimly lit basement and judge the mouthfeel of my creamy nut brown' sounds insane. It's BJCP beer judging terminology!!",
        "Strictly platonic craft beverage appreciation! Two bearded guys splitting a flight of sours is completely normal.",
        "Not a date! Just two cultured men enjoying fermented grains and warm analog audio."
      ],
      meetLines: [
        "An easygoing guy who knows the difference between a West Coast IPA and a Hazy, and brings a cool bottle to share.",
        "Someone who wants to nerd out over hi-fi speakers, board games, and artisanal cheeses without making it weird.",
        "A fellow Untappd addict who's down for Saturday afternoon taproom crawls."
      ],
      interests: {
        general: [
          "Homebrewing", "vinyl records", "mouthfeel", "charcuterie boards",
          "Euro board games", "pour-over coffee", "beard oil", "bottle shares",
          "hi-fi tube amps", "taproom flights", "sourdough starters", "Edison bulbs"
        ],
        music: [
          "Radiohead", "The National", "Wilco", "Fleet Foxes", "Talking Heads",
          "Jazz Vinyl", "Bon Iver", "Arcade Fire", "Vampire Weekend", "Khruangbin"
        ],
        movies: [
          "The Big Lebowski", "High Fidelity", "Sideways", "The Grand Budapest Hotel",
          "Almost Famous", "Lost in Translation", "Oceans Eleven", "Knives Out", "Inside Llewyn Davis"
        ],
        tv: [
          "Severance", "The Bear", "Portlandia", "Twin Peaks",
          "Mad Men", "Fargo", "Succession", "Anthony Bourdain: No Reservations"
        ],
        heroes: [
          "Anthony Bourdain", "Steve Albini", "the guy who runs my local bottle shop",
          "The Dude", "James Hoffmann", "Wes Anderson", "Jiro Ono", "my sourdough starter 'Bready Mercury'"
        ]
      },
      idealHangout: "4-beer tasting flight in the basement while spinning Rumours on 180g vinyl."
    },
    {
      key: "emo",
      label: "2006 Sensitive Bro",
      handleWords: ["xX_rawr", "emo", "civic", "tears", "acoustic", "heart", "scene", "broken"],
      occupations: ["Barista / Freelance Photographer", "Help Desk Tier 2", "Record Store Clerk", "Guitar Center Associate", "Print Shop Tech"],
      moods: [
        "in my feels 🖤 (listening to Brand New)",
        "rawr xD (platonically)",
        "staring at the ceiling",
        "craving late-night Denny's",
        "emotional & looking for a hug"
      ],
      headlines: [
        "xX_just a guy looking for another guy to cry to Dashboard Confessional with_Xx",
        "Need a bro to sit in my 2004 Honda Civic at 1 AM and talk about our exes.",
        "Looking for my Top 8!! Real men hug for at least 6 seconds.",
        "Looking for my heterosexual life-mate to drive around with the windows down.",
        "Put me in ur Top 8 and I'll burn u a mix CD of songs that remind me of our brotherhood.",
        "Seeking a sensitive bro to split 2 AM pancakes at Denny's and share our trauma.",
        "Let's sit on the hood of my car in an empty mall lot and scream Blink-182.",
        "Looking for a real one who won't judge me for getting misty-eyed during Scrubs.",
        "My acoustic guitar and I just need a loyal guy to harmonize with at midnight.",
        "Who's down for thrift-shopping vintage band tees and holding a 7-second bro-hug?",
        "Society says guys can't be vulnerable. Prove 'em wrong and add me to ur Top 8.",
        "Looking for a concert buddy to lock arms with during the bridge to Mr. Brightside.",
        "Just a nostalgic 30-something dude missing the intensity of 2006 male friendship.",
        "Seeking a bro who texts back fast and takes Top 8 rankings personally.",
        "Let's drive nowhere for 2 hours listening to Taking Back Sunday — strictly bros.",
        "Rawr means 'I deeply respect you as a platonic fellow man' in dinosaur."
      ],
      hereFor: [
        "Late Night Drives, Denny's at 2 AM, Deep Talks, Top 8",
        "Sensitive Guys, Concert Buddies, Acoustic Jamming",
        "Mutual Hype, Emotional Connection (Strictly Bros)"
      ],
      aboutIntros: [
        "hEy MaN... thx 4 stopping by my profile!! tbh I never really grew out of 2006 and I just miss having a best friend to sit on the hood of my car with while we stare at the mall parking lot.",
        "Society tells guys we aren't supposed to have feelings. Screw that. I'm looking for a dude who isn't afraid to admit he's lonely, split some mozzarella sticks at 1 AM, and listen to Taking Back Sunday.",
        "What's up! I play acoustic guitar, write slightly dramatic lyrics about how hard it is to make friends at 31, and desperately need a concert buddy."
      ],
      aboutMiddles: [
        "I still wear Vans, still have a slight side-part, and still believe the peak of male friendship is driving nowhere for 2 hours screaming the bridge to 'Cute Without The E' at each other.",
        "If we become close friends I WILL put you at #2 in my Top 8 (right behind Dave) and leave you overly heartfelt comments on your wall every week.",
        "Huge into late-night coffee runs, thrift shopping for vintage band tees, and just hanging out in silence while we both play Nintendo Switch."
      ],
      aboutDisclaimers: [
        "To be clear: when I say 'I want a guy to hold me together when the chorus hits,' I mean METAPHORICALLY (and maybe a quick side-hug).",
        "100% straight, just deeply nostalgic and emotionally open! Don't make it weird unless you're weird in a cool 2006 way.",
        "Strictly platonic soul-brothers!! Rawr means 'I respect you as a fellow man' in dinosaur."
      ],
      meetLines: [
        "A real one who still remembers all the words to 'Mr. Brightside' and won't judge me for getting misty-eyed during Scrubs.",
        "Someone who wants to go to emo night, split a Grand Slam at Denny's, and actually text back.",
        "A guy who takes his Top 8 seriously and appreciates a good burned CD."
      ],
      interests: {
        general: [
          "Late night drives", "acoustic guitar", "thrift stores", "Denny's pancakes",
          "worn-out Vans", "Top 8 politics", "burning mix CDs", "hoodie weather",
          "parking lot deep talks", "nostalgic concerts", "emo nights", "long bro-hugs"
        ],
        music: [
          "Dashboard Confessional", "Blink-182", "Taking Back Sunday", "Fall Out Boy",
          "My Chemical Romance", "Jimmy Eat World", "Brand New", "Death Cab for Cutie", "The Killers", "Sum 41"
        ],
        movies: [
          "Donnie Darko", "Garden State", "Eternal Sunshine", "Superbad",
          "Scott Pilgrim", "500 Days of Summer", "Perks of Being a Wallflower", "School of Rock", "Anchorman"
        ],
        tv: [
          "Scrubs", "The OC", "Freaks and Geeks", "One Tree Hill (don't tell anyone)",
          "How I Met Your Mother", "Smallville", "Community", "The Office"
        ],
        heroes: [
          "Chris Carrabba", "Mark Hoppus", "JD & Turk (ultimate straight guy friendship goals)",
          "Tom DeLonge", "Gerard Way", "Seth Cohen", "my best friend from 2006 before he moved", "Dave Grohl"
        ]
      },
      idealHangout: "Midnight drive in the Civic, screaming 2005 pop-punk, then splitting fries at a 24-hour diner."
    },
    {
      key: "lan",
      label: "LAN Party & Couch Co-Op",
      handleWords: ["halo2", "coop", "futon", "dorito", "gamer", "lan", "joystick", "splitscreen"],
      occupations: ["QA Automation Engineer", "Network Admin", "Junior Full-Stack Dev", "GIS Analyst", "Best Buy Geek Squad Alum"],
      moods: [
        "craving couch co-op 🎮 (bring your stick)",
        "fueled by Mountain Dew",
        "looking for a Player 2",
        "tucked in on the futon",
        "ready for an all-nighter"
      ],
      headlines: [
        "Looking for a guy to stay over till 4 AM, share one blanket on the futon, and play Halo 2.",
        "Need a reliable Player 2 who knows how to handle a joystick under pressure.",
        "My basement smells like cool ranch and nostalgia. Come pull an all-nighter with me bro.",
        "Online matchmaking is soulless — I want a real guy sitting inches from me on my sectional.",
        "Seeking 3 sturdy guys for a sweaty Friday night Smash Bros session.",
        "Got two gaming PCs side-by-side so our elbows touch while we raid. Pure immersion.",
        "Looking for a local bro to bring his rig over and heat my basement up to 82 degrees.",
        "One oversized fleece blanket, 4 WaveBird controllers, zero girlfriends. Let's game.",
        "Need a loyal co-op partner who'll watch my back at 3 AM (strictly Legendary Halo).",
        "Come crash on my air mattress after Mario Kart — I make elite pancakes at 8 AM.",
        "Seeking a guy who doesn't screen-peek and respects No-Oddjob GoldenEye rules.",
        "Adult male sleepovers are totally normal when there's an Ethernet switch involved.",
        "Looking for a bro to grind an 8-hour split-screen campaign and share pizza rolls.",
        "My CRT TV weighs 75 pounds — need a strong guy to help carry it and stay all night.",
        "Seeking a Player 2 with quick thumbs, good vibes, and zero rage-quitting.",
        "Just a basement gamer longing for shoulder-to-shoulder couch co-op brotherhood."
      ],
      hereFor: [
        "Couch Co-Op, LAN Parties, Sleepovers (Adult), Friends",
        "Guys who don't screen-peek & bring their own controller",
        "All-Nighters, Pizza Rolls, Retro Gaming"
      ],
      aboutIntros: [
        "Yo! Online gaming ruined male friendship. Remember carrying a 60-pound CRT TV into your buddy's basement, ordering 4 Little Caesars pizzas, and staying up till dawn? I'm bringing that back.",
        "Just a guy with a modded GameCube, four WaveBird controllers, a massive plush futon, and nobody to sit next to me on it.",
        "Hey bro! Looking for local guys who want to bring their rigs over, get the room up to a cozy 82 degrees from our GPUs, and grind co-op campaigns till we pass out."
      ],
      aboutMiddles: [
        "I have a full retro setup (N64, Xbox, GameCube, PS2) plus two gaming PCs side-by-side so our elbows practically touch while we raid. It's all about that tactile brotherhood.",
        "Fair warning: my basement gets chilly at 2 AM and I only have one oversized Kirkland fleece throw blanket, so we might be sharing blanket duty during cutscenes.",
        "I stock Baja Blast, Totino's Pizza Rolls, and extra USB-C cables. All you gotta bring is good vibes and quick thumbs."
      ],
      aboutDisclaimers: [
        "Before anyone makes a joke about 'adult male sleepovers on a futon' — it's called a LAN PARTY, bro! Look up 2004! Completely straight!",
        "Zero romance, maximum frame rate. If I whisper 'watch my back, I'm going in' at 3 AM, we're literally playing Halo.",
        "Strictly platonic couch co-op! (Yes, I will make us pancakes in the morning if you crash on the air mattress.)"
      ],
      meetLines: [
        "A chill local gamer who actually wants to leave his house, sit on a real couch, and trash-talk face-to-face.",
        "Someone who respects the sanctity of GoldenEye No-Oddjob rules and won't get greasy cheese dust on my good controller.",
        "A loyal Player 2 who's down for a full Legendary Halo campaign run in one sitting."
      ],
      interests: {
        general: [
          "LAN parties", "CRT TVs", "mechanical keyboards", "couch co-op",
          "pizza rolls", "3 AM deep lore talks", "modded GameCubes", "custom PC builds",
          "split-screen Halo", "retro speedruns", "Baja Blast", "cable management"
        ],
        music: [
          "Halo 2 Soundtrack", "Daft Punk", "Gorillaz", "Linkin Park", "Synthwave",
          "The Prodigy", "Kavinsky", "System of a Down", "Weezer", "Final Fantasy OSTs"
        ],
        movies: [
          "The Matrix", "Lord of the Rings Extended (all 3 in a row)", "Starship Troopers", "Grandma's Boy",
          "Blade Runner 2049", "Tron Legacy", "Pacific Rim", "Shaun of the Dead", "Ready Player One"
        ],
        tv: [
          "Arrested Development", "It's Always Sunny", "Red vs Blue", "Rick & Morty",
          "Silicon Valley", "Futurama", "Firefly", "Arcane", "Cowboy Bebop"
        ],
        heroes: [
          "Master Chief", "Gabe Newell", "that guy who got duct-taped to the ceiling at a 2003 LAN party",
          "Shigeru Miyamoto", "John Carmack", "Commander Shepard", "my co-op buddy who never screen-peeks", "Keanu Reeves"
        ]
      },
      idealHangout: "8 hours of Halo 2 split-screen, 2 boxes of pizza rolls, crashing on the couch by 4:30 AM."
    }
  ];

  // Shared cross-archetype interest pools for procedural variety
  const SHARED_INTERESTS = {
    general: [
      "firm handshakes", "cold beers", "road trips", "wing night", "trivia night",
      "bonfires", "patio hangs", "good steaks", "thrift hunting", "dog parks",
      "bowling", "classic cars", "garage hangs", "splitting nachos"
    ],
    music: [
      "Foo Fighters", "Queen", "Red Hot Chili Peppers", "Pearl Jam",
      "Green Day", "Fleetwood Mac", "AC/DC", "The Killers", "Johnny Cash", "Classic Rock"
    ],
    movies: [
      "I Love You Man", "Step Brothers", "Superbad", "Dumb and Dumber",
      "Jurassic Park", "The Dark Knight", "Fight Club", "Good Will Hunting", "Tommy Boy"
    ],
    tv: [
      "Breaking Bad", "The Sopranos", "Parks and Recreation", "The Office",
      "Brooklyn Nine-Nine", "Better Call Saul", "Seinfeld", "Chernobyl"
    ],
    heroes: [
      "My dad", "Dave from FindGuys.online", "every guy who brings extra ice",
      "Keanu Reeves", "Danny DeVito", "Steve Irwin", "Mr. Rogers", "guys who help you move without complaining"
    ]
  };

  // Extra Canadian-specific interest items mixed into Canadian profiles only
  const CA_SHARED_INTERESTS = {
    general: [
      "pond hockey", "cottage weekends", "curling bonspiels", "snowblowing the driveway",
      "Timbits runs", "shinny at 7 AM", "dock beers", "canoe portaging"
    ],
    music: [
      "The Tragically Hip", "Rush", "Bryan Adams", "Barenaked Ladies",
      "Arkells", "Billy Talent", "Our Lady Peace", "Sloan"
    ],
    movies: [
      "Goon", "Strange Brew", "Slap Shot", "Scott Pilgrim vs. the World", "FUBAR"
    ],
    tv: [
      "Letterkenny", "Trailer Park Boys", "Corner Gas", "Shoresy",
      "Hockey Night in Canada", "The Red Green Show", "Schitt's Creek"
    ],
    heroes: [
      "Gord Downie", "Terry Fox", "Red Green", "Wayne Gretzky",
      "Don Cherry's tailor", "John Candy", "the guy who shovels my end of the driveway"
    ]
  };

  // Dedicated Founder Comment Pool — used ONLY when Dave (Founder, id "0") leaves a comment!
  const DAVE_COMMENTS = [
    "Hey man! Dave here (Founder). Thanks for keeping me in your extended network — hope you're meeting some solid guys on here!",
    "Yo bro!! Just popping by your page to say welcome to FindGuys.online. Remember: firm handshake, strong eye contact, nothing weird.",
    "Great profile song pick man!! Almost blew out my basement speakers testing your page just now lol.",
    "Thanks for being part of the brotherhood! If your wife asks about FindGuys.online just tell her Dave says hi and it's strictly platonic.",
    "Solid bio bro!! You're exactly the kind of dependable adult guy I built this website for.",
    "Hey fella! Just checking in from HQ (my finished basement) — let me know if you spot any bugs or need a spotter this weekend.",
    "A++ profile pic man!! Love seeing regular guys actually putting themselves out there to make real friends.",
    "Please don't delete me from your Top 8 bro!! Tom from MySpace warned me how much it hurts when guys drop you to #9.",
    "Just saw you joined FindGuys.online — welcome aboard king!! Check out the Events tab, the boys are putting on some wild hangouts this month.",
    "Hey man, Dave here! Appreciate you helping grow the most strictly platonic male friendship network on the internet.",
    "Bro your Interests section goes SO hard. We definitely need to grab a cold one and talk lawn mowers sometime.",
    "Checking in on my favorite members!! Hope you found a sturdy buddy to help you move furniture or split appetizers with.",
    "Yo!! Server's running a little hot in my basement today because so many guys are linking up — love to see it brother!!",
    "Top-tier guy energy on this page!! Hit up the Bulletins board if you're ever looking for a last-minute cornhole or sauna crew.",
    "Hey bro! Just wanted to leave some founder love on your wall. Making male friends after 25 is tough, proud of you for showing up!",
    "Man, reading your About Me makes me genuinely stoked I bought this domain. Keep being a real one!! — Dave",
    "Official Founder Seal of Approval 🏆!! Firm grip, solid vibe, 100% Top 8 material.",
    "Hey dude! Thanks for signing up — if you ever host a guys-only event on the calendar I'll try to swing by with a folding chair!",
    "Just checked out your page bro — love the energy! Always great seeing sturdy men ready to pitch in and get their hands dirty.",
    "Welcome to FindGuys.online man! Hope you find a reliable buddy who can handle a tight squeeze (moving couches, obviously)."
  ];

  // Universal Comments (safe for both US & Canadian guys — 58 templates)
  const COMMON_COMMENTS = [
    "thx 4 the add bro!! still sore from our stretching session Tuesday lol",
    "yo thanks for helping me move my bed frame last night, you really know how to work a tight hallway!!",
    "BUMPING U TO MY TOP 8!! best meat rub in the region hands down",
    "hey man saw u checked out my profile... don't be shy hit me up!! need a cornhole partner",
    "great grip on the back 9 yesterday, call me",
    "DUDE ur brisket was so tender I literally texted my dad about it. let's do it again soon",
    "thx 4 spotting me today man!! felt super safe with u right behind me. no weird stuff just gains 💪",
    "yo u left ur 5-inch shorts by my hot tub again lol. come grab em whenever, jets are on!!",
    "HAPPY NEW YEAR BRO!! here's to another year of strictly platonic male camaraderie!!",
    "still thinking about that deep convo we had in the cedar sauna. u really opened me up man",
    "thx for the add!! ur profile song goes SO hard, had me tearing up in my Honda Civic",
    "hey man my wife asked who I've been messaging on FindGuys.online, I told her we're just sharing a 2-man tent next weekend and she went really quiet lol",
    "A++ handshake yesterday!! firm, dry, held eye contact. instant Top 8 material",
    "dude u didn't have to tuck me in on the futon after Halo 2 but honestly I slept like a baby. real bro right here",
    "SIGN MY GUESTBOOK!! wait wrong site lol. anyway let's hit the pickleball court and get sweaty soon",
    "yo thanks for letting me sample ur creamy nut brown in the basement!! 10/10 mouthfeel",
    "just stopping by to show some bro-love!! keep grinding king, see u at the Shirtless Football mixer",
    "bro ur squat depth was INSANE yesterday. I'm proud of u man (platonically)",
    "hey man u forgot ur Biofreeze in my gym bag! I'll rub it on ur shoulders before Thursday lifts",
    "yo let me know if u still need a strong pair of hands in the bedroom (for that oak armoire!!)",
    "dude that tandem kayak ride at sunset was lowkey magical. we really paddled in sync bro",
    "just wanted to say ur forearm vascularity is looking crazy lately!! keep eating that protein king",
    "hey man thanks for letting me borrow ur stud finder, it kept beeping whenever I walked past u lol (classic dad joke!!)",
    "bro u still got that extra sleeping bag? forecast is freezing and I don't mind sharing tent heat if we gotta",
    "WHOA didn't expect u to bring homemade jalapeno sausages to the garage!! couldn't stop putting em in my mouth",
    "thx 4 the add!! anybody who listens to Steely Dan in a hot tub is alright by me",
    "yo sorry I hugged u for like 9 seconds in the Costco parking lot, I just really missed having a bro to split rotisserie chickens with",
    "need a 4th for Saturday golf!! fair warning I'm gonna stand right behind u and fix ur swing plane",
    "man u really came through with the jumper cables at 11pm!! true brotherhood right here",
    "still laughing about how sweaty we got assembling that IKEA wardrobe in ur bedroom. beers on me next time!!",
    "UR IN MY TOP 8 NOW!! don't make me regret it like Greg did when he skipped Wing Night",
    "thanks for letting me crash on the sectional after the LAN party! pancakes at 8am were elite",
    "dude ur cold plunge technique is insane, locking eyes for 3 full minutes really got me through the shock",
    "hey man u left ur flannel and ur lucky koozie by my smoker! swing by tonight and grab a cold one",
    "never thought I'd meet a guy online who actually knows how to lay tongue-and-groove hardwood cleanly. respect!!",
    "bro ur throw-in at cornhole last night slid RIGHT into the hole, crowd went nuts",
    "just bumped u above my cousin in my Top 8. u earned it with that dry rub recipe",
    "hey fella!! we still on for Bro-Ga Sunday? my hamstrings are super tight and I need a firm push on my lower back",
    "DUDE the acoustic Creed cover on ur profile just gave me goosebumps!! 10/10 vibes",
    "thx for helping me wrestle that 75-inch TV onto the bedroom wall mount! we make a solid team",
    "yo my buddies keep teasing me about being on FindGuys.online until I show em pics of the brisket we smoked together",
    "great meeting u at the Top Gun volleyball mixer!! that coconut sunscreen really popped under the gym lights",
    "bro if u ever need a spotter at 5:30am I'm literally 12 minutes away. no bar left behind!!",
    "yo u crushed that 180g Fleetwood Mac vinyl session in the basement. warm lighting + thick stouts = perfection",
    "still thinking about how clean that miter joint was on ur new deck railing. absolute artisan bro",
    "hey man thanks for holding my flashlight steady under the sink for 45 mins without complaining once!!",
    "Hype me back!! just two straight guys boosting each other's profiles on a Tuesday night!!",
    "bro u gotta try my new double-dry-hopped IPA next weekend, crazy creamy head on this batch",
    "not to get sentimental on ur wall man but finding a reliable doubles partner in ur 30s is genuinely life-changing",
    "bro I swear u put something magical in that eucalyptus sauna steam, I slept 10 hours straight",
    "thx for the add!! let's grab a pitcher of domestic light beer and argue about 90s action movies soon",
    "yo saw u RSVP'd to the 2-Man Tent Stargazing Mixer!! dibs on being ur tent buddy, I don't snore (much)",
    "man u really know how to handle a heavy load!! (talking about the gravel we shoveled for ur patio obviously!!)",
    "A+ vibes at the basement board game night! next time we're playing Terraforming Mars till 3am",
    "hey bro sorry I didn't text back faster, was elbow-deep in a pork shoulder since 4am",
    "thanks for the firm pat on the back after I sank that 20-foot putt!! pure sportsmanship",
    "yo u left ur Theragun at my place after leg day! I'll bring it to Thursday sauna so we can work out each other's knots",
    "WELCOME TO MY TOP 8 BROTHER!! remember: firm handshake, strong eye contact, cold beers!!",
    "yo thanks for coming over to finish inside my basement!! that drywall looks crazy smooth now",
    "bro u really know how to choke up on a thick piece of wood!! best batting cage session all year",
    "hey man still down for a quickie after work? (twilight 9 holes before dark!!)",
    "dude ur endurance last night was unreal, most guys tap out after 2 hours on the wrestling mat",
    "thx 4 letting me borrow ur caulk gun!! squeezed out the cleanest white bead in my shower",
    "bro u handled two footlongs at the Costco food court without even flinching, pure respect",
    "man u really pounded those 6-inch nails straight into my cedar deck, absolute unit",
    "still sore from letting u coach my stroke from behind at the driving range!! call me",
    "hey bro thx for helping me grease my rear differential in the garage!! messy job but totally worth it",
    "yo bring extra lube Saturday!! (my garage door tracks are squeaking like crazy)",
    "can't believe how fast we blew through a 12-pack in ur hot tub! let's get naked—WAIT NO, let's get NACHOS next time!! stupid autocorrect lol",
    "bro u went SO deep on those squats today I almost lost my balance spotting u from behind",
    "hey fella!! need a versatile guy who can pitch AND catch for Thursday night slow-pitch, hit me up",
    "yo thanks for tucking in right behind me to block the wind on the tandem bike!! saved my legs"
  ];

  // US-Only Comments (shown ONLY on United States profiles — 14 templates)
  const US_COMMENTS = [
    "sorry i missed sauna night, wife made me go to Target. next week i'm all yours bro!!",
    "still down to help me caulk my shower Saturday? I bought the big 30-rack of Coors Banquet!!",
    "best wingman at Chili's last night!! splitting the Triple Dipper with u felt right",
    "yo thanks for listening to me vent about my HOA for 2 hours on the patio. real men talk it out!!",
    "hey man thanks for splitting the Bloomin' Onion at Outback with me last night, waitress thought we were celebrating an anniversary lol whatever",
    "yo thanks for driving me home from the Elks Lodge! ur Honda Civic smells like pine trees and nostalgia",
    "saw u staring at the pressure washers at Harbor Freight yesterday, shoulda come say hi bro!!",
    "bro u crushed those 7 Miller Lites before the back 9 even started. instant Top 8 legend",
    "thx for helping me haul that Traeger out of the Home Depot parking lot!! sturdy guys unite",
    "hey man still down for Applebee's boneless wings & College Football Saturday? wife's out of town!!",
    "yo grabbed two cases of Michelob Ultra for the hot tub session tonight, jets are cranked to 103°F!!",
    "best tailgate partner in the tri-state area!! nobody handles a thick bratwurst quite like u bro",
    "man thx for letting me vent over 2am mozzarella sticks at Denny's!! strictly platonic soul-brothers",
    "hey bro if u ever need a sturdy guy for a Saturday Lowe's lumber run I'm literally 10 mins away!!",
    "yo I'll be on top this weekend at the cabin!! (top bunk, my knees are still solid!!)",
    "thanks for taking that heavy load off my hands at Home Depot!! my truck bed was maxed out"
  ];

  // Canadian-Only Comments (shown ONLY on Canadian profiles — 18 templates)
  const CA_COMMENTS = [
    "thx for helping me snowblow the driveway bud!! those Timbits hit different in the hot tub afterward",
    "still sore from our curling bonspiel Saturday, u really know how to sweep hard!!",
    "cottage weekend in Muskoka was unreal man — 6 guys, 1 dock, 0 weird stuff. let's book July!",
    "yo grabbed a two-four of Molson for Saturday's deck project, bring ur drill and a sturdy attitude",
    "hey bro saw u at Canadian Tire looking at pressure washers, shoulda come say hi!!",
    "hey dude u still down for pond hockey Saturday morning? bringing a thermos of Tim Hortons double-doubles for the boys",
    "best wingman at Boston Pizza last night!! splitting the Bandera Bread with u felt right",
    "appreciate u bringing extra Swiss Chalet chalet sauce to the garage!! dipped my sausage right in there",
    "yo thanks for helping me shovel out the truck at -20°C bud!! true Canadian brotherhood right here",
    "sorry I missed sauna night bud, wife dragged me to Shoppers and Canadian Tire. next week I'm all yours!!",
    "still thinking about our shinny hockey locker room pep talk!! firm tape job, firmer handshake",
    "bro u crushed it on the Okanagan lake trip!! two guys in a tandem canoe, zero regrets",
    "yo swinging by The Beer Store before I head over to help u caulk the shower! Molson or Labatt Blue?",
    "hey man thanks for letting me share ur 2-man tent near Banff!! saved me from hypothermia (totally platonic body heat)",
    "saw u browsing the air compressors at Princess Auto yesterday!! we gotta link up for a garage project soon",
    "DUDE watching Hockey Night in Canada in ur cedar hot tub with two Sleeman Honey Browns was peak male bonding",
    "yo thanks for driving me home from the Royal Canadian Legion!! ur Civic smells like pine and Timmies",
    "hey bud u left ur toque and ur flannel by my smoker!! swing by Saturday and I'll feed u some peameal bacon",
    "bud u really know how to work the shaft on a curling broom!! absolute sweeping machine",
    "thx for coming inside to warm up with a hot double-double after snowblowing my back entrance!!",
    "yo I'll be on top this weekend at the cottage!! (top bunk, my knees are still solid!!)",
    "thanks for taking that heavy load off my hands at Canadian Tire!! my truck bed was maxed out"
  ];

  // Ultra-rare Easter-egg glaze comments (~1.5% of profiles)
  const RARE_GLAZE_COMMENTS = [
    "bro u crushed it at the Glaze-Off!! everybody was talking about how juicy ur rack was",
    "appreciate u teaching me how to properly glaze a ham!! my wife said it's the moistest meat she's ever had"
  ];

  const COMMENT_TEMPLATES = [...COMMON_COMMENTS, ...US_COMMENTS, ...CA_COMMENTS, ...RARE_GLAZE_COMMENTS];

  // Auto-reply pools localized by country!
  const US_AUTO_REPLIES = [
    "Yo!! Just saw your message man. Honestly I'm so stoked a real guy finally reached out on here. You free this weekend to grab a cold one, maybe hit the sauna or toss some bags? Nothing weird, just dudes hanging!",
    "Hey brother! Thanks for hitting me up. My wife literally just asked why I was grinning at my screen so hard lol. Let me know if you need a gym spotter, a cornhole partner, or someone to help you mount something heavy!",
    "What's up king!! Appreciate you sliding into my FindGuys mail. I'm actually firing up the smoker on Sunday — come over, bring a folding chair, and let me feed you some seriously tender meat. Strictly platonic BBQ!",
    "DUDE!! Finally somebody normal on this site. Half the guys here won't even commit to a 2-man tent weekend. Let's definitely link up soon, I'll bring the Coors Banquet and we can see where the night takes us (probably Chili's).",
    "Hey man, just got out of my cold plunge so my fingers are freezing typing this! Stoked to connect — I just bumped you to my mental Top 8. Hit me up if you ever need a firm handshake and 45 minutes of uninterrupted eye contact over wings.",
    "Bro!! Thanks for the message! Just wrapped up leg day and my glutes are screaming. You into pickleball, woodworking, or sitting in a 103-degree cedar tub talking about our dads? Let's get it on the calendar!"
  ];

  const CA_AUTO_REPLIES = [
    "Yo bud!! Just saw your message man. Honestly so stoked a real guy finally reached out on here. You free this weekend to grab a two-four of Molson, hit the cedar sauna, or toss some bags? Nothing weird, just dudes hanging!",
    "Hey brother! Thanks for hitting me up eh. My wife literally asked why I was grinning at my laptop so hard lol. Let me know if you need a gym spotter, a curling sub, or someone to help you snowblow the driveway!",
    "What's up king!! Appreciate you sliding into my FindGuys mail. I'm firing up the smoker Sunday — come over, bring a camp chair, and let me feed you some seriously tender meat. Strictly platonic BBQ!",
    "DUDE!! Finally somebody normal on here. Half the guys won't even commit to a 2-man tent weekend up north. Let's definitely link up soon — I'll grab a box of Timbits and we can see where the night takes us (probably Boston Pizza).",
    "Hey bud, just got out of my cold plunge so my fingers are frozen typing this! Stoked to connect — bumped you straight to my mental Top 8. Hit me up if you ever need a firm handshake and 45 minutes of eye contact over wings.",
    "Bro!! Thanks for the message! Just wrapped up leg day and shinny hockey so my glutes are screaming. You into pond hockey, cottage weekends, or soaking in a cedar hot tub during Hockey Night in Canada? Let's get it on the calendar!"
  ];

  const AUTO_REPLIES = US_AUTO_REPLIES;

  // 14 Hilarious Random Events on the Landing Page & Events Calendar
  const EVENTS = [
    {
      id: "evt-1",
      month: "JAN",
      day: "10",
      time: "2:00 PM – 9:00 PM",
      title: "3rd Annual Backyard Meat Rub & Brisket Smoke-Off",
      location: "Brad's Backyard & Covered Patio (Austin, TX)",
      hostId: "42",
      category: "Food & Grill",
      vibes: ["Guys Only", "Bring Your Own Rub", "Aprons Optional"],
      baseRsvps: 47,
      attendeeIds: ["0", "14", "28", "53", "91", "112"],
      description:
        "Bring your best dry rub, show off your rack, and let 40+ hungry local guys judge your meat. We'll be slow-smoking pork butts, tasting thick homemade sausages, and handing out trophies for 'Most Tender' and 'Best Bark.' Strictly culinary camaraderie. BYOB."
    },
    {
      id: "evt-2",
      month: "JAN",
      day: "14",
      time: "7:30 PM – 11:00 PM",
      title: "Late-Night Cedar Sauna & Deep Male Vulnerability",
      location: "Mateo's Backyard Barrel Sauna (Hamilton, ON)",
      hostId: "23",
      category: "Wellness & Sweat",
      vibes: ["90°C Cedar", "Towels Encouraged", "Leave The Wives Home"],
      baseRsvps: 19,
      attendeeIds: ["23", "4", "39", "77", "205"],
      description:
        "Sweat out the stress of modern life with 12–15 strangers in a dimly lit cedar box! We'll alternate between 20 minutes knee-to-knee in the heat and 3 minutes locking eyes in the cold plunge barrel. Electrolytes, eucalyptus oil & Timbits after."
    },
    {
      id: "evt-3",
      month: "JAN",
      day: "18",
      time: "11:00 AM – 4:00 PM",
      title: "Shirtless Touch Football & Post-Game Hot Tub Soak",
      location: "Elks Lodge Back Field -> Brent's Deck (Plano, TX)",
      hostId: "7",
      category: "Sports & Balls",
      vibes: ["Skins vs. Also Skins", "Two-Hand Touch", "103°F Jets"],
      baseRsvps: 32,
      attendeeIds: ["7", "19", "64", "88", "140", "301"],
      description:
        "We forgot the pinnies so it's Skins vs. Skins (just remember who's on your team!). Come get tackled gently by guys who care, then head straight to Brent's 8-person cedar hot tub to unwind with Michelob Ultras and Steely Dan."
    },
    {
      id: "evt-4",
      month: "JAN",
      day: "24",
      time: "FRI 5 PM – SUN 2 PM",
      title: "Muskoka Cottage Retreat: 8 Guys, 2 Bunk Beds, 1 Dock",
      location: "Pine Ridge Off-Grid Cottage (Muskoka, ON)",
      hostId: "4",
      category: "Outdoors & Tents",
      vibes: ["No Wi-Fi", "No Girls", "Bunk-Sharing Required"],
      baseRsvps: 14,
      attendeeIds: ["41", "3", "58", "119", "412"],
      description:
        "Disconnect from the modern world and reconnect with the boys up north! Schedule includes shirtless wood-splitting, tandem canoeing, wrestling on the cottage rug (Greco-Roman rules), two-fours of Molson, and staying up till 3 AM sharing our feelings around the fire."
    },
    {
      id: "evt-5",
      month: "JAN",
      day: "26",
      time: "10:00 AM – 1:30 PM",
      title: "Sunday Morning Curling Bonspiel & Thick Peameal Sizzle",
      location: "High Park Curling Rink (Toronto, ON)",
      hostId: "16",
      category: "Sports & Balls",
      vibes: ["Hard Sweeping", "Proper Grip Clinic", "Cold Ones"],
      baseRsvps: 54,
      attendeeIds: ["55", "2", "18", "73", "199", "512"],
      description:
        "We're sliding heavy stones, sweeping furiously, and grilling thick peameal bacon & brats outside the rink! Beginners welcome — our veteran guys will stand right behind you to coach your stance, release, and follow-through. Winner gets a $25 Canadian Tire gift card."
    },
    {
      id: "evt-6",
      month: "FEB",
      day: "01",
      time: "6:00 AM – 9:30 AM",
      title: "Garage Gym Heavy Lift, Spot-A-Thon & Glute Activation",
      location: "Dan's 3-Car Garage (Nashville, TN)",
      hostId: "11",
      category: "Fitness & Spotting",
      vibes: ["Chalk Included", "Partner Stretching", "Pure Gains"],
      baseRsvps: 27,
      attendeeIds: ["1", "9", "44", "82", "221"],
      description:
        "Tired of squatting alone without a dependable guy right behind you? Come find your permanent gym partner! Includes 30 minutes of mandatory partner hamstring stretching and free Biofreeze application on hard-to-reach traps."
    },
    {
      id: "evt-7",
      month: "FEB",
      day: "06",
      time: "7:00 PM – 11:30 PM",
      title: "Men's Book Club: 'Top Gun' Novelization & Oil-Up Volleyball",
      location: "Indoor Sand Courts (San Diego, CA)",
      hostId: "6",
      category: "Sports & Balls",
      vibes: ["Kenny Loggins Loop", "High-Fives", "Didn't Read Book"],
      baseRsvps: 38,
      attendeeIds: ["68", "11", "34", "95", "267"],
      description:
        "Full disclosure: nobody actually read the book. We're mostly just putting 'Playing With The Boys' on repeat, shining up with SPF-30 coconut sunscreen (even indoors, for the vibe), playing shirtless 2v2 volleyball, and flexing aggressively."
    },
    {
      id: "evt-8",
      month: "FEB",
      day: "08",
      time: "9:00 AM – 3:00 PM",
      title: "Saturday Bedroom Hardwood Laying & Couch-Moving Brigade",
      location: "Trevor's Townhouse (Ottawa, ON)",
      hostId: "31",
      category: "DIY & Hands-On",
      vibes: ["Sturdy Guys Needed", "Tight Hallways", "Free Pizza"],
      baseRsvps: 11,
      attendeeIds: ["31", "6", "48", "156"],
      description:
        "Need 4–5 strong guys to come over, get on our knees in the master bedroom, lay 400 sq ft of tongue-and-groove hardwood, and help me wedge a heavy leather sectional up a tight staircase. Cold Molson Canadians & hot pepperoni pizza after!"
    },
    {
      id: "evt-9",
      month: "FEB",
      day: "12",
      time: "8:00 PM – 4:00 AM",
      title: "Nostalgic Halo 2 LAN Party & Adult Male Sleepover",
      location: "Logan's Finished Basement (Louisville, KY)",
      hostId: "30",
      category: "Gaming & Chill",
      vibes: ["4 CRTs", "1 Giant Futon", "Baja Blast"],
      baseRsvps: 16,
      attendeeIds: ["84", "15", "62", "178", "444"],
      description:
        "4 Xbox consoles linked via Ethernet, 16 sweaty bros, zero girlfriends, and 8 boxes of Totino's Pizza Rolls. Bring a sleeping bag (or share the oversized Kirkland fleece blanket on the futon). Pancakes served at 8 AM sharp."
    },
    {
      id: "evt-10",
      month: "FEB",
      day: "14",
      time: "6:30 PM – 10:30 PM",
      title: "Strictly Platonic Valentine's Day Boston Pizza Booth Mixer",
      location: "Boston Pizza — Back Booths (Vancouver, BC)",
      hostId: "45",
      category: "Social & Dining",
      vibes: ["No Dates Allowed", "Bandera Bread", "Brotherly Love"],
      baseRsvps: 41,
      attendeeIds: ["92", "0", "25", "71", "333", "610"],
      description:
        "Single? Wife out of town? Refuse to let February 14th stop you from sharing Bandera Bread & wings with another man in a cozy booth? Join 40+ totally straight guys celebrating pure platonic male friendship. Roses strictly prohibited (unless funny)."
    },
    {
      id: "evt-11",
      month: "FEB",
      day: "19",
      time: "7:00 PM – 11:00 PM",
      title: "Dimly Lit Basement Homebrew & Creamy Stout Mouthfeel Tasting",
      location: "Connor's Vinyl Lounge (Montreal, QC)",
      hostId: "8",
      category: "Food & Grill",
      vibes: ["Craft Beer", "Warm Lighting", "No Lite Beer"],
      baseRsvps: 22,
      attendeeIds: ["105", "33", "87", "214"],
      description:
        "Come down to Gabe's candlelit basement to sample 9 homemade nut browns, imperial stouts, and frothy cream ales while spinning Steely Dan on 180g vinyl. Expect intense discussion of mouthfeel, head retention, and nutty finishes."
    },
    {
      id: "evt-12",
      month: "FEB",
      day: "22",
      time: "4:00 PM – 8:30 PM",
      title: "Men's Sunset Tandem Kayak Paddle & Warm Towel Unwind",
      location: "Lakefront Boat Ramp #2 (Madison, WI)",
      hostId: "128",
      category: "Outdoors & Tents",
      vibes: ["2 Guys Per Boat", "Random Pairing", "Get Drenched"],
      baseRsvps: 24,
      attendeeIds: ["128", "10", "51", "163", "390"],
      description:
        "Don't know anyone yet? Perfect — we're pairing guys up randomly in tandem kayaks! Paddle hard in sync till sunset, get totally soaked, and warm up afterward around a firepit with hot apple cider and firm shoulder pats."
    },
    {
      id: "evt-13",
      month: "MAR",
      day: "01",
      time: "1:00 PM – 5:00 PM",
      title: "Bro-Ga, Deep Hip Openers & Lower-Back Assisted Stretching",
      location: "Community Center Gym B (Charlotte, NC)",
      hostId: "147",
      category: "Fitness & Spotting",
      vibes: ["Flexible Men", "Firm Hands", "No Judgment"],
      baseRsvps: 18,
      attendeeIds: ["147", "21", "66", "288"],
      description:
        "Tight hips ruin your golf swing AND your squat depth! Join 15+ local guys for a strictly platonic partner mobility clinic. Don't be shy if you need a sturdy bro to press gently on your lower back while you breathe deeply."
    },
    {
      id: "evt-14",
      month: "MAR",
      day: "07",
      time: "5:00 PM – SUN 11 AM",
      title: "Banff Two-Man Tent Stargazing & Body-Heat Survival Mixer",
      location: "Spray Valley Backcountry Loop (Canmore, AB)",
      hostId: "14",
      category: "Outdoors & Tents",
      vibes: ["Snug Tents", "Campfire Chili", "Totally Straight"],
      baseRsvps: 29,
      attendeeIds: ["176", "8", "49", "134", "402"],
      description:
        "Don't own a tent? No problem — we've got 15 ultralight two-man tents and we're pairing guys up by height! Temps dip to -2°C at night so bring a warm sleeping bag, a good attitude, and an open mind about survival huddling."
    },
    {
      id: "evt-15",
      month: "MAR",
      day: "14",
      time: "3:00 PM – 9:00 PM",
      title: "Secret Backyard Honey-Glaze & Rib Baste-Off",
      location: "Brad's Covered Deck (Austin, TX)",
      hostId: "42",
      category: "Food & Grill",
      vibes: ["Guys Only", "Sticky Fingers", "Aprons Optional"],
      baseRsvps: 21,
      attendeeIds: ["42", "11", "30", "128"],
      description:
        "A smaller late-winter invitational for dedicated pitmasters to compare homemade glazes, baste thick racks side-by-side, and let the boys vote on 'Best Glaze.' Wet wipes provided. Strictly culinary."
    }
  ];

  // Classic 2006 MySpace Bulletins
  const BULLETINS = [
    {
      id: "bul-1",
      authorId: "0",
      date: "Today, 9:12 AM",
      subject: "WELCOME TO FINDGUYS.ONLINE — PLEASE STOP ASKING IF THIS IS A DATING SITE",
      body: "Hey fellas, Dave here. Seeing a lot of new faces this week which is AWESOME. Quick reminder: FindGuys.online is a strictly platonic social network for regular adult men who just want other regular men to hang out with, rub brisket with, and soak in hot tubs with. If your wife or girlfriend sees this tab open, just explain it's like LinkedIn for backyard cornhole. Stay sturdy kings!"
    },
    {
      id: "bul-2",
      authorId: "14",
      date: "Today, 8:40 AM",
      subject: "WHO'S COMING TO MY MEAT RUB-OFF SATURDAY?! NEED HEADCOUNT",
      body: "Got 45 pounds of pork shoulder sitting in the fridge waiting to be massaged by the boys. If you're coming over Saturday drop a comment on my profile or RSVP on the Events page! Aprons are optional (just wear an old t-shirt, grease stains happen). Let's get saucy fellas!!"
    },
    {
      id: "bul-3",
      authorId: "23",
      date: "Yesterday, 10:55 PM",
      subject: "URGENT: 2 SPOTS LEFT IN MY CEDAR SAUNA TONIGHT (SHIRTLESS / TOWELS ONLY)",
      body: "Two guys bailed because their 'kids had recital' (soft). Sauna is heated to a glorious 198°F and the ice barrel is at 38°F. Need two committed men who aren't afraid to sweat shoulder-to-shoulder and unpack our feelings about Turning 35. Message me for the gate code!"
    },
    {
      id: "bul-4",
      authorId: "31",
      date: "Yesterday, 6:19 PM",
      subject: "NEED 2 STRONG GUYS IN MY BEDROOM ASAP (HEAVY OAK ARMOIRE)",
      body: "Before anybody laughs — this thing weighs 300 pounds and my wife wants it moved to the opposite wall before her mom visits. Tight hallway, steep stairs, lots of grunting. I will buy a 30-rack of Coors Light and 3 large pizzas for whoever comes through. Real guys help guys!"
    },
    {
      id: "bul-5",
      authorId: "7",
      date: "Yesterday, 3:02 PM",
      subject: "REPOST IF U ARE A REAL MAN WHO APPRECIATES ANOTHER MAN'S FIRM HANDSHAKE",
      body: "Too many weak, limp handshakes out there in 2026!! Repost this bulletin if you still believe in locking eyes, squeezing firmly, and pulling your bro in for a solid chest-thump hug!! If u don't repost this in 10 mins ur lawn mower won't start this spring!!"
    },
    {
      id: "bul-6",
      authorId: "68",
      date: "2 days ago",
      subject: "TOP GUN VOLLEYBALL NIGHT — WHO'S BRINGING THE BODY OIL (SUNSCREEN)?",
      body: "Booked two indoor sand courts for Saturday! Yes I know it's indoors, yes we're still putting on coconut sunscreen because the glint off the biceps is half the morale. Need 3 more guys who look great in aviator sunglasses and aren't afraid to high-five so hard it stings."
    },
    {
      id: "bul-7",
      authorId: "84",
      date: "2 days ago",
      subject: "PSA: WHOEVER LEFT THEIR FLANNEL ON MY FUTON AFTER HALO 2",
      body: "Hey bro, you left your green Eddie Bauer flannel and your Mountain Dew koozie in my basement Saturday night. Also thanks for staying up till 4 AM with me to beat Gravemind on Legendary, honestly the best male bonding I've had since 2007. Come get your shirt whenever!"
    },
    {
      id: "bul-8",
      authorId: "105",
      date: "3 days ago",
      subject: "NEW HOMEBREW BATCH READY — COME SAMPLE MY CREAMY NUT BROWN",
      body: "Just kegged 5 gallons of my velvety hazelnut brown ale! Incredible mouthfeel, thick tan head, smooth finish. Looking for 4–5 bearded guys to come down to my dimly lit basement Friday night and give me honest tasting notes while we listen to Fleet Foxes."
    },
    {
      id: "bul-9",
      authorId: "55",
      date: "3 days ago",
      subject: "LOOKING FOR A CORNHOLE PARTNER WHO DOESN'T CHOKE WHEN THE HOLE GETS TIGHT",
      body: "My usual partner threw his back out sneezing. League playoffs are next Tuesday! Need a guy with a soft touch, steady wrist, and zero nerves when 30 dudes are watching you slide it in. Message me your average PPR!!"
    },
    {
      id: "bul-10",
      authorId: "92",
      date: "4 days ago",
      subject: "STOP DELETING ME FROM YOUR TOP 8 WITHOUT TELLING ME BRO",
      body: "You know who you are!! We split a plate of nachos, sat in my hot tub for two hours, talked about our dads, and then you drop me to #9?! Adult male friendship is brutal out here man. Somebody add me who actually respects loyalty."
    },
    {
      id: "bul-11",
      authorId: "31",
      date: "4 days ago",
      subject: "NEED 2 HANDY GUYS TO COME FINISH INSIDE MY BASEMENT SATURDAY",
      body: "Drywall is 80% mudded and sanded, just need two sturdy guys who aren't afraid to get powdery and put in a hard 4 hours inside my basement before the game starts! Cold beers waiting in the shop fridge!"
    },
    {
      id: "bul-12",
      authorId: "16",
      date: "5 days ago",
      subject: "LOOKING FOR A VERSATILE GUY WHO CAN PITCH OR CATCH THURSDAY NIGHT",
      body: "Our slow-pitch softball squad is short one reliable guy for Thursday's doubleheader! Bonus points if you have strong forearms, don't mind getting dusty sliding into second, and love post-game pitchers with the boys."
    }
  ];

  // Classic 2006 Fake Banner Ads
  const FAKE_ADS = [
    {
      tag: "LOCAL GUYS",
      headline: "STURDY SINGLE GUYS IN YOUR AREA...",
      sub: "...urgently need help moving a 280lb oak dresser this Saturday! Free pizza & Coors!",
      cta: "LEND A HAND >>",
      route: "#events"
    },
    {
      tag: "HOT & STEAMY",
      headline: "12 SHIRTLESS MEN IN A 195°F WOODEN BOX!",
      sub: "Join the Tri-County Cedar Sauna & Cold Plunge Brotherhood. Strictly Nordic wellness!",
      cta: "GET STEAMY >>",
      route: "#events"
    },
    {
      tag: "MEET MEN",
      headline: "TIRED OF RUBBING YOUR MEAT ALONE?",
      sub: "RSVP to the 3rd Annual Backyard Meat Rub & Brisket Smoke-Off! 40+ hungry local guys attending!",
      cta: "TASTE THE RUB >>",
      route: "#events"
    },
    {
      tag: "FREE PROFILE",
      headline: "1,001 REGULAR GUYS ARE WAITING TO SPOT YOU!",
      sub: "Build your Top 8, pick a profile song, and finally make an adult male friend. Nothing weird.",
      cta: "JOIN FREE >>",
      route: "#create"
    }
  ];

  return {
    STOCK_PHOTO_CATALOG,
    STOCK_PHOTOS,
    FALLBACK_AVATAR_SVG,
    FOUNDER_DAVE,
    FIRST_NAMES,
    NICKNAME_PREFIXES,
    US_CITIES,
    CA_CITIES,
    CITIES,
    ZODIACS,
    STATUSES,
    ORIENTATIONS,
    BODY_TYPES,
    SMOKE_DRINK,
    PROFILE_THEMES,
    SONGS,
    ARCHETYPES,
    SHARED_INTERESTS,
    CA_SHARED_INTERESTS,
    DAVE_COMMENTS,
    COMMON_COMMENTS,
    US_COMMENTS,
    CA_COMMENTS,
    RARE_GLAZE_COMMENTS,
    COMMENT_TEMPLATES,
    US_AUTO_REPLIES,
    CA_AUTO_REPLIES,
    AUTO_REPLIES,
    EVENTS,
    BULLETINS,
    FAKE_ADS
  };
})();
