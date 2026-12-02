/* ==========================================================================
   Digital GreenWall · Gamified Eco-Interaction Companion (prototype)
   Author: Dhwanan Bhatt (2505556) · CRS Artificial Intelligence ·
   Critical and Creative Thinking Summative · Scenario 1 (GreenBloom Tech)

   Plain JavaScript, no frameworks, no servers. Everything (points, avatar,
   challenges, vouchers, settings, tester feedback) lives in localStorage on
   the tester's own device. Photos and camera frames never leave the browser.
   ========================================================================== */
(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     1. Small helpers
     ------------------------------------------------------------------------ */
  var KEY = "greenwall.v1";
  // Prefer elements that are not inside a screen that is animating out.
  var $ = function (s, r) {
    var all = (r || document).querySelectorAll(s);
    for (var i = 0; i < all.length; i++) if (!all[i].closest(".leave")) return all[i];
    return all[0] || null;
  };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var fmt = function (n) { return Math.round(n).toLocaleString("en-IN"); };
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function daysAgo(n) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return d; }
  function diffDays(aKey, bKey) {
    var a = new Date(aKey + "T12:00:00"), b = new Date(bKey + "T12:00:00");
    return Math.round((b - a) / 86400000);
  }
  function randCode(n) {
    var s = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", o = "";
    for (var i = 0; i < n; i++) o += s[Math.floor(Math.random() * s.length)];
    return o;
  }
  var reduceMotion = function () {
    return document.documentElement.classList.contains("reduce-motion") ||
      (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  };

  /* SVG UI icons (stroke style) */
  var ICON = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11 12 4l8 7v8.5a1.5 1.5 0 0 1-1.5 1.5H15v-6H9v6H5.5A1.5 1.5 0 0 1 4 19.5Z"/></svg>',
    quests: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3.5" width="16" height="17" rx="3"/><path d="m8 9 1.5 1.5L12 8M8 15l1.5 1.5L12 14M14.5 9.5H17M14.5 15.5H17"/></svg>',
    ar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20v-7"/><path d="M12 13c-4 0-6-2.5-6-6 3.5 0 6 2 6 6Zm0-1c0-3.5 2-6 6-6 0 3.5-2.5 6-6 6Z"/><path d="M3 8V5a2 2 0 0 1 2-2h3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M21 16v3a2 2 0 0 1-2 2h-3"/></svg>',
    teams: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3 19.5c.6-3.2 3-5 6-5s5.4 1.8 6 5"/><circle cx="17" cy="9" r="2.6"/><path d="M16.5 14.2c2.4.1 4.1 1.7 4.5 4.3"/></svg>',
    me: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21v-6"/><path d="M12 15c-4.5 0-7-3-7-7 4.5 0 7 2.5 7 7Zm0 0c0-4.5 2.5-7 7-7 0 4-2.5 7-7 7Z"/><path d="M8 21h8"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15Z"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m15 5-7 7 7 7"/></svg>',
    more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
    chev: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg>',
    spark: '<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor"><path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8Z"/></svg>'
  };

  /* ------------------------------------------------------------------------
     2. Content model
     Impact numbers are ILLUSTRATIVE ESTIMATES used only to visualise progress
     in this prototype (they are placeholders, not measured or sourced data).
     ------------------------------------------------------------------------ */
  var CATS = {
    plants: { label: "plant care", e: "🌱" },
    wildlife: { label: "wildlife", e: "🐦" },
    waste: { label: "waste & plastic", e: "♻️" },
    energy: { label: "energy", e: "💡" },
    outdoors: { label: "time outdoors", e: "🌳" },
    food: { label: "food", e: "🥗" }
  };

  var CHALLENGES = [
    { id: "water", tier: "easy", e: "💧", title: "Water a Plant", pts: 15, cat: "plants", mins: 2, time: ["morning", "evening"],
      kw: ["water", "plant", "pot", "soil", "leaf", "leaves", "watered"], mission: null,
      desc: "Give a houseplant, balcony pot or school garden bed a drink. Check the soil first: water only if the top centimetre feels dry.",
      tip: "Morning or evening watering loses less to evaporation than the midday sun.", impact: { co2: 0, water: 0, plastic: 0 } },
    { id: "bird", tier: "easy", e: "🐦", title: "Spot a Bird", pts: 15, cat: "wildlife", mins: 5, time: ["morning", "afternoon"],
      kw: ["bird", "sparrow", "crow", "pigeon", "myna", "parrot", "kite", "tree", "saw", "spotted"], mission: "birds",
      desc: "Pause for five minutes near a window, park or tree. Note one bird you see or hear: its colour, size and what it was doing.",
      tip: "Birds are most active in the early morning. Listening first helps you find them.", impact: { co2: 0, water: 0, plastic: 0 } },
    { id: "refill", tier: "easy", e: "🧴", title: "Refill, Don't Rebuy", pts: 15, cat: "waste", mins: 2, time: ["morning", "afternoon"],
      kw: ["bottle", "refill", "reusable", "steel", "water", "flask"], mission: "plastic",
      desc: "Carry a reusable bottle all day and refill it instead of buying a packaged drink.",
      tip: "Keep the bottle in your school bag the night before so you don't forget.", impact: { co2: 0.08, water: 3, plastic: 20 } },
    { id: "lights", tier: "easy", e: "💡", title: "Lights-Off Hour", pts: 10, cat: "energy", mins: 60, time: ["evening"],
      kw: ["lights", "off", "switch", "fan", "dark", "unplug", "power"], mission: null,
      desc: "Switch off lights and fans in empty rooms for an hour, and unplug one charger that isn't in use.",
      tip: "Make it fun: do a board game or stargazing hour with family.", impact: { co2: 0.1, water: 0, plastic: 0 } },
    { id: "plastic", tier: "medium", e: "🚯", title: "No Plastic for a Day", pts: 40, cat: "waste", mins: 0, time: ["morning"],
      kw: ["plastic", "bag", "cloth", "tiffin", "steel", "reusable", "refused", "straw", "no plastic"], mission: "plastic",
      desc: "Go a whole day without single-use plastic: no straws, carry bags, wrappers or packaged bottles.",
      tip: "Pack a cloth bag, a steel tiffin and a bottle. Politely refuse straws and extra packaging.", impact: { co2: 0.3, water: 5, plastic: 60 } },
    { id: "walk", tier: "medium", e: "🚶", title: "15-Minute Nature Walk", pts: 30, cat: "outdoors", mins: 15, time: ["morning", "afternoon"],
      kw: ["walk", "park", "trees", "garden", "outside", "nature", "sky", "path"], mission: null,
      desc: "Walk for 15 minutes somewhere green (a park, a garden or a tree-lined street) with your phone in your pocket.",
      tip: "Try the 5-4-3 game: notice 5 sounds, 4 colours and 3 textures.", impact: { co2: 0.2, water: 0, plastic: 0 } },
    { id: "sort", tier: "medium", e: "♻️", title: "Sort the Home Recycling", pts: 35, cat: "waste", mins: 20, time: ["afternoon", "evening"],
      kw: ["recycle", "sort", "dry", "wet", "bin", "paper", "segregate", "waste"], mission: "plastic",
      desc: "Separate the household's dry waste (paper, plastic, metal) from wet kitchen waste for a full day.",
      tip: "Rinse containers first: clean recyclables are far more likely to actually be recycled.", impact: { co2: 0.25, water: 0, plastic: 40 } },
    { id: "lunch", tier: "medium", e: "🥗", title: "Local Veggie Lunch", pts: 30, cat: "food", mins: 30, time: ["afternoon"],
      kw: ["lunch", "veg", "vegetable", "dal", "sabzi", "local", "seasonal", "home", "tiffin"], mission: null,
      desc: "Choose a home-cooked or local vegetarian lunch with seasonal produce and zero food waste.",
      tip: "Finish what's on your plate: wasted food wastes the water and energy used to grow it.", impact: { co2: 0.5, water: 20, plastic: 5 } },
    { id: "planter", tier: "hard", e: "🪴", title: "Create a Recycled Bottle Planter", pts: 70, cat: "plants", mins: 45, time: ["afternoon", "evening"],
      kw: ["bottle", "planter", "cut", "soil", "plant", "recycled", "upcycle", "seed", "pot"], mission: "seedlings",
      desc: "Cut an old plastic bottle, add drainage holes, fill it with soil and plant a cutting or seeds. Give it a sunny spot.",
      tip: "Ask an adult to help with cutting. Herbs like tulsi, mint or coriander grow quickly.", impact: { co2: 0.15, water: 0, plastic: 25 } },
    { id: "compost", tier: "hard", e: "🍂", title: "Start a Compost Bin", pts: 80, cat: "plants", mins: 60, time: ["evening", "afternoon"],
      kw: ["compost", "bin", "peel", "leaves", "scraps", "soil", "kitchen", "brown", "green"], mission: "seedlings",
      desc: "Set up a small compost bucket. Layer kitchen scraps (greens) with dry leaves or cardboard (browns).",
      tip: "Practise first in the AR Compost Lab: it teaches the greens-and-browns balance.", impact: { co2: 0.6, water: 0, plastic: 0 } },
    { id: "litter", tier: "hard", e: "🧤", title: "20-Minute Litter Pick", pts: 60, cat: "outdoors", mins: 20, time: ["afternoon", "morning"],
      kw: ["litter", "pick", "clean", "trash", "garbage", "bag", "gloves", "park", "collected"], mission: "plastic",
      desc: "With gloves and a bag, clean up a small patch of your street, park or school ground for 20 minutes.",
      tip: "Go with a friend or teammate and stay safe: never pick up sharp objects by hand.", impact: { co2: 0.05, water: 0, plastic: 150 } },
    { id: "seedball", tier: "hard", e: "🌰", title: "Seed-Ball Session", pts: 75, cat: "plants", mins: 40, time: ["afternoon"],
      kw: ["seed", "ball", "clay", "soil", "native", "friends", "mud", "seeds"], mission: "seedlings",
      desc: "Make 10 seed balls with clay, compost and native seeds, then plant them where they are welcome (school garden, home pots).",
      tip: "Native seeds suit local birds and insects best. Ask a gardener or teacher which ones to use.", impact: { co2: 0.1, water: 0, plastic: 0 } }
  ];
  var CH = {}; CHALLENGES.forEach(function (c) { CH[c.id] = c; });
  var TIERS = [
    { id: "easy", label: "Easy", sym: "●", sub: "Quick wins · under 5 min" },
    { id: "medium", label: "Medium", sym: "●●", sub: "A bit of effort · builds habits" },
    { id: "hard", label: "Hard", sym: "●●●", sub: "Big impact · weekend projects" }
  ];

  var STAGES = [
    { id: 0, name: "Seedling", e: "🌱", min: 0, blurb: "Just sprouted. Every action counts." },
    { id: 1, name: "Sapling", e: "🌿", min: 5, blurb: "Growing strong, with new leaves unlocked." },
    { id: 2, name: "Young Tree", e: "🌳", min: 12, blurb: "A real tree now, and a home for small friends." },
    { id: 3, name: "Forest Guardian", e: "🛡️", min: 20, blurb: "Legendary. Your tree protects the whole GreenWall." }
  ];

  var ACCESSORIES = [
    { id: "sunhat", slot: "head", e: "👒", name: "Sun Hat", cost: 0, starter: true },
    { id: "crown", slot: "head", e: "🌸", name: "Flower Crown", cost: 0, badge: "streak7" },
    { id: "cap", slot: "head", e: "🧢", name: "Eco Cap", cost: 90 },
    { id: "shades", slot: "face", e: "🕶️", name: "Sunnies", cost: 80 },
    { id: "ladybug", slot: "friend", e: "🐞", name: "Ladybug", cost: 60 },
    { id: "bird", slot: "friend", e: "🐦", name: "Bird Buddy", cost: 0, badge: "bird" },
    { id: "butterfly", slot: "friend", e: "🦋", name: "Butterfly", cost: 120 },
    { id: "bee", slot: "friend", e: "🐝", name: "Bee Pal", cost: 100 },
    { id: "lights", slot: "aura", e: "✨", name: "Firefly Glow", cost: 160 }
  ];
  var ACC = {}; ACCESSORIES.forEach(function (a) { ACC[a.id] = a; });
  var POTS = [
    { id: "terracotta", color: "#C9784A", rim: "#A85F35", name: "Terracotta" },
    { id: "sky", color: "#4C9BD6", rim: "#2F79B3", name: "Sky Ceramic" },
    { id: "bottle", color: "#7CCBC2", rim: "#4FA79D", name: "Upcycled Bottle" },
    { id: "sun", color: "#F2B640", rim: "#D0921B", name: "Sunshine" }
  ];
  var LEAF_TINTS = [
    { id: "meadow", c1: "#5DBB63", c2: "#3E9A4B", name: "Meadow" },
    { id: "jungle", c1: "#2E9E6B", c2: "#1E7550", name: "Jungle" },
    { id: "spring", c1: "#8CD36A", c2: "#62AE43", name: "Spring" },
    { id: "autumn", c1: "#E59A3B", c2: "#C26F22", name: "Autumn" }
  ];

  var BADGES = [
    { id: "first", e: "🌱", name: "First Sprout", how: "Complete your first challenge" },
    { id: "streak3", e: "🔥", name: "On a Roll", how: "Reach a 3-day streak" },
    { id: "bird", e: "🐦", name: "Bird Watcher", how: "Spot birds on 2 days" },
    { id: "streak7", e: "🗓️", name: "Green Week", how: "Reach a 7-day streak" },
    { id: "plastic", e: "🚯", name: "Plastic-Free Hero", how: "Finish No Plastic for a Day" },
    { id: "upcycler", e: "🪴", name: "Upcycler", how: "Build a bottle planter" },
    { id: "proof", e: "📸", name: "Proof Pro", how: "3 AI-verified photo proofs" },
    { id: "team", e: "🤝", name: "Team Player", how: "Help finish a team mission" },
    { id: "composter", e: "🍂", name: "Compost Chef", how: "Make compost in the AR lab" },
    { id: "ar", e: "🔭", name: "AR Explorer", how: "Grow an AR plant to full bloom" },
    { id: "level5", e: "⭐", name: "Canopy Climber", how: "Reach level 5" },
    { id: "guardian", e: "🛡️", name: "Forest Guardian", how: "Evolve to Forest Guardian" }
  ];
  var BADGE = {}; BADGES.forEach(function (b) { BADGE[b.id] = b; });

  /* Fictional demo partners, clearly marked in the UI */
  var VOUCHERS = [
    { id: "cup", e: "☕", partner: "Campus Café", title: "Free refill in your own cup", cost: 80, ab: "CAF" },
    { id: "refill", e: "🧴", partner: "RefillBar", title: "₹50 off a refill-station top-up", cost: 120, ab: "RFB" },
    { id: "threads", e: "👕", partner: "GreenThreads", title: "10% off upcycled clothing", cost: 150, ab: "GTH" },
    { id: "sapling", e: "🌳", partner: "City Nursery", title: "One free native sapling", cost: 200, ab: "NUR" },
    { id: "cycle", e: "🚲", partner: "Pedal & Go", title: "1 free hour of cycle rental", cost: 250, ab: "PDL" }
  ];

  var TEAMS = [
    { id: "leaf", name: "Leaf Legends", e: "🍃", color: "#3FA46A", base: 1640, motto: "Class 12-B · your team" },
    { id: "sky", name: "Sky Sparrows", e: "🐦", color: "#3B8FD0", base: 2010, motto: "Class 12-A" },
    { id: "river", name: "River Rangers", e: "🐟", color: "#2BA3A3", base: 1690, motto: "Class 11-C" },
    { id: "soil", name: "Soil Savers", e: "🪱", color: "#A0703F", base: 1525, motto: "Class 11-A" },
    { id: "bee", name: "Bee Buddies", e: "🐝", color: "#E0A526", base: 1390, motto: "Class 12-C" }
  ];
  var TEAMMATES = [
    { name: "Aarav", e: "🌻", pts: 310 }, { name: "Meera", e: "🌵", pts: 265 },
    { name: "Kabir", e: "🍄", pts: 190 }, { name: "Zoya", e: "🌷", pts: 240 }
  ];
  var MISSIONS = [
    { id: "birds", e: "🐦", title: "Log 40 bird sightings", goal: 40, base: 39, reward: 60, link: "Spot a Bird" },
    { id: "plastic", e: "♻️", title: "150 plastic-free actions", goal: 150, base: 104, reward: 80, link: "Refill, No Plastic, Sort, Litter Pick" },
    { id: "seedlings", e: "🌱", title: "Plant 25 seedlings together", goal: 25, base: 17, reward: 100, link: "Bottle Planter, Compost, Seed-Balls" }
  ];

  /* Eco-facts: only general knowledge or figures verified from the brief's references */
  var FACTS = [
    { e: "🌍", t: "Half of the world's population is under 30. UNEP describes young people as active drivers of the move to a greener future.", s: "UNEP · Youth, education and environment" },
    { e: "🏙️", t: "The Nature Conservancy notes that today's youth are growing up more disconnected from nature than ever before. That gap is what GreenWall is built to close.", s: "The Nature Conservancy · Youth Engagement Impact Report 2016" },
    { e: "🍂", t: "Compost needs 'greens' (nitrogen-rich scraps like peels and coffee grounds) and 'browns' (carbon-rich dry leaves, cardboard). Too many greens makes it smelly.", s: "Home-composting basics" },
    { e: "🐦", t: "Birds are natural pest controllers and seed-spreaders. Spotting them is a simple way to notice the ecosystem around you.", s: "General ecology" },
    { e: "🔭", t: "A 2025 scoping review found 42 studies on augmented reality in environmental education, with publications peaking in 2023: a young but fast-growing field.", s: "Simon et al., Journal of Science Education and Technology (2025)" },
    { e: "🧴", t: "Most single-use plastic bottles are made from fossil fuels. Refilling a bottle you already own avoids making a new one.", s: "General environmental science" },
    { e: "🐝", t: "Many fruits and vegetables depend on pollinators like bees and butterflies to form seeds and fruit.", s: "General ecology" },
    { e: "💡", t: "Switching off unused lights and fans saves electricity, along with the emissions from generating it.", s: "General energy science" }
  ];

  /* ------------------------------------------------------------------------
     3. State (localStorage)
     ------------------------------------------------------------------------ */
  function seedState() {
    // A realistic "six days in" demo history so every screen has something to show.
    var seed = [["water", 6], ["bird", 5], ["refill", 5], ["lights", 4], ["walk", 3], ["water", 3], ["bird", 2], ["sort", 1], ["plastic", 1]];
    var completions = seed.map(function (p, i) {
      var c = CH[p[0]], d = daysAgo(p[1]); d.setHours(8 + (i % 3) * 5);
      return { id: c.id, tier: c.tier, cat: c.cat, pts: c.pts, day: dayKey(d), ts: d.getTime(), verified: c.tier !== "easy", impact: c.impact };
    });
    return {
      v: 1,
      name: "Eco Explorer",
      introDone: false,
      points: 265,
      lifetime: 420,
      weekPts: 205,
      streak: 6,
      lastDay: dayKey(daysAgo(1)),
      completions: completions,
      tierStats: { easy: { a: 6, s: 6 }, medium: { a: 4, s: 3 }, hard: { a: 1, s: 0 } },
      badges: ["first", "streak3", "bird"],
      newBadges: [],
      owned: ["sunhat", "bird"],
      equipped: { head: "sunhat", face: null, friend: "bird", aura: null },
      pot: "terracotta",
      tint: "meadow",
      vouchers: [],
      missions: { birds: 0, plastic: 0, seedlings: 0 },
      missionsDone: [],
      proofsVerified: 0,
      proofs: [],
      ar: { growth: 20, full: false, compostDone: false, compostBoost: 0 },
      compost: { added: [], turns: 0 },
      settings: { dark: false, large: false, cb: false, motion: false, notif: true, hideRank: false, lbMode: "ranks", logTaps: true },
      notifs: [
        { e: "🔥", t: "6-day streak!", b: "You've looked after your sapling every day this week.", ts: daysAgo(1).getTime() },
        { e: "🌍", t: "Eco-fact unlocked", b: FACTS[0].t, ts: daysAgo(2).getTime() }
      ],
      unread: 1,
      feedback: [],
      events: [],
      simTime: "now",
      factIdx: 0
    };
  }

  var state;
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      state = raw ? JSON.parse(raw) : null;
    } catch (e) { state = null; }
    if (!state || state.v !== 1) state = seedState();
    var fresh = seedState();
    Object.keys(fresh).forEach(function (k) { if (state[k] === undefined) state[k] = fresh[k]; });
    Object.keys(fresh.settings).forEach(function (k) { if (state.settings[k] === undefined) state.settings[k] = fresh.settings[k]; });
    // Streak bookkeeping: a missed day gently resets the streak (no penalty to points).
    var today = dayKey();
    if (state.lastDay && diffDays(state.lastDay, today) > 1) {
      if (state.streak > 0) state.streakLost = state.streak;
      state.streak = 0;
    }
  }
  var saveTimer = null;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage full / blocked */ }
    }, 60);
  }
  function logEvent(ev) {
    if (!state.settings.logTaps) return;
    state.events.push({ t: Date.now(), ev: ev });
    if (state.events.length > 300) state.events = state.events.slice(-300);
    save();
  }

  /* Derived values */
  function doneToday() { var t = dayKey(); return state.completions.filter(function (c) { return c.day === t; }); }
  function isDoneToday(id) { return doneToday().some(function (c) { return c.id === id; }); }
  function stageIndex(n) { n = n == null ? state.completions.length : n; var s = 0; STAGES.forEach(function (st, i) { if (n >= st.min) s = i; }); return s; }
  function level() { return Math.floor(state.lifetime / 150) + 1; }
  function levelProgress() { return (state.lifetime % 150) / 150; }
  function health() {
    // Health reflects the last 3 days of activity (today counts double).
    var t = dayKey(), score = 35;
    state.completions.forEach(function (c) {
      var d = diffDays(c.day, t);
      if (d === 0) score += 22; else if (d <= 2) score += 12;
    });
    return clamp(score, 5, 100);
  }
  function impactTotals() {
    var o = { co2: 0, water: 0, plastic: 0 };
    state.completions.forEach(function (c) {
      var im = c.impact || (CH[c.id] && CH[c.id].impact) || {};
      o.co2 += im.co2 || 0; o.water += im.water || 0; o.plastic += im.plastic || 0;
    });
    if (state.ar.compostDone) o.co2 += 0.4;
    return o;
  }
  function teamScore(id) { var t = TEAMS.filter(function (x) { return x.id === id; })[0]; return t.base + (id === "leaf" ? state.weekPts : 0); }
  function missionProgress(m) { return Math.min(m.goal, m.base + (state.missions[m.id] || 0)); }
  function timeSlot() {
    if (state.simTime && state.simTime !== "now") return state.simTime;
    var h = new Date().getHours();
    return h < 11 ? "morning" : h < 17 ? "afternoon" : "evening";
  }

  /* ------------------------------------------------------------------------
     4. Eco Avatar (pure SVG, evolves through 4 stages)
     ------------------------------------------------------------------------ */
  function leaf(x, y, len, ang, c1, c2, cls) {
    var w = len * 0.36;
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + ang + ')"' + (cls ? ' class="' + cls + '"' : "") + '>' +
      '<path d="M0 0 C' + (len * 0.3) + ' ' + (-w) + ' ' + (len * 0.78) + ' ' + (-w) + ' ' + len + ' 0 C' + (len * 0.78) + ' ' + w + ' ' + (len * 0.3) + ' ' + w + ' 0 0Z" fill="' + c1 + '"/>' +
      '<path d="M2 0 L' + (len * 0.86) + ' 0" stroke="' + c2 + '" stroke-width="1.6" stroke-linecap="round"/></g>';
  }
  function face(x, y, s, mood) {
    var eye = '<g class="av-blink"><ellipse cx="' + (x - 11 * s) + '" cy="' + y + '" rx="' + (3.4 * s) + '" ry="' + (4.4 * s) + '" fill="#1C2B22"/>' +
      '<ellipse cx="' + (x + 11 * s) + '" cy="' + y + '" rx="' + (3.4 * s) + '" ry="' + (4.4 * s) + '" fill="#1C2B22"/>' +
      '<circle cx="' + (x - 10 * s) + '" cy="' + (y - 1.6 * s) + '" r="' + (1.2 * s) + '" fill="#fff"/><circle cx="' + (x + 12 * s) + '" cy="' + (y - 1.6 * s) + '" r="' + (1.2 * s) + '" fill="#fff"/></g>';
    var cheeks = '<ellipse cx="' + (x - 18 * s) + '" cy="' + (y + 7 * s) + '" rx="' + (4.5 * s) + '" ry="' + (2.6 * s) + '" fill="#F49A8E" opacity=".55"/>' +
      '<ellipse cx="' + (x + 18 * s) + '" cy="' + (y + 7 * s) + '" rx="' + (4.5 * s) + '" ry="' + (2.6 * s) + '" fill="#F49A8E" opacity=".55"/>';
    var mouth;
    if (mood === "sad") mouth = '<path d="M' + (x - 6 * s) + ' ' + (y + 12 * s) + ' Q' + x + ' ' + (y + 7 * s) + ' ' + (x + 6 * s) + ' ' + (y + 12 * s) + '" stroke="#1C2B22" stroke-width="' + (2.2 * s) + '" fill="none" stroke-linecap="round"/>';
    else if (mood === "meh") mouth = '<path d="M' + (x - 5 * s) + ' ' + (y + 10 * s) + ' L' + (x + 5 * s) + ' ' + (y + 10 * s) + '" stroke="#1C2B22" stroke-width="' + (2.2 * s) + '" stroke-linecap="round"/>';
    else mouth = '<path d="M' + (x - 7 * s) + ' ' + (y + 7 * s) + ' Q' + x + ' ' + (y + 15 * s) + ' ' + (x + 7 * s) + ' ' + (y + 7 * s) + '" stroke="#1C2B22" stroke-width="' + (2.2 * s) + '" fill="none" stroke-linecap="round"/>';
    return cheeks + eye + mouth;
  }
  function emo(e, x, y, size, cls) {
    return '<text x="' + x + '" y="' + y + '" font-size="' + size + '" text-anchor="middle" dominant-baseline="central"' + (cls ? ' class="' + cls + '"' : "") + '>' + e + "</text>";
  }

  function avatarSVG(o) {
    o = o || {};
    var st = o.stage != null ? o.stage : stageIndex();
    var hp = o.health != null ? o.health : health();
    var pot = POTS.filter(function (p) { return p.id === (o.pot || state.pot); })[0] || POTS[0];
    var tint = LEAF_TINTS.filter(function (t) { return t.id === (o.tint || state.tint); })[0] || LEAF_TINTS[0];
    var eq = o.equipped || state.equipped;
    var c1 = tint.c1, c2 = tint.c2;
    if (hp < 30) { c1 = "#C9B458"; c2 = "#9E8C3A"; } else if (hp < 55 && tint.id !== "autumn") { c1 = "#A3C65A"; c2 = "#7FA53D"; }
    var mood = hp < 30 ? "sad" : hp < 55 ? "meh" : "happy";
    var uid = "a" + Math.random().toString(36).slice(2, 7);
    var s = '<svg viewBox="0 -18 200 258" role="img" aria-label="' + esc(STAGES[st].name + " avatar, health " + hp + "%") + '">';
    s += '<defs><radialGradient id="' + uid + 'g" cx="50%" cy="45%" r="55%"><stop offset="0" stop-color="#FFF6C8" stop-opacity=".95"/><stop offset="1" stop-color="#FFF6C8" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="' + uid + 'p" x1="0" x2="1"><stop offset="0" stop-color="' + pot.color + '"/><stop offset="1" stop-color="' + pot.rim + '"/></linearGradient></defs>';
    var head, faceP, friend;
    if (st >= 3 || eq.aura) s += '<circle cx="100" cy="' + (st >= 2 ? 100 : 140) + '" r="' + (st >= 3 ? 104 : 80) + '" fill="url(#' + uid + 'g)"/>';
    s += '<g class="' + (o.still ? "" : "av-sway") + '">';
    if (st <= 1) {
      // potted stages
      s += '<path d="M62 172 L138 172 L131 224 Q100 230 69 224 Z" fill="url(#' + uid + 'p)"/>';
      s += '<rect x="55" y="160" width="90" height="17" rx="7" fill="' + pot.rim + '"/>';
      s += '<ellipse cx="100" cy="164" rx="40" ry="5" fill="#6B4A2E"/>';
      if (pot.id === "bottle") s += '<path d="M76 186 L124 186" stroke="#fff" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/>';
      if (st === 0) {
        s += '<path d="M100 164 Q97 142 100 124" stroke="' + c2 + '" stroke-width="5" fill="none" stroke-linecap="round"/>';
        s += leaf(100, 126, 36, -150, c1, c2) + leaf(100, 126, 36, -30, c1, c2);
        head = { x: 100, y: 108, size: 30 }; friend = { x: 146, y: 132 };
      } else {
        s += '<path d="M100 164 Q94 120 101 70" stroke="' + c2 + '" stroke-width="6" fill="none" stroke-linecap="round"/>';
        s += leaf(98, 144, 30, -160, c1, c2) + leaf(98, 138, 30, -20, c1, c2);
        s += leaf(97, 114, 34, -150, c1, c2) + leaf(97, 110, 34, -28, c1, c2);
        s += leaf(99, 88, 30, -145, c1, c2) + leaf(99, 86, 30, -35, c1, c2);
        s += leaf(101, 72, 22, -115, c1, c2) + leaf(101, 72, 22, -65, c1, c2);
        head = { x: 101, y: 52, size: 32 }; friend = { x: 146, y: 100 };
      }
      faceP = { x: 100, y: 194, s: 1 };
    } else if (st === 2) {
      s += '<ellipse cx="100" cy="226" rx="84" ry="13" fill="#6FB26A"/><ellipse cx="100" cy="222" rx="70" ry="8" fill="#86C57C"/>';
      s += '<path d="M89 224 Q91 176 94 128 L106 128 Q109 176 111 224 Z" fill="#8A5A3B"/>';
      s += '<path d="M104 160 Q122 150 132 132" stroke="#8A5A3B" stroke-width="6" fill="none" stroke-linecap="round"/>';
      s += '<circle cx="66" cy="110" r="31" fill="' + c2 + '"/><circle cx="134" cy="110" r="31" fill="' + c2 + '"/>';
      s += '<circle cx="100" cy="94" r="52" fill="' + c1 + '"/><circle cx="100" cy="58" r="33" fill="' + c1 + '"/>';
      s += '<circle cx="82" cy="70" r="10" fill="#fff" opacity=".18"/>';
      head = { x: 100, y: 26, size: 40 }; friend = { x: 156, y: 134 };
      faceP = { x: 100, y: 100, s: 1.15 };
    } else {
      s += '<ellipse cx="100" cy="228" rx="96" ry="13" fill="#5FA55A"/><ellipse cx="100" cy="223" rx="80" ry="8" fill="#7DBD72"/>';
      s += '<path d="M80 226 Q86 172 90 118 L110 118 Q114 172 120 226 Z" fill="#7A4E31"/>';
      s += '<path d="M82 222 Q70 226 60 230 M118 222 Q130 226 142 230" stroke="#7A4E31" stroke-width="6" stroke-linecap="round" fill="none"/>';
      s += '<path d="M94 150 Q96 170 94 200" stroke="#5E3B24" stroke-width="2.4" fill="none" opacity=".6"/>';
      s += '<circle cx="54" cy="110" r="36" fill="' + c2 + '"/><circle cx="146" cy="110" r="36" fill="' + c2 + '"/>';
      s += '<circle cx="100" cy="90" r="62" fill="' + c1 + '"/><circle cx="70" cy="62" r="34" fill="' + c1 + '"/><circle cx="130" cy="62" r="34" fill="' + c1 + '"/><circle cx="100" cy="42" r="36" fill="' + c1 + '"/>';
      s += '<circle cx="78" cy="50" r="12" fill="#fff" opacity=".16"/>';
      [[60, 92], [142, 84], [118, 132], [72, 132], [134, 46], [64, 50]].forEach(function (p, i) {
        s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="5" fill="' + (i % 2 ? "#FFD3E0" : "#FFF4B8") + '"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="2" fill="#F4B740"/>';
      });
      s += leaf(100, 10, 16, -120, c1, c2) + leaf(100, 10, 16, -60, c1, c2) + leaf(100, 12, 14, -90, c1, c2);
      head = { x: 100, y: 4, size: 44 }; friend = { x: 166, y: 138 };
      faceP = { x: 100, y: 98, s: 1.3 };
    }
    s += face(faceP.x, faceP.y, faceP.s, mood);
    // accessories
    if (eq.face === "shades") s += emo("🕶️", faceP.x, faceP.y + 1, 30 * faceP.s);
    if (eq.head === "crown") {
      s += emo("🌸", head.x - head.size * 0.42, head.y + 6, head.size * 0.55) + emo("🌼", head.x, head.y, head.size * 0.6) + emo("🌸", head.x + head.size * 0.42, head.y + 6, head.size * 0.55);
    } else if (eq.head && ACC[eq.head]) s += emo(ACC[eq.head].e, head.x, head.y, head.size);
    s += "</g>";
    if (eq.friend && ACC[eq.friend]) s += emo(ACC[eq.friend].e, friend.x, friend.y, 26, o.still ? "" : "av-float");
    if (eq.aura === "lights" || st >= 3) {
      [[28, 60], [176, 70], [40, 168], [170, 180], [100, 0]].forEach(function (p, i) {
        if (st < 3 && i === 4) return;
        s += emo("✨", p[0], p[1], 14, o.still ? "" : "av-twinkle");
      });
    }
    s += "</svg>";
    return s;
  }

  /* AR plant: continuous growth 0..100 drawn in a recycled-bottle planter */
  function arPlantSVG(g) {
    var t = clamp(g, 0, 100) / 100;
    var c1 = "#5DBB63", c2 = "#3E9A4B";
    var top = 178 - (18 + 138 * t);
    var s = '<svg viewBox="0 0 170 230">';
    s += '<ellipse cx="85" cy="226" rx="50" ry="6" fill="rgba(0,0,0,.22)"/>';
    s += '<path d="M44 182 L126 182 L120 226 L50 226 Z" fill="#7CCBC2" opacity=".92"/>';
    s += '<path d="M44 182 L126 182 L124 192 L46 192 Z" fill="#4FA79D"/>';
    s += '<path d="M56 200 L114 200" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/>';
    s += '<ellipse cx="85" cy="184" rx="38" ry="4.5" fill="#6B4A2E"/>';
    s += '<path d="M85 184 Q' + (80 + 8 * t) + ' ' + (184 + top) / 2 + ' 85 ' + top + '" stroke="' + c2 + '" stroke-width="' + (3 + 3 * t) + '" fill="none" stroke-linecap="round"/>';
    var n = Math.floor(2 + t * 8);
    for (var i = 0; i < n; i++) {
      var f = (i + 1) / (n + 1);
      var y = 184 - (184 - top) * f;
      var len = 16 + 22 * t * (1 - f * 0.45);
      var left = i % 2 === 0;
      s += leaf(85, y, len, left ? -150 + i * 2 : -30 - i * 2, c1, c2);
    }
    if (t > 0.8) {
      var k = (t - 0.8) / 0.2, r = 6 + 9 * k;
      for (var p = 0; p < 6; p++) {
        var a = p * 60 * Math.PI / 180;
        s += '<ellipse cx="' + (85 + Math.cos(a) * r) + '" cy="' + (top - 4 + Math.sin(a) * r) + '" rx="' + (5 + 5 * k) + '" ry="' + (3.5 + 3 * k) + '" transform="rotate(' + (p * 60) + ' ' + (85 + Math.cos(a) * r) + ' ' + (top - 4 + Math.sin(a) * r) + ')" fill="#FF9EBB"/>';
      }
      s += '<circle cx="85" cy="' + (top - 4) + '" r="' + (4 + 3 * k) + '" fill="#F4B740"/>';
    } else {
      s += leaf(85, top + 2, 12 + 6 * t, -120, c1, c2) + leaf(85, top + 2, 12 + 6 * t, -60, c1, c2);
    }
    s += "</svg>";
    return s;
  }

  function roomSceneSVG(dark) {
    var wall = dark ? "#2B3340" : "#F2E5D0", wall2 = dark ? "#222A35" : "#E8D6BC";
    var sky1 = dark ? "#0E1B33" : "#8FD0F5", sky2 = dark ? "#243B66" : "#D8F0FB";
    var s = '<svg viewBox="0 0 354 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">';
    s += '<defs><linearGradient id="rw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + wall + '"/><stop offset="1" stop-color="' + wall2 + '"/></linearGradient>' +
      '<linearGradient id="rs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + sky1 + '"/><stop offset="1" stop-color="' + sky2 + '"/></linearGradient>' +
      '<linearGradient id="rd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C08A57"/><stop offset="1" stop-color="#9C6B3E"/></linearGradient></defs>';
    s += '<rect width="354" height="400" fill="url(#rw)"/>';
    s += '<rect x="34" y="36" width="178" height="168" rx="10" fill="url(#rs)"/>';
    if (dark) {
      s += '<circle cx="168" cy="76" r="16" fill="#F4E9B8"/><circle cx="175" cy="70" r="14" fill="' + sky1 + '"/>';
      [[60, 60], [90, 90], [130, 50], [70, 120], [190, 120], [150, 105]].forEach(function (p) { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.6" fill="#fff"/>'; });
    } else {
      s += '<circle cx="172" cy="74" r="18" fill="#FFE07A"/>';
      s += '<g fill="#fff" opacity=".9"><ellipse cx="80" cy="78" rx="26" ry="10"/><ellipse cx="98" cy="70" rx="18" ry="10"/><ellipse cx="140" cy="118" rx="22" ry="8"/></g>';
    }
    s += '<path d="M34 176 Q60 150 84 170 Q104 140 132 166 Q160 146 212 170 L212 204 L34 204 Z" fill="' + (dark ? "#1E3B2C" : "#6FB26A") + '"/>';
    s += '<rect x="34" y="36" width="178" height="168" rx="10" fill="none" stroke="#FFFFFF" stroke-width="9"/>';
    s += '<path d="M123 36 V204 M34 120 H212" stroke="#FFFFFF" stroke-width="6"/>';
    s += '<rect x="246" y="96" width="90" height="8" rx="3" fill="#A97A4E"/>';
    s += '<rect x="252" y="62" width="12" height="34" rx="2" fill="#3B8FD0"/><rect x="266" y="56" width="12" height="40" rx="2" fill="#F4B740"/><rect x="280" y="66" width="10" height="30" rx="2" fill="#C9784A"/><rect x="296" y="70" width="26" height="26" rx="13" fill="#87D68D"/>';
    s += '<path d="M290 160 L312 230 M312 230 L278 230" stroke="#56675B" stroke-width="5" stroke-linecap="round" fill="none"/>';
    s += '<path d="M270 150 L310 150 L300 172 L280 172 Z" fill="' + (dark ? "#F4B740" : "#3FA46A") + '"/>';
    if (dark) s += '<path d="M280 172 L250 290 L330 290 L300 172 Z" fill="#FFE9A6" opacity=".16"/>';
    s += '<rect x="0" y="290" width="354" height="110" fill="url(#rd)"/>';
    s += '<rect x="0" y="286" width="354" height="10" fill="#D7A26C"/>';
    s += '<rect x="230" y="262" width="80" height="26" rx="3" fill="#FFFFFF" transform="rotate(-6 270 275)"/><path d="M240 268 L296 262" stroke="#9BB8CF" stroke-width="2" transform="rotate(-6 270 275)"/>';
    s += '<rect x="34" y="250" width="34" height="40" rx="6" fill="#E9F3FB"/><path d="M68 260 q12 4 0 18" stroke="#E9F3FB" stroke-width="5" fill="none"/>';
    s += "</svg>";
    return s;
  }

  /* ------------------------------------------------------------------------
     5. AI Challenge Recommender (simulated, rule-based and fully transparent)
     Inputs: completion history, streak, success rate per tier, time of day,
     avatar health and open team missions. Output: top 3 + reasons + score.
     ------------------------------------------------------------------------ */
  function recommend() {
    var slot = timeSlot();
    var hour = new Date().getHours();
    var ts = state.tierStats;
    var rate = function (t) { return ts[t].a ? ts[t].s / ts[t].a : 0; };
    var recent = state.completions.slice(-5).map(function (c) { return c.cat; });
    var catCount = {};
    state.completions.forEach(function (c) { catCount[c.cat] = (catCount[c.cat] || 0) + 1; });
    var noneToday = doneToday().length === 0;
    var eveningish = slot === "evening" || (state.simTime === "now" && hour >= 17);
    var streakAtRisk = noneToday && state.streak > 0 && eveningish;
    var hp = health();
    var ready = { medium: rate("easy") >= 0.8 && ts.easy.s >= 3, hard: rate("medium") >= 0.7 && ts.medium.s >= 4 };

    var out = CHALLENGES.filter(function (c) { return !isDoneToday(c.id); }).map(function (c) {
      var score = 1, why = [];
      if (c.time.indexOf(slot) >= 0) { score += 2; why.push(["Fits the " + slot, "Good " + slot + " activity (+2)"]); }
      if (c.tier === "easy" && streakAtRisk) { score += 3; why.push(["Protects your streak", "No challenge yet today and it's evening; a quick win keeps your " + state.streak + "-day streak (+3)"]); }
      if (c.tier === "medium" && ready.medium) { score += 2.5; why.push(["Ready to level up", "You've completed " + Math.round(rate("easy") * 100) + "% of easy challenges you started (+2.5)"]); }
      if (c.tier === "hard" && ready.hard) { score += 2.5; why.push(["Stretch goal", "Strong medium success rate (" + Math.round(rate("medium") * 100) + "%) (+2.5)"]); }
      if (c.tier === "hard" && !ready.hard) { score -= 1; why.push(["Saved for later", "Hard tasks are suggested once your medium success rate passes 70% (-1)"]); }
      if (recent.indexOf(c.cat) < 0) { score += 1.5; why.push(["Something new", "No " + CATS[c.cat].label + " challenge in your last 5; variety builds a lasting habit (+1.5)"]); }
      else if ((catCount[c.cat] || 0) >= 2) { score += 1; why.push(["You enjoy this", (catCount[c.cat]) + " " + CATS[c.cat].label + " actions completed so far (+1)"]); }
      if (hp < 55 && c.mins <= 10) { score += 1.5; why.push(["Revive your avatar", "Avatar health is " + hp + "%; quick tasks restore it fastest (+1.5)"]); }
      var m = c.mission && MISSIONS.filter(function (x) { return x.id === c.mission; })[0];
      if (m && missionProgress(m) < m.goal) { score += 1; why.push(["Team boost", "Counts towards \u201c" + m.title + "\u201d (" + missionProgress(m) + "/" + m.goal + ") (+1)"]); }
      return { c: c, score: score, why: why };
    });
    out.sort(function (a, b) { return b.score - a.score || a.c.pts - b.c.pts; });
    var top = out.slice(0, 3);
    var max = top.length ? top[0].score : 1;
    top.forEach(function (r) { r.match = Math.round(clamp(r.score / Math.max(max, 1), 0, 1) * 100); });
    return { slot: slot, list: top, ready: ready, rates: { easy: rate("easy"), medium: rate("medium"), hard: rate("hard") } };
  }

  /* ------------------------------------------------------------------------
     6. Game logic: completing challenges, streaks, badges, missions
     ------------------------------------------------------------------------ */
  function award(points, reason) {
    state.points += points; state.lifetime += points; state.weekPts += points;
    return points;
  }
  function grantBadge(id, list) {
    if (state.badges.indexOf(id) >= 0) return;
    state.badges.push(id); state.newBadges.push(id);
    if (list) list.push(id);
    pushNotif("🏅", "Badge earned: " + BADGE[id].name, BADGE[id].how, true);
  }
  function checkBadges(list) {
    var n = state.completions.length;
    if (n >= 1) grantBadge("first", list);
    if (state.streak >= 3) grantBadge("streak3", list);
    if (state.streak >= 7) grantBadge("streak7", list);
    var birdDays = {}; state.completions.forEach(function (c) { if (c.id === "bird") birdDays[c.day] = 1; });
    if (Object.keys(birdDays).length >= 2) grantBadge("bird", list);
    if (state.completions.some(function (c) { return c.id === "plastic" && c.day === dayKey(); }) ) grantBadge("plastic", list);
    if (state.completions.some(function (c) { return c.id === "planter"; })) grantBadge("upcycler", list);
    if (state.proofsVerified >= 3) grantBadge("proof", list);
    if (state.missionsDone.length) grantBadge("team", list);
    if (state.ar.compostDone) grantBadge("composter", list);
    if (state.ar.full) grantBadge("ar", list);
    if (level() >= 5) grantBadge("level5", list);
    if (stageIndex() >= 3) grantBadge("guardian", list);
  }

  function completeChallenge(c, proof) {
    var res = { pts: 0, bonus: [], badges: [], stageBefore: stageIndex(), streakBefore: state.streak, mission: null };
    var today = dayKey();
    var firstToday = doneToday().length === 0;
    res.pts += award(c.pts);
    if (proof && proof.photo && proof.verified) { res.pts += award(5); res.bonus.push("+5 photo proof bonus"); state.proofsVerified++; }
    state.completions.push({ id: c.id, tier: c.tier, cat: c.cat, pts: c.pts, day: today, ts: Date.now(), verified: !!(proof && proof.verified), impact: c.impact });
    state.tierStats[c.tier].a++; state.tierStats[c.tier].s++;
    if (proof) state.proofs.push({ id: c.id, desc: proof.desc, ts: Date.now(), verified: !!proof.verified, conf: proof.conf || null, review: !!proof.review });
    // streak
    if (firstToday) {
      if (state.lastDay && diffDays(state.lastDay, today) === 1) state.streak++;
      else if (state.lastDay !== today) state.streak = 1;
      state.lastDay = today;
      var ms = { 3: 20, 7: 50, 14: 100, 30: 200 }[state.streak];
      if (ms) { res.pts += award(ms); res.bonus.push("+" + ms + " for a " + state.streak + "-day streak!"); }
    }
    // team mission
    if (c.mission) {
      var m = MISSIONS.filter(function (x) { return x.id === c.mission; })[0];
      var before = missionProgress(m);
      state.missions[m.id] = (state.missions[m.id] || 0) + 1;
      if (before < m.goal && missionProgress(m) >= m.goal && state.missionsDone.indexOf(m.id) < 0) {
        state.missionsDone.push(m.id);
        res.pts += award(m.reward);
        res.bonus.push("+" + m.reward + " team mission complete: " + m.title);
        res.mission = m;
      }
    }
    checkBadges(res.badges);
    res.stageAfter = stageIndex();
    save();
    logEvent("complete:" + c.id + (proof && proof.photo ? ":photo" : ""));
    return res;
  }

  /* ------------------------------------------------------------------------
     7. UI infrastructure: router, transitions, sheet, toasts, confetti
     ------------------------------------------------------------------------ */
  var TABS = [
    { id: "home", label: "Home", icon: ICON.home },
    { id: "quests", label: "Quests", icon: ICON.quests },
    { id: "ar", label: "AR", icon: ICON.ar },
    { id: "teams", label: "Teams", icon: ICON.teams },
    { id: "me", label: "Me", icon: ICON.me }
  ];
  var FLOW = [
    { id: "home", label: "Home" }, { id: "quests", label: "Eco-Challenges" }, { id: "ar", label: "AR Viewer" },
    { id: "compost", label: "Compost Lab", go: ["ar", "compost"] }, { id: "teams", label: "Teams" },
    { id: "me", label: "Dashboard" }, { id: "avatar", label: "Avatar" }, { id: "rewards", label: "Rewards" }
  ];
  var SUBS = { avatar: "me", rewards: "me", settings: "me" };
  var current = null, arMode = "viewer";
  var stack = null;

  function tabIndex(id) { var t = SUBS[id] || id; for (var i = 0; i < TABS.length; i++) if (TABS[i].id === t) return i; return 0; }

  function go(id, opts) {
    opts = opts || {};
    if (id === "compost") { id = "ar"; opts.mode = "compost"; }
    if (opts.mode) arMode = opts.mode;
    if (!RENDER[id]) id = "home";
    var prev = current;
    var dir = "enter-up";
    if (prev && prev !== id) {
      if (SUBS[id] && !SUBS[prev]) dir = "enter-right";
      else if (SUBS[prev] && !SUBS[id]) dir = "enter-left";
      else dir = tabIndex(id) >= tabIndex(prev) ? "enter-right" : "enter-left";
    }
    if (id !== "ar") stopCamera();
    var old = stack.querySelector(".screen:not(.leave)");
    var el = document.createElement("section");
    el.className = "screen " + (SUBS[id] ? "sub " : "") + (opts.noAnim ? "" : dir);
    el.setAttribute("data-screen", id);
    el.innerHTML = RENDER[id]();
    stack.appendChild(el);
    if (old) {
      if (prev === id && opts.keepScroll) el.scrollTop = old.scrollTop;
      if (opts.noAnim) old.parentNode.removeChild(old);
      else {
        old.classList.add("leave");
        setTimeout(function () { if (old.parentNode) old.parentNode.removeChild(old); }, 320);
      }
    }
    current = id;
    if (AFTER[id]) AFTER[id](el);
    updateChrome();
    if (location.hash !== "#" + id && !opts.noHash) { try { history.replaceState(null, "", "#" + id + (id === "ar" && arMode === "compost" ? "-compost" : "")); } catch (e) { /* sandboxed */ } }
    if (!opts.silent) logEvent("view:" + id + (id === "ar" ? ":" + arMode : ""));
  }
  function refresh() { go(current, { noAnim: true, keepScroll: true, silent: true }); }

  function updateChrome() {
    var t = SUBS[current] || current;
    $$(".tab", $("#tabbar")).forEach(function (b) { b.classList.toggle("active", b.getAttribute("data-tab") === t); });
    $$(".tb-step").forEach(function (b) {
      var id = b.getAttribute("data-flow");
      var on = id === current && !(current === "ar" && arMode === "compost");
      if (id === "compost") on = current === "ar" && arMode === "compost";
      b.classList.toggle("active", on);
    });
  }

  function openSheet(html, onOpen) {
    var sheet = $("#sheet");
    $("#sheetBody").innerHTML = html;
    $("#sheetBody").scrollTop = 0;
    sheet.classList.add("open"); $("#sheetBackdrop").classList.add("open");
    if (onOpen) onOpen($("#sheetBody"));
    setTimeout(function () { var f = sheet.querySelector("button, input, textarea"); if (f) try { f.focus({ preventScroll: true }); } catch (e) { /* */ } }, 300);
  }
  var sheetCloseCb = null;
  function closeSheet() {
    $("#sheet").classList.remove("open"); $("#sheetBackdrop").classList.remove("open");
    var cb = sheetCloseCb; sheetCloseCb = null;
    if (cb) setTimeout(cb, 380);
  }

  function toast(msg) {
    var t = document.createElement("div");
    t.className = "toast"; t.textContent = msg;
    $("#toastWrap").appendChild(t);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 3200);
  }

  function confetti(intensity) {
    if (reduceMotion()) return;
    var cv = $("#confetti"), scr = $("#phoneScreen");
    var W = cv.width = scr.clientWidth, H = cv.height = scr.clientHeight;
    var ctx = cv.getContext("2d");
    var colors = ["#3FA46A", "#87D68D", "#F4B740", "#3B8FD0", "#C9784A", "#FF9EBB"];
    var parts = [];
    for (var i = 0; i < (intensity || 90); i++) {
      parts.push({ x: W / 2 + (Math.random() - 0.5) * 80, y: H * 0.42, vx: (Math.random() - 0.5) * 9, vy: -Math.random() * 11 - 4,
        r: Math.random() * 6 + 4, c: colors[i % colors.length], rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, leaf: i % 3 === 0 });
    }
    var t0 = performance.now();
    (function frame(t) {
      ctx.clearRect(0, 0, W, H);
      var alive = false;
      parts.forEach(function (p) {
        p.vy += 0.32; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
        if (p.y < H + 20) alive = true;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.c;
        if (p.leaf) { ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r / 2.2, 0, 0, Math.PI * 2); ctx.fill(); }
        else ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2);
        ctx.restore();
      });
      if (alive && t - t0 < 4000) requestAnimationFrame(frame); else ctx.clearRect(0, 0, W, H);
    })(t0);
  }

  function countUp(el, to, dur, dec) {
    if (!el) return;
    if (reduceMotion()) { el.textContent = dec ? to.toFixed(dec) : fmt(to); return; }
    var t0 = performance.now();
    (function f(t) {
      var k = Math.min(1, (t - t0) / (dur || 900)), e = 1 - Math.pow(1 - k, 3);
      el.textContent = dec ? (to * e).toFixed(dec) : fmt(to * e);
      if (k < 1) requestAnimationFrame(f);
    })(t0);
  }
  function animateBars(root) {
    requestAnimationFrame(function () {
      setTimeout(function () {
        $$("[data-w]", root).forEach(function (b) { b.style.width = b.getAttribute("data-w") + "%"; });
        $$("[data-h]", root).forEach(function (b) { b.style.height = b.getAttribute("data-h") + "%"; });
        $$("[data-count]", root).forEach(function (b) { countUp(b, parseFloat(b.getAttribute("data-count")), 1000, parseInt(b.getAttribute("data-dec") || "0", 10)); });
        $$("[data-dash]", root).forEach(function (c) { c.style.strokeDashoffset = c.getAttribute("data-dash"); });
      }, 60);
    });
  }

  /* ------------------------------------------------------------------------
     8. Simulated push notifications (calm by design: capped & skippable)
     ------------------------------------------------------------------------ */
  var pushTimer = null, pushCount = 0;
  function pushNotif(e, title, body, silentBanner) {
    state.notifs.unshift({ e: e, t: title, b: body, ts: Date.now() });
    state.notifs = state.notifs.slice(0, 30);
    state.unread = (state.unread || 0) + 1;
    save();
    if (!silentBanner) showBanner(e, title, body);
    var dot = $(".bell-dot"); if (dot) dot.style.display = "";
  }
  function showBanner(e, title, body) {
    var b = $("#pushBanner");
    b.innerHTML = '<div class="pb-app" aria-hidden="true"></div><div class="grow"><div class="pb-top"><span>GreenWall</span><span>now</span></div><b>' + esc(e + " " + title) + "</b><p>" + esc(body) + "</p></div>";
    b.classList.add("show");
    clearTimeout(b._t);
    b._t = setTimeout(function () { b.classList.remove("show"); }, 5200);
  }
  function nextDemoNotif() {
    var hp = health(), name = state.name;
    var pool = [
      ["💧", "Your " + STAGES[stageIndex()].name.toLowerCase() + " is thirsty", "Water a real plant today to keep " + name + "'s avatar healthy (+15 pts)."],
      ["🔥", "Keep your streak growing", state.streak ? "You're on a " + state.streak + "-day streak. One quick challenge keeps it alive." : "Start a new streak today: one easy challenge is enough."],
      (function () {
        var open = MISSIONS.filter(function (m) { return missionProgress(m) < m.goal; })[0];
        return open ? ["🤝", "Leaf Legends is getting close!", "Only " + (open.goal - missionProgress(open)) + " to go on \u201c" + open.title + "\u201d this week."]
          : ["🤝", "All team missions done!", "Leaf Legends finished every mission this week. Time to cheer your teammates 🌟"];
      })(),
      [FACTS[(state.factIdx + 1) % FACTS.length].e, "Eco-fact of the day", FACTS[(state.factIdx + 1) % FACTS.length].t],
      ["🎁", "Reward within reach", "You have " + fmt(state.points) + " pts. Check the Rewards shop for eco-vouchers."]
    ];
    if (hp >= 55) pool.splice(0, 1);
    var p = pool[pushCount % pool.length];
    pushCount++;
    pushNotif(p[0], p[1], p[2]);
    logEvent("notif:" + p[1]);
  }
  function scheduleNotifs() {
    clearTimeout(pushTimer);
    if (!state.settings.notif) return;
    var delay = pushCount === 0 ? 25000 : 75000;
    pushTimer = setTimeout(function () {
      if (pushCount < 4 && state.settings.notif && !document.hidden) nextDemoNotif();
      scheduleNotifs();
    }, delay);
  }

  /* ------------------------------------------------------------------------
     9. Screens
     ------------------------------------------------------------------------ */
  var RENDER = {}, AFTER = {};

  function topBar(title, kicker, extra) {
    return '<div class="top"><div class="grow"><div class="kicker">' + esc(kicker || "") + '</div><h1>' + title + "</h1></div>" +
      '<div class="top-actions">' + (extra || "") +
      '<button class="round-btn mobile-menu-btn" data-act="mobile-menu" aria-label="Prototype tools">' + ICON.more + "</button>" +
      '<button class="round-btn" data-act="inbox" aria-label="Notifications">' + ICON.bell + '<span class="dot bell-dot" style="' + (state.unread ? "" : "display:none") + '"></span></button>' +
      "</div></div>";
  }
  function subTop(title, kicker) {
    return '<div class="top"><div class="grow"><button class="back-btn" data-act="back">' + ICON.back + " Back</button>" +
      '<h1>' + title + "</h1>" + (kicker ? '<div class="kicker">' + esc(kicker) + "</div>" : "") + "</div></div>";
  }
  function greeting() { var h = new Date().getHours(); return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"; }

  /* ---------- HOME ---------- */
  RENDER.home = function () {
    var st = STAGES[stageIndex()], hp = health();
    var nextSt = STAGES[stageIndex() + 1];
    var n = state.completions.length;
    var today = doneToday().length;
    var goal = 3;
    var circ = 2 * Math.PI * 30;
    var rec = recommend();
    var f = FACTS[state.factIdx % FACTS.length];
    var days = [];
    for (var i = 6; i >= 0; i--) {
      var k = dayKey(daysAgo(i));
      var done = state.completions.some(function (c) { return c.day === k; });
      days.push('<div class="sday' + (done ? " done" : "") + (i === 0 ? " today" : "") + '"><b>' + (done ? "🔥" : i === 0 ? "🌱" : "") + "</b>" + "SMTWTFS"[daysAgo(i).getDay()] + "</div>");
    }
    var m = MISSIONS.filter(function (x) { return missionProgress(x) < x.goal; })[0] || MISSIONS[0];
    var h = topBar(esc(greeting()) + ", " + esc(state.name === "Eco Explorer" ? state.name : state.name.split(" ")[0]), "Digital GreenWall");
    h += '<div class="stagger">';
    h += '<div class="hero"><div><h2>' + esc(st.e + " " + st.name) + "</h2><p>" + (nextSt ? (nextSt.min - n) + " more eco-action" + (nextSt.min - n === 1 ? "" : "s") + " to become a " + nextSt.name : "Max evolution reached!") + "</p>" +
      '<div class="health-mini"><div class="lbl"><span>Health</span><span>' + hp + '%</span></div><div class="bar thin"><i data-w="' + hp + '"></i></div></div>' +
      '<div class="hstats"><span class="hstat">🔥 ' + state.streak + "-day streak</span><span class=\"hstat\">🌿 " + fmt(state.points) + " pts</span></div></div>" +
      '<button class="avatar-box" data-act="go" data-to="avatar" aria-label="Open avatar studio">' + avatarSVG() + "</button></div>";
    h += '<div class="wrap" style="margin-top:12px"><div class="card progress-card"><div class="ring"><svg viewBox="0 0 74 74"><circle class="ring-bg" cx="37" cy="37" r="30" stroke-width="8" fill="none"/><circle class="ring-fg" cx="37" cy="37" r="30" stroke-width="8" fill="none" stroke-dasharray="' + circ + '" stroke-dashoffset="' + circ + '" data-dash="' + (circ * (1 - Math.min(1, today / goal))) + '"/></svg><div class="ring-lbl">' + today + "/" + goal + '</div></div>' +
      '<div><b>Today\'s eco-goal</b><div class="small muted">' + (today >= goal ? "Goal smashed! Anything extra is a bonus 🌟" : "Complete " + (goal - today) + " more challenge" + (goal - today === 1 ? "" : "s") + " today") + '</div><div class="streak-row">' + days.join("") + "</div></div></div></div>";
    // AI picks
    h += '<div class="section-title"><h2>Picked for you</h2><span class="ai-badge">' + ICON.spark + " Simulated AI · " + rec.slot + "</span></div>";
    h += '<div class="wrap"><div class="seg" style="margin:0 0 10px" role="tablist" aria-label="Simulate time of day">' +
      ["now", "morning", "afternoon", "evening"].map(function (t) { return '<button data-act="simtime" data-t="' + t + '" class="' + (state.simTime === t ? "on" : "") + '">' + (t === "now" ? "Now" : t[0].toUpperCase() + t.slice(1)) + "</button>"; }).join("") + "</div>";
    h += '<div class="ai-list">' + (rec.list.length ? rec.list.map(function (r, i) {
      var c = r.c;
      return '<div class="card ai-card"><div class="ai-head"><div class="ch-ic ' + c.tier + '">' + c.e + '</div><div class="grow"><h3>' + esc(c.title) + '</h3><div class="ai-meta"><span class="chip ' + c.tier + '">' + c.tier + '</span><span class="chip sun">+' + c.pts + ' pts</span><span class="tiny muted bold">' + r.match + '% match</span></div></div>' +
        '<button class="btn btn-primary btn-sm" data-act="open-ch" data-id="' + c.id + '">Go</button></div>' +
        '<button class="why-btn" data-act="why" data-i="' + i + '" aria-expanded="false">Why this? ▾</button>' +
        '<div class="why-box" id="why' + i + '"><div><div class="why-inner"><b>' + esc(r.why.length ? r.why[0][0] : "Balanced pick") + '</b> · rule score <span class="score">' + r.score.toFixed(1) + "</span><ul style=\"margin-top:6px\">" +
        r.why.map(function (w) { return "<li>" + esc(w[1]) + "</li>"; }).join("") + "</ul></div></div></div></div>";
    }).join("") : '<div class="card empty">You\'ve done every challenge today. Legendary! 🌳</div>') + "</div></div>";
    // fact
    h += '<div class="section-title"><h2>Daily eco-fact</h2><span class="tiny muted bold">' + ((state.factIdx % FACTS.length) + 1) + "/" + FACTS.length + "</span></div>";
    h += '<div class="wrap"><div class="fact-card"><div class="fact-anim" id="factBody"><div class="fact-ic">' + f.e + '</div><div class="fact-txt">' + esc(f.t) + '</div><div class="fact-src">Source: ' + esc(f.s) + '</div></div><div class="fact-nav"><div class="fact-dots">' +
      FACTS.map(function (_, i) { return '<i class="' + (i === state.factIdx % FACTS.length ? "on" : "") + '"></i>'; }).join("") + '</div><button class="btn btn-ghost btn-sm" data-act="next-fact">Next fact →</button></div></div></div>';
    // team snippet
    h += '<div class="section-title"><h2>Team mission</h2><button class="link" data-act="go" data-to="teams">See team →</button></div>';
    h += '<div class="wrap"><div class="card mission-mini"><div class="m-ic">' + m.e + '</div><div class="grow"><b>' + esc(m.title) + '</b><div class="bar sky thin" style="margin:6px 0 4px"><i data-w="' + (missionProgress(m) / m.goal * 100) + '"></i></div><div class="small muted">' + missionProgress(m) + " / " + m.goal + " · Leaf Legends 🍃</div></div></div></div>";
    h += "</div>";
    return h;
  };
  AFTER.home = function (el) { animateBars(el); };

  /* ---------- QUESTS (Daily Eco-Challenges board) ---------- */
  var questFilter = "all";
  RENDER.quests = function () {
    var done = doneToday();
    var h = topBar("Eco-Challenges", "Daily board · " + done.length + " done today");
    var nextMs = [3, 7, 14, 30].filter(function (x) { return x > state.streak; })[0];
    h += '<div class="streak-banner"><div class="flame">🔥</div><div class="grow"><div class="sb-title">' + state.streak + "-day streak" + (state.streakLost ? " · fresh start!" : "") + '</div><div class="small">' +
      (done.length ? "Today is locked in. See you tomorrow!" : "Complete any challenge today to " + (state.streak ? "keep it going" : "start a streak")) + (nextMs ? " · " + (nextMs - state.streak) + " day(s) to the next streak reward" : "") +
      '</div><div class="milestones">' + [[3, 20], [7, 50], [14, 100], [30, 200]].map(function (x) { return '<span class="' + (state.streak >= x[0] ? "got" : "") + '">' + x[0] + "d · +" + x[1] + "</span>"; }).join("") + "</div></div></div>";
    h += '<div class="seg" role="tablist" aria-label="Filter by difficulty">' + [["all", "All"], ["easy", "Easy ●"], ["medium", "Medium ●●"], ["hard", "Hard ●●●"]].map(function (x) {
      return '<button data-act="qfilter" data-f="' + x[0] + '" class="' + (questFilter === x[0] ? "on" : "") + '" role="tab" aria-selected="' + (questFilter === x[0]) + '">' + x[1] + "</button>";
    }).join("") + "</div>";
    TIERS.forEach(function (t) {
      if (questFilter !== "all" && questFilter !== t.id) return;
      var list = CHALLENGES.filter(function (c) { return c.tier === t.id; });
      h += '<div class="tier-head"><span class="tier-dot ' + t.id + '"></span><h2>' + t.label + '</h2><span class="tier-sym">' + t.sym + " · " + t.sub + "</span></div>";
      h += '<div class="ch-list stagger">' + list.map(function (c) {
        var d = isDoneToday(c.id);
        return '<button class="card ch-card ' + c.tier + (d ? " done" : "") + '" data-act="open-ch" data-id="' + c.id + '"><div class="ch-ic ' + c.tier + '">' + c.e + '</div><div class="grow"><h3>' + esc(c.title) + '</h3><div class="small muted">' +
          (c.mins ? "~" + c.mins + " min · " : "All day · ") + CATS[c.cat].label + (c.mission ? " · 🤝 team" : "") + "</div></div>" +
          (d ? '<span class="done-tick" aria-label="Done today">✓</span>' : '<span class="pts">+' + c.pts + "</span>") + "</button>";
      }).join("") + "</div>";
    });
    h += '<p class="demo-note">Easy tasks allow a quick honour check-in. Medium and hard tasks need a photo proof, checked by the simulated AI verifier.</p>';
    return h;
  };

  function openChallenge(id) {
    var c = CH[id]; if (!c) return;
    logEvent("open:" + id);
    var d = isDoneToday(id);
    var im = c.impact, imTxt = [];
    if (im.co2) imTxt.push("~" + im.co2 + " kg CO₂e");
    if (im.water) imTxt.push("~" + im.water + " L water");
    if (im.plastic) imTxt.push("~" + im.plastic + " g plastic");
    var h = '<div class="sheet-hero"><div class="ch-ic ' + c.tier + '">' + c.e + '</div><div><span class="chip ' + c.tier + '">' + c.tier + " " + TIERS.filter(function (t) { return t.id === c.tier; })[0].sym + '</span><h2 id="sheetTitle" style="margin-top:4px">' + esc(c.title) + "</h2></div></div>";
    h += "<p>" + esc(c.desc) + "</p>";
    h += '<div class="kv"><div><b>+' + c.pts + '</b><span>eco-points</span></div><div><b>' + (c.mins ? c.mins + "m" : "1 day") + '</b><span>time</span></div><div><b>' + CATS[c.cat].e + '</b><span>' + esc(CATS[c.cat].label) + "</span></div></div>";
    h += '<div class="tip">💡 ' + esc(c.tip) + "</div>";
    if (imTxt.length) h += '<p class="small muted">Estimated impact (illustrative): ' + imTxt.join(" · ") + "</p>";
    if (c.mission) h += '<p class="small muted" style="margin-top:4px">🤝 Counts toward your team mission.</p>';
    h += '<div style="display:flex;flex-direction:column;gap:8px;margin-top:14px">';
    if (d) h += '<button class="btn btn-soft btn-block" disabled>✓ Completed today</button>';
    else {
      h += '<button class="btn btn-primary btn-block" data-act="proof" data-id="' + c.id + '">📸 Submit photo proof' + (c.tier === "easy" ? " (+5 bonus)" : "") + "</button>";
      if (c.tier === "easy") h += '<button class="btn btn-ghost btn-block" data-act="honour" data-id="' + c.id + '">Quick check-in (honour system)</button>';
    }
    h += '<button class="btn btn-ghost btn-block" data-act="close-sheet">Maybe later</button></div>';
    openSheet(h);
  }

  /* ---------- Proof upload + simulated AI verification ---------- */
  var proofDraft = null;
  function openProof(id) {
    var c = CH[id];
    proofDraft = { id: id, photo: null, stats: null, desc: "" };
    var h = '<h2 id="sheetTitle">Mission proof</h2><p class="small muted" style="margin-top:2px">' + c.e + " " + esc(c.title) + " · add a photo and a line about what you did</p>";
    h += '<label class="field"><span>Photo of your action</span><div class="upload" id="upBox"><input type="file" accept="image/*" capture="environment" id="upInput" aria-label="Upload a photo"/><div id="upHint"><div class="up-ic">📷</div><b>Tap to add a photo</b><div class="small muted">JPG or PNG · stays on your device</div></div></div></label>';
    h += '<label class="field"><span>What did you do?</span><textarea id="upDesc" rows="3" maxlength="280" placeholder="e.g. ' + esc(sampleDesc(c)) + '"></textarea></label>';
    h += '<div class="small muted" id="upCount" style="text-align:right">0 / 280</div>';
    h += '<button class="btn btn-primary btn-block" id="upSubmit" data-act="verify" disabled style="margin-top:10px">Verify with AI ✨</button>';
    h += '<p class="tiny muted" style="margin-top:10px">🔒 Privacy: the photo is analysed inside your browser (colour & brightness only) and is never uploaded or stored. Only your text description is saved on this device.</p>';
    openSheet(h, function (body) {
      var input = $("#upInput", body), desc = $("#upDesc", body);
      var check = function () {
        proofDraft.desc = desc.value;
        $("#upCount", body).textContent = desc.value.length + " / 280";
        $("#upSubmit", body).disabled = !(proofDraft.photo && desc.value.trim().length >= 8);
      };
      desc.addEventListener("input", check);
      input.addEventListener("change", function () {
        var f = input.files && input.files[0]; if (!f) return;
        var url = URL.createObjectURL(f);
        var img = new Image();
        img.onload = function () {
          proofDraft.photo = url;
          proofDraft.stats = imageStats(img);
          var box = $("#upBox", body);
          var old = box.querySelector("img"); if (old) old.remove();
          img.alt = "Your proof photo"; box.appendChild(img);
          $("#upHint", body).style.display = "none";
          if (!box.querySelector(".up-change")) box.insertAdjacentHTML("beforeend", '<span class="chip up-change">Change photo</span>');
          check();
          logEvent("proof:photo-added");
        };
        img.onerror = function () { toast("That file couldn't be read as an image."); };
        img.src = url;
      });
    });
  }
  function sampleDesc(c) {
    return { water: "Watered the tulsi on our balcony, soil was dry", bird: "Saw a red-vented bulbul on the neem tree outside class", refill: "Carried my steel bottle and refilled it twice at school",
      lights: "Switched off fans and lights in 3 empty rooms", plastic: "Used a cloth bag and tiffin, refused a straw at lunch", walk: "Walked 15 min in the park and noticed 3 kinds of trees",
      sort: "Sorted dry and wet waste at home and rinsed the plastic", lunch: "Ate dal and seasonal sabzi from home, no waste", planter: "Cut a 2L bottle, made holes, planted mint cuttings",
      compost: "Started a compost bucket with peels and dry leaves", litter: "Picked up litter in the park with gloves, filled one bag", seedball: "Made 10 seed balls with clay and native seeds" }[c.id] || "Describe what you did";
  }
  // Real, on-device image signals: brightness, greenery ratio and contrast.
  function imageStats(img) {
    try {
      var cv = document.createElement("canvas"); cv.width = 48; cv.height = 48;
      var ctx = cv.getContext("2d"); ctx.drawImage(img, 0, 0, 48, 48);
      var d = ctx.getImageData(0, 0, 48, 48).data, n = 0, green = 0, bright = 0, sum2 = 0;
      for (var i = 0; i < d.length; i += 4) {
        var r = d[i], g = d[i + 1], b = d[i + 2], l = 0.299 * r + 0.587 * g + 0.114 * b;
        bright += l; sum2 += l * l; n++;
        if (g > r * 1.05 && g > b * 1.05 && g > 50) green++;
      }
      var mean = bright / n;
      return { brightness: mean / 255, green: green / n, contrast: Math.sqrt(Math.max(0, sum2 / n - mean * mean)) / 128, w: img.naturalWidth, h: img.naturalHeight };
    } catch (e) { return { brightness: 0.5, green: 0.1, contrast: 0.4, w: 0, h: 0 }; }
  }
  function verifyProof() {
    var c = CH[proofDraft.id], s = proofDraft.stats || {};
    var words = proofDraft.desc.toLowerCase();
    var hits = c.kw.filter(function (k) { return words.indexOf(k) >= 0; });
    var quality = clamp(0.35 + (s.brightness > 0.15 && s.brightness < 0.92 ? 0.3 : 0) + clamp(s.contrast, 0, 0.35) + (Math.max(s.w, s.h) >= 400 ? 0.1 : 0), 0, 1);
    var greenNeeded = ["plants", "outdoors"].indexOf(c.cat) >= 0;
    var scene = clamp(greenNeeded ? 0.35 + s.green * 2.2 : 0.65 + s.green, 0, 1);
    var match = clamp(0.25 + hits.length * 0.22, 0, 1);
    var detail = clamp(proofDraft.desc.trim().length / 60, 0.2, 1);
    var conf = Math.round((quality * 0.25 + scene * 0.25 + match * 0.35 + detail * 0.15) * 100);
    var v = { conf: conf, quality: quality, scene: scene, match: match, detail: detail, hits: hits, ok: conf >= 60 && hits.length >= 1, greenNeeded: greenNeeded };
    var steps = ["Checking photo quality", greenNeeded ? "Looking for greenery & outdoor cues" : "Reading the scene", "Matching your description to the challenge", "Calculating confidence"];
    var src = proofDraft.photo;
    var h = '<div class="verify"><h2 id="sheetTitle">AI verification</h2><p class="small muted">Simulated, rule-based checker · runs on your device</p>' +
      '<div class="verify-frame">' + (src ? '<img src="' + src + '" alt="Your proof photo"/>' : c.e) + '<div class="corners"></div><div class="scanline"></div></div>' +
      '<div class="vsteps">' + steps.map(function (t, i) { return '<div class="vstep" id="vs' + i + '"><i></i>' + esc(t) + "</div>"; }).join("") + "</div></div>";
    openSheet(h);
    logEvent("verify:start:" + c.id);
    var i = 0, stepMs = reduceMotion() ? 120 : 750;
    (function step() {
      if (i > 0) { var p = $("#vs" + (i - 1)); if (p) { p.classList.remove("run"); p.classList.add("ok"); } }
      if (i < steps.length) { var e = $("#vs" + i); if (e) e.classList.add("run"); i++; setTimeout(step, stepMs); }
      else setTimeout(function () { showVerifyResult(c, v); }, 250);
    })();
  }
  function confRow(label, val) {
    return '<div class="conf-row"><span>' + esc(label) + '</span><b style="text-align:right">' + Math.round(val * 100) + '%</b><div class="bar thin ' + (val >= 0.6 ? "" : "sun") + '"><i data-w="' + Math.round(val * 100) + '"></i></div></div>';
  }
  function showVerifyResult(c, v) {
    var h;
    var rows = '<div class="conf">' + confRow("Photo quality", v.quality) + confRow(v.greenNeeded ? "Greenery / outdoor cues" : "Scene check", v.scene) + confRow("Description matches challenge", v.match) + confRow("Detail", v.detail) + "</div>";
    if (v.ok) {
      var res = completeChallenge(c, { photo: true, verified: true, conf: v.conf, desc: proofDraft.desc });
      h = '<div class="result"><div class="r-emoji">✅</div><h2 id="sheetTitle">Verified! ' + v.conf + "% confidence</h2>" +
        '<p class="small muted">Matched: ' + esc(v.hits.join(", ")) + "</p>" + rows + rewardSummary(res) + "</div>";
      openSheet(h, function (b) { animateBars(b); });
      confetti(110);
      afterReward(res);
    } else {
      var tips = [];
      if (!v.hits.length) tips.push("Mention what you did using words like \u201c" + c.kw.slice(0, 3).join("\u201d, \u201c") + "\u201d.");
      if (v.detail < 0.6) tips.push("Add a little more detail: where, what, how long.");
      if (v.quality < 0.6) tips.push("Try a brighter, sharper photo.");
      if (v.greenNeeded && v.scene < 0.6) tips.push("Make sure the plant or outdoor area is visible in the photo.");
      h = '<div class="result"><div class="r-emoji">🔍</div><h2 id="sheetTitle">Almost there: ' + v.conf + "% confidence</h2><p class=\"small muted\">The checker wasn't sure yet. That's okay, no points lost!</p>" + rows +
        '<div class="tip"><b>How to improve:</b><ul style="margin:4px 0 0 16px">' + tips.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul></div>" +
        '<div style="display:flex;flex-direction:column;gap:8px"><button class="btn btn-primary btn-block" data-act="proof-edit">Edit my proof</button>' +
        '<button class="btn btn-ghost btn-block" data-act="proof-review">Send to teacher for review (+points now)</button></div>' +
        '<p class="tiny muted" style="margin-top:8px">Fairness: automated checks can be wrong, so a human can always override them.</p></div>';
      openSheet(h, function (b) { animateBars(b); });
      logEvent("verify:retry:" + c.id + ":" + v.conf);
    }
  }
  function rewardSummary(res) {
    var h = '<div class="reward-pop"><span class="chip sun" style="font-size:15px;padding:8px 14px">+' + res.pts + " eco-points</span>" +
      '<span class="chip" style="font-size:15px;padding:8px 14px">🔥 ' + state.streak + "-day streak</span></div>";
    if (res.bonus.length) h += '<div class="small" style="text-align:center;margin-bottom:8px">' + res.bonus.map(esc).join("<br>") + "</div>";
    if (res.badges.length) h += '<div class="badges" style="grid-template-columns:repeat(' + Math.min(4, res.badges.length) + ',1fr);margin:8px 0">' + res.badges.map(function (b) {
      return '<div class="badge new"><div class="medal">' + BADGE[b].e + "</div>" + esc(BADGE[b].name) + "</div>";
    }).join("") + "</div>";
    h += '<button class="btn btn-primary btn-block" data-act="close-sheet">Awesome!</button>';
    return h;
  }
  function afterReward(res) {
    sheetCloseCb = function () {
      if (res.stageAfter > res.stageBefore) showEvolution(res.stageAfter);
      refresh();
    };
  }
  function showEvolution(st) {
    var s = STAGES[st];
    var h = '<div class="celebrate"><p class="chip sky" style="margin:0 auto">Avatar evolved!</p><div class="avatar-box glow" style="margin-top:8px">' + avatarSVG({ stage: st }) + '</div><h2 id="sheetTitle">' + s.e + " You're now a " + s.name + "!</h2><p class=\"muted\">" + esc(s.blurb) + "</p>" +
      '<div style="display:flex;gap:8px;margin-top:14px"><button class="btn btn-ghost" style="flex:1" data-act="close-sheet">Later</button><button class="btn btn-primary" style="flex:1" data-act="go-close" data-to="avatar">Customise</button></div></div>';
    openSheet(h);
    confetti(160);
    pushNotif(s.e, "Avatar evolved to " + s.name, s.blurb, true);
  }

  /* ---------- AR NATURE LAB: Green Viewer + Compost Lab ---------- */
  var camStream = null, camStatus = "idle", camReason = "";
  var PAGES_URL = "https://dhwanan722.github.io/IADAI2032505556-DhwananBhatt/";
  var inIframe = (function () { try { return window.self !== window.top; } catch (e) { return true; } })();

  RENDER.ar = function () {
    var h = topBar("AR Nature Lab", "Simulated augmented reality");
    h += '<div class="seg" role="tablist" aria-label="AR mode"><button data-act="armode" data-m="viewer" class="' + (arMode === "viewer" ? "on" : "") + '">🪴 Green Viewer</button><button data-act="armode" data-m="compost" class="' + (arMode === "compost" ? "on" : "") + '">🍂 Compost Lab</button></div>';
    return h + (arMode === "compost" ? compostHTML() : viewerHTML());
  };
  AFTER.ar = function (el) {
    if (arMode === "viewer") { bindPlantDrag(); if (camStatus === "live" && camStream) attachStream(); }
  };

  function viewerHTML() {
    var g = state.ar.growth, pos = state.ar.pos || { x: 50, y: 18 };
    var live = camStatus === "live";
    var h = '<div class="ar-stage" id="arStage">' +
      '<video id="arVideo" playsinline muted autoplay ' + (live ? "" : "hidden") + '></video>' +
      '<div class="ar-scene" id="arScene" ' + (live ? "hidden" : "") + ">" + roomSceneSVG(state.settings.dark) + "</div>" +
      '<div class="ar-reticle" style="left:' + pos.x + "%;bottom:" + (pos.y - 3) + '%"></div>' +
      '<div class="ar-plant" id="arPlant" style="left:' + pos.x + "%;bottom:" + pos.y + '%" role="img" aria-label="Virtual plant, growth ' + g + '%">' + arPlantSVG(g) + "</div>" +
      '<div class="ar-hud"><span class="ar-pill" id="arModePill">' + (live ? '<i class="live"></i> Live camera' : '<i class="ill"></i> Illustrated scene') + '</span><span class="ar-pill" id="arGrowthPill">🌱 ' + Math.round(g) + "%</span></div>" +
      '<div class="ar-tip"><span>Drag the plant to place it · water it & give it sun to grow</span></div></div>';
    h += '<div class="wrap" style="margin-top:10px"><div class="row">' +
      (live ? '<button class="btn btn-ghost btn-sm" data-act="cam-stop">■ Stop camera</button>' : '<button class="btn btn-sky btn-sm" data-act="cam-start">📷 Use my camera</button>') +
      '<div class="grow small muted" id="camMsg">' + camMessage() + "</div></div></div>";
    h += '<div class="ar-controls"><button class="ar-ctl" data-act="ar-water"><span class="e">💧</span>Water</button><button class="ar-ctl" data-act="ar-sun"><span class="e">☀️</span>Sunlight</button>' +
      '<button class="ar-ctl" data-act="ar-compost" ' + (state.ar.compostBoost > 0 ? "" : 'style="opacity:.5"') + '><span class="e">🍂</span>Compost' + (state.ar.compostBoost ? " ×" + state.ar.compostBoost : "") + '</button><button class="ar-ctl" data-act="ar-snap"><span class="e">📸</span>Snapshot</button></div>';
    h += '<div class="growth-wrap"><label class="small bold" for="arRange">Time-lapse growth</label><input id="arRange" type="range" min="0" max="100" value="' + Math.round(g) + '" data-input="ar-range"/>' +
      '<div class="growth-labels"><span>Seed</span><span>Sprout</span><span>Leafy</span><span>Bloom</span></div></div>';
    h += '<div class="wrap" style="margin-top:12px"><div class="card small"><b>How this AR works</b><p class="muted" style="margin-top:4px">Full AR apps detect real surfaces with ARCore, ARKit or WebXR. This prototype simulates it: a virtual plant is overlaid on your live camera feed (browser <code>getUserMedia</code>), and if the camera is unavailable it switches to an illustrated desk scene so the experience still works. Camera frames are never recorded or uploaded.</p></div></div>';
    return h;
  }
  function camMessage() {
    if (camStatus === "live") return "Camera on · point at your desk or a windowsill.";
    if (camStatus === "asking") return "Waiting for camera permission…";
    if (camStatus === "failed") return esc(camReason) + (inIframe ? ' <a href="' + PAGES_URL + '#ar" target="_blank" rel="noopener">Open full app ↗</a>' : "");
    return "Illustrated mode active. Try your real camera if you'd like.";
  }
  function startCamera() {
    logEvent("ar:camera-request");
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.isSecureContext) return camFail("NotSupported");
    camStatus = "asking"; var m = $("#camMsg"); if (m) m.innerHTML = camMessage();
    navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false }).then(function (stream) {
      camStream = stream; camStatus = "live";
      if (current === "ar" && arMode === "viewer") refresh(); else stopCamera();
      toast("Live camera on. Your plant is now in your room 🪴");
      logEvent("ar:camera-live");
    }).catch(function (err) { camFail(err && err.name); });
  }
  function camFail(name) {
    camStatus = "failed";
    var map = {
      NotAllowedError: inIframe ? "The camera is blocked inside this embedded view, so the illustrated scene is on." : "Camera permission was declined, so the illustrated scene is on.",
      SecurityError: "The browser blocked camera access here, so the illustrated scene is on.",
      NotFoundError: "No camera found on this device, so the illustrated scene is on.",
      NotReadableError: "The camera is busy in another app, so the illustrated scene is on.",
      OverconstrainedError: "This camera isn't supported, so the illustrated scene is on.",
      NotSupported: "This browser can't open the camera here, so the illustrated scene is on."
    };
    camReason = map[name] || "The camera couldn't start, so the illustrated scene is on.";
    if (current === "ar") refresh();
    logEvent("ar:camera-fallback:" + (name || "unknown"));
  }
  function attachStream() {
    var v = $("#arVideo"); if (!v || !camStream) return;
    v.srcObject = camStream;
    var p = v.play(); if (p && p.catch) p.catch(function () { /* autoplay muted */ });
  }
  function stopCamera() {
    if (camStream) { camStream.getTracks().forEach(function (t) { t.stop(); }); camStream = null; }
    if (camStatus === "live" || camStatus === "asking") camStatus = "idle";
  }
  function bindPlantDrag() {
    var plant = $("#arPlant"), stage = $("#arStage");
    if (!plant || !stage) return;
    var drag = null;
    plant.addEventListener("pointerdown", function (e) {
      drag = { id: e.pointerId }; plant.setPointerCapture(e.pointerId); e.preventDefault();
    });
    plant.addEventListener("pointermove", function (e) {
      if (!drag) return;
      var r = stage.getBoundingClientRect();
      var x = clamp((e.clientX - r.left) / r.width * 100, 15, 85);
      var y = clamp((r.bottom - e.clientY) / r.height * 100 - 25, 4, 55);
      plant.style.left = x + "%"; plant.style.bottom = y + "%";
      var ret = $(".ar-reticle", stage); if (ret) { ret.style.left = x + "%"; ret.style.bottom = (y - 3) + "%"; }
      state.ar.pos = { x: Math.round(x), y: Math.round(y) };
    });
    var end = function () { if (drag) { drag = null; save(); logEvent("ar:moved"); } };
    plant.addEventListener("pointerup", end); plant.addEventListener("pointercancel", end);
  }
  function growAR(delta, src) {
    var before = state.ar.growth;
    state.ar.growth = clamp(before + delta, 0, 100);
    updateArPlant(true);
    logEvent("ar:" + src);
    if (state.ar.growth >= 100 && !state.ar.full) {
      state.ar.full = true;
      award(20);
      var list = []; checkBadges(list);
      confetti(120);
      setTimeout(function () { toast("🌸 Full bloom! +20 pts" + (list.length ? " · Badge: " + BADGE[list[0]].name : "")); }, 300);
    }
    save();
  }
  function updateArPlant(bounce) {
    var p = $("#arPlant"); if (!p) return;
    p.innerHTML = arPlantSVG(state.ar.growth);
    p.setAttribute("aria-label", "Virtual plant, growth " + Math.round(state.ar.growth) + "%");
    var pill = $("#arGrowthPill"); if (pill) pill.textContent = (state.ar.growth >= 100 ? "🌸 " : "🌱 ") + Math.round(state.ar.growth) + "%";
    var r = $("#arRange"); if (r && document.activeElement !== r) r.value = Math.round(state.ar.growth);
    if (bounce && !reduceMotion() && p.animate) p.animate([{ transform: "translateX(-50%) scale(1)" }, { transform: "translateX(-50%) scale(1.07)" }, { transform: "translateX(-50%) scale(1)" }], { duration: 500, easing: "cubic-bezier(.34,1.56,.64,1)" });
  }
  function particles(emoji, n) {
    var stage = $("#arStage"); if (!stage || reduceMotion()) return;
    var pl = $("#arPlant").getBoundingClientRect(), r = stage.getBoundingClientRect();
    for (var i = 0; i < n; i++) {
      var d = document.createElement("span"); d.className = "particle"; d.textContent = emoji;
      d.style.left = (pl.left - r.left + pl.width / 2 - 30 + Math.random() * 60) + "px";
      d.style.top = (pl.top - r.top - 10 + Math.random() * 30) + "px";
      d.style.animationDelay = (i * 0.08) + "s";
      stage.appendChild(d);
      setTimeout(function (x) { return function () { x.remove(); }; }(d), 1500);
    }
  }
  function svgToImg(svg, w, h) {
    return new Promise(function (resolve, reject) {
      var s = svg.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" ');
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = reject;
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
    });
  }
  function snapshot() {
    var stage = $("#arStage"); if (!stage) return;
    var W = stage.clientWidth * 2, H = stage.clientHeight * 2;
    var cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    var ctx = cv.getContext("2d");
    var v = $("#arVideo");
    var bg = (camStatus === "live" && v && v.videoWidth) ? Promise.resolve(v) : svgToImg(roomSceneSVG(state.settings.dark), 354 * 2, 400 * 2);
    var plantEl = $("#arPlant"), pr = plantEl.getBoundingClientRect(), sr = stage.getBoundingClientRect();
    bg.then(function (img) {
      var iw = img.videoWidth || img.width, ih = img.videoHeight || img.height;
      var sc = Math.max(W / iw, H / ih);
      ctx.drawImage(img, (W - iw * sc) / 2, (H - ih * sc) / 2, iw * sc, ih * sc);
      return svgToImg(arPlantSVG(state.ar.growth), pr.width * 2, pr.height * 2);
    }).then(function (pimg) {
      ctx.drawImage(pimg, (pr.left - sr.left) * 2, (pr.top - sr.top) * 2, pr.width * 2, pr.height * 2);
      ctx.fillStyle = "rgba(10,30,20,.6)"; ctx.fillRect(0, H - 56, W, 56);
      ctx.fillStyle = "#fff"; ctx.font = "700 24px Nunito, sans-serif";
      ctx.fillText("🌿 Digital GreenWall · AR Green Viewer · " + Math.round(state.ar.growth) + "% grown", 20, H - 20);
      var url = cv.toDataURL("image/png");
      openSheet('<h2 id="sheetTitle">AR snapshot</h2><p class="small muted">Saved to your downloads. Share your green corner with your team!</p><img src="' + url + '" alt="AR snapshot" style="border-radius:16px;margin:12px 0;width:100%"/><button class="btn btn-primary btn-block" data-act="close-sheet">Done</button>');
      try { var a = document.createElement("a"); a.href = url; a.download = "greenwall-ar-snapshot.png"; document.body.appendChild(a); a.click(); a.remove(); } catch (e) { /* sandbox */ }
      logEvent("ar:snapshot");
    }).catch(function () { toast("Snapshot couldn't be created on this browser."); });
  }

  var COMPOST_ITEMS = [
    { id: "banana", e: "🍌", n: "Banana peel", t: "g" }, { id: "leaves", e: "🍂", n: "Dry leaves", t: "b" },
    { id: "bottle", e: "🧴", n: "Plastic bottle", t: "x", why: "Plastic doesn't break down in compost. Recycle it instead." },
    { id: "coffee", e: "☕", n: "Tea leaves", t: "g" }, { id: "card", e: "📦", n: "Cardboard", t: "b" },
    { id: "chips", e: "🍟", n: "Chip packet", t: "x", why: "Chip packets are plastic and foil layers. They can't compost." },
    { id: "apple", e: "🍎", n: "Apple core", t: "g" }, { id: "paper", e: "📰", n: "Newspaper", t: "b" },
    { id: "battery", e: "🔋", n: "Battery", t: "x", why: "Batteries hold harmful chemicals. Take them to e-waste collection." },
    { id: "egg", e: "🥚", n: "Eggshells", t: "g" }, { id: "twigs", e: "🪵", n: "Twigs", t: "b" },
    { id: "jar", e: "🫙", n: "Glass jar", t: "x", why: "Glass never composts. Rinse it and reuse or recycle it." }
  ];
  var CI = {}; COMPOST_ITEMS.forEach(function (i) { CI[i.id] = i; });
  function compostCounts() {
    var g = 0, b = 0;
    state.compost.added.forEach(function (id) { if (CI[id].t === "g") g++; else if (CI[id].t === "b") b++; });
    return { g: g, b: b, balanced: g >= 2 && b >= 2 && b >= g };
  }
  function binSVG() {
    var k = compostCounts(), n = k.g + k.b, lvl = Math.min(1, n / 8), st = state.compost.turns;
    var col = ["#7A9A4A", "#6E5A36", "#5A4330", "#3E2C1E"][Math.min(3, st)];
    var top = 150 - 100 * lvl;
    var s = '<svg viewBox="0 0 150 170"><rect x="22" y="40" width="106" height="118" rx="14" fill="#2E8B57"/>';
    s += '<clipPath id="binclip"><rect x="28" y="46" width="94" height="106" rx="10"/></clipPath>';
    s += '<rect x="28" y="46" width="94" height="106" rx="10" fill="#1E6B4E"/>';
    if (n) {
      s += '<g clip-path="url(#binclip)"><path d="M28 ' + top + ' Q50 ' + (top - 6) + ' 75 ' + top + ' T122 ' + top + ' V152 H28 Z" fill="' + col + '"/>';
      if (st < 3) for (var i = 0; i < n * 2; i++) s += '<circle cx="' + (36 + (i * 37) % 80) + '" cy="' + (top + 8 + (i * 23) % Math.max(8, 150 - top - 10)) + '" r="3" fill="' + (i % 2 ? "#A0703F" : "#9BCB62") + '" opacity=".8"/>';
      s += "</g>";
    }
    s += '<rect x="14" y="26" width="122" height="18" rx="9" fill="#3FA46A"/><rect x="60" y="18" width="30" height="10" rx="5" fill="#3FA46A"/>';
    s += '<text x="75" y="120" font-size="34" text-anchor="middle" dominant-baseline="central" opacity=".35">♻️</text>';
    if (st >= 3) s += '<text x="104" y="' + (top - 2) + '" font-size="20" text-anchor="middle">🪱</text><text x="48" y="' + (top - 4) + '" font-size="16" text-anchor="middle">🌱</text>';
    return s + "</svg>";
  }
  function compostHTML() {
    var k = compostCounts(), st = state.compost.turns, total = k.g + k.b;
    var msg = state.compost.msg || "Tap items to toss them into the bin. Mix kitchen 'greens' with dry 'browns'. Watch out for things that don't belong!";
    var h = '<div class="compost-wrap"><div class="card"><div class="bin-area"><div class="bin" id="bin">' + binSVG() + "</div>" +
      '<div class="balance"><b>Greens & browns mix</b><div class="mix" aria-hidden="true"><i class="g" style="width:' + (total ? k.g / total * 100 : 0) + '%"></i><i class="b" style="width:' + (total ? k.b / total * 100 : 0) + '%"></i></div>' +
      '<div class="small"><span class="bold">🍌 Greens: ' + k.g + '</span> · <span class="bold">🍂 Browns: ' + k.b + "</span></div>" +
      '<div class="small" style="margin-top:6px;font-weight:800;color:' + (k.balanced ? "var(--good)" : "var(--warn)") + '">' + (k.balanced ? "✓ Balanced mix" : total ? "Rule of thumb: at least as many browns as greens (2+ of each)" : "Bin is empty") + "</div></div></div>" +
      '<div class="compost-stage">' + ["Fresh scraps", "Breaking down", "Crumbly", "Rich compost!"].map(function (x, i) { return '<span class="' + (st >= i && total ? "on" : "") + '">' + (st >= i && total ? "● " : "○ ") + x + "</span>"; }).join("") + "</div>" +
      '<div class="tip" id="compostMsg" role="status" aria-live="polite">' + esc(msg) + "</div>" +
      '<div class="row">' + (st >= 3 ? '<button class="btn btn-primary grow" data-act="go" data-to="ar" data-mode="viewer">🪴 Use compost on AR plant</button>' : '<button class="btn btn-primary grow" data-act="turn" ' + (k.balanced ? "" : "disabled") + '>🔄 Turn the pile (' + st + "/3)</button>") +
      '<button class="btn btn-ghost btn-sm" data-act="compost-reset">Empty</button></div></div>';
    h += '<div class="items">' + COMPOST_ITEMS.map(function (it) {
      var used = state.compost.added.indexOf(it.id) >= 0;
      return '<button class="item' + (used ? " used" : "") + '" data-act="toss" data-id="' + it.id + '" aria-label="Add ' + esc(it.n) + '"><span class="e">' + it.e + "</span>" + esc(it.n) + "</button>";
    }).join("") + "</div>";
    h += '<p class="demo-note" style="margin-left:0">A mini virtual-composting game. It teaches what belongs in a real compost bin before you try the hard "Start a Compost Bin" challenge.</p></div>';
    return h;
  }
  function tossItem(id, btn) {
    var it = CI[id], bin = $("#bin");
    if (it.t === "x") {
      btn.classList.remove("nope"); void btn.offsetWidth; btn.classList.add("nope");
      bin.classList.remove("shake"); void bin.offsetWidth; bin.classList.add("shake");
      state.compost.msg = "🚫 " + it.n + ": " + it.why;
      $("#compostMsg").textContent = state.compost.msg;
      logEvent("compost:wrong:" + id);
      save(); return;
    }
    if (state.compost.turns >= 3) { toast("This batch is finished. Empty the bin to start again."); return; }
    var br = btn.getBoundingClientRect(), r = bin.getBoundingClientRect();
    btn.style.setProperty("--dx", (r.left + r.width / 2 - br.left - br.width / 2) + "px");
    btn.style.setProperty("--dy", (r.top + r.height / 2 - br.top - br.height / 2) + "px");
    btn.classList.add("fly");
    state.compost.added.push(id);
    state.compost.msg = it.t === "g" ? "✅ " + it.n + " is a green (nitrogen-rich). Nice!" : "✅ " + it.n + " is a brown (carbon-rich). Great for airflow!";
    logEvent("compost:add:" + id);
    save();
    setTimeout(refresh, reduceMotion() ? 10 : 520);
  }
  function turnPile() {
    if (!compostCounts().balanced) return;
    state.compost.turns = Math.min(3, state.compost.turns + 1);
    var b = $("#bin"); if (b) { b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake"); }
    state.compost.msg = ["", "🔄 Air gets in, so microbes start breaking things down.", "🔄 It's getting darker and crumbly. Almost there!", "🎉 Rich, earthy compost is ready! Use it to boost your AR plant."][state.compost.turns];
    if (state.compost.turns === 3) {
      state.ar.compostBoost = (state.ar.compostBoost || 0) + 1;
      if (!state.ar.compostDone) { state.ar.compostDone = true; award(25); var l = []; checkBadges(l); toast("+25 pts" + (l.length ? " · Badge: " + BADGE[l[0]].name : "")); }
      confetti(80);
    }
    logEvent("compost:turn:" + state.compost.turns);
    save();
    setTimeout(refresh, 420);
  }

  /* ---------- TEAMS: weekly missions + kind leaderboard ---------- */
  function resetDays() { var d = new Date().getDay(); return ((8 - d) % 7) || 7; }
  RENDER.teams = function () {
    var my = TEAMS[0];
    var h = topBar("Team Missions", "Weekly · resets in " + resetDays() + " day" + (resetDays() === 1 ? "" : "s"));
    h += '<div class="stagger"><div class="team-hero"><div class="small" style="opacity:.85;font-weight:800">YOUR TEAM</div><h2>' + my.e + " " + my.name + '</h2><div class="small" style="opacity:.9">' + my.motto + '</div><div class="members">' +
      '<span title="You">' + STAGES[stageIndex()].e + "</span>" + TEAMMATES.map(function (m) { return '<span title="' + m.name + '">' + m.e + "</span>"; }).join("") + "</div>" +
      '<div class="row" style="margin-top:10px;justify-content:space-between"><span class="small bold">You: ' + fmt(state.weekPts) + " pts this week</span><span class=\"small bold\">Team: " + fmt(teamScore("leaf")) + " pts</span></div></div>";
    h += '<div class="section-title"><h2>This week\'s missions</h2></div><div class="wrap">';
    MISSIONS.forEach(function (m) {
      var p = missionProgress(m), done = p >= m.goal, mine = state.missions[m.id] || 0;
      h += '<div class="card mission"><div class="m-top"><div class="m-ic">' + m.e + '</div><div class="grow"><h3>' + esc(m.title) + '</h3><div class="small muted">Linked: ' + esc(m.link) + "</div></div>" +
        (done ? '<span class="chip">✓ Done</span>' : '<span class="chip sun">+' + m.reward + "</span>") + "</div>" +
        '<div class="bar sky" style="margin-top:10px"><i data-w="' + (p / m.goal * 100) + '"></i></div>' +
        '<div class="m-foot"><span class="small bold">' + p + " / " + m.goal + '</span><span class="small muted">' + (done ? "Mission complete. Everyone gets the reward 🎉" : (m.goal - p) + " to go") + "</span></div>" +
        '<div class="contrib"><span>You +' + mine + "</span>" + TEAMMATES.map(function (t, i) { return "<span>" + t.e + " " + t.name + " +" + ((m.base + i * 3) % 7 + 2) + "</span>"; }).join("") + "</div></div>";
    });
    h += "</div>";
    // leaderboard
    var mode = state.settings.lbMode;
    h += '<div class="section-title"><h2>Leaderboard</h2><span class="tiny muted bold">Kind mode 💚</span></div>';
    h += '<div class="seg" role="tablist" aria-label="Leaderboard view"><button data-act="lbmode" data-m="ranks" class="' + (mode === "ranks" ? "on" : "") + '">🏆 Ranks</button><button data-act="lbmode" data-m="together" class="' + (mode === "together" ? "on" : "") + '">🌍 Team totals</button></div>';
    h += '<div class="wrap" style="margin-top:10px"><div class="card toggle-row"><div><b class="small">Hide my team\'s rank</b><div class="tiny muted">Focus on progress, not position</div></div><label class="switch"><input type="checkbox" data-input="hiderank" ' + (state.settings.hideRank ? "checked" : "") + ' aria-label="Hide my team rank"/><i></i></label></div></div>';
    var sorted = TEAMS.slice().sort(function (a, b) { return teamScore(b.id) - teamScore(a.id); });
    var myRank = sorted.indexOf(my) + 1;
    if (mode === "ranks") {
      var msg;
      if (state.settings.hideRank) msg = ["🌱", "Rank hidden. You've added " + fmt(state.weekPts) + " pts to Leaf Legends this week. That's what matters!"];
      else if (myRank === 1) msg = ["🌟", "Leaf Legends is leading! Why not invite another class to a joint mission?"];
      else { var above = sorted[myRank - 2]; var gap = teamScore(above.id) - teamScore("leaf"); msg = ["💪", "Only " + fmt(gap) + " pts behind " + above.name + ". About " + Math.max(1, Math.ceil(gap / 5 / 35)) + " medium challenge(s) each would close the gap!"]; }
      h += '<div class="kind-msg"><span class="e">' + msg[0] + "</span><span>" + esc(msg[1]) + "</span></div>";
      h += '<div class="wrap" style="margin-top:10px">' + sorted.map(function (t, i) {
        var me = t.id === "leaf";
        var rank = (me && state.settings.hideRank) ? "🌿" : (i + 1);
        return '<div class="lb-row' + (me ? " me" : "") + '"><span class="lb-rank">' + rank + '</span><span class="lb-ava" style="background:' + t.color + '22">' + t.e + '</span><div><div class="lb-name">' + esc(t.name) + (me ? " (you)" : "") + '</div><div class="lb-sub">' + esc(t.motto.replace(" · your team", "")) + '</div></div><span class="lb-pts">' + fmt(teamScore(t.id)) + "</span></div>";
      }).join("") + "</div>";
      h += '<p class="demo-note">Every action counts the same for the planet 🌍. Ranks reset weekly so everyone gets a fresh start.</p>';
    } else {
      var total = TEAMS.reduce(function (s, t) { return s + teamScore(t.id); }, 0);
      var alpha = TEAMS.slice().sort(function (a, b) { return a.name.localeCompare(b.name); });
      h += '<div class="wrap" style="margin-top:10px"><div class="card together"><div class="small bold muted">Together this week, 5 classes earned</div><div class="big"><span data-count="' + total + '">0</span> pts</div>' +
        '<div class="stackbar">' + alpha.map(function (t) { return '<i style="background:' + t.color + '" data-w="' + (teamScore(t.id) / total * 100) + '"></i>'; }).join("") + "</div>" +
        '<div class="legend">' + alpha.map(function (t) { return "<span><b style=\"background:" + t.color + '"></b>' + t.e + " " + esc(t.name) + "</span>"; }).join("") + "</div>" +
        '<div class="tip" style="margin-bottom:0">🌍 Shared goal: 10,000 pts grows a real GreenWall mural at school. ' + Math.round(total / 100) + "% there!</div></div></div>";
    }
    h += '<div class="section-title"><h2>Teammates</h2><span class="tiny muted bold">A–Z, not ranked</span></div><div class="wrap">';
    var mates = [{ name: state.name + " (you)", e: STAGES[stageIndex()].e, pts: state.weekPts, me: true }].concat(TEAMMATES.slice().sort(function (a, b) { return a.name.localeCompare(b.name); }));
    h += mates.map(function (m) {
      return '<div class="lb-row' + (m.me ? " me" : "") + '" style="grid-template-columns:38px 1fr auto"><span class="lb-ava">' + m.e + '</span><div><div class="lb-name">' + esc(m.name) + '</div><div class="lb-sub">' + fmt(m.pts) + " pts this week</div></div>" + (m.me ? "" : '<button class="btn btn-soft btn-sm" data-act="cheer" data-n="' + esc(m.name) + '">🌟 Cheer</button>') + "</div>";
    }).join("") + '<p class="demo-note" style="margin-left:0">Teams and teammates are fictional demo data for this prototype.</p></div></div>';
    return h;
  };
  AFTER.teams = function (el) { animateBars(el); };

  /* ---------- ME: progress dashboard ---------- */
  RENDER.me = function () {
    var si = stageIndex(), st = STAGES[si], next = STAGES[si + 1], n = state.completions.length, hp = health();
    var imp = impactTotals();
    var h = topBar("My GreenWall", "Progress dashboard");
    h += '<div class="stagger"><div class="card me-hero"><button class="avatar-box" data-act="go" data-to="avatar" aria-label="Open avatar studio">' + avatarSVG() + "</button><div>" +
      '<div class="small muted bold">' + esc(state.name) + '</div><div class="stage-name">' + st.e + " " + st.name + "</div>" +
      '<div class="lvl"><span>Level ' + level() + '</span><span class="muted">' + (state.lifetime % 150) + "/150 XP</span></div><div class=\"bar\"><i data-w=\"" + Math.round(levelProgress() * 100) + '"></i></div>' +
      '<div class="lvl"><span>Health</span><span class="muted">' + hp + '%</span></div><div class="bar sun"><i data-w="' + hp + '"></i></div>' +
      '<div class="tiny muted" style="margin-top:6px">' + (next ? (next.min - n) + " more actions to " + next.name : "Fully evolved!") + "</div></div></div>";
    h += '<div class="stats4"><div class="stat"><div class="e">🌿</div><b data-count="' + state.points + '">0</b><span>eco-points</span></div><div class="stat"><div class="e">🔥</div><b>' + state.streak + '</b><span>day streak</span></div><div class="stat"><div class="e">✅</div><b data-count="' + n + '">0</b><span>actions</span></div><div class="stat"><div class="e">🏅</div><b>' + state.badges.length + '</b><span>badges</span></div></div>';
    // impact meter
    h += '<div class="section-title"><h2>Impact meter</h2><span class="tiny muted bold">estimates</span></div><div class="wrap"><div class="impact-grid">' +
      '<div class="impact co2"><div class="fill" data-h="' + Math.min(100, imp.co2 / 5 * 100) + '"></div><div class="e">☁️</div><b><span data-count="' + imp.co2 + '" data-dec="1">0</span> kg</b><span>CO₂e avoided</span></div>' +
      '<div class="impact water"><div class="fill" data-h="' + Math.min(100, imp.water / 100 * 100) + '"></div><div class="e">💧</div><b><span data-count="' + imp.water + '">0</span> L</b><span>water saved</span></div>' +
      '<div class="impact plastic"><div class="fill" data-h="' + Math.min(100, imp.plastic / 1000 * 100) + '"></div><div class="e">🧴</div><b><span data-count="' + imp.plastic + '">0</span> g</b><span>plastic avoided</span></div></div>' +
      '<p class="est-note">Illustrative estimates from fixed per-action values in this prototype, not measurements. A production version would use sourced emission & water factors.</p></div>';
    // weekly chart
    var cols = [], max = 1, counts = [];
    for (var i = 6; i >= 0; i--) { var k = dayKey(daysAgo(i)); var c = state.completions.filter(function (x) { return x.day === k; }).length; counts.push([i, c]); max = Math.max(max, c); }
    h += '<div class="section-title"><h2>This week</h2><span class="tiny muted bold">actions per day</span></div><div class="wrap"><div class="card"><div class="week-chart">' + counts.map(function (p) {
      return '<div class="col' + (p[0] === 0 ? " today" : "") + '"><em>' + p[1] + '</em><i data-h="' + (p[1] / max * 78 + (p[1] ? 6 : 2)) + '"></i><span>' + (p[0] === 0 ? "Today" : "SMTWTFS"[daysAgo(p[0]).getDay()]) + "</span></div>";
    }).join("") + "</div></div></div>";
    // badges
    h += '<div class="section-title"><h2>Badges</h2><span class="tiny muted bold">' + state.badges.length + "/" + BADGES.length + '</span></div><div class="wrap"><div class="badges">' + BADGES.map(function (b) {
      var got = state.badges.indexOf(b.id) >= 0, isNew = state.newBadges.indexOf(b.id) >= 0;
      return '<button class="badge' + (got ? "" : " locked") + (isNew ? " new" : "") + '" data-act="badge" data-id="' + b.id + '"><div class="medal">' + b.e + "</div>" + esc(b.name) + "</button>";
    }).join("") + "</div></div>";
    // menu
    h += '<div class="section-title"><h2>More</h2></div><div class="wrap menu-list">' +
      menuItem("avatar", "🎨", "Avatar studio", "Evolution, accessories & colours") +
      menuItem("rewards", "🎁", "Rewards & vouchers", fmt(state.points) + " pts to spend") +
      menuItem("settings", "⚙️", "Settings & privacy", "Dark mode, text size, colour-blind palette, your data") +
      '<button class="menu-item" data-act="feedback"><span class="mi-ic">📝</span><span>Tester feedback<span class="mi-sub">Help improve GreenWall (Stage 4 testing)</span></span><span class="chev">' + ICON.chev + "</span></button></div></div>";
    state.newBadges = []; save();
    return h;
  };
  function menuItem(to, e, t, sub) { return '<button class="menu-item" data-act="go" data-to="' + to + '"><span class="mi-ic">' + e + "</span><span>" + esc(t) + '<span class="mi-sub">' + esc(sub) + '</span></span><span class="chev">' + ICON.chev + "</span></button>"; }
  AFTER.me = function (el) { animateBars(el); };

  /* ---------- AVATAR STUDIO ---------- */
  var previewStage = null;
  RENDER.avatar = function () {
    var si = stageIndex(), show = previewStage != null ? previewStage : si;
    var h = subTop("Avatar studio", "Your eco-self grows with every real action");
    h += '<div class="studio-stage"><div class="avatar-box" id="studioAvatar">' + avatarSVG({ stage: show }) + "</div>" +
      (previewStage != null && previewStage !== si ? '<span class="chip sky" style="position:absolute;bottom:10px;left:10px">Preview · not unlocked yet</span>' : "") + "</div>";
    h += '<div class="stage-track">' + STAGES.map(function (s, i) {
      return '<button class="stage-step' + (i === show ? " on" : i <= si ? " past" : "") + '" data-act="preview-stage" data-s="' + i + '"><span class="e">' + (i <= si ? s.e : "🔒") + "</span>" + esc(s.name) + '<div class="tiny muted">' + s.min + "+ actions</div></button>";
    }).join("") + "</div>";
    h += '<p class="demo-note">Tap a stage to preview it. Growth is earned: ' + state.completions.length + " actions so far. Health (" + health() + "%) follows your last 3 days of activity.</p>";
    h += '<div class="section-title"><h2>Accessories</h2><span class="tiny muted bold">' + fmt(state.points) + ' pts</span></div><div class="wrap"><div class="acc-grid">' + ACCESSORIES.map(function (a) {
      var owned = state.owned.indexOf(a.id) >= 0 || (a.badge && state.badges.indexOf(a.badge) >= 0);
      var on = state.equipped[a.slot] === a.id;
      var lockTxt = a.badge ? "Badge: " + BADGE[a.badge].name : a.cost + " pts";
      return '<button class="acc' + (on ? " on" : "") + (owned ? "" : " lock") + '" data-act="acc" data-id="' + a.id + '" aria-pressed="' + on + '">' + (owned ? "" : '<span class="lock-ic">🔒</span>') + '<span class="e">' + a.e + "</span>" + esc(a.name) +
        '<span class="cost">' + (on ? "Wearing" : owned ? "Tap to wear" : esc(lockTxt)) + "</span></button>";
    }).join("") + "</div></div>";
    h += '<div class="section-title"><h2>Planter</h2></div><div class="wrap"><div class="swatches">' + POTS.map(function (p) {
      return '<button class="swatch' + (state.pot === p.id ? " on" : "") + '" style="background:' + p.color + '" data-act="pot" data-id="' + p.id + '" aria-label="' + esc(p.name) + ' planter" title="' + esc(p.name) + '"></button>';
    }).join("") + "</div></div>";
    h += '<div class="section-title"><h2>Leaf colour</h2></div><div class="wrap"><div class="swatches">' + LEAF_TINTS.map(function (t) {
      return '<button class="swatch' + (state.tint === t.id ? " on" : "") + '" style="background:' + t.c1 + '" data-act="tint" data-id="' + t.id + '" aria-label="' + esc(t.name) + ' leaves" title="' + esc(t.name) + '"></button>';
    }).join("") + "</div>";
    h += '<label class="field"><span>Avatar name</span><input type="text" maxlength="24" value="' + esc(state.name) + '" data-input="name"/></label></div>';
    return h;
  };
  function redrawStudio() {
    var box = $("#studioAvatar"); if (box) box.innerHTML = avatarSVG({ stage: previewStage != null ? previewStage : stageIndex() });
  }

  /* ---------- REWARDS ---------- */
  RENDER.rewards = function () {
    var h = subTop("Rewards", "Spend eco-points on real-world perks");
    h += '<div class="wallet"><div class="small bold">Your balance</div><div class="big"><span data-count="' + state.points + '">0</span> pts</div><div class="small bold" style="margin-top:4px">Lifetime earned: ' + fmt(state.lifetime) + " · Level " + level() + "</div></div>";
    h += '<div class="section-title"><h2>Eco-discount vouchers</h2></div><div class="wrap">' + VOUCHERS.map(function (v) {
      var can = state.points >= v.cost;
      return '<div class="voucher"><div class="v-ic">' + v.e + '</div><div><div class="tiny muted bold">' + esc(v.partner) + '</div><h3>' + esc(v.title) + '</h3><div class="v-foot"><span class="chip sun">' + v.cost + " pts</span>" +
        '<button class="btn btn-sm ' + (can ? "btn-primary" : "btn-ghost") + '" data-act="redeem" data-id="' + v.id + '" ' + (can ? "" : "disabled") + ">" + (can ? "Redeem" : "Need " + (v.cost - state.points) + " more") + "</button></div></div></div>";
    }).join("") + "</div>";
    h += '<p class="demo-note">Partners are fictional examples for this prototype. Codes are generated locally and cannot be spent anywhere real.</p>';
    h += '<div class="section-title"><h2>My vouchers</h2><span class="tiny muted bold">' + state.vouchers.length + "</span></div><div class=\"wrap\">";
    h += state.vouchers.length ? state.vouchers.slice().reverse().map(function (v) {
      var meta = VOUCHERS.filter(function (x) { return x.id === v.id; })[0];
      return '<div class="voucher"><div class="v-ic">' + meta.e + '</div><div><div class="tiny muted bold">' + esc(meta.partner) + " · " + new Date(v.ts).toLocaleDateString() + '</div><h3>' + esc(meta.title) + '</h3><div class="v-foot"><span class="code">' + v.code + '</span><button class="btn btn-soft btn-sm" data-act="copy" data-code="' + v.code + '">Copy</button></div></div></div>';
    }).join("") : '<div class="card empty">No vouchers yet. Redeem one above!</div>';
    h += "</div>";
    h += '<div class="section-title"><h2>Recognition</h2></div><div class="wrap"><div class="card small">🏅 Badges and avatar accessories are also rewards. Earn them in the <button class="why-btn" data-act="go" data-to="avatar">Avatar studio</button> and on your <button class="why-btn" data-act="go" data-to="me">dashboard</button>. Team mission rewards go to everyone in the team.</div></div>';
    return h;
  };
  AFTER.rewards = function (el) { animateBars(el); };
  function redeem(id) {
    var v = VOUCHERS.filter(function (x) { return x.id === id; })[0];
    if (!v || state.points < v.cost) return;
    openSheet('<div class="result"><div class="r-emoji">' + v.e + '</div><h2 id="sheetTitle">Redeem ' + esc(v.title) + "?</h2><p class=\"muted\">" + v.cost + " pts will be deducted. Balance after: " + fmt(state.points - v.cost) + ' pts.</p><div style="display:flex;gap:8px;margin-top:14px"><button class="btn btn-ghost" style="flex:1" data-act="close-sheet">Cancel</button><button class="btn btn-primary" style="flex:1" data-act="redeem-confirm" data-id="' + id + '">Redeem</button></div></div>');
  }
  function redeemConfirm(id) {
    var v = VOUCHERS.filter(function (x) { return x.id === id; })[0];
    if (!v || state.points < v.cost) return closeSheet();
    state.points -= v.cost;
    var code = "GW-" + v.ab + "-" + randCode(4) + "-" + randCode(2);
    state.vouchers.push({ id: id, code: code, ts: Date.now() });
    save(); logEvent("redeem:" + id);
    openSheet('<div class="result"><div class="r-emoji">🎉</div><h2 id="sheetTitle">Voucher unlocked!</h2><p class="muted">' + esc(v.partner) + " · " + esc(v.title) + '</p><div style="margin:16px 0"><span class="code" style="font-size:20px">' + code + '</span></div><p class="small muted">Saved in My vouchers. New balance: ' + fmt(state.points) + ' pts.</p><button class="btn btn-primary btn-block" style="margin-top:12px" data-act="close-sheet">Done</button></div>');
    confetti(70);
    sheetCloseCb = refresh;
  }

  /* ---------- SETTINGS & PRIVACY ---------- */
  function setRow(e, title, sub, key) {
    return '<div class="set-row"><span class="s-ic">' + e + '</span><div class="s-txt"><b>' + esc(title) + "</b><span>" + esc(sub) + '</span></div><label class="switch"><input type="checkbox" data-input="setting" data-key="' + key + '" ' + (state.settings[key] ? "checked" : "") + ' aria-label="' + esc(title) + '"/><i></i></label></div>';
  }
  RENDER.settings = function () {
    var h = subTop("Settings", "Accessibility · notifications · privacy");
    h += '<div class="section-title"><h2>Accessibility</h2></div><div class="card set-group" style="padding:0">' +
      setRow("🌙", "Dark mode", "Easier on the eyes at night", "dark") +
      setRow("🔠", "Larger text", "Increases text size across the app", "large") +
      setRow("🎨", "Colour-blind-safe palette", "Blue / orange / purple tiers, never red vs green", "cb") +
      setRow("🧘", "Reduce motion", "Turns off confetti, sway and slide animations", "motion") + "</div>";
    h += '<div class="section-title"><h2>Notifications</h2></div><div class="card set-group" style="padding:0">' +
      setRow("🔔", "Gentle reminders", "Max 4 per session in this demo. No guilt-trip messages", "notif") +
      '<div class="set-row"><span class="s-ic">📣</span><div class="s-txt"><b>Send a demo notification</b><span>See how a reminder banner looks</span></div><button class="btn btn-soft btn-sm" data-act="demo-notif">Send</button></div></div>';
    h += '<div class="section-title"><h2>Fair play</h2></div><div class="card set-group" style="padding:0">' +
      setRow("🙈", "Hide my team's rank", "Show progress and team totals instead", "hideRank") +
      setRow("🧾", "Log my taps for tester report", "Records screen visits locally to help Stage 4 testing", "logTaps") + "</div>";
    var bytes = 0; try { bytes = (localStorage.getItem(KEY) || "").length; } catch (e) { /* */ }
    h += '<div class="section-title"><h2>Your data</h2></div><div class="wrap"><div class="card small"><b>What GreenWall stores, only on this device (localStorage, ~' + Math.max(1, Math.round(bytes / 1024)) + ' KB):</b><ul class="data-list">' +
      "<li>Avatar name, look, eco-points, level, streak and badges</li><li>Completed challenges + your text descriptions (" + state.proofs.length + " proofs)</li><li>Redeemed voucher codes (" + state.vouchers.length + ")</li><li>Settings, tester feedback (" + state.feedback.length + ") and an optional tap log (" + state.events.length + " events)</li></ul>" +
      '<b style="display:block;margin-top:8px">What it never stores or sends:</b><ul class="data-list"><li>Your photos (analysed in-browser, then discarded)</li><li>Camera frames from the AR viewer</li><li>Location, contacts or any account details. There is no server.</li></ul>' +
      '<div class="row" style="margin-top:12px;flex-wrap:wrap"><button class="btn btn-soft btn-sm" data-act="export-data">⬇ Download my data</button><button class="btn btn-danger btn-sm" data-act="clear-data">🗑 Clear all data</button></div></div></div>';
    h += '<p class="demo-note">Digital GreenWall prototype · GreenBloom Tech Pvt. Ltd. (scenario) · Built by Dhwanan Bhatt (2505556) for CRS AI: Critical & Creative Thinking.</p>';
    return h;
  };
  function applySettings() {
    var s = state.settings, root = document.documentElement;
    root.setAttribute("data-theme", s.dark ? "dark" : "light");
    root.classList.toggle("large-text", !!s.large);
    root.classList.toggle("cb-safe", !!s.cb);
    root.classList.toggle("reduce-motion", !!s.motion);
  }
  function download(name, text, type) {
    try {
      var blob = new Blob([text], { type: type || "text/plain" });
      var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      toast("Downloaded " + name);
    } catch (e) { toast("Download blocked by this browser."); }
  }

  /* ---------- Notifications inbox ---------- */
  function openInbox() {
    state.unread = 0; save();
    $$(".bell-dot").forEach(function (d) { d.style.display = "none"; });
    var h = '<h2 id="sheetTitle">Notifications</h2><p class="small muted">Simulated push notifications · calm by design</p><div style="margin-top:8px">' +
      (state.notifs.length ? state.notifs.map(function (n) {
        return '<div class="notif"><div class="n-ic">' + n.e + '</div><div class="grow"><b>' + esc(n.t) + "</b><p>" + esc(n.b) + "</p><time>" + timeAgo(n.ts) + "</time></div></div>";
      }).join("") : '<div class="empty">All caught up 🌿</div>') + '</div><button class="btn btn-soft btn-block" style="margin-top:12px" data-act="demo-notif">Send a demo notification</button>';
    openSheet(h);
  }
  function timeAgo(ts) {
    var s = (Date.now() - ts) / 1000;
    if (s < 60) return "just now"; if (s < 3600) return Math.floor(s / 60) + " min ago"; if (s < 86400) return Math.floor(s / 3600) + " h ago";
    return Math.floor(s / 86400) + " d ago";
  }

  /* ---------- Tester feedback drawer (Stage 4: test, reflect, iterate) ---------- */
  var FB_Q = [
    ["ease", "Ease of navigation"], ["avatar", "The avatar motivates me"], ["challenges", "Challenges are clear & doable"],
    ["proof", "Photo proof + AI check felt fair"], ["ar", "AR viewer / compost lab was fun"], ["leaderboard", "Leaderboard felt comfortable (1 = anxious)"], ["visual", "Visual design & colours"]
  ];
  var fbDraft = {};
  function openFeedback() {
    fbDraft = {};
    var h = '<div class="row" style="justify-content:space-between"><h2 id="drawerTitle">Tester feedback</h2><button class="round-btn" data-act="close-drawer" aria-label="Close">✕</button></div>' +
      '<p class="small muted" style="margin-top:4px">Stage 4 · Test, reflect & iterate. Ask a classmate to try the app for 5 minutes, then fill this in together. Saved on this device and exportable.</p>' +
      '<label class="field"><span>Tester name or alias</span><input type="text" id="fbName" maxlength="40" placeholder="e.g. Tester A"/></label>' +
      '<label class="field"><span>Role</span><select id="fbRole"><option>Classmate</option><option>Teacher</option><option>Family member</option><option>Other</option></select></label>';
    FB_Q.forEach(function (q) {
      h += '<div class="field"><span>' + esc(q[1]) + '</span><div class="rate" data-q="' + q[0] + '">' + [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" data-act="rate" data-q="' + q[0] + '" data-v="' + n + '" aria-label="' + n + ' of 5">' + n + "</button>"; }).join("") + '</div><div class="rate-lbl"><span>1 low</span><span>5 high</span></div></div>';
    });
    h += '<label class="field"><span>What worked well?</span><textarea id="fbGood" rows="2"></textarea></label>' +
      '<label class="field"><span>What was confusing or frustrating?</span><textarea id="fbBad" rows="2"></textarea></label>' +
      '<label class="field"><span>Accessibility, fairness or privacy concerns?</span><textarea id="fbEthics" rows="2"></textarea></label>' +
      '<label class="field"><span>One change you would make</span><textarea id="fbIdea" rows="2"></textarea></label>' +
      '<div class="row" style="margin-top:14px;flex-wrap:wrap"><button class="btn btn-primary" data-act="fb-save">Save response</button><button class="btn btn-soft" data-act="fb-export">⬇ Export testing log</button></div>';
    h += '<div class="hr"></div><b>Saved responses (' + state.feedback.length + ")</b>" + (state.feedback.length ? state.feedback.slice().reverse().map(function (f) {
      return '<div class="fb-entry"><b>' + esc(f.name || "Anonymous") + "</b> · " + esc(f.role) + ' <span class="muted">' + new Date(f.ts).toLocaleString() + "</span><div class=\"small muted\">" + FB_Q.map(function (q) { return q[0] + ": " + (f.ratings[q[0]] || "–"); }).join(" · ") + "</div>" + (f.bad ? '<div class="small">⚠ ' + esc(f.bad) + "</div>" : "") + "</div>";
    }).join("") : '<p class="small muted">No responses yet.</p>');
    $("#drawerInner").innerHTML = h;
    $("#drawer").classList.add("open"); $("#drawer").setAttribute("aria-hidden", "false");
    $("#drawerBackdrop").classList.add("open");
    logEvent("feedback:open");
  }
  function closeDrawer() { $("#drawer").classList.remove("open"); $("#drawer").setAttribute("aria-hidden", "true"); $("#drawerBackdrop").classList.remove("open"); }
  function saveFeedback() {
    var f = { ts: Date.now(), name: $("#fbName").value.trim(), role: $("#fbRole").value, ratings: fbDraft,
      good: $("#fbGood").value.trim(), bad: $("#fbBad").value.trim(), ethics: $("#fbEthics").value.trim(), idea: $("#fbIdea").value.trim(),
      device: (window.innerWidth <= 600 ? "mobile" : "desktop") + " " + window.innerWidth + "x" + window.innerHeight };
    if (!Object.keys(fbDraft).length && !f.good && !f.bad) { toast("Add at least one rating or comment."); return; }
    state.feedback.push(f); save();
    toast("Feedback saved. Thank you! 💚");
    openFeedback();
  }
  function exportFeedback() {
    var L = [];
    L.push("DIGITAL GREENWALL · STAGE 4 TESTING LOG");
    L.push("Prototype by Dhwanan Bhatt (2505556) · exported " + new Date().toString());
    L.push("Responses: " + state.feedback.length);
    L.push("");
    if (state.feedback.length) {
      var avg = {};
      FB_Q.forEach(function (q) {
        var v = state.feedback.map(function (f) { return f.ratings[q[0]]; }).filter(Boolean);
        avg[q[0]] = v.length ? (v.reduce(function (a, b) { return a + b; }, 0) / v.length).toFixed(2) : "n/a";
        L.push("AVG " + q[1] + ": " + avg[q[0]] + " (" + v.length + " ratings)");
      });
      L.push("");
    }
    state.feedback.forEach(function (f, i) {
      L.push("---- Response " + (i + 1) + " ----");
      L.push("Tester: " + (f.name || "Anonymous") + " (" + f.role + ") · " + new Date(f.ts).toString() + " · " + f.device);
      FB_Q.forEach(function (q) { L.push("  " + q[1] + ": " + (f.ratings[q[0]] || "-")); });
      L.push("  Worked well: " + (f.good || "-"));
      L.push("  Confusing: " + (f.bad || "-"));
      L.push("  Ethics/accessibility: " + (f.ethics || "-"));
      L.push("  Suggested change: " + (f.idea || "-"));
      L.push("");
    });
    L.push("---- Interaction observations (local tap log, " + state.events.length + " events) ----");
    var counts = {};
    state.events.forEach(function (e) { var k = e.ev.split(":").slice(0, 2).join(":"); counts[k] = (counts[k] || 0) + 1; });
    Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; }).forEach(function (k) { L.push("  " + k + " × " + counts[k]); });
    L.push("");
    L.push("Raw events:");
    state.events.forEach(function (e) { L.push("  " + new Date(e.t).toISOString() + "  " + e.ev); });
    download("GreenWall_Testing_Log.txt", L.join("\n"));
    logEvent("feedback:export");
  }

  /* ---------- Intro / onboarding ---------- */
  var introPot = null;
  function showIntro() {
    var el = $("#intro");
    introPot = state.pot;
    el.innerHTML = '<div><div class="chip" style="background:rgba(255,255,255,.7);color:#0F2F22">GreenBloom Tech presents</div><h1 style="margin-top:10px">Digital<br>GreenWall</h1><p>Grow a living eco-avatar by doing small, real nature actions every day, with your team.</p></div>' +
      '<div class="avatar-box" id="introAvatar">' + avatarSVG({ stage: 0, health: 90, equipped: { head: "sunhat" } }) + "</div>" +
      '<label class="field"><span>Name your avatar</span><input type="text" id="introName" maxlength="24" placeholder="e.g. Tulsi, Neem, Sprout" value="' + (state.name === "Eco Explorer" ? "" : esc(state.name)) + '"/></label>' +
      '<div class="pots" role="radiogroup" aria-label="Choose a planter">' + POTS.map(function (p) { return '<button class="pot-opt' + (p.id === introPot ? " on" : "") + '" style="background:' + p.color + '" data-act="intro-pot" data-id="' + p.id + '" aria-label="' + esc(p.name) + '"></button>'; }).join("") + "</div>" +
      '<div class="spacer"></div><button class="btn btn-primary btn-block" data-act="intro-go" style="margin-top:16px">Let\'s grow 🌱</button><div class="intro-foot">Prototype · demo data included · everything stays on your device</div>';
    el.hidden = false;
  }
  function finishIntro() {
    var n = ($("#introName") || {}).value;
    if (n && n.trim()) state.name = n.trim().slice(0, 24);
    state.pot = introPot || state.pot;
    state.introDone = true; save();
    var el = $("#intro"); el.classList.add("hide");
    setTimeout(function () { el.hidden = true; el.classList.remove("hide"); }, 520);
    logEvent("intro:done");
    refresh();
  }

  /* ---------- Mobile tools menu (toolbar is hidden on phones) ---------- */
  function openMobileMenu() {
    openSheet('<h2 id="sheetTitle">Prototype tools</h2><div class="menu-list" style="margin-top:12px">' +
      '<button class="menu-item" data-act="demo-notif"><span class="mi-ic">📣</span><span>Demo notification<span class="mi-sub">Show a simulated push banner</span></span></button>' +
      '<button class="menu-item" data-act="go-close" data-to="settings"><span class="mi-ic">⚙️</span><span>Settings & privacy<span class="mi-sub">Dark mode, text size, your data</span></span></button>' +
      '<button class="menu-item" data-act="feedback"><span class="mi-ic">📝</span><span>Tester feedback<span class="mi-sub">Rate the prototype, export the log</span></span></button>' +
      '<button class="menu-item" data-act="reset"><span class="mi-ic">↺</span><span>Reset demo<span class="mi-sub">Restore the starting demo data</span></span></button></div>');
  }
  function confirmReset() {
    openSheet('<div class="result"><div class="r-emoji">↺</div><h2 id="sheetTitle">Reset the demo?</h2><p class="muted">This restores the starting demo data (sapling, 6-day streak, 265 pts) and clears vouchers, proofs and settings on this device. Tester feedback is kept.</p><div style="display:flex;gap:8px;margin-top:14px"><button class="btn btn-ghost" style="flex:1" data-act="close-sheet">Cancel</button><button class="btn btn-danger" style="flex:1" data-act="reset-confirm">Reset</button></div></div>');
  }
  function doReset(clearAll) {
    var keepFb = clearAll ? [] : state.feedback;
    var keepName = state.name;
    stopCamera(); camStatus = "idle";
    state = seedState();
    state.feedback = keepFb;
    if (!clearAll) { state.introDone = true; state.name = keepName; }
    if (clearAll) { try { localStorage.removeItem(KEY); } catch (e) { /* */ } }
    else save();
    applySettings(); previewStage = null; arMode = "viewer"; questFilter = "all";
    closeSheet();
    go("home");
    if (clearAll) showIntro();
    toast(clearAll ? "All data cleared from this device." : "Demo reset 🌱");
  }

  /* ------------------------------------------------------------------------
     10. Event delegation
     ------------------------------------------------------------------------ */
  var ACTIONS = {
    go: function (el) { closeSheet(); go(el.getAttribute("data-to"), { mode: el.getAttribute("data-mode") }); },
    "go-close": function (el) { closeSheet(); setTimeout(function () { go(el.getAttribute("data-to")); }, 200); },
    back: function () { previewStage = null; go(SUBS[current] || "home"); },
    tab: function (el) { go(el.getAttribute("data-tab")); },
    flow: function (el) { var f = FLOW.filter(function (x) { return x.id === el.getAttribute("data-flow"); })[0]; closeSheet(); if (f.go) go(f.go[0], { mode: f.go[1] }); else go(f.id, { mode: f.id === "ar" ? "viewer" : null }); },
    "open-ch": function (el) { openChallenge(el.getAttribute("data-id")); },
    proof: function (el) { openProof(el.getAttribute("data-id")); },
    "proof-edit": function () { var d = proofDraft; openProof(d.id); setTimeout(function () { var t = $("#upDesc"); if (t) { t.value = d.desc; t.dispatchEvent(new Event("input")); } }, 50); },
    "proof-review": function () {
      var c = CH[proofDraft.id];
      var res = completeChallenge(c, { photo: true, verified: false, review: true, desc: proofDraft.desc });
      openSheet('<div class="result"><div class="r-emoji">👩‍🏫</div><h2 id="sheetTitle">Sent for human review</h2><p class="small muted">A teacher or team captain can confirm it. Points are given now, in good faith.</p>' + rewardSummary(res) + "</div>");
      confetti(60); afterReward(res);
    },
    verify: function () { verifyProof(); },
    honour: function (el) {
      var c = CH[el.getAttribute("data-id")];
      var res = completeChallenge(c, null);
      openSheet('<div class="result"><div class="r-emoji">' + c.e + '</div><h2 id="sheetTitle">' + esc(c.title) + " done!</h2><p class=\"small muted\">Checked in on the honour system. Thanks for being honest 💚</p>" + rewardSummary(res) + "</div>");
      confetti(90); afterReward(res);
    },
    "close-sheet": function () { closeSheet(); },
    why: function (el) {
      var box = $("#why" + el.getAttribute("data-i")); if (!box) return;
      var open = !box.classList.contains("open"); box.classList.toggle("open", open);
      el.setAttribute("aria-expanded", open); el.textContent = open ? "Hide reasoning ▴" : "Why this? ▾";
      if (open) logEvent("ai:why");
    },
    simtime: function (el) { state.simTime = el.getAttribute("data-t"); save(); refresh(); logEvent("ai:simtime:" + state.simTime); },
    "next-fact": function () { state.factIdx = (state.factIdx + 1) % FACTS.length; save(); refresh(); },
    qfilter: function (el) { questFilter = el.getAttribute("data-f"); refresh(); },
    armode: function (el) { arMode = el.getAttribute("data-m"); if (arMode !== "viewer") stopCamera(); go("ar", { mode: arMode, noAnim: false }); },
    "cam-start": function () { startCamera(); },
    "cam-stop": function () { stopCamera(); refresh(); },
    "ar-water": function () { particles("💧", 6); growAR(8, "water"); },
    "ar-sun": function () {
      var s = $("#arStage"); if (s && !reduceMotion()) { var r = document.createElement("div"); r.className = "sunray"; s.appendChild(r); setTimeout(function () { r.remove(); }, 1500); }
      growAR(6, "sun");
    },
    "ar-compost": function () {
      if (!(state.ar.compostBoost > 0)) { toast("Make compost in the Compost Lab first 🍂"); return; }
      state.ar.compostBoost--; particles("🟤", 5); growAR(20, "compost");
      var b = $("[data-act=ar-compost]"); if (b) { b.innerHTML = '<span class="e">🍂</span>Compost' + (state.ar.compostBoost ? " ×" + state.ar.compostBoost : ""); if (!state.ar.compostBoost) b.style.opacity = ".5"; }
    },
    "ar-snap": function () { snapshot(); },
    toss: function (el) { tossItem(el.getAttribute("data-id"), el); },
    turn: function () { turnPile(); },
    "compost-reset": function () { state.compost = { added: [], turns: 0 }; save(); refresh(); },
    lbmode: function (el) { state.settings.lbMode = el.getAttribute("data-m"); save(); refresh(); logEvent("lb:" + state.settings.lbMode); },
    cheer: function (el) { toast("You cheered " + el.getAttribute("data-n") + " 🌟"); logEvent("cheer"); },
    badge: function (el) {
      var b = BADGE[el.getAttribute("data-id")], got = state.badges.indexOf(b.id) >= 0;
      openSheet('<div class="result"><div class="badge" style="border:0;background:none"><div class="medal" style="width:84px;height:84px;font-size:40px' + (got ? "" : ";filter:grayscale(1);opacity:.5") + '">' + b.e + '</div></div><h2 id="sheetTitle">' + esc(b.name) + '</h2><p class="muted">' + esc(b.how) + "</p><p class=\"chip " + (got ? "" : "sun") + '" style="margin-top:10px">' + (got ? "Earned ✓" : "Locked") + '</p><button class="btn btn-primary btn-block" style="margin-top:14px" data-act="close-sheet">OK</button></div>');
    },
    "preview-stage": function (el) { previewStage = parseInt(el.getAttribute("data-s"), 10); refresh(); },
    acc: function (el) {
      var a = ACC[el.getAttribute("data-id")];
      var owned = state.owned.indexOf(a.id) >= 0 || (a.badge && state.badges.indexOf(a.badge) >= 0);
      if (!owned) {
        if (a.badge) { toast("Unlock with the " + BADGE[a.badge].name + " badge"); return; }
        if (state.points < a.cost) { toast("You need " + (a.cost - state.points) + " more pts"); return; }
        state.points -= a.cost; state.owned.push(a.id); toast("Unlocked " + a.name + " (−" + a.cost + " pts)"); confetti(50); logEvent("buy:" + a.id);
      }
      state.equipped[a.slot] = state.equipped[a.slot] === a.id ? null : a.id;
      save(); refresh();
    },
    pot: function (el) { state.pot = el.getAttribute("data-id"); save(); refresh(); },
    tint: function (el) { state.tint = el.getAttribute("data-id"); save(); refresh(); },
    redeem: function (el) { redeem(el.getAttribute("data-id")); },
    "redeem-confirm": function (el) { redeemConfirm(el.getAttribute("data-id")); },
    copy: function (el) {
      var code = el.getAttribute("data-code");
      var ok = function () { toast("Copied " + code); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(ok, function () { toast("Code: " + code); });
      else toast("Code: " + code);
    },
    inbox: function () { openInbox(); },
    "demo-notif": function () { closeSheet(); setTimeout(nextDemoNotif, 250); },
    "export-data": function () { download("greenwall-my-data.json", JSON.stringify(state, null, 2), "application/json"); },
    "clear-data": function () {
      openSheet('<div class="result"><div class="r-emoji">🗑</div><h2 id="sheetTitle">Clear all data?</h2><p class="muted">Deletes everything GreenWall stored on this device, including tester feedback. This can\'t be undone.</p><div style="display:flex;gap:8px;margin-top:14px"><button class="btn btn-ghost" style="flex:1" data-act="close-sheet">Cancel</button><button class="btn btn-danger" style="flex:1" data-act="clear-confirm">Clear</button></div></div>');
    },
    "clear-confirm": function () { doReset(true); },
    reset: function () { confirmReset(); },
    "reset-confirm": function () { doReset(false); },
    feedback: function () { closeSheet(); openFeedback(); },
    "close-drawer": function () { closeDrawer(); },
    rate: function (el) {
      var q = el.getAttribute("data-q"), v = parseInt(el.getAttribute("data-v"), 10);
      fbDraft[q] = v;
      $$('.rate[data-q="' + q + '"] button').forEach(function (b) { b.classList.toggle("on", parseInt(b.getAttribute("data-v"), 10) <= v); });
    },
    "fb-save": function () { saveFeedback(); },
    "fb-export": function () { exportFeedback(); },
    "intro-pot": function (el) { introPot = el.getAttribute("data-id"); $$(".pot-opt").forEach(function (b) { b.classList.toggle("on", b === el); }); $("#introAvatar").innerHTML = avatarSVG({ stage: 0, health: 90, pot: introPot, equipped: { head: "sunhat" } }); },
    "intro-go": function () { finishIntro(); },
    "mobile-menu": function () { openMobileMenu(); }
  };

  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-act]");
    if (!el) return;
    var fn = ACTIONS[el.getAttribute("data-act")];
    if (fn) { e.preventDefault(); fn(el); }
  });
  document.addEventListener("input", function (e) {
    var el = e.target, k = el.getAttribute && el.getAttribute("data-input");
    if (!k) return;
    if (k === "ar-range") { state.ar.growth = parseInt(el.value, 10); updateArPlant(false); if (state.ar.growth >= 100) growAR(0, "timelapse"); save(); }
    else if (k === "name") { state.name = el.value.trim().slice(0, 24) || "Eco Explorer"; save(); }
  });
  document.addEventListener("change", function (e) {
    var el = e.target, k = el.getAttribute && el.getAttribute("data-input");
    if (k === "setting") {
      state.settings[el.getAttribute("data-key")] = el.checked; save(); applySettings();
      if (el.getAttribute("data-key") === "notif") scheduleNotifs();
      logEvent("setting:" + el.getAttribute("data-key") + ":" + el.checked);
    } else if (k === "hiderank") { state.settings.hideRank = el.checked; save(); refresh(); logEvent("lb:hide:" + el.checked); }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { if ($("#drawer").classList.contains("open")) closeDrawer(); else closeSheet(); }
  });

  /* ------------------------------------------------------------------------
     11. Boot
     ------------------------------------------------------------------------ */
  function fitPhone() {
    var phone = $("#phone");
    if (window.innerWidth <= 600) { phone.style.transform = ""; return; }
    var availH = window.innerHeight - 58 - 28, availW = window.innerWidth - 28;
    var s = Math.min(1, availH / 868, availW / 414);
    phone.style.transform = "translate(-50%, -50%) scale(" + s.toFixed(3) + ")";
  }
  function tick() { var d = new Date(); $("#clock").textContent = d.getHours() + ":" + pad(d.getMinutes()); }

  function boot() {
    load();
    if (/[?&]reset=1/.test(location.search)) { state = seedState(); }
    if (/[?&]intro=0/.test(location.search)) state.introDone = true;
    if (/[?&]embed=1/.test(location.search)) document.body.classList.add("embedded");
    save();
    applySettings();
    stack = $("#screenStack");
    $("#tabbar").innerHTML = TABS.map(function (t) {
      if (t.id === "ar") return '<button class="tab ar-tab" data-act="tab" data-tab="ar" aria-label="AR Nature Lab"><span class="ar-orb">' + t.icon + "</span>" + t.label + "</button>";
      return '<button class="tab" data-act="tab" data-tab="' + t.id + '">' + t.icon + t.label + "</button>";
    }).join("");
    $("#tbFlow").innerHTML = FLOW.map(function (f) { return '<button class="tb-step" data-act="flow" data-flow="' + f.id + '">' + f.label + "</button>"; }).join("");
    $("#tbNotify").addEventListener("click", nextDemoNotif);
    $("#tbSettings").addEventListener("click", function () { closeSheet(); go("settings"); });
    $("#tbFeedback").addEventListener("click", openFeedback);
    $("#tbReset").addEventListener("click", confirmReset);
    $("#sheetBackdrop").addEventListener("click", closeSheet);
    $("#drawerBackdrop").addEventListener("click", closeDrawer);
    $("#pushBanner").addEventListener("click", function () { this.classList.remove("show"); openInbox(); });
    var h = (location.hash || "#home").slice(1);
    if (h === "ar-compost" || h === "compost") { h = "ar"; arMode = "compost"; }
    go(RENDER[h] ? h : "home", { noAnim: false });
    if (!state.introDone) showIntro();
    fitPhone(); tick();
    window.addEventListener("resize", fitPhone);
    setInterval(tick, 20000);
    scheduleNotifs();
    window.GreenWall = { state: function () { return state; }, go: go, recommend: recommend, openChallenge: openChallenge, notify: nextDemoNotif };
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
