import type { ServerPrompt } from "@/lib/types";

export const SENSE_AND_RCA_PROMPTS: ServerPrompt[] = [
  // ─── PRODUCT SENSE & DESIGN (7) ───────────────────────────────────────────
  {
    id: "ps-spotify-commuters",
    slug: "spotify-offline-commute-discovery",
    title: "Design Spotify Discovery for Low-Bandwidth Commuters",
    track: "product-sense",
    companyStyle: "consumer-growth",
    difficulty: "apm-entry",
    companyArchetype: "Streaming Audio",
    promptStatement:
      "You're the APM on Spotify's Growth team. Design a discovery experience for daily commuters in emerging markets who drop off when mobile connectivity fluctuates.",
    durationMinutes: 25,
    tags: ["Discovery", "Emerging Markets", "Offline-First"],
    hasHiddenRootCause: false,
    clueCount: 3,
    recommendedPersona: "apm-applicant",
    hiddenContext: {
      summary:
        "38% of morning commute sessions hit 2+ buffering stalls; free-tier users don't have offline downloads and abandon after 4 minutes.",
      keyConstraints: [
        "Cannot unlock full Premium offline downloads for free without hurting paid conversion.",
        "Average entry-level Android device has < 2.5GB free storage.",
        "Target region is primarily Tier-1/Tier-2 transit corridors in India, Brazil, and Indonesia.",
      ],
      clues: [
        {
          id: "ps1-c1",
          topic: "Device & Storage Constraints",
          triggerKeywords: ["storage", "android", "device", "phone", "memory", "size", "bandwidth", "data"],
          clueText:
            "74% of affected commuters use budget Android devices with under 2.5GB of free storage and capped daily mobile data plans.",
        },
        {
          id: "ps1-c2",
          topic: "Monetization Guardrail",
          triggerKeywords: ["free", "premium", "monetiz", "revenue", "cannibal", "paid", "tier", "plan"],
          clueText:
            "Leadership won't give full manual offline downloads to free users because offline playback drives 29% of Premium upgrades.",
        },
        {
          id: "ps1-c3",
          topic: "Drop-off Behavior",
          triggerKeywords: ["drop", "churn", "buffer", "stall", "when", "abandon", "listen", "session"],
          clueText:
            "Abandonment spikes after two consecutive buffering pauses inside the first 12 minutes of a commute session.",
        },
      ],
      idealSegments: [
        "Habitual train/metro commuters with predictable 25–50m Wi-Fi-to-tunnel transitions",
        "Data-conscious free listeners who skip unfamiliar tracks to conserve MBs",
        "New signups trying discovery playlists for the first time",
      ],
      idealMetrics: [
        "7-day commute session completion rate",
        "New tracks saved or replayed per commuter per week",
        "Smart-cache playback share during dead zones",
      ],
      idealGuardrails: [
        "Free-to-Premium upgrade conversion rate",
        "App uninstall rate from storage pressure",
        "Ad-impression revenue per daily active commuter",
      ],
    },
    strongHireOutline: [
      {
        stage: 0,
        stageLabel: "Clarifying Questions",
        summary: "Scope region, free vs. Premium tier, monetization guardrail, and device storage limits before brainstorming.",
        bulletPoints: [
          "Confirm whether this covers free-tier, Premium, or both (offline is a core Premium hook).",
          "Ask about target geography, device storage caps, and current drop-off trigger.",
          "Anchor the goal: increase retained commute listening without cannibalizing Premium upgrades.",
        ],
        samplePhrasing:
          "Before jumping in, is our goal activation of free commuters in emerging markets, and do we need to preserve full offline downloads as a Premium conversion lever?",
      },
      {
        stage: 1,
        stageLabel: "User Segmentation",
        summary: "Slice by commute predictability and connectivity profile, then pick high-frequency daily transit riders.",
        bulletPoints: [
          "Daily fixed-route transit commuters (predictable Wi-Fi departure + dead zones).",
          "Sporadic rideshare/bus commuters with unpredictable signal drops.",
          "First-time free users who rarely save playlists ahead of time.",
        ],
        samplePhrasing:
          "I'll prioritize daily fixed-route transit commuters because their sessions are habitual, high-frequency, and predictable enough for lightweight pre-caching.",
      },
      {
        stage: 2,
        stageLabel: "Pain Points",
        summary: "Separate silent annoyance from the actual churn moment: dead-zone silence plus wasted mobile data on bad recommendations.",
        bulletPoints: [
          "Playback dies mid-tunnel, forcing users to open competing radio or downloaded YouTube clips.",
          "Free users hesitate to try new tracks when cellular buffering eats capped daily data.",
          "Device storage anxiety prevents hoarding huge playlists.",
        ],
        samplePhrasing:
          "The sharpest pain isn't lack of catalog—it's momentum loss after two stalls combined with fear of burning mobile data on an unfamiliar track.",
      },
      {
        stage: 3,
        stageLabel: "Solutions & Prioritization",
        summary: "Compare 3 distinct bets and ship an expiring Wi-Fi 'Commute Capsule' capped at 80MB with zero manual curation.",
        bulletPoints: [
          "MVP: Auto-cached 30-min 'Commute Capsule' (low-bitrate 48–64kbps, 70% familiar + 30% discovery) refreshed only on Wi-Fi and auto-purged after 24h.",
          "Deferred: Crowd-sourced dead-zone network maps (high eng effort, lower immediate lift).",
          "Rejected: Unlimited free offline downloads (directly cannibalizes Premium).",
        ],
        samplePhrasing:
          "I'd ship an auto-expiring 80MB Commute Capsule synced on morning Wi-Fi because it solves dead-zone stalls without replicating permanent Premium downloads.",
      },
      {
        stage: 4,
        stageLabel: "Metrics & Tradeoffs",
        summary: "Anchor on weekly completed commute sessions, pair with Premium conversion & storage-uninstall guardrails, and handle shared-Wi-Fi edge cases.",
        bulletPoints: [
          "North Star: Completed commute discovery sessions (≥15 min continuous playback) per WAU.",
          "Guardrails: Free-to-Premium conversion, uninstalls referencing storage, ad revenue per user (cached ads or impression backfill).",
          "Edge cases: Missed Wi-Fi window, low battery, and stale expired capsules showing empty states.",
        ],
        samplePhrasing:
          "My North Star is completed 15+ minute commute sessions per WAU, guarded by Free-to-Premium conversion and storage-driven uninstalls over a 28-day holdout.",
      },
    ],
  },
  {
    id: "ps-airbnb-solo-remote",
    slug: "airbnb-solo-remote-work-stays",
    title: "Improve Airbnb for Solo Remote Workers",
    track: "product-sense",
    companyStyle: "consumer-growth",
    difficulty: "apm-entry",
    companyArchetype: "Travel Marketplace",
    promptStatement:
      "Design a product feature on Airbnb to increase repeat bookings among solo remote workers booking 7 to 28 night stays.",
    durationMinutes: 25,
    tags: ["Marketplace", "Two-Sided", "Trust"],
    hasHiddenRootCause: false,
    clueCount: 3,
    recommendedPersona: "apm-applicant",
    hiddenContext: {
      summary:
        "31% of solo workation guests contact support or leave ≤3 stars due to unreliable Wi-Fi, missing ergonomic seating, or noisy daytime construction.",
      keyConstraints: [
        "Supply-side friction matters: hosts won't adopt costly hardware or complex verification steps.",
        "Goal is repeat bookings (2nd stay within 180 days), not just first-stay clicks.",
      ],
      clues: [
        {
          id: "ps2-c1",
          topic: "Top Complaint Driver",
          triggerKeywords: ["complaint", "review", "wifi", "internet", "noise", "refund", "reason", "why"],
          clueText:
            "Post-stay ticket analysis shows Wi-Fi drops (44%), poor desk/chair ergonomics (31%), and daytime street/building noise (19%) dominate negative reviews.",
        },
        {
          id: "ps2-c2",
          topic: "Host Side Reality",
          triggerKeywords: ["host", "supply", "incentive", "verify", "upload", "effort"],
          clueText:
            "Hosts already drop off during listing onboarding; 60% won't buy extra equipment unless it measurably lifts nightly occupancy.",
        },
        {
          id: "ps2-c3",
          topic: "Safety Concern",
          triggerKeywords: ["solo", "safety", "neighborhood", "alone", "trust"],
          clueText:
            "First-time solo remote guests spend 3× longer reading neighborhood safety notes and late-night transit reviews before booking.",
        },
      ],
      idealSegments: [
        "Repeat quarterly 'workation' professionals on strict Zoom/call schedules",
        "Budget digital nomads optimizing monthly cost over call reliability",
        "Company-stipend remote employees booking predictable neighborhood stays",
      ],
      idealMetrics: [
        "180-day repeat booking rate for 7–28 night solo stays",
        "Search-to-booking conversion on Work-Ready listings",
        "Support ticket rate mentioning Wi-Fi/workspace issues",
      ],
      idealGuardrails: [
        "Host listing completion rate",
        "Cancellation / refund rate on long stays",
        "Average nightly booking price elasticity",
      ],
    },
    strongHireOutline: [
      {
        stage: 0,
        stageLabel: "Clarifying Questions",
        summary: "Clarify two-sided marketplace goal, stay length, and host willingness to verify amenities.",
        bulletPoints: [
          "Confirm metric focus is repeat bookings for 7–28 night solo stays.",
          "Check supply constraints—do hosts tolerate verification friction?",
          "Ask what currently causes dissatisfaction or low NPS after stay #1.",
        ],
        samplePhrasing:
          "Since Airbnb is two-sided, I want to verify whether repeat-stay drop-off is driven by booking anxiety or post-stay disappointment with workspace reliability.",
      },
      {
        stage: 1,
        stageLabel: "User Segmentation",
        summary: "Separate call-heavy salaried remote workers from ultra-budget flexible nomads and target the former.",
        bulletPoints: [
          "Call-heavy salaried remote workers (high WTP, zero tolerance for dropped video calls).",
          "Freelance/async creators (value café proximity and aesthetic).",
          "Budget-first slow travelers (prioritize lowest monthly rate).",
        ],
        samplePhrasing:
          "I'll focus on call-heavy salaried remote workers because one bad Wi-Fi afternoon ruins repeat trust, yet they bring high LTV and repeat quarterly demand.",
      },
      {
        stage: 2,
        stageLabel: "Pain Points",
        summary: "Highlight the gap between self-reported 'Wi-Fi included' tags and real workday reality.",
        bulletPoints: [
          "Static listings hide daytime noise, upload speed, and whether 'dedicated workspace' is a kitchen stool.",
          "Solo travelers fear losing an entire work week if issues emerge on Monday morning.",
          "Hosts lack signal on which inexpensive upgrades actually drive longer bookings.",
        ],
        samplePhrasing:
          "The trust gap is that 'dedicated workspace' is self-reported and unverified during actual business hours, leaving solo workers exposed on Monday calls.",
      },
      {
        stage: 3,
        stageLabel: "Solutions & Prioritization",
        summary: "Pair guest-crowdsourced Workday Signal Badges with a lightweight backup-hotspot/instant-rebook guarantee.",
        bulletPoints: [
          "MVP: 'Work-Verified' score built from optional 1-tap guest speed/noise checks (rewarded with $15 credit) + photo-verified desk angle.",
          "Backup safety net: Priority eSIM data voucher or backup coworking pass if verified speed fails.",
          "Cut: Mandatory Airbnb inspector hardware visits (kills host supply growth).",
        ],
        samplePhrasing:
          "Instead of burdening hosts upfront, I'd crowdsource verified daytime speed and noise tags from guests at checkout and boost those listings in work-filter search.",
      },
      {
        stage: 4,
        stageLabel: "Metrics & Tradeoffs",
        summary: "Measure 180-day repeat rate while protecting host supply churn and gaming of verification badges.",
        bulletPoints: [
          "North Star: Repeat 7–28 night booking rate within 180 days among solo workers.",
          "Guardrails: Host listing activation rate, badge-spoofing disputes, support refund cost.",
          "Edge case: Seasonal router upgrades/downgrades—decay verification score after 90 days.",
        ],
        samplePhrasing:
          "I'll decay speed badges after 90 days to handle ISP changes and monitor support refund costs so a coworking backup promise doesn't destroy contribution margin.",
      },
    ],
  },
  {
    id: "ps-notion-student-teams",
    slug: "notion-student-capstone-collaboration",
    title: "Design Collaborative Study Spaces in Notion",
    track: "product-sense",
    companyStyle: "b2b-saas",
    difficulty: "apm-entry",
    companyArchetype: "Workspace SaaS",
    promptStatement:
      "You're an APM on Notion's Education & Activation team. Design a collaborative feature that helps university capstone teams ship together without turning Notion into a messy graveyard of pages.",
    durationMinutes: 25,
    tags: ["B2B SaaS", "Activation", "Collaboration"],
    hasHiddenRootCause: false,
    clueCount: 3,
    recommendedPersona: "apm-applicant",
    hiddenContext: {
      summary:
        "Student groups adopt Notion enthusiastically in Week 1, but 64% revert to Google Docs + WhatsApp by Week 4 because page hierarchy confuses less-technical teammates.",
      keyConstraints: [
        "Must convert cleanly into future workplace/startup champions (PLG funnel).",
        "Avoid bloating the core canvas for power users.",
      ],
      clues: [
        {
          id: "ps3-c1",
          topic: "Abandonment Timing",
          triggerKeywords: ["when", "churn", "week", "drop", "google doc", "switch", "why"],
          clueText:
            "Retention falls sharply in Weeks 3–4 when non-builder teammates can't find current task deadlines or accidentally overwrite shared databases.",
        },
        {
          id: "ps3-c2",
          topic: "Team Roles",
          triggerKeywords: ["role", "admin", "teammate", "member", "segment", "who"],
          clueText:
            "Every capstone group has 1 'Notion Architect' and 3–4 'Casual Contributors' who refuse to spend an hour learning relations and rollups.",
        },
      ],
      idealSegments: [
        "Casual student contributors who just want clear tasks & status",
        "Student 'Workspace Architects' managing deadlines and grading rubrics",
        "Course TAs/professors reviewing milestone progress",
      ],
      idealMetrics: [
        "Week-6 multi-user active team retention (≥3 active members/week)",
        "Percentage of invited casual teammates contributing ≥2 updates/week",
      ],
      idealGuardrails: [
        "Architect setup time",
        "Core canvas load/complexity score",
        "Post-graduation personal-to-work workspace conversion",
      ],
    },
    strongHireOutline: [
      {
        stage: 0,
        stageLabel: "Clarifying Questions",
        summary: "Scope PLG strategic goal, team size, and when teams typically abandon Notion.",
        bulletPoints: [
          "Confirm PLG objective: retain full student teams so members bring Notion to internships.",
          "Check team size (4–6 students) and core competitor fallback (Docs + WhatsApp).",
        ],
        samplePhrasing:
          "Are we optimizing for multi-member retention through the semester to seed PLG adoption, and do we know if abandonment starts with the creator or invited teammates?",
      },
      {
        stage: 1,
        stageLabel: "User Segmentation",
        summary: "Split by builder skill: the 1 Architect vs. the 3–4 Casual Contributors; solve for Casual Contributors.",
        bulletPoints: [
          "Workspace Architect (1 per team): loves templates, burns out reminding everyone.",
          "Casual Contributors (3–4 per team): overwhelmed by nested pages, bounce to Docs.",
          "External Reviewer (TA/advisor): needs read-only milestone snapshots.",
        ],
        samplePhrasing:
          "I'll optimize for Casual Contributors—if 3 of 4 teammates retreat to Google Docs, the Architect has no choice but to follow.",
      },
      {
        stage: 2,
        stageLabel: "Pain Points",
        summary: "Focus on navigation paralysis, fear of breaking databases, and missing weekly accountability.",
        bulletPoints: [
          "Unstructured nested pages hide the 'source of truth' for next Friday's deliverable.",
          "No lightweight weekly check-in rhythm inside the workspace.",
        ],
        samplePhrasing:
          "Contributors don't need more formatting blocks; they need a single safe 'My Tasks This Week' view without fear of breaking the Architect's database schema.",
      },
      {
        stage: 3,
        stageLabel: "Solutions & Prioritization",
        summary: "Ship a guided 'Semester Pulse' hub with locked schema permissions and 1-click async status cards.",
        bulletPoints: [
          "MVP: Capstone Blueprint with role-safe Contributor View (edit status/comment only, no accidental schema deletes) + automatic Sunday Slack/WhatsApp digest link.",
          "Deferred: Full built-in voice standups (wrong scope vs. existing chat habits).",
        ],
        samplePhrasing:
          "I'd build a role-safe 'This Week' Contributor Mode plus a shareable Sunday Milestone Link that meets teams inside WhatsApp rather than fighting it.",
      },
      {
        stage: 4,
        stageLabel: "Metrics & Tradeoffs",
        summary: "Track Week-6 active multi-user teams while ensuring Blueprints don't limit power-user flexibility.",
        bulletPoints: [
          "North Star: % of capstone workspaces with ≥3 weekly active contributors at Week 6.",
          "Guardrail: % of Architects who customize/graduate into standard databases without friction.",
          "Tradeoff: Locking permissions reduces chaos but could frustrate power users—include 1-click 'Unlock Advanced' toggle.",
        ],
        samplePhrasing:
          "I'll guard against over-restricting Architects by providing an instant unlock toggle, tracking both Week-6 team retention and database schema accidental-deletion tickets.",
      },
    ],
  },
  {
    id: "ps-figma-dev-handoff",
    slug: "figma-async-pm-review",
    title: "Build Async Spec Review Inside Figma",
    track: "product-sense",
    companyStyle: "b2b-saas",
    difficulty: "senior-apm",
    companyArchetype: "Design Platform",
    promptStatement:
      "Design an async review experience inside Figma specifically for PMs and engineers reviewing edge cases before sprint kickoff.",
    durationMinutes: 25,
    tags: ["B2B SaaS", "Workflow", "Edge Cases"],
    hasHiddenRootCause: false,
    clueCount: 3,
    recommendedPersona: "apm-applicant",
    hiddenContext: {
      summary:
        "Designers say 40% of late sprint rework happens because PMs/engineers click through happy-path frames and miss empty, error, loading, and permission states.",
      keyConstraints: [
        "Engineers and PMs are often Viewer-seat users who get lost on giant infinite canvases.",
        "Must integrate cleanly with existing comment pins without duplicating Jira.",
      ],
      clues: [
        {
          id: "ps4-c1",
          topic: "Viewer Confusion",
          triggerKeywords: ["viewer", "engineer", "seat", "canvas", "lost", "scroll", "zoom"],
          clueText:
            "71% of non-designer reviewers spend < 90 seconds on a file because they can't tell which frames are final vs. exploration.",
        },
        {
          id: "ps4-c2",
          topic: "Root of Rework",
          triggerKeywords: ["rework", "edge", "state", "error", "empty", "loading", "miss"],
          clueText:
            "Missing empty/error/long-text states account for 58% of mid-sprint design pings between engineering and design.",
        },
      ],
      idealSegments: [
        "PMs signing off scope/PRD alignment",
        "Frontend engineers scoping state coverage & edge cases",
        "Designers preparing ready-for-dev packets",
      ],
      idealMetrics: [
        "Mid-sprint design rework comment volume per shipped feature",
        "% of Ready-for-Dev frames with PM + Eng signoff before sprint start",
      ],
      idealGuardrails: [
        "Designer prep time per handoff packet",
        "Paid seat upgrade / viewer friction",
      ],
    },
    strongHireOutline: [
      {
        stage: 0,
        stageLabel: "Clarifying Questions",
        summary: "Clarify seat type (viewer vs. editor), whether this replaces Jira/Linear, and primary rework trigger.",
        bulletPoints: ["Confirm scope is pre-sprint signoff, not ticket management.", "Check Viewer-seat navigation barriers."],
        samplePhrasing: "Should this assume PMs and engineers are mostly on Viewer seats without design-tool fluency, and are we avoiding duplicating Jira issue tracking?",
      },
      {
        stage: 1,
        stageLabel: "User Segmentation",
        summary: "Prioritize Frontend Engineers & PMs reviewing Ready-for-Dev packets across cross-functional squads.",
        bulletPoints: ["Engineers scoping state complexity.", "PMs verifying requirement coverage.", "Designers curating final vs. draft frames."],
        samplePhrasing: "I'll target Viewer-seat engineers and PMs in fast-moving 6–12 person squads where infinite-canvas confusion drives the most expensive late rework.",
      },
      {
        stage: 2,
        stageLabel: "Pain Points",
        summary: "Identify canvas disorientation and invisible missing states (empty, error, loading, truncation).",
        bulletPoints: ["Hard to distinguish final frames from scratchpads.", "No structured checklist for missing non-happy-path states."],
        samplePhrasing: "Reviewers rubber-stamp the happy path because missing states aren't surfaced—you can't comment on a frame that doesn't exist.",
      },
      {
        stage: 3,
        stageLabel: "Solutions & Prioritization",
        summary: "Launch a 'State Coverage Walkthrough' mode layered on Ready-for-Dev sections with structured Signoff Chips.",
        bulletPoints: [
          "MVP: Guided linear frame rail filtering only 'Ready for Dev', auto-flagging missing Empty/Error/Loading/Overflow slots, and 1-click 'Approve / Flag Gap'.",
          "Deferred: Automated Figma-to-PR code diff checks.",
        ],
        samplePhrasing: "I'd ship a linear Ready-for-Dev Review Rail with an explicit 4-state gap checklist so reviewers spot missing edge cases in under 3 minutes.",
      },
      {
        stage: 4,
        stageLabel: "Metrics & Tradeoffs",
        summary: "Track pre-sprint edge-case capture and reduced mid-sprint rework without slowing designers down.",
        bulletPoints: [
          "North Star: % of Ready-for-Dev features completing PM+Eng review with zero post-kickoff missing-state bugs.",
          "Guardrail: Designer time-to-publish review packet & comment resolution latency.",
        ],
        samplePhrasing: "The main risk is turning reviews into bureaucratic signoff gates—so I'd keep flagging optional/lightweight and track designer prep time as a strict guardrail.",
      },
    ],
  },
  {
    id: "ps-linkedin-early-career",
    slug: "linkedin-verified-builder-projects",
    title: "Redesign LinkedIn Profiles for Early-Career Builders",
    track: "product-sense",
    companyStyle: "consumer-growth",
    difficulty: "senior-apm",
    companyArchetype: "Professional Network",
    promptStatement:
      "You're an APM at LinkedIn. Final-year students and self-taught builders struggle to stand out beyond generic GPA/resume bullets. Redesign how they signal real proof-of-work to recruiters.",
    durationMinutes: 25,
    tags: ["Marketplace", "Recruiting", "Proof-of-Work"],
    hasHiddenRootCause: false,
    clueCount: 3,
    recommendedPersona: "apm-applicant",
    hiddenContext: {
      summary:
        "Recruiters spend an average of 7.4 seconds per early-career profile and rarely click outbound GitHub or portfolio links due to broken previews and trust gaps.",
      keyConstraints: [
        "Recruiter time budget is brutal—no recruiter watches 5-minute video intros.",
        "Fraud/AI-generated fake portfolios are surging.",
      ],
      clues: [
        {
          id: "ps5-c1",
          topic: "Recruiter Behavior",
          triggerKeywords: ["recruiter", "click", "time", "read", "outbound", "github", "link"],
          clueText:
            "Only 9% of recruiters click external GitHub/Notion links from a LinkedIn profile due to fear of slow pages, malware warnings, or vague READMEs.",
        },
        {
          id: "ps5-c2",
          topic: "Trust & Spoofing",
          triggerKeywords: ["fake", "spam", "ai", "verify", "trust", "fraud", "copy"],
          clueText:
            "32% of hiring managers distrust self-listed student projects because cloned tutorial repos look identical to original builds.",
        },
      ],
      idealSegments: [
        "Technical & PM early-career applicants with shipped projects but short work history",
        "High-volume campus recruiters filtering 300+ applicants/role",
        "Hiring managers reviewing top-10 shortlists",
      ],
      idealMetrics: [
        "Profile-to-recruiter-InMail/shortlist rate for early-career candidates with Proof Cards",
        "Recruiter dwell & card-expansion rate without leaving LinkedIn",
      ],
      idealGuardrails: [
        "False/cloned project flag rate",
        "Recruiter search time-to-shortlist",
      ],
    },
    strongHireOutline: [
      { stage: 0, stageLabel: "Clarifying Questions", summary: "Confirm two-sided success: recruiter trust + student callback rate, and verify spam constraints.", bulletPoints: ["Focus on APM/SWE early-career talent.", "Address AI-cloned portfolio spam."], samplePhrasing: "Are we optimizing for recruiter shortlist precision inside the 7-second scan window, and how worried are we about AI-generated or cloned projects?" },
      { stage: 1, stageLabel: "User Segmentation", summary: "Anchor on both sides: non-target-school builders + volume-overloaded campus recruiters.", bulletPoints: ["Non-target-school builders lacking brand-name logos.", "Recruiters screening 300+ applicants per loop."], samplePhrasing: "I'll design for the pairing of high-agency builders without famous logos and time-starved campus recruiters who won't click off-platform links." },
      { stage: 2, stageLabel: "Pain Points", summary: "External links kill momentum; raw repos don't prove individual ownership or impact.", bulletPoints: ["Only 9% leave LinkedIn to open links.", "Cloned tutorial repos erode recruiter trust."], samplePhrasing: "A generic 'Built an AI app' bullet reads identical to a forked tutorial—recruiters need scannable, verifiable proof in 5 seconds without leaving the page." },
      { stage: 3, stageLabel: "Solutions & Prioritization", summary: "Launch compact 'Verified Proof Cards' pulling commit/PR/live-metric metadata and peer/mentor endorsement tags.", bulletPoints: ["MVP: Structured 3-line Proof Card (Problem → Metric/Outcome → Verified Source OAuth for GitHub/Figma/Live URL + commit timeline).", "Deferred: Full AI portfolio grading score (risks bias/gaming)."], samplePhrasing: "I'd introduce standardized in-profile Proof Cards that verify commit/author history via OAuth and force a single measurable outcome line." },
      { stage: 4, stageLabel: "Metrics & Tradeoffs", summary: "Measure early-career shortlist conversion and recruiter scan speed; guard against credentialism bias.", bulletPoints: ["North Star: Recruiter shortlist/message rate for early-career profiles with ≥1 verified card.", "Guardrail: Median recruiter screening time and flagged fake-card rate."], samplePhrasing: "I'll track whether Proof Cards accelerate time-to-shortlist and watch for unintentional bias against builders doing private/closed-source internship work." },
    ],
  },
  {
    id: "ps-duolingo-speaking-anxiety",
    slug: "duolingo-casual-speaking-confidence",
    title: "Boost Spoken Practice on Duolingo Without Churn",
    track: "product-sense",
    companyStyle: "consumer-growth",
    difficulty: "apm-entry",
    companyArchetype: "Consumer EdTech",
    promptStatement:
      "Many Duolingo learners maintain 100+ day streaks tapping tiles but freeze when asked to speak out loud. Design a feature that moves tap-learners into spoken confidence.",
    durationMinutes: 25,
    tags: ["Habit Loop", "EdTech", "Voice UX"],
    hasHiddenRootCause: false,
    clueCount: 3,
    recommendedPersona: "apm-applicant",
    hiddenContext: {
      summary:
        "62% of learners hit 'Can't speak now' within 3 seconds during commute/public sessions; another 24% skip due to embarrassment making mistakes out loud.",
      keyConstraints: [
        "Streak retention is sacred—aggressive mandatory speaking causes instant D1/D7 churn.",
      ],
      clues: [
        {
          id: "ps6-c1",
          topic: "Skip Drivers",
          triggerKeywords: ["skip", "mute", "public", "embarrass", "reason", "why", "anxiety"],
          clueText:
            "Survey + telemetry split skips into 62% 'in public / noisy room' and 24% 'afraid of sounding wrong / grading frustration'.",
        },
        {
          id: "ps6-c2",
          topic: "ASR Frustration",
          triggerKeywords: ["accent", "mic", "asr", "voice", "error", "wrong", "fail"],
          clueText:
            "Strict speech matchers wrongly mark accented learners incorrect 22% of the time, triggering immediate session abandonment.",
        },
      ],
      idealSegments: [
        "Home-alone streak learners with shyness/accent anxiety",
        "Public commuters who legitimately can't speak right now",
      ],
      idealMetrics: ["Weekly spoken exercises completed per active learner", "Spoken-to-skip ratio on eligible at-home sessions"],
      idealGuardrails: ["Overall 30-day streak retention", "Session abandonment rate after speech prompt"],
    },
    strongHireOutline: [
      { stage: 0, stageLabel: "Clarifying Questions", summary: "Separate environmental impossibility (commute) from psychological friction (anxiety) and protect streaks.", bulletPoints: ["Confirm streak protection constraint.", "Ask about ASR false-negative rates."], samplePhrasing: "Before solving for anxiety, what share of speaking skips happen because users are in public versus afraid of getting penalized for pronunciation?" },
      { stage: 1, stageLabel: "User Segmentation", summary: "Target established streak-holders practicing at home (evening window) who still tap 'Can't speak now'.", bulletPoints: ["Evening home learners dodging speaking due to embarrassment.", "Public commuters (wrong target for mic nudges)."], samplePhrasing: "I'll target evening at-home streak learners—they have privacy to speak, so their skips reflect confidence friction rather than subway noise." },
      { stage: 2, stageLabel: "Pain Points", summary: "Binary pass/fail grading punishes accents and interrupts satisfying streak dopamine.", bulletPoints: ["Harsh red buzzers feel humiliating.", "Big leap from tapping tiles to full-sentence dictation."], samplePhrasing: "Jumping from multiple-choice tiles to binary red-buzzer speech grading feels punitive, especially when ASR struggles with non-native accents." },
      { stage: 3, stageLabel: "Solutions & Prioritization", summary: "Ship a low-stakes 'Whisper Warmup / Shadow Mode' ladder that awards partial XP and phoneme highlights.", bulletPoints: ["MVP: 30-second 'Echo Builder' (ungraded 1st attempt → soft confidence heat-highlight instead of red X → streak bonus XP) scheduled in evening home sessions.", "Cut: Live peer-to-peer chat rooms (high anxiety & moderation cost)."], samplePhrasing: "I'd ship an ungraded 'Echo Warmup' at the end of evening lessons that rewards attempt volume and phoneme coaching rather than harsh binary grading." },
      { stage: 4, stageLabel: "Metrics & Tradeoffs", summary: "Track sustained speaking attempts/week while guaranteeing zero damage to overall D30 streak retention.", bulletPoints: ["North Star: Learners completing ≥3 spoken prompts/week for 4 consecutive weeks.", "Guardrail: D30 streak retention and post-prompt exit rate."], samplePhrasing: "If learners churn during warmups, streak LTV tanks—so I'd gate rollout on zero negative delta in D30 retention and monitor ASR false-negative appeal taps." },
    ],
  },
  {
    id: "ps-stripe-micro-saas",
    slug: "stripe-billing-solo-founders",
    title: "Simplify Stripe Billing for First-Time Solo Founders",
    track: "product-sense",
    companyStyle: "b2b-saas",
    difficulty: "bar-raiser",
    companyArchetype: "Fintech Infrastructure",
    promptStatement:
      "Solo indie founders love Stripe Payments APIs but abandon Stripe Billing setup midway due to tax, webhook, and pricing-tier complexity. Redesign first-dollar recurring monetization.",
    durationMinutes: 25,
    tags: ["Fintech", "DevEx", "Activation"],
    hasHiddenRootCause: false,
    clueCount: 3,
    recommendedPersona: "ai-pm-builder",
    hiddenContext: {
      summary:
        "52% of solo SaaS builders abandon Billing setup at webhook + trial-cancel/proration config and migrate to Merchant-of-Record competitors.",
      keyConstraints: [
        "Regulatory/tax liability differs between Stripe Billing and full Merchant of Record.",
        "Must not fragment Stripe's enterprise Billing data model.",
      ],
      clues: [
        {
          id: "ps7-c1",
          topic: "Drop-off Step",
          triggerKeywords: ["drop", "step", "webhook", "abandon", "tax", "setup", "where"],
          clueText:
            "Funnel shows 38% drop at webhook verification/entitlement sync and 29% drop at global VAT/sales-tax configuration.",
        },
        {
          id: "ps7-c2",
          topic: "Competitor Pull",
          triggerKeywords: ["competitor", "lemon", "paddle", "mor", "merchant", "switch"],
          clueText:
            "Founders switch to MoR rivals mainly for 'one button checkout + global tax handled'—not lower processing fees.",
        },
      ],
      idealSegments: [
        "Solo indie/AI-app builders launching < $5k MRR with zero finance/DevOps help",
        "VC-backed B2B startups needing custom enterprise contracts later",
      ],
      idealMetrics: ["Time from account creation to first live paid subscription", "Billing setup funnel completion rate"],
      idealGuardrails: ["Tax/compliance filing errors", "Take-rate margin & chargeback rate", "Migration path smoothness to full Stripe Billing"],
    },
    strongHireOutline: [
      { stage: 0, stageLabel: "Clarifying Questions", summary: "Clarify Merchant-of-Record posture, target MRR tier, and migration path to enterprise Billing.", bulletPoints: ["Confirm solo founder segment.", "Check legal/tax boundary."], samplePhrasing: "Are we open to abstracting Stripe Billing into a zero-webhook managed entitlement layer while preserving the underlying subscription schema for when they scale?" },
      { stage: 1, stageLabel: "User Segmentation", summary: "Target pre-$5k MRR solo/indie founders optimizing for time-to-first-dollar over custom pricing flexibility.", bulletPoints: ["Solo builders shipping weekend SaaS.", "Series-A teams with custom seats/invoices (already well served)."], samplePhrasing: "I'll isolate solo founders before $5k MRR—they'll happily trade custom proration flexibility to ship billing in 10 minutes instead of 2 days." },
      { stage: 2, stageLabel: "Pain Points", summary: "Webhook entitlement bugs, global tax dread, and fear of undercharging/broken cancels.", bulletPoints: ["Syncing `invoice.paid` webhooks correctly causes access-grant bugs.", "Global VAT fear freezes launch momentum."], samplePhrasing: "Stripe forces day-one founders to debug distributed webhook state machines before they've even validated their first $19/month customer." },
      { stage: 3, stageLabel: "Solutions & Prioritization", summary: "Offer 'Stripe Launch Kit': opinionated SaaS blueprint with hosted customer portal, managed entitlement API (pull or middleware), and opt-in tax/MoR wrapper.", bulletPoints: ["MVP: 3-click SaaS Billing Blueprint (Free/Pro/Annual), pre-wired test-to-live simulator, and drop-in entitlement check SDK replacing manual webhook tables.", "Deferred: Complex usage-based metering UI."], samplePhrasing: "I'd wrap existing Billing primitives in an opinionated Launch Blueprint with a managed entitlement SDK and safe test-mode replay so zero founders hand-roll webhook state." },
      { stage: 4, stageLabel: "Metrics & Tradeoffs", summary: "Track time-to-first-live-subscription and D90 Billing retention, guarded by fraud/tax compliance accuracy.", bulletPoints: ["North Star: % of solo SaaS signups reaching first live recurring charge within 72 hours.", "Guardrails: Dispute/chargeback rate, tax-filing discrepancy rate, enterprise upgrade friction."], samplePhrasing: "Reducing setup friction can attract high-risk products—so I'd pair simplified onboarding with automated risk scoring and monitor early chargeback ratios closely." },
    ],
  },

  // ─── ROOT CAUSE ANALYSIS (7 — ALL WITH HIDDEN ROOT CAUSES!) ────────────────
  {
    id: "rca-android-sdk-checkout",
    slug: "checkout-conversion-drop-android",
    title: "Checkout Conversion Dropped 18% Overnight",
    track: "rca",
    companyStyle: "consumer-growth",
    difficulty: "apm-entry",
    companyArchetype: "Mobile Commerce",
    promptStatement:
      "You're the APM on Checkout. Our checkout completion rate dropped 18% week-over-week starting Tuesday at 2 PM UTC. Diagnose the root cause by asking targeted questions.",
    durationMinutes: 25,
    tags: ["Hidden Root Cause", "Mobile Release", "Funnel"],
    hasHiddenRootCause: true,
    clueCount: 4,
    recommendedPersona: "apm-applicant",
    hiddenContext: {
      summary:
        "An Android SDK v4.8.2 update released Tuesday at 1:40 PM UTC introduced a timeout bug in the 3DS/UPI payment confirmation callback on Android 12–13 devices.",
      trueRootCause:
        "Android SDK v4.8.2 release regression: a malformed callback listener silently hung the spinner after 3DS/UPI payment authentication on Android 12–13 devices, driving a 41% drop in Android checkout completion while iOS and Web stayed flat.",
      keyConstraints: ["Do NOT volunteer the root cause directly; only release clues matching the candidate's diagnostic question."],
      clues: [
        {
          id: "rca1-platform",
          topic: "Platform / OS Breakdown",
          triggerKeywords: ["platform", "ios", "android", "web", "mobile", "device", "os", "browser"],
          clueText:
            "Great cut: iOS and Web conversion are completely flat (±0.4%). The entire drop is isolated to Android devices—especially Android 12 and 13.",
        },
        {
          id: "rca1-deploy",
          topic: "Releases & Deployments",
          triggerKeywords: ["deploy", "release", "update", "sdk", "version", "rollout", "ship", "change", "push", "commit"],
          clueText:
            "Checking release logs: Android app v4.8.2 hit 40% staged rollout on Tuesday at 1:40 PM UTC—20 minutes before the dip—and bumped our payments SDK.",
        },
        {
          id: "rca1-funnel",
          topic: "Exact Funnel Step",
          triggerKeywords: ["funnel", "step", "cart", "address", "payment", "pay", "confirm", "3ds", "upi", "otp", "button"],
          clueText:
            "Cart-to-address and address-to-payment look normal. Drop-off spikes strictly at the final payment confirmation step right after OTP / 3DS / UPI redirect.",
        },
        {
          id: "rca1-external",
          topic: "External / Telemetry Checks",
          triggerKeywords: ["external", "competitor", "holiday", "season", "logging", "telemetry", "track", "metric", "outage", "region", "geo", "country"],
          clueText:
            "Tracking events are firing normally (no instrumentation break), no holiday or competitor outage matches, and every region using Android shows the dip.",
        },
      ],
      idealSegments: ["Android 12–13 users on app version v4.8.2", "Users paying via redirect-based 3DS/UPI methods"],
      idealMetrics: ["Checkout completion rate by OS & app version", "Payment callback timeout/error rate"],
      idealGuardrails: ["Double-charge rate during retry/rollback", "Order authorization latency"],
    },
    strongHireOutline: [
      { stage: 0, stageLabel: "Clarifying Questions", summary: "Verify data integrity, exact timeframe, sudden vs. gradual curve, and whether drop is global.", bulletPoints: ["Check instrumentation/logging breaks first.", "Confirm exact start timestamp (step-change Tuesday 2 PM UTC)."], samplePhrasing: "First, is this a sudden step-change or gradual trend, and have we verified checkout logging events are firing accurately with no schema break?" },
      { stage: 1, stageLabel: "User Segmentation", summary: "Slice systematically: platform (iOS/Android/Web), OS/app version, geography, and new vs. returning users.", bulletPoints: ["Platform split exposes Android-only impact immediately.", "App version narrows directly to v4.8.2."], samplePhrasing: "Let's slice completion rate by platform, app version, and region—is the 18% drop uniform across iOS, Android, and Web?" },
      { stage: 2, stageLabel: "Pain Points & Root Cause", summary: "Map checkout funnel step-by-step and correlate with Tuesday's 1:40 PM UTC release log.", bulletPoints: ["Isolate final 3DS/UPI confirmation callback hang.", "Correlate with v4.8.2 payments SDK bump.", "Rule out external holidays/competitor promos."], samplePhrasing: "Since drop-off starts right at OTP/3DS callback on Android 12–13 twenty minutes after v4.8.2 rolled out, my top hypothesis is a payments SDK callback regression." },
      { stage: 3, stageLabel: "Solutions & Mitigation", summary: "Halt staged rollout, roll back SDK or hotfix server/client listener, and reconcile pending orders.", bulletPoints: ["Immediate: Pause v4.8.2 rollout and roll back to v4.8.1.", "Short-term: Audit logs for stuck authorized-not-captured payments to prevent double charges.", "Preventive: Add automated Android 12/13 3DS E2E canary test + auto-rollback gate."], samplePhrasing: "I'd freeze rollout immediately, revert Android users to v4.8.1, reconcile hung payments so nobody gets double-charged, and add a pre-rollout 3DS canary alert." },
      { stage: 4, stageLabel: "Metrics & Tradeoffs", summary: "Track recovery rate on affected cohort plus double-charge/refund risk and release-velocity tradeoff.", bulletPoints: ["Primary: Checkout completion recovery on Android v4.8.1/4.8.3.", "Guardrails: Double-charge tickets, failed callback p99, auth-to-capture mismatch.", "Tradeoff: Slower staged rollout (5%→20%→50%) slightly delays new feature releases."], samplePhrasing: "I'd monitor completion recovery alongside double-charge tickets, and shift payments SDK bumps to a 5% canary gate even if it slows release cadence by 24 hours." },
    ],
  },
  {
    id: "rca-slack-notification-open",
    slug: "slack-notification-ctr-drop",
    title: "Push Notification Open Rate Dropped 27%",
    track: "rca",
    companyStyle: "b2b-saas",
    difficulty: "apm-entry",
    companyArchetype: "Workplace Messaging",
    promptStatement:
      "Over the last 10 days, click-through rate on mobile push notifications dropped 27%, yet DAU inside the desktop app stayed flat. Walk me through your investigation.",
    durationMinutes: 25,
    tags: ["Hidden Root Cause", "Notifications", "iOS / Android"],
    hasHiddenRootCause: true,
    clueCount: 4,
    recommendedPersona: "apm-applicant",
    hiddenContext: {
      summary:
        "A new AI 'Channel Summary' experiment began sending 3× more batched push alerts during off-hours, causing users to mute or disable OS notification permissions on mobile.",
      trueRootCause:
        "Notification fatigue from a ramped AI Summary digest experiment: users received 3.1× more low-signal pushes in quiet hours, driving a sharp spike in OS-level notification disables and lower CTR—especially among power users in 15+ channels.",
      keyConstraints: ["Reveal clues strictly when candidate probes matching dimensions."],
      clues: [
        {
          id: "rca2-volume",
          topic: "Push Send Volume",
          triggerKeywords: ["volume", "sent", "count", "frequency", "many", "spam", "experiment", "ab", "test"],
          clueText:
            "Push delivery volume jumped 3.1× starting 10 days ago—coinciding with a 50% rollout of an 'AI Channel Digest' notification experiment.",
        },
        {
          id: "rca2-perms",
          topic: "Notification Permissions / Mutes",
          triggerKeywords: ["mute", "disable", "permission", "opt", "unsubscribe", "settings", "fatigue", "turn off"],
          clueText:
            "OS-level notification opt-outs spiked 2.4× in the experiment group, and delivery errors are flat.",
        },
        {
          id: "rca2-cohort",
          topic: "User Segment / Channel Count",
          triggerKeywords: ["segment", "power", "heavy", "channel", "size", "enterprise", "new", "user", "cohort"],
          clueText:
            "The drop is concentrated in power users belonging to 15+ active channels; small startups (<15 seats) actually saw a slight +2% CTR lift.",
        },
        {
          id: "rca2-timing",
          topic: "Time of Day / Timezone",
          triggerKeywords: ["time", "hour", "night", "zone", "quiet", "schedule", "morning", "weekend"],
          clueText:
            "Due to a UTC scheduling bug, digest pushes fired at 2–4 AM local time for US West Coast and APAC workspaces.",
        },
      ],
      idealSegments: ["Power users in 15+ channels", "US West Coast & APAC timezone cohorts"],
      idealMetrics: ["Push CTR & opens per delivered push", "OS notification opt-out rate"],
      idealGuardrails: ["Unopened push fatigue rate", "Reply latency for true @mentions"],
    },
    strongHireOutline: [
      { stage: 0, stageLabel: "Clarifying Questions", summary: "Verify denominator: did opens drop, or did sends spike (ratio distortion)?", bulletPoints: ["Check numerator vs. denominator (opens vs. pushes sent).", "Rule out telemetry loss."], samplePhrasing: "Since CTR is opens divided by pushes sent, did total opens drop, or did total pushes sent jump unexpectedly?" },
      { stage: 1, stageLabel: "User Segmentation", summary: "Segment by workspace size, channel count, timezone, and OS.", bulletPoints: ["Power users in 15+ channels hit hardest.", "Timezones reveal off-hours trigger."], samplePhrasing: "Let's check whether heavy multi-channel users and specific timezones are driving the 27% dip—and whether any A/B test ramped 10 days ago." },
      { stage: 2, stageLabel: "Pain Points & Root Cause", summary: "Connect AI Digest 3.1× volume surge + UTC quiet-hours bug to OS permission opt-outs.", bulletPoints: ["High-signal @mentions got drowned out by low-signal digests.", "2–4 AM UTC bug triggered permanent OS mutes."], samplePhrasing: "So two compounding defects struck: 3× push volume from AI Digest and a UTC scheduling bug hitting APAC/West Coast overnight, causing irreversible OS disables." },
      { stage: 3, stageLabel: "Solutions & Mitigation", summary: "Halt experiment, respect local quiet hours, cap daily digests, and run gentle re-opt-in.", bulletPoints: ["Pause AI Digest push immediately; enforce per-user daily cap + local-time scheduling.", "Offer subtle in-app banner to re-enable mentions-only alerts for muted users."], samplePhrasing: "Kill the digest push ramp immediately, fix local-timezone delivery, enforce a 1/day cap, and run a careful in-app prompt so muted users restore @mention alerts." },
      { stage: 4, stageLabel: "Metrics & Tradeoffs", summary: "Measure net @mention response health and opt-out reversal alongside digest engagement.", bulletPoints: ["Primary: @mention open rate & weekly muted-user recovery.", "Guardrail: OS notification disable rate (<0.2%/week) and silent-hour send count (must be 0)."], samplePhrasing: "CTR alone rewards sending fewer alerts—I'd evaluate net valuable opens per user guarded strictly by OS opt-out rate and zero quiet-hour violations." },
    ],
  },
  {
    id: "rca-saas-trial-activation",
    slug: "b2b-trial-to-paid-drop",
    title: "B2B Trial-to-Paid Conversion Fell from 14% to 9%",
    track: "rca",
    companyStyle: "b2b-saas",
    difficulty: "senior-apm",
    companyArchetype: "Analytics SaaS",
    promptStatement:
      "Monthly trial-to-paid conversion at our B2B analytics SaaS slipped from 14% to 9% over the past 6 weeks even though total trial signups are UP 35%. Diagnose what's happening.",
    durationMinutes: 25,
    tags: ["Hidden Root Cause", "Channel Mix", "PLG"],
    hasHiddenRootCause: true,
    clueCount: 4,
    recommendedPersona: "apm-applicant",
    hiddenContext: {
      summary:
        "Simpson's Paradox / channel mix shift: a new viral TikTok/YouTube creator campaign flooded signups with students and hobbyists who don't have SQL warehouses to connect—paid conversion count actually grew slightly.",
      trueRootCause:
        "Acquisition mix shift (Simpson's Paradox): paid/creator social ads drove a +35% signup surge skewing heavily toward non-business hobbyists without data warehouses, diluting blended trial-to-paid % from 14% to 9% while existing organic B2B conversion remained steady at 13.8%.",
      keyConstraints: ["Do not spoil Simpson's Paradox until the user inspects acquisition channel or absolute paid conversions."],
      clues: [
        {
          id: "rca3-absolute",
          topic: "Absolute Paid Conversions",
          triggerKeywords: ["absolute", "total paid", "count", "number", "revenue", "mrr", "raw", "denominator"],
          clueText:
            "Sharp check: absolute new paid teams actually stayed flat-to-up (+4% MoM). It's the blended percentage that dropped.",
        },
        {
          id: "rca3-channel",
          topic: "Acquisition Channel",
          triggerKeywords: ["channel", "source", "marketing", "ad", "campaign", "organic", "seo", "paid", "referral", "attribution"],
          clueText:
            "Organic search and referral trials still convert at 13.8%. The entire +35% signup surge came from a new YouTube/TikTok influencer campaign converting at 1.9%.",
        },
        {
          id: "rca3-activation",
          topic: "Setup / Warehouse Connection",
          triggerKeywords: ["activate", "setup", "connect", "warehouse", "sql", "onboard", "step", "aha"],
          clueText:
            "Influencer signups mostly use personal Gmail domains and drop off on Step 1 ('Connect Snowflake/BigQuery') because they don't own a production warehouse.",
        },
        {
          id: "rca3-pricing",
          topic: "Pricing & Competitors",
          triggerKeywords: ["price", "pricing", "tier", "competitor", "billing", "credit card", "product change"],
          clueText:
            "No pricing, billing, or onboarding UI changes shipped in the last 8 weeks.",
        },
      ],
      idealSegments: ["Organic/work-email B2B teams", "Personal-email creator/student signups"],
      idealMetrics: ["Qualified trial-to-paid rate (work email / ICP cohort)", "CAC payback by acquisition channel"],
      idealGuardrails: ["Support queue load from non-ICP free trials", "Trial infra/compute cost per cohort"],
    },
    strongHireOutline: [
      { stage: 0, stageLabel: "Clarifying Questions", summary: "Immediately test denominator distortion: did raw paid customers drop or just the ratio?", bulletPoints: ["Check absolute paid count vs. percentage.", "Verify pricing/product changes."], samplePhrasing: "Because trial signups jumped 35%, could raw paid conversions be flat or up—meaning this is a denominator mix shift rather than a broken product?" },
      { stage: 1, stageLabel: "User Segmentation", summary: "Cut by acquisition channel, email domain (work vs. personal), and company size.", bulletPoints: ["Organic/referral stays steady at 13.8%.", "Creator campaign converts at 1.9%."], samplePhrasing: "Let's break trial-to-paid down by acquisition channel and business vs. personal email domain to isolate whether core ICP conversion changed." },
      { stage: 2, stageLabel: "Pain Points & Root Cause", summary: "Articulate Simpson's Paradox + onboarding mismatch (personal users lack Snowflake/BigQuery).", bulletPoints: ["Zero pricing/product regression.", "Channel mix mismatch flooded Step 1 with non-ICP users."], samplePhrasing: "This is a classic channel-mix Simpson's Paradox: influencer traffic without a data warehouse diluted blended conversion while core B2B performance held steady." },
      { stage: 3, stageLabel: "Solutions & Mitigation", summary: "Fix channel targeting/CAC tracking, route non-ICP learners to sample CSV sandbox, protect sales/support focus.", bulletPoints: ["Re-evaluate YouTube/TikTok spend against payback/qualified-trial CAC, not raw signups.", "Add optional 'Explore Sample Dataset' mode so students aren't dead-ended or flooding CSM queues."], samplePhrasing: "Re-align marketing incentives from raw signups to ICP-qualified activations, and offer a lightweight sample-dataset track so non-ICP signups don't drain support." },
      { stage: 4, stageLabel: "Metrics & Tradeoffs", summary: "Replace blended conversion KPI with cohort-segmented qualified conversion & payback period.", bulletPoints: ["Primary: Qualified ICP trial-to-paid % and net new ARR per marketing dollar.", "Guardrail: Support ticket volume from non-ICP accounts."], samplePhrasing: "Reporting blended conversion hides both growth wins and wasted spend; I'd report ICP vs. non-ICP cohorts separately with a strict CAC payback guardrail." },
    ],
  },
  {
    id: "rca-search-latency-rag",
    slug: "ai-copilot-csat-drop-rag",
    title: "AI Helpdesk Copilot Resolution Rate Fell 15%",
    track: "rca",
    companyStyle: "b2b-saas",
    difficulty: "bar-raiser",
    companyArchetype: "AI SaaS Platform",
    promptStatement:
      "Our B2B AI Helpdesk Copilot's autonomous resolution rate dropped from 58% to 43% over 4 days—and agent escalations jumped sharply. Find the root cause.",
    durationMinutes: 25,
    tags: ["Hidden Root Cause", "RAG / Evals", "AI PM"],
    hasHiddenRootCause: true,
    clueCount: 4,
    recommendedPersona: "ai-pm-builder",
    hiddenContext: {
      summary:
        "A docs pipeline migration cut PDF chunk size from 512 to 128 tokens with zero overlap, severing pricing-table rows from policy headers and causing retrieval grounding failures + cautious fallback escalations.",
      trueRootCause:
        "RAG ingestion regression: Monday's knowledge-base chunker update reduced chunk size (512→128 tokens, 0 overlap), breaking multi-row refund/policy tables during embedding lookup. Groundedness eval scores fell below the confidence threshold, triggering safe fallback escalations.",
      keyConstraints: ["Reveal chunking regression only when user probes retrieval/indexing/knowledge base/pipeline."],
      clues: [
        {
          id: "rca4-llm",
          topic: "Model / Prompt Changes",
          triggerKeywords: ["model", "prompt", "llm", "gpt", "temperature", "provider", "weight", "version"],
          clueText:
            "Base LLM model version, system prompt, and temperature are untouched; provider latency and API uptime are normal.",
        },
        {
          id: "rca4-rag",
          topic: "Retrieval / Chunking / KB Pipeline",
          triggerKeywords: ["rag", "retriev", "chunk", "embed", "vector", "index", "doc", "knowledge", "kb", "ingestion", "pipeline", "context"],
          clueText:
            "Bingo on retrieval: on Monday, the data team shipped a new ingestion job shrinking chunk size from 512 to 128 tokens with 0-token overlap to save vector DB RAM.",
        },
        {
          id: "rca4-topic",
          topic: "Failing Ticket Types",
          triggerKeywords: ["ticket", "category", "topic", "type", "query", "which", "billing", "policy", "table", "refund"],
          clueText:
            "Simple FAQ questions still resolve at 61%. The crash is isolated to multi-step refund, SLA, and pricing-tier questions referencing structured tables.",
        },
        {
          id: "rca4-eval",
          topic: "Eval Scores / Fallback Logs",
          triggerKeywords: ["eval", "hallucin", "ground", "confidence", "fallback", "threshold", "score", "escalat"],
          clueText:
            "Offline/online groundedness scores dropped from 0.89 to 0.61; our confidence guardrail rightly refused to answer and escalated to humans instead of hallucinating.",
        },
      ],
      idealSegments: ["Multi-step policy/refund/table queries", "Customers with PDF/table-heavy knowledge bases"],
      idealMetrics: ["Recall@5 / Context Relevance & Groundedness", "Autonomous Resolution Rate by ticket intent"],
      idealGuardrails: ["Hallucination / wrong-refund-promise rate", "Ingestion vector memory cost"],
    },
    strongHireOutline: [
      { stage: 0, stageLabel: "Clarifying Questions", summary: "Decompose the AI stack immediately: LLM vs. prompt vs. retrieval/KB vs. confidence guardrail.", bulletPoints: ["Verify model/prompt weren't silently updated.", "Check if escalations came from hallucination or low-confidence refusal."], samplePhrasing: "Before diving in, is this an LLM/prompt regression, a retrieval/knowledge-base change, or our confidence guardrail triggering safer escalations?" },
      { stage: 1, stageLabel: "User Segmentation", summary: "Slice by ticket intent complexity (FAQ vs. policy/pricing tables) and customer KB format.", bulletPoints: ["Simple FAQs untouched (61%).", "Structured table/policy tickets crashed."], samplePhrasing: "Which ticket categories degraded—simple one-line FAQs, or multi-step policy/pricing questions referencing structured tables?" },
      { stage: 2, stageLabel: "Pain Points & Root Cause", summary: "Trace 512→128 token zero-overlap chunking to broken table context and low groundedness.", bulletPoints: ["Model untouched; chunking broke policy tables.", "Confidence gate actually prevented massive hallucination risk."], samplePhrasing: "Shrinking chunks to 128 tokens with zero overlap severed table headers from policy rows, tanking groundedness from 0.89 to 0.61 and firing fallback escalations." },
      { stage: 3, stageLabel: "Solutions & Mitigation", summary: "Rollback chunker, add table-aware Markdown parsing + overlap, gate ingestion deploys on golden Recall@5 evals.", bulletPoints: ["Rollback immediately to 512 tokens with 64-token overlap.", "Use table-aware parsing or parent-child chunking so memory stays lean without breaking context.", "Require golden-set Recall@5 + groundedness CI check before KB pipeline deploys."], samplePhrasing: "Revert chunking today, keep vector cost down with table-aware parent-child retrieval instead of tiny blind slices, and wire a golden Recall@5 gate into ingestion CI." },
      { stage: 4, stageLabel: "Metrics & Tradeoffs", summary: "Balance resolution rate, groundedness/hallucination rate, p95 latency, and vector storage cost.", bulletPoints: ["Primary: Resolution rate by intent + Recall@5.", "Guardrails: Wrong-answer/hallucination rate (<1%) and p95 latency."], samplePhrasing: "I'll accept slightly higher vector RAM cost to preserve policy-table integrity—because one hallucinated refund promise costs far more than extra embeddings." },
    ],
  },
  {
    id: "rca-food-delivery-cancel",
    slug: "food-delivery-cancellations-spike",
    title: "Evening Order Cancellations Spiked 22% in One Metro",
    track: "rca",
    companyStyle: "consumer-growth",
    difficulty: "apm-entry",
    companyArchetype: "Delivery Marketplace",
    promptStatement:
      "During Friday–Sunday dinner hours (6–9 PM), cancellations spiked 22% in Bangalore while Mumbai and Delhi stayed normal. Diagnose the cause.",
    durationMinutes: 25,
    tags: ["Hidden Root Cause", "Marketplace", "ETA Model"],
    hasHiddenRootCause: true,
    clueCount: 4,
    recommendedPersona: "apm-applicant",
    hiddenContext: {
      summary:
        "Heavy rain + an ETA prediction model deployed only in Bangalore failed to account for flooded arterial roads, underestimating delivery ETA by 19 minutes; users cancelled after restaurants already accepted orders.",
      trueRootCause:
        "Bangalore-only ETA v3 model lacked live weather/traffic-delay weighting during monsoon rain, displaying optimistic 28-min ETAs that drifted to 47+ min post-order—triggering impatient post-acceptance cancellations.",
      keyConstraints: ["Reveal weather + ETA model clues when candidate asks about supply/weather/ETA/experiments."],
      clues: [
        {
          id: "rca5-weather",
          topic: "Weather & External Events",
          triggerKeywords: ["weather", "rain", "traffic", "storm", "event", "match", "holiday", "flood"],
          clueText:
            "Heavy unforecasted monsoon rain hit south/east Bangalore all three evenings, doubling average rider road speeds slowdown.",
        },
        {
          id: "rca5-eta",
          topic: "ETA Accuracy & Promise Gap",
          triggerKeywords: ["eta", "time", "estimate", "delay", "late", "promise", "model", "predict", "actual"],
          clueText:
            "A new ETA v3 ML model was only active in Bangalore; average promised-vs-actual gap jumped from +3 min to +19 min.",
        },
        {
          id: "rca5-supply",
          topic: "Cancel Reason & Stage",
          triggerKeywords: ["cancel", "reason", "who", "rider", "courier", "restaurant", "accept", "prep", "driver"],
          clueText:
            "83% of cancellations were user-initiated 12–20 minutes after order acceptance (not restaurant rejects), citing 'taking too long'.",
        },
        {
          id: "rca5-zone",
          topic: "City Zone Breakdown",
          triggerKeywords: ["zone", "area", "neighbor", "where", "distance", "radius", "supply"],
          clueText:
            "Core IT-corridor zones with long 4–6km restaurant distances drove 70% of the spike.",
        },
      ],
      idealSegments: ["Long-distance 4–6km dinner orders", "Weather-impacted corridors"],
      idealMetrics: ["ETA absolute error (MAE / P90 late rate)", "Post-acceptance cancellation rate"],
      idealGuardrails: ["Pre-order cart abandonment when showing honest longer ETAs", "Rider payout / idle cost"],
    },
    strongHireOutline: [
      { stage: 0, stageLabel: "Clarifying Questions", summary: "Verify who cancelled (customer vs. restaurant vs. rider) and whether supply or external weather differed.", bulletPoints: ["Break cancellations by actor.", "Check geo-specific feature flags/experiments."], samplePhrasing: "Are cancellations mostly customer-initiated, restaurant-rejected, or courier-unassigned—and is Bangalore running any unique dispatch or ETA experiments?" },
      { stage: 1, stageLabel: "User Segmentation", summary: "Inspect distance bands, neighborhoods, rain zones, and promised vs. actual delivery time.", bulletPoints: ["4–6km orders worst hit.", "IT corridors flooded during dinner rush."], samplePhrasing: "I'd cross-tab cancellations by order distance and actual-minus-promised ETA during those dinner windows." },
      { stage: 2, stageLabel: "Pain Points & Root Cause", summary: "Connect uncalibrated ETA v3 model + rain traffic to expectation betrayal 15 minutes post-order.", bulletPoints: ["19-min ETA drift after food prep began.", "Expensive food-waste loss on post-accept cancels."], samplePhrasing: "ETA v3 wasn't reacting fast enough to monsoon slowdowns, creating a 19-minute broken promise that drives expensive cancellations after restaurants start cooking." },
      { stage: 3, stageLabel: "Solutions & Mitigation", summary: "Fall back to weather-adjusted ETA buffer, shrink dynamic delivery radius during storms, offer upfront honesty.", bulletPoints: ["Roll back ETA v3 or add real-time rain/traffic multiplier.", "Temporarily trim radius to <3.5km in flooded zones + show transparent peak ETA badge before checkout."], samplePhrasing: "Short-term I'd fall back to conservative weather-aware ETAs and cap long-distance routing during downpours—trading slightly fewer orders for far less burnt food waste." },
      { stage: 4, stageLabel: "Metrics & Tradeoffs", summary: "Explicitly defend conversion-vs-reliability tradeoff (showing honest 48m ETA lowers clicks slightly but slashes waste).", bulletPoints: ["Primary: ETA MAE and post-acceptance cancellation %.", "Guardrail: Pre-checkout conversion drop & food-waste refund cost per order."], samplePhrasing: "Honest ETAs dip checkout conversion slightly upfront, so the key tradeoff metric is net completed, unrefunded contribution margin per session." },
    ],
  },
  {
    id: "rca-reels-watchtime-flat",
    slug: "short-video-shares-drop",
    title: "Watch Time Is Up 9%, But Shares Fell 21%",
    track: "rca",
    companyStyle: "consumer-growth",
    difficulty: "senior-apm",
    companyArchetype: "Social Video",
    promptStatement:
      "On our short-video feed, average watch time per session climbed 9% this month, yet DM/external shares dropped 21%. Why might those diverge, and how do you diagnose it?",
    durationMinutes: 25,
    tags: ["Hidden Root Cause", "Ranking", "Metric Conflict"],
    hasHiddenRootCause: true,
    clueCount: 4,
    recommendedPersona: "apm-applicant",
    hiddenContext: {
      summary:
        "A ranking weight update over-optimized for passive completion/watch-time, boosting long 'hypnotic/ragebait/movie-clip' loops (high watch time, low social identity value) and demoting short relatable/comedy clips that users share with friends.",
      trueRootCause:
        "Ranking objective drift: last month's feed ranker up-weighted raw seconds watched (without length normalization or share signal), crowding out punchy 10–18s relatable/comedy clips in favor of 55–90s passive clips users finish alone but never send to friends.",
      keyConstraints: ["Reveal ranker change only when user asks about recommendation/ranking/content length/format."],
      clues: [
        {
          id: "rca6-ranker",
          topic: "Ranking / Feed Algorithm",
          triggerKeywords: ["rank", "algo", "feed", "recommend", "weight", "model", "objective", "change", "update"],
          clueText:
            "Ranking launched a 'watch-seconds maximization' update 3.5 weeks ago, increasing raw watch duration weight by 2.2×.",
        },
        {
          id: "rca6-length",
          topic: "Video Length / Category Mix",
          triggerKeywords: ["length", "duration", "long", "short", "category", "genre", "content", "type", "mix", "supply"],
          clueText:
            "Impressions shifted toward 55–90s TV/podcast clips and satisfying loops; 10–18s comedy/meme creators lost 34% of feed impressions.",
        },
        {
          id: "rca6-ui",
          topic: "Share Sheet / UI",
          triggerKeywords: ["ui", "button", "share", "sheet", "icon", "bug", "flow", "click"],
          clueText:
            "Share button tap-to-send completion rate is unchanged; users simply aren't tapping Share on the new videos.",
        },
        {
          id: "rca6-social",
          topic: "Long-Term Retention",
          triggerKeywords: ["retention", "return", "dm", "friend", "invite", "cohort", "d30", "referral"],
          clueText:
            "New users who never receive a DM share in Week 1 retain 11% worse by Day 30.",
        },
      ],
      idealSegments: ["Social sharers sending DMs", "Short-form comedy/relatable creators"],
      idealMetrics: ["Shares per 1,000 impressions & D30 social-graph retention", "Creator category diversity index"],
      idealGuardrails: ["Watch time per session", "Negative feedback / 'Not interested' rate"],
    },
    strongHireOutline: [
      { stage: 0, stageLabel: "Clarifying Questions", summary: "Verify share button UI didn't regress and check exact share definition (DM vs. external).", bulletPoints: ["Confirm share sheet works cleanly.", "Ask what algorithm/content changes launched recently."], samplePhrasing: "First, is the share-sheet completion rate intact—confirming this is a content/intent shift rather than a broken UI button?" },
      { stage: 1, stageLabel: "User Segmentation", summary: "Slice impressions by video length, creator genre, and heavy-sharers vs. passive lurkers.", bulletPoints: ["Impressions shifted to 55–90s passive clips.", "10–18s relatable creators dropped 34%."], samplePhrasing: "Let's inspect feed impression mix by video length and category over the past month—did shorter shareable formats lose distribution?" },
      { stage: 2, stageLabel: "Pain Points & Root Cause", summary: "Diagnose Goodhart's Law: maximizing raw watch seconds rewards passive consumption while cannibalizing social connection.", bulletPoints: ["Raw watch seconds favor longer clips automatically.", "Fewer DM shares erode the viral retention loop (11% D30 drop)."], samplePhrasing: "The ranker fell into Goodhart's Law: up-weighting raw watch seconds favors long passive clips while starving short relatable videos that power DM-driven retention." },
      { stage: 3, stageLabel: "Solutions & Mitigation", summary: "Re-balance ranker objective using length-normalized completion + predicted DM-share value.", bulletPoints: ["A/B test multi-objective value formula combining completion rate, weighted share probability, and D7 return lift.", "Hold out creator diversity floor for <20s formats."], samplePhrasing: "Replace raw watch seconds with a multi-objective ranker weighting share probability and length-normalized satisfaction, tested against long-term D30 retention." },
      { stage: 4, stageLabel: "Metrics & Tradeoffs", summary: "Quantify short-term watch-time give-back vs. higher D30 retention & creator health.", bulletPoints: ["Primary: D30 retained social viewers & DM-share loops per WAU.", "Guardrail: Acceptable ≤3% watch-time dip and 'not interested' hides."], samplePhrasing: "I'd gladly trade 2–3% passive watch time to recover social shares, because losing DM referrals erodes long-term D30 retention and organic acquisition." },
    ],
  },
  {
    id: "rca-b2b-api-error-spike",
    slug: "enterprise-sso-login-failures",
    title: "Enterprise Login Success Rate Dropped to 91%",
    track: "rca",
    companyStyle: "b2b-saas",
    difficulty: "bar-raiser",
    companyArchetype: "Cloud DevTools",
    promptStatement:
      "At 9 AM EST Monday, Enterprise login success rate dipped from 99.6% to 91.2%, while self-serve password logins are fine. Lead the incident investigation.",
    durationMinutes: 25,
    tags: ["Hidden Root Cause", "Enterprise", "SSO / Security"],
    hasHiddenRootCause: true,
    clueCount: 4,
    recommendedPersona: "ai-pm-builder",
    hiddenContext: {
      summary:
        "An annual SAML signing certificate rotated automatically on Sunday night for accounts onboarded through our legacy Okta integration; strict clock/cert validation shipped Friday rejected the new certificate chain.",
      trueRootCause:
        "SAML certificate rotation mismatch: accounts using a legacy Okta integration auto-rotated their signing cert Sunday night, and Friday's stricter identity-validator update lacked fallback support for dual-cert transition windows.",
      keyConstraints: ["Reveal only on targeted auth/SSO/cert/enterprise questions."],
      clues: [
        {
          id: "rca7-idp",
          topic: "Auth Method / IdP",
          triggerKeywords: ["sso", "saml", "okta", "azure", "idp", "auth", "login", "google", "method", "provider"],
          clueText:
            "Every affected customer uses Okta SAML SSO; Azure AD, Google Workspace OAuth, and password logins sit at 99.7%.",
        },
        {
          id: "rca7-cert",
          topic: "Certificates & Rotation",
          triggerKeywords: ["cert", "certificate", "key", "rotate", "expir", "token", "signature", "mismatch", "metadata"],
          clueText:
            "Error logs read `INVALID_SAML_SIGNATURE`. Okta auto-rotated signing certificates for legacy tenants Sunday night, and our Friday validator patch removed dual-cert fallback.",
        },
        {
          id: "rca7-impact",
          topic: "Tenant Scope",
          triggerKeywords: ["tenant", "customer", "enterprise", "account", "which", "size", "arr", "cohort", "legacy"],
          clueText:
            "18 enterprise accounts (~$2.1M ARR) onboarded before 2024 are locked out; newer SCIM-synced accounts rotated cleanly.",
        },
        {
          id: "rca7-deploy",
          topic: "Recent Release",
          triggerKeywords: ["deploy", "release", "friday", "patch", "security", "change", "ship", "rollback"],
          clueText:
            "Friday's security hardening release tightened XML signature validation to accept only the single cached cert.",
        },
      ],
      idealSegments: ["18 legacy pre-2024 Okta SAML enterprise tenants"],
      idealMetrics: ["SSO login success rate (target 99.9%)", "Mean time to restore (MTTR)"],
      idealGuardrails: ["Security posture (no signature-bypass shortcuts)", "Duplicate support ticket escalation SLA"],
    },
    strongHireOutline: [
      { stage: 0, stageLabel: "Clarifying Questions", summary: "Triage severity immediately ($ ARR blocked, active SLA clock) and split auth methods.", bulletPoints: ["Verify login error code.", "Isolate SSO vs. OAuth vs. password."], samplePhrasing: "This is a P0 enterprise outage—can we check exact error codes, ARR impacted, and whether failure isolates to specific IdPs like Okta vs. Azure AD?" },
      { stage: 1, stageLabel: "User Segmentation", summary: "Narrow to the 18 pre-2024 legacy Okta tenants vs. modern SCIM-synced accounts.", bulletPoints: ["Zero impact on Google/Azure/password.", "Older non-SCIM Okta accounts locked out."], samplePhrasing: "Because newer SCIM-synced Okta tenants work, let's check what metadata or certificate handling differs on legacy pre-2024 accounts." },
      { stage: 2, stageLabel: "Pain Points & Root Cause", summary: "Pinpoint Friday's single-cert validator colliding with Sunday night's Okta cert rotation.", bulletPoints: ["Dual-cert overlap window removed.", "Never suggest turning off signature validation!"], samplePhrasing: "Friday's strict single-cert check broke Sunday's Okta key rotation for non-SCIM tenants—locking out $2.1M ARR without warning." },
      { stage: 3, stageLabel: "Solutions & Mitigation", summary: "Restore safe dual-cert transition validation (NOT bypassing verification), refresh metadata, communicate proactively.", bulletPoints: ["Restore active+staged dual-cert pinning window (keep strict cryptographic checks).", "Trigger status-page update + CSM reach-out with instant admin refresh link.", "Add 30-day cert-expiry alerting + legacy IdP staging tests."], samplePhrasing: "Restore safe dual-cert overlap rather than weakening signatures, notify the 18 IT admins proactively, and ship 30-day rotation alerts to prevent repeats." },
      { stage: 4, stageLabel: "Metrics & Tradeoffs", summary: "Track MTTR, login success ≥99.9%, and defend security-vs-availability balance.", bulletPoints: ["Primary: MTTR to 99.9% login recovery across the 18 accounts.", "Guardrail: Zero unsigned/bypassed SAML assertions accepted."], samplePhrasing: "We must restore uptime fast without ever disabling signature checks—dual-cert transition windows preserve cryptographic safety and enterprise reliability." },
    ],
  },
];
