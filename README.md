# 🌿 Digital GreenWall: A Gamified Eco-Interaction Companion App

> **CRS: Artificial Intelligence · Course: Critical and Creative Thinking · Summative Assessment (60 marks)**
> **Scenario 1:** *Designing Digital GreenWall, a Gamified Eco-Interaction Companion App Prototype* for **GreenBloom Tech Pvt. Ltd.**
> **Student:** Dhwanan Bhatt · **Student ID:** 2505556

Digital GreenWall is a high-fidelity, fully interactive prototype that helps school and college students reconnect with nature through small daily eco-actions. Every real-world action (watering a plant, spotting a bird, going plastic-free) grows a living **Eco Avatar** that evolves from a seedling into a **Forest Guardian**. It also adds to **team missions**, and earns **badges, accessories and eco-discount vouchers**.

| | Link |
|---|---|
| 🚀 **Live app (Streamlit)** | [iadai2032505556-dhwananbhatt.streamlit.app](https://iadai2032505556-dhwananbhatt.streamlit.app/) ✅ |
| 🌐 **Live app (GitHub Pages, full-screen, camera-enabled)** | https://dhwanan722.github.io/IADAI2032505556-DhwananBhatt/ |
| 📦 **Repository** | https://github.com/DHWANAN722/IADAI2032505556-DhwananBhatt |
| 🎨 **Figma prototype link** | **TODO:** *add Figma prototype link here* |

> 💡 **Tip for testers:** open the GitHub Pages link on a phone for the edge-to-edge mobile experience and the **live-camera AR viewer**. On a laptop the app appears inside a phone frame, with a toolbar for jumping between screens, sending a demo notification, collecting tester feedback and resetting the demo.

---

## 📑 Table of contents
1. [Overview & purpose](#1-overview--purpose)
2. [Research findings that shaped the project](#2-research-findings-that-shaped-the-project)
3. [Empathize & define: personas, empathy map, problem statement](#3-empathize--define)
4. [Ideate & sketch: SCAMPER, How-Might-We, challenge design](#4-ideate--sketch)
5. [User journey & app flow](#5-user-journey--app-flow)
6. [Feature walkthrough (5 compulsory + additional features)](#6-feature-walkthrough)
7. [AI logic: recommender & proof verifier](#7-ai-logic)
8. [Ethics: fairness, accessibility, privacy](#8-ethics-fairness-accessibility-privacy)
9. [Testing & iteration (Stage 4)](#9-testing--iteration-stage-4)
10. [Screenshots](#10-screenshots)
11. [Code walkthrough (file by file)](#11-code-walkthrough-file-by-file)
12. [Run locally & deploy](#12-run-locally--deploy)
13. [Project impact & future work](#13-project-impact--future-work)
14. [References](#14-references)

---

## 1. Overview & purpose

**The problem.** Urban young people spend more of their day on screens and indoors, and fewer moments noticing or caring for nature. Most eco-apps either lecture (lots of facts, little action) or reward only on-screen behaviour, so they don't build real-world habits.

**The goal.** GreenBloom Tech wants an app that makes environmental action **fun, social and habit-forming** for school and college students. Digital GreenWall does this by:

- turning nature actions into **bite-sized daily challenges** (easy / medium / hard) with **streak rewards**;
- linking every *real* action to a *virtual* companion, the **Eco Avatar**, which visibly grows and stays healthy only when you keep acting;
- adding **AR nature simulations** (a virtual plant on your real desk via the camera, and a composting mini-game);
- making it **social but kind**: weekly **team missions**, a leaderboard with a "team totals" view and a "hide my rank" option;
- recognising effort with **badges, avatar accessories and eco-discount vouchers**;
- staying **transparent and private**: a rule-based "AI" that explains every suggestion, photo checks that run entirely on the device, and no server at all.

**What was built.** A working web app (not just static mockups) that runs in any modern browser, on GitHub Pages, and inside Streamlit Community Cloud. Everything is stored locally on the tester's own device (`localStorage`), so the prototype can be tested by classmates with zero setup.

---

## 2. Research findings that shaped the project

Secondary research used the reference list provided in the assignment brief. Every figure below was checked against the original source. Where a source is only used for a design principle, no numbers are claimed.

| # | Source | Key finding | How it shaped GreenWall |
|---|---|---|---|
| R1 | **The Nature Conservancy, *Youth Engagement 2016 Impact Report*** | States that *"today's youth are growing up more disconnected from nature than ever before"*; there are **2.4 billion young people aged 4–24** (almost half the global population), and **by 2030, 60% of city residents are predicted to be under 18**. TNC's strategy is **Learn → Act → Lead**, *"harnessing the power of technology to bring nature to life"* (its digital curriculum reached 1.8 million students). | Confirms the core problem (youth–nature disconnection, especially in cities). GreenWall follows the same arc: **Learn** (eco-facts, compost lab) → **Act** (real-world challenges with proof) → **Lead** (team missions). |
| R2 | **UNEP, *Youth, education and environment*** | Half of the global population is **under 30**; UNEP frames young people as *active drivers* of the transition to a greener future and stresses youth engagement through *innovative platforms*. | Youth are designed for as **agents**, not audiences: they choose challenges, form teams and customise their avatar. |
| R3 | **Mabalay, A. A. (2025). *Gamification for sustainability: A systematic review of applications, trends, and opportunities*. Computers in Human Behavior, 165, 108529** | A systematic review of how gamification is being applied to sustainability goals. | Supported using gamification (points, levels, streaks, teams) as the core engagement model, rather than information alone. |
| R4 | **Zhang, Z., Niu, P., Li, C., & Feng, Y. (2024). *Does using a green gaming system make people more environmentally friendly?* Computers in Human Behavior, 161, 108392** *(additional source, found while verifying R3)* | Study of **364 users of Ant Forest** (China): motivations from a green game *indirectly* promote real pro-environmental behaviour through flow, social factors and **green engagement**; **perceived authenticity** helps transfer online experience to offline action. | Virtual rewards are tied to **real actions with proof** (photo + description) so the experience feels authentic. The **avatar health bar** keeps engagement ongoing, not one-off. |
| R5 | **Yu-kai Chou, *The Octalysis Framework*** | Motivation comes from **8 Core Drives**. "White Hat" drives (meaning, accomplishment, creativity) feel empowering; "Black Hat" drives (scarcity, unpredictability, loss-avoidance) feel pressuring. Over-relying on points/badges/leaderboards makes users drift away. | Feature mix deliberately covers several drives and favours White Hat (see the Octalysis map below). Loss-avoidance (streaks) is softened: a missed day resets the streak but **never removes points**, and the wording is never guilt-tripping. |
| R6 | **Simon, P. D., Zhong, Y., Dela Cruz, I. C., & Fryer, L. K. (2025). *Scoping Review of Research on Augmented Reality in Environmental Education*. Journal of Science Education and Technology, 34(4), 919–935** | **42 studies** reviewed; the first in **2013**, with publications **peaking in 2023**. Most AR tools were evaluated with **primary and secondary students**; **10** used game-based learning and **9** used gamification. The authors recommend evaluating how AR stimulates **interest, motivation and engagement**. | Justified an **AR Nature Lab** for a school-age audience, combined with gamification. The tester-feedback drawer includes a specific "AR was fun / useful" rating to evaluate engagement, as the review recommends. |
| R7 | **Al-Ansi, A. M., Jaboob, M., Garad, A., & Al-Ansi, A. (2023). *Analyzing augmented reality (AR) and virtual reality (VR) recent development in education*. Social Sciences & Humanities Open, 8(1), 100532** | Text-mining review of **1,536 articles**: AR/VR in education has grown rapidly, but there is a **gap in implementing and customising these technologies quickly in educational institutions**. | AR is built with **zero-install browser tech** (`getUserMedia` + SVG overlay) and an **illustrated fallback**, so it works on ordinary school phones and laptops with no special hardware. |
| R8 | **Interaction Design Foundation, *User Centered Design*** and **Nielsen Norman Group, *User-Centered Design* topic** | UCD is an **iterative process** with four phases (understand context → specify requirements → design → evaluate) and users are involved throughout. | The project follows the brief's five stages as UCD loops. A built-in **tester feedback drawer + interaction log** makes the "evaluate" phase easy to run with real peers. |

### Octalysis map of GreenWall features (from R5)

| Core drive | GreenWall mechanic |
|---|---|
| 1. Epic Meaning & Calling | "Grow the GreenWall" shared class goal, Forest Guardian identity |
| 2. Development & Accomplishment | Levels, XP, avatar evolution, badges, streak milestones |
| 3. Empowerment of Creativity & Feedback | Avatar studio (planter, leaf colour, accessories), AR plant placement, compost mixing |
| 4. Ownership & Possession | Eco-points wallet, owned accessories, voucher codes |
| 5. Social Influence & Relatedness | Team missions, teammates' cheers, team totals view |
| 6. Scarcity & Impatience *(used lightly)* | Weekly mission reset, point costs for vouchers |
| 7. Unpredictability & Curiosity | Daily eco-fact cards, AI picks that change with time of day |
| 8. Loss & Avoidance *(softened)* | Avatar health and streaks, with no point loss and kind wording |

---

## 3. Empathize & define

> ⚠️ **Note:** the personas and empathy map below are **proto-personas**. They come from the secondary research above and the scenario brief, not from survey data. **TODO (Dhwanan):** add a summary of your own Google Forms survey responses here (number of respondents, key charts) and refine the personas.

### Proto-personas

| | **Aanya, 16 · "The busy scroller"** | **Rohan, 19 · "The willing but unsure"** |
|---|---|---|
| Context | Grade 11, lives in a city apartment, ~1 balcony plant | First-year college student, hostel, cycles to class |
| Goals | Do something good for the planet without it feeling like homework | Make a visible difference with friends; build a CV-worthy habit |
| Pain points | Eco-content feels preachy; forgets after day 2; no green space nearby | Doesn't know which actions matter; leaderboards make him anxious |
| Needs | Tiny tasks, quick wins, fun visuals, gentle reminders | Clear difficulty levels, team play, proof that actions count |
| GreenWall answer | Easy tier + streaks + avatar health + calm notifications | Medium/hard tier + team missions + impact meter + hide-rank option |

### Empathy map summary (target user: urban student, 14–21)

| Says | Thinks | Does | Feels |
|---|---|---|---|
| "I care about climate, but what can *I* even do?" | "One person won't change anything." | Scrolls 3+ hours a day, rarely spends time in green spaces, buys packaged drinks | Guilty, overwhelmed, then indifferent; motivated by friends and visible progress |

### Problem statement (Define)
> *Urban students want to help the environment but lack small, social and rewarding ways to act on it each day. As a result, their good intentions fade into screen-time habits. **How might we** turn real nature interactions into a daily habit that feels as rewarding as a game, without guilt, pressure or privacy risks?*

### Early avatar concept (Stage 1)
Growth metaphor: **actions = sunlight and water**. 0+ actions → 🌱 Seedling, **5+ → 🌿 Sapling** (the brief's own example), 12+ → 🌳 Young Tree, 20+ → 🛡️ Forest Guardian. Health reflects the last 3 days of activity, so the avatar visibly wilts if neglected (leaves turn yellow and the face turns sad). It recovers right away after one action.

---

## 4. Ideate & sketch

### SCAMPER on a basic "eco to-do list"
| Lens | Idea that made it into the app |
|---|---|
| **S**ubstitute | Replace a checklist with a **living avatar** that reacts to actions |
| **C**ombine | Combine challenge + **photo proof** + **team mission** in one flow |
| **A**dapt | Adapt fitness-app streaks, with *gentle* resets and milestone bonuses (3/7/14/30 days) |
| **M**odify | Modify the leaderboard into a **kind leaderboard** (team totals view, hide rank, encouraging copy) |
| **P**ut to other use | Use the phone camera for **AR planting**, not just selfies |
| **E**liminate | Remove sign-up, servers and photo uploads: **no account, local-only data** |
| **R**everse | Reverse "AI as a black box": every suggestion shows a **"Why this?"** explanation |

### How Might We…
- HMW make a 2-minute action feel meaningful? → points + avatar growth + an impact estimate on every card.
- HMW stop cheating without being unfair? → simulated AI checks **plus** a human-review fallback; easy tasks use the honour system.
- HMW keep competition healthy? → team-first missions, alphabetical teammate list, and an option to hide rank.

### Challenge board design (easy / medium / hard)
| Tier | Examples (from the app) | Points | Proof |
|---|---|---|---|
| ● Easy | Water a Plant, Spot a Bird, Refill Don't Rebuy, Lights-Off Hour | 10–15 | Honour check-in, or photo for +5 bonus |
| ●● Medium | **No Plastic for a Day**, 15-Minute Nature Walk, Sort the Home Recycling, Local Veggie Lunch | 30–40 | Photo + description, AI-verified |
| ●●● Hard | **Create a Recycled Bottle Planter**, Start a Compost Bin, 20-Minute Litter Pick, Seed-Ball Session | 60–80 | Photo + description, AI-verified |

---

## 5. User journey & app flow

```mermaid
flowchart TD
    A([Open app]) --> B{First visit?}
    B -- yes --> C[Onboarding: name avatar & pick planter]
    B -- no --> D[Home]
    C --> D
    D --> E[AI 'Picked for you' + Why this?]
    D --> F[Daily eco-fact card]
    D --> G[Quests: challenge board]
    E --> H[Challenge details sheet]
    G --> H
    H --> I{Tier}
    I -- easy --> J[Honour check-in]
    I -- any --> K[Photo proof + description]
    K --> L[Simulated AI verification]
    L -- confident --> M[Reward: points, streak, badges, mission progress]
    L -- unsure --> N[Tips to improve OR send to teacher review]
    N --> M
    J --> M
    M --> O{Avatar stage up?}
    O -- yes --> P["Evolution celebration, then Avatar studio"]
    O -- no --> D
    D --> Q[AR Nature Lab]
    Q --> Q1[Green Viewer: camera or illustrated scene]
    Q --> Q2[Compost Lab mini-game]
    Q2 -- compost ready --> Q1
    D --> R[Teams: weekly missions + kind leaderboard]
    D --> S[Me: dashboard, impact meter, badges]
    S --> T[Rewards: vouchers & codes]
    S --> U[Avatar studio]
    S --> V[Settings & privacy]
```

**Navigation logic.** Five bottom tabs (Home · Quests · **AR** · Teams · Me), with the AR tab raised as the "hero" action. Sub-screens (Avatar studio, Rewards, Settings) slide in from the right and have a Back button. Details, proof upload, verification and rewards open as **bottom sheets**, so users never lose their place. On desktop, a toolbar mirrors the storyboard flow: *Home → Eco-Challenges → AR Viewer → Compost Lab → Teams → Dashboard → Avatar → Rewards*.

---

## 6. Feature walkthrough

### ✅ Five compulsory features

**1. Daily Eco-Challenges (Quests tab)**
- 12 challenges in **easy ● / medium ●● / hard ●●● tiers**, filterable, each with time needed, category, tip, impact estimate and team-mission link.
- **Streak rewards** for consistency: a 7-day strip on Home, and milestone bonuses at **3 (+20), 7 (+50), 14 (+100), 30 (+200)** days. The demo starts on a 6-day streak, so a tester's first challenge triggers the 7-day reward and the *Green Week* badge.
- A daily goal ring (3 challenges per day).

**2. AR Nature Simulations (AR tab)**
- **Green Viewer:** tap *Use my camera* to open the real camera (`getUserMedia`). A virtual plant in an upcycled-bottle planter is overlaid on the live feed. **Drag** to place it, then **Water 💧**, give it **Sunlight ☀️**, apply **Compost 🍂**, or scrub the **time-lapse slider**. At 100% it blooms (+20 pts, *AR Explorer* badge). **Snapshot 📸** saves a PNG of your plant in your room.
- **Seamless fallback:** if the camera is blocked (for example inside Streamlit's sandboxed frame), declined, missing or busy, the app explains why in one line and keeps working with an **illustrated desk scene** (day or night version to match dark mode). Inside an embed it offers a link to the full-screen version.
- **Compost Lab:** a mini virtual-composting game. Toss items into the bin: greens 🍌☕🍎🥚 and browns 🍂📦📰🪵 are accepted; plastic, chip packets, batteries and glass bounce back with a short explanation. Once the mix is balanced, **turn the pile 3 times** (Fresh → Breaking down → Crumbly → Rich compost). The finished compost becomes a growth boost for your AR plant.

**3. User Progress Dashboard (Me tab)**
- Avatar card with stage, **level + XP bar**, **health bar**, and actions needed for the next stage.
- Four stat tiles: eco-points, streak, actions and badges (animated counters).
- **Impact meter** (CO₂e, water, plastic) with animated fills, clearly labelled as **illustrative estimates**.
- A **weekly activity chart** and a **12-badge grid** (tap a badge for unlock criteria).

**4. Team Missions & Leaderboard (Teams tab)**

> ⚠️ **Demo data notice:** all team names (e.g. Leaf Legends, Sky Sparrows), teammate names, points, mission progress and leaderboard positions in the Teams tab are **fictional sample data**, created only to show how the feature works in this prototype. They are not real people or real results. In a real release, this section would be filled with the actual students in a class or school, with their consent.

- Team hero card (Leaf Legends, Class 12-B), your weekly points vs. team points, and a weekly reset countdown.
- **Three weekly missions** with shared progress bars and per-member contributions: *Log 40 bird sightings*, *150 plastic-free actions*, *Plant 25 seedlings together*. Completing linked challenges moves the bar. The bird mission starts at 39/40, so a tester can finish it live (+60 pts for everyone and the *Team Player* badge).
- **Leaderboard** with *Ranks* and *Team totals* views (see the kind leaderboard below).

**5. Rewards & Recognition**
- **Eco-discount vouchers** (fictional demo partners: Campus Café, RefillBar, GreenThreads, City Nursery, Pedal & Go). Redeeming one asks for confirmation, **deducts points, saves the voucher and generates a code** (e.g. `GW-CAF-7KQM-3D`), with a copy button.
- **Avatar accessories**: some bought with points (Eco Cap, Sunnies, Ladybug, Butterfly, Bee Pal, Firefly Glow) and some unlocked by badges (Flower Crown ← *Green Week*, Bird Buddy ← *Bird Watcher*).
- **12 badges** with an animated "medal drop" when earned.

### ➕ Additional features
| Feature | What it does |
|---|---|
| 🌱 **Evolving Eco Avatar** | Pure-SVG character with 4 visibly different stages, a blinking face, sway animation, health-based leaf colour and mood, 4 planters, 4 leaf colours, 9 accessories and a custom name. Stage-up triggers a full-screen evolution celebration. A **stage preview** lets testers see all 4 stages. |
| 📸 **Real-world mission proof** | Photo upload (camera capture on phones) with live preview and a description (280 chars). **Simulated AI verification** with a scanning animation, 4 visible steps and a per-signal confidence breakdown. It then shows either a reward or friendly improvement tips plus a human-review option. |
| 🧠 **AI Challenge Recommender** | Rule-based, explainable top-3 picks with a match % and **"Why this?"** reasons and rule scores. A *Now / Morning / Afternoon / Evening* switch lets testers watch it adapt. |
| 💚 **Kind leaderboard** | Toggle between *Ranks* and *Team totals* (a combined class-wide goal and an alphabetical stacked bar). **Hide my team's rank** replaces the number with 🌿. Messages are always encouraging, e.g. *"Only 165 pts behind Sky Sparrows. About 1 medium challenge each would close the gap!"* Teammates are listed A–Z, not ranked, with 🌟 Cheer buttons. |
| 🌍 **Impact meter** | Sums per-action estimates for CO₂e, water and plastic from your completion history. Always labelled as illustrative. |
| 💡 **Daily eco-fact cards** | 8 short facts with their source shown, a carousel and dot indicators. Statistics shown are only those verified from the references. |
| 🔔 **Simulated push notifications** | iOS-style banners. The first arrives ~25 s after opening, then every ~75 s, **max 4 per session**. Content is contextual (avatar thirsty, streak, open team mission, eco-fact, reward within reach). There's an inbox behind the bell icon, a "Demo notification" button, and a setting to turn them off. |
| ⚙️ **Settings** | Dark mode, larger text, **colour-blind-safe palette** (blue/orange/purple tiers, never red vs green), reduce motion, notifications, hide rank, tap-logging consent. |
| 🔒 **Your data panel** | Lists exactly what is stored (and its size) and what is never stored, with **Download my data** (JSON) and **Clear all data**. |
| 📝 **Tester feedback drawer** | 7 structured 1–5 ratings + 4 open questions, saved locally, with **Export testing log** (`GreenWall_Testing_Log.txt`: averages, every response, and a summary of the interaction log). |
| ↺ **Persistence & Reset demo** | All state lives in `localStorage` (`greenwall.v1`). *Reset demo* restores the starting data and keeps feedback. |
| 👋 **Onboarding** | Name your avatar and pick a planter on first launch. |

---

## 7. AI logic

GreenWall uses **simulated, rule-based AI**. This was a deliberate ethical choice: every decision can be explained to a 14-year-old, runs on the device, and needs no personal data to train on. Two "AI" components exist.

### 7.1 AI Challenge Recommender

**Inputs:** completion history (categories of the last 5 actions, counts per category), **success rate per difficulty tier**, current streak, whether anything was done today, **time of day** (or the simulated time chosen by the tester), avatar health, and open team missions.

```mermaid
flowchart TD
    S([Open Home]) --> T[Determine time slot: morning / afternoon / evening]
    T --> C[Candidates = challenges not done today]
    C --> L{For each candidate}
    L --> R1{Fits time slot?} -- yes --> P1[+2]
    L --> R2{"Easy AND evening AND nothing done today AND streak above 0?"} -- yes --> P2[+3 protect streak]
    L --> R3{"Medium AND easy success at least 80% AND at least 3 easy done?"} -- yes --> P3[+2.5 level up]
    L --> R4{Hard?} -- "medium success at least 70% AND at least 4 done" --> P4[+2.5 stretch goal]
    R4 -- otherwise --> P4b[-1 saved for later]
    L --> R5{Category not in last 5 actions?} -- yes --> P5[+1.5 something new]
    R5 -- "no, but done at least 2 times" --> P5b[+1 you enjoy this]
    L --> R6{"Avatar health under 55 AND task up to 10 min?"} -- yes --> P6[+1.5 revive avatar]
    L --> R7{Linked team mission still open?} -- yes --> P7[+1 team boost]
    P1 & P2 & P3 & P4 & P4b & P5 & P5b & P6 & P7 --> SUM[Score = 1 + sum of rule weights]
    SUM --> SORT[Sort by score, tie-break by lower points]
    SORT --> TOP[Show top 3 + match % + Why this? reasons]
```

**Pseudocode**
```text
function RECOMMEND(user, now):
    slot ← simulatedTime OR (hour < 11 ? "morning" : hour < 17 ? "afternoon" : "evening")
    rate[tier] ← successes[tier] / attempts[tier]
    readyMedium ← rate[easy] ≥ 0.8 AND successes[easy] ≥ 3
    readyHard   ← rate[medium] ≥ 0.7 AND successes[medium] ≥ 4
    streakAtRisk ← nothingDoneToday AND streak > 0 AND slot = "evening"
    for each challenge c not completed today:
        score ← 1 ; reasons ← []
        if slot ∈ c.bestTimes:                     score += 2   ; reasons += "Fits the " + slot
        if c.tier = easy AND streakAtRisk:         score += 3   ; reasons += "Protects your streak"
        if c.tier = medium AND readyMedium:        score += 2.5 ; reasons += "Ready to level up"
        if c.tier = hard:  if readyHard: score += 2.5 else score -= 1
        if c.category ∉ last5Categories:           score += 1.5 ; reasons += "Something new"
        else if count[c.category] ≥ 2:             score += 1   ; reasons += "You enjoy this"
        if avatarHealth < 55 AND c.minutes ≤ 10:   score += 1.5 ; reasons += "Revive your avatar"
        if c.mission is open:                      score += 1   ; reasons += "Team boost"
    return top 3 by score, with match% = score / bestScore and all reasons
```

**How it "learns".** Nothing is hidden: as the tester completes more challenges, their tier success rates, category history and streak change, so the suggestions shift. For example, after three easy successes medium tasks rise, and after a run of plastic tasks a bird or plant task is promoted for variety. A production version could replace the fixed weights with a contextual-bandit model, keeping the same "Why this?" explanations.

### 7.2 Simulated AI proof verifier

Runs **100% in the browser**. The photo is drawn to a hidden 48×48 canvas and only these numbers are read; nothing is uploaded or stored.

| Signal | How it is computed | Weight |
|---|---|---|
| Photo quality | brightness in a sensible range, contrast, resolution ≥ 400 px | 25% |
| Scene check | share of "green" pixels (G > R and G > B). Required for plant and outdoor tasks, a light bonus for the rest | 25% |
| Description match | challenge keywords found in the text (e.g. *plastic, cloth, tiffin, straw*) | 35% |
| Detail | description length (up to 60 chars) | 15% |

```text
confidence ← 0.25·quality + 0.25·scene + 0.35·match + 0.15·detail
if confidence ≥ 60% AND at least one keyword matched → VERIFIED (+points, +5 photo bonus)
else → "Almost there": specific tips + [Edit proof] or [Send to teacher review]
```

**Fairness safeguard:** the verifier can never *take away* anything. A low score only asks for more detail, and a **human-review** path always exists.

---

## 8. Ethics: fairness, accessibility, privacy

| Area | Risk | Design response in the prototype |
|---|---|---|
| **Fairness** | Leaderboards cause anxiety or exclude slower users (example given in the brief) | *Team totals* view, **hide-rank** toggle, encouraging copy, alphabetical teammate list, weekly reset, team-wide rewards |
| | Users without gardens or parks can't take part | Easy tier includes indoor and home actions (lights off, refill bottle, water a pot) |
| | Automated proof checks wrongly reject someone | Transparent scores, improvement tips, and a **human review** override. No penalties. |
| | Streaks punish missed days (illness, exams) | A missed day only resets the counter. Points and badges are never lost. |
| **Accessibility** | Low vision, colour blindness, motion sensitivity | **Larger text**, **colour-blind-safe palette** (tiers also use ●/●●/●●● symbols, never colour alone), **reduce motion** (also follows the OS setting), dark mode |
| | Keyboard and screen-reader users | Real `<button>` elements, visible focus rings, `aria-label`s on icon buttons, `aria-live` toasts and status, Esc closes sheets |
| **Privacy** | Photos of homes or faces; camera misuse | Photos analysed in-browser and discarded; AR camera frames never recorded; camera only starts on tap |
| | Data collection by an app aimed at minors | No account, no server, no analytics; a **Your data** panel with download and **clear all**; tap logging is opt-out and stays local |
| **Wellbeing** | Notification overload | Max 4 demo notifications per session, kind wording, one-tap off |
| **Honesty** | Overstated environmental impact | Impact numbers are labelled **illustrative estimates**; demo partners and teams are labelled fictional |

---

## 9. Testing & iteration (Stage 4)

> ⚠️ **TEMPLATE: to be completed with real tester data.** No tester results have been invented here. Run the sessions below, then replace every `TODO` with real observations from the exported `GreenWall_Testing_Log.txt` and your Google Form.

### 9.1 Method
1. Recruit 3–5 testers (classmates, a teacher, a family member). **TODO:** list testers by alias.
2. Each tester uses the GitHub Pages link on their own phone for ~10 minutes and tries these tasks: *complete an easy challenge*, *submit a photo proof for a medium challenge*, *grow the AR plant / finish the compost lab*, *find your team mission and switch the leaderboard view*, *redeem a voucher*, *turn on one accessibility setting*.
3. Observe silently and note hesitations (the app's optional tap log records screen visits and actions locally).
4. The tester fills in the in-app **Tester feedback** drawer (7 ratings + 4 open questions) and/or the Google Form. **TODO:** add the Google Form link.
5. Export the log with **Export testing log**.

### 9.2 Results (fill in)
| Metric (1–5) | Average | Notes |
|---|---|---|
| Ease of navigation | TODO | |
| Avatar motivates me | TODO | |
| Challenges clear & doable | TODO | |
| Photo proof + AI check felt fair | TODO | |
| AR viewer / compost lab fun | TODO | |
| Leaderboard comfortable (1 = anxious) | TODO | |
| Visual design & colours | TODO | |

### 9.3 Insights → action points (fill in)
| # | Observation / quote (real) | Usability or ethical issue | Change made | Before / after screenshot |
|---|---|---|---|---|
| 1 | TODO | TODO | TODO | TODO |
| 2 | TODO | TODO | TODO | TODO |

### 9.4 Reflection (fill in)
- **What worked:** TODO
- **What failed / surprised me:** TODO
- **Ethical implications noticed by testers:** TODO

### 9.5 Design decisions already taken in response to the brief's ethics prompts
These were built in **before** testing, as proactive responses to issues the brief raises. They are *not* tester findings:
- Leaderboard anxiety → kind leaderboard (team totals, hide rank, motivational messages).
- AR may not be available on every device → camera detection with an illustrated fallback.
- Proof could feel like surveillance → on-device analysis, no storage, human-review option.

---

## 10. Screenshots

All screenshots were captured from the running app with headless Chrome (390 × 844 mobile viewport at 2× and a 1440 × 900 desktop viewport). Files are in [`screenshots/`](screenshots/).

### Mobile
| Onboarding | Home | AI "Why this?" |
|---|---|---|
| <img src="screenshots/mobile-01-intro.png" width="230"> | <img src="screenshots/mobile-02-home.png" width="230"> | <img src="screenshots/mobile-03-home-ai-why.png" width="230"> |

| Challenge board | Challenge details | Photo proof |
|---|---|---|
| <img src="screenshots/mobile-04-quests.png" width="230"> | <img src="screenshots/mobile-05-challenge-sheet.png" width="230"> | <img src="screenshots/mobile-06-proof-upload.png" width="230"> |

| AI verifying | Verified + rewards | AR Green Viewer (illustrated fallback) |
|---|---|---|
| <img src="screenshots/mobile-07-ai-verifying.png" width="230"> | <img src="screenshots/mobile-08-ai-verified.png" width="230"> | <img src="screenshots/mobile-11-ar-grown.png" width="230"> |

| AR live-camera path (Chrome's synthetic test camera) | Compost Lab | Compost ready |
|---|---|---|
| <img src="screenshots/mobile-12-ar-camera.png" width="230"> | <img src="screenshots/mobile-13-compost.png" width="230"> | <img src="screenshots/mobile-14-compost-ready.png" width="230"> |

| Team missions | Kind leaderboard | Team totals |
|---|---|---|
| <img src="screenshots/mobile-15-teams.png" width="230"> | <img src="screenshots/mobile-16-teams-leaderboard.png" width="230"> | <img src="screenshots/mobile-17-teams-together.png" width="230"> |

| Dashboard | Impact meter & badges | Avatar studio |
|---|---|---|
| <img src="screenshots/mobile-18-dashboard.png" width="230"> | <img src="screenshots/mobile-19-dashboard-impact-badges.png" width="230"> | <img src="screenshots/mobile-20-avatar-studio.png" width="230"> |

| Forest Guardian preview | Voucher code | Rewards |
|---|---|---|
| <img src="screenshots/mobile-21-avatar-guardian-preview.png" width="230"> | <img src="screenshots/mobile-22-voucher-code.png" width="230"> | <img src="screenshots/mobile-23-rewards.png" width="230"> |

| Push notification | Settings (dark mode) | Colour-blind-safe + large text |
|---|---|---|
| <img src="screenshots/mobile-24-push-notification.png" width="230"> | <img src="screenshots/mobile-25-settings-dark.png" width="230"> | <img src="screenshots/mobile-27-quests-cb-large.png" width="230"> |

### Desktop (phone frame + prototype toolbar)
<img src="screenshots/desktop-02-home.png" width="720">

<img src="screenshots/desktop-29-feedback-drawer.png" width="720">

---

## 11. Code walkthrough (file by file)

```
IADAI2032505556-DhwananBhatt/
├── index.html        # App shell: desktop toolbar, phone frame, tab bar, sheet, drawer, overlays
├── styles.css        # Design tokens, themes, layouts, components and all animations
├── app.js            # All app logic (vanilla JS, no frameworks, no build step)
├── app.py            # Streamlit entry point: inlines the three files into one component
├── requirements.txt  # streamlit>=1.32.0
├── .nojekyll         # Serve files as-is on GitHub Pages
└── screenshots/      # Real screenshots used in this README
```

**Architecture:** a single-page app written in plain HTML, CSS and JavaScript. It is a static site, so it works identically on **GitHub Pages** (served directly) and **Streamlit** (`app.py` inlines it into `streamlit.components.v1.html`). There is no backend: state is one JSON object in `localStorage`.

### `index.html`
- Loads **Fredoka** (rounded display font, friendly for teens) and **Nunito** (highly legible body font) from Google Fonts.
- `header.desktop-toolbar`: brand, a "jump to screen" flow (`#tbFlow`, filled by JS) and buttons for demo notification, settings, tester feedback and reset.
- `main.app-shell > .phone > .phone-screen`: the phone frame. Inside are the status bar, the simulated **push banner**, the **screen stack** (where screens are rendered), the **tab bar**, the **bottom sheet** (+ backdrop), the **toast** area, a **confetti canvas** and the **onboarding** overlay.
- `aside.drawer`: the tester-feedback side panel.

### `styles.css`
- **Design tokens** in `:root`: canopy/leaf/sprout greens, sky blues, soil/clay/sand earth tones, sun yellow, plus tier colours. Fonts, radii, the phone size (390 × 844) and easing curves (`--ease`, `--spring`).
- **Themes:** `html[data-theme="dark"]` swaps surface colours; `html.cb-safe` swaps tier and status colours for an Okabe–Ito-inspired blue/orange/purple set; `html.large-text` scales all font sizes through a `--fs` multiplier; `html.reduce-motion` (and `prefers-reduced-motion`) shorten every animation.
- **Responsive frame:** on desktop the phone is absolutely centred and scaled by JS to fit the window. At `max-width: 600px` the toolbar, notch and frame disappear and the app goes **edge-to-edge**.
- **Motion:** screen transitions (`enter-right`, `enter-left`, `enter-up`, `leave`), staggered card entrances, spring buttons, avatar sway/blink/float, the AR reticle pulse, the verification scan line, the medal drop, the streak-flame flicker, and the sheet/drawer slide.
- **Components:** cards, chips, buttons, progress bars, the ring, the segmented control, switches, challenge cards with a tier stripe, mission cards, leaderboard rows, vouchers with ticket notches, badges, the AR stage, the compost bin and the feedback rating buttons.

### `app.js` (sections match the numbered comments in the file)
1. **Small helpers:** `$` (which skips elements in a screen that is animating out), HTML escaping, date keys, random voucher codes, the reduce-motion check, and inline SVG icons.
2. **Content model:** `CHALLENGES` (tier, points, keywords for the verifier, best times of day, linked mission, illustrative impact values), `STAGES`, `ACCESSORIES`, `POTS`, `LEAF_TINTS`, `BADGES`, `VOUCHERS` (fictional partners), `TEAMS`, `TEAMMATES`, `MISSIONS` and `FACTS` (with sources).
3. **State:** `seedState()` creates a realistic "six days in" demo history (9 actions, Sapling, 6-day streak). `load()` merges saved data with defaults and gently resets a broken streak. `save()` is debounced. `logEvent()` writes the optional local tap log. Derived helpers: `stageIndex()`, `level()`, `health()` (based on the last 3 days of activity), `impactTotals()`, `teamScore()`, `missionProgress()`, `timeSlot()`.
4. **Eco Avatar:** `avatarSVG()` draws each stage from primitives (pot, stem, `leaf()` paths, trunk, canopy circles, flowers). It adds a `face()` whose mouth reflects health, tints leaves by health, and places accessory emoji at stage-specific anchor points. `arPlantSVG(g)` draws a continuously growing plant (leaf count, stem height and bloom scale with `g`). `roomSceneSVG()` is the illustrated AR fallback (day and night versions).
5. **AI Challenge Recommender:** `recommend()` implements the rules in §7.1 and returns the top 3 with scores, match % and reasons.
6. **Game logic:** `completeChallenge()` awards points, records proofs, updates tier statistics, handles the **streak** (consecutive-day check and milestone bonuses), increments **team missions** (and pays out on completion), runs `checkBadges()` and reports whether the avatar evolved.
7. **UI infrastructure:** `go()` is a tiny router. It renders the target screen into a new `<section>`, chooses the transition direction from tab order or sub-screen depth, animates the old screen out, updates the tab bar and toolbar, and writes `#hash` deep links (e.g. `#teams`, `#ar-compost`). Also here: `openSheet()`/`closeSheet()` (with an after-close callback used for the evolution celebration), `toast()`, a canvas `confetti()` with leaf and ribbon particles, `countUp()` and `animateBars()`.
8. **Simulated notifications:** `pushNotif()` adds to the inbox and shows the banner. `nextDemoNotif()` builds context-aware messages. `scheduleNotifs()` caps them at 4 per session and respects the setting.
9. **Screens:** each screen is a `RENDER.x()` function that returns an HTML string, plus an optional `AFTER.x()` hook for animations and bindings:
   - **Home:** avatar hero, daily goal ring, 7-day streak strip, AI picks with a time simulator and "Why this?", eco-fact carousel, team mission snippet.
   - **Quests:** streak banner and milestones, tier filter, challenge cards. `openChallenge()` opens the detail sheet. `openProof()` handles the photo and description. `imageStats()` reads the on-device pixel signals. `verifyProof()` runs the animated 4-step check, and `showVerifyResult()` shows the confidence breakdown, rewards or tips.
   - **AR Nature Lab:** `startCamera()`/`camFail()`/`stopCamera()` handle `getUserMedia` and every failure case, including iframe detection. `bindPlantDrag()` uses pointer events. `growAR()` and `particles()` animate growth. `snapshot()` composites the camera or illustrated background and the plant SVG onto a canvas, then downloads a PNG. The Compost Lab uses `COMPOST_ITEMS`, `tossItem()` (fly-into-bin animation, or a shake and explanation for wrong items), `turnPile()` and `binSVG()`.
   - **Teams:** missions with contributions, the Ranks / Team-totals leaderboard, hide-rank, kind messages, and the A–Z teammate list with cheers.
   - **Me, Avatar studio, Rewards, Settings:** the dashboard (impact meter, weekly chart, badges); accessory purchase and equip, planter and leaf colour, name, and stage preview; voucher redeem → confirm → deduct → code; and the accessibility toggles, data panel, export and clear.
   - **Inbox, Tester feedback drawer** (`saveFeedback()`, `exportFeedback()`, which writes averages, every response and a summary of the tap log), **onboarding** and the **mobile tools** menu.
10. **Event delegation:** one `click` listener dispatches every `data-act="…"` attribute to the `ACTIONS` map, so freshly rendered screens never need re-binding. There are also `input` and `change` listeners for sliders, names and settings, and Esc to close.
11. **Boot:** `boot()` loads state, honours `?reset=1` and `?intro=0` (used for testing), applies settings, builds the tab bar and toolbar, routes to the hash, shows onboarding on first visit, scales the phone with `fitPhone()`, starts the clock and schedules notifications. It exposes `window.GreenWall` for debugging.

### `app.py`
Reads `index.html`, `styles.css` and `app.js`, inlines the CSS and JS into one HTML string (escaping `</script>`), adds `class="embedded"` to `<body>`, hides Streamlit's own header and footer with CSS, and renders the result with `components.html(height=930)`. A note under the app links to the GitHub Pages version for live-camera AR, because Streamlit's component iframe does not grant camera permission.

---

## 12. Run locally & deploy

**Option A: open as a static site (fastest)**
```bash
git clone https://github.com/DHWANAN722/IADAI2032505556-DhwananBhatt.git
cd IADAI2032505556-DhwananBhatt
python3 -m http.server 8000      # then open http://localhost:8000
```
(Camera access needs `localhost` or HTTPS.)

**Option B: run the Streamlit version**
```bash
pip install -r requirements.txt
streamlit run app.py
```

**Deploy on Streamlit Community Cloud:** go to [share.streamlit.io](https://share.streamlit.io) → *Create app* → repository `DHWANAN722/IADAI2032505556-DhwananBhatt`, branch `main`, main file `app.py` → set the app URL to `iadai2032505556-dhwananbhatt` → *Deploy*.

**GitHub Pages:** enabled from the `main` branch, root folder (`/`). The `.nojekyll` file makes GitHub serve the files as-is.

**Testing helpers:** `?reset=1` loads fresh demo data, `?intro=0` skips onboarding, and `#home`, `#quests`, `#ar`, `#ar-compost`, `#teams`, `#me`, `#avatar`, `#rewards` and `#settings` open a screen directly.

### Quality checks performed
- `node --check app.js` and `python -m py_compile app.py` pass.
- Automated headless-Chrome run through every screen and flow (onboarding, AI picks, proof upload → verification → reward, honour check-in, team mission completion, AR growth, live camera with Chrome's fake device, compost lab, leaderboard modes, avatar purchase and equip, voucher redemption, notification, dark / colour-blind / large-text modes, feedback drawer) at **390 × 844** and **1440 × 900**. Result: **no JavaScript errors and no horizontal overflow**.
- Ran inside a real Streamlit server: the app renders, and the AR camera request falls back to the illustrated scene with an explanation.

---

## 13. Project impact & future work

**Intended impact.** GreenWall turns "I care about the planet" into small daily actions. It makes them visible (avatar growth, impact meter), social (team missions) and rewarding (badges, vouchers). Its proof flow and team missions push behaviour **off the screen and into the real world**. This is the gap identified in the research (R1, R4).

**Next steps:**
- Real AR with **WebXR** plane detection (ARCore/ARKit) for true surface placement.
- An on-device image classifier (e.g. TensorFlow.js) instead of colour heuristics, keeping the "Why?" explanations.
- Sourced impact factors (emission and water data) instead of illustrative values.
- School accounts and real team sync (with parental and school consent), plus teacher dashboards for human review.
- Partnerships with real local eco-businesses for vouchers.

---

## 14. References

1. The Nature Conservancy. (2016). *Youth Engagement: 2016 Impact Report*. https://www.nature.org/media/aboutus/youth-engagement-annual-impact-report-2016.pdf
2. UN Environment Programme. (n.d.). *Youth, education and environment*. https://www.unep.org/topics/youth-education-and-environment
3. Mabalay, A. A. (2025). Gamification for sustainability: A systematic review of applications, trends, and opportunities. *Computers in Human Behavior, 165*, 108529. https://doi.org/10.1016/j.chb.2024.108529 · https://www.sciencedirect.com/science/article/abs/pii/S0747563224003972
4. Zhang, Z., Niu, P., Li, C., & Feng, Y. (2024). Does using a green gaming system make people more environmentally friendly? *Computers in Human Behavior, 161*, 108392. https://doi.org/10.1016/j.chb.2024.108392 *(additional source)*
5. Chou, Y. (n.d.). *The Octalysis Framework: 8 Core Drives of Gamification*. https://yukaichou.com/gamification-examples/octalysis-complete-gamification-framework/
6. Al-Ansi, A. M., Jaboob, M., Garad, A., & Al-Ansi, A. (2023). Analyzing augmented reality (AR) and virtual reality (VR) recent development in education. *Social Sciences & Humanities Open, 8*(1), 100532. https://www.sciencedirect.com/science/article/pii/S2590291123001377
7. Simon, P. D., Zhong, Y., Dela Cruz, I. C., & Fryer, L. K. (2025). Scoping review of research on augmented reality in environmental education. *Journal of Science Education and Technology, 34*(4), 919–935. https://link.springer.com/article/10.1007/s10956-025-10218-z
8. Nielsen Norman Group. (n.d.). *User-Centered Design* (topic). https://www.nngroup.com/topic/user-centered-design/
9. Interaction Design Foundation. (2016). *What is User Centered Design (UCD)?* https://www.interaction-design.org/literature/topics/user-centered-design

---

<sub>Digital GreenWall is an academic prototype. GreenBloom Tech Pvt. Ltd. is the assignment's fictional client; teams, teammates and voucher partners are fictional demo data. © 2026 Dhwanan Bhatt.</sub>
