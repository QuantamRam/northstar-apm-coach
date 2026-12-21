<div align="center">

# Northstar — AI Mock APM Interview & Product Sense Coach

**Practice realistic Product Management interviews that actually push back like a senior Group PM.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-northstar--apm--coach.netlify.app-5B38F5?style=for-the-badge)](https://northstar-apm-coach.netlify.app)
[![Built by](https://img.shields.io/badge/Product%20%26%20Build-Ram%20Chandar-0EA5E9?style=for-the-badge)](https://github.com/QuantamRam)
[![Status](https://img.shields.io/badge/Status-Shipped%20v1.0%20MVP-10B981?style=for-the-badge)](#product-highlights)

[**Try the Live App**](https://northstar-apm-coach.netlify.app) &nbsp;•&nbsp; [**Product Tour**](#product-tour) &nbsp;•&nbsp; [**Product Decisions**](#key-product-decisions) &nbsp;•&nbsp; [**Roadmap**](#whats-next-v2-roadmap)

<br />

<img src="docs/screenshots/01-landing-hero.png" alt="Northstar Landing Page — AI Mock APM Interview Coach" width="100%" />

</div>

---

## Why I Built Northstar

Preparing for Associate Product Manager (APM) and AI PM loops has a frustrating gap:

- **Peer mocks** are inconsistent—it is rare to find a partner who pushes hard on edge cases or metric guardrails.
- **Paid coaching** costs hundreds of dollars per session, putting structured reps out of reach for students and early-career builders.
- **Generic AI chatbots** are too polite—if you paste a rambling 500-word essay, they praise it instead of asking *“Which exact metric and guardrail would you track?”*

**Northstar closes that gap.** It simulates a time-boxed 25-minute mock interview that keeps you structured stage by stage, hides real diagnostic clues until you ask sharp questions, and scores your full transcript against a strict, calibrated 4-pillar hiring bar.

---

## Who It’s For

| Persona | Core Need |
| :--- | :--- |
| **Off-Campus APM Applicant** | Realistic, time-boxed reps across Product Sense, RCA, and Metrics that stop rambling and catch weak metrics before loop day. |
| **Technical Builder → AI PM** | AI product prompts that evaluate latency budgets, hallucination failure modes, evals, and human-in-the-loop fallbacks—not just UI ideas. |

---

## Product Highlights

1. **28 Curated Real-World Prompts Across 4 Tracks** — Product Sense & Design, Root Cause Analysis (RCA), Metrics & Execution, and AI Product Strategy across Consumer Growth and B2B SaaS styles.
2. **Hidden-Clue Root Cause Investigations** — In RCA cases (like *“Checkout conversion dropped 18% overnight”*), Northstar holds the real root cause privately (e.g., an Android SDK release regression) and reveals clues **only** when you ask targeted diagnostic questions.
3. **Adaptive Pushback & Anti-Ramble Pacing** — Five clear stages (*Clarify → Users → Pain Points → Solutions → Metrics & Tradeoffs*) with a 25-minute timer. Every interviewer reply stays short and ends with a sharp follow-up question.
4. **Voice or Text Input** — Speak answers out loud with live microphone transcription, an audio waveform indicator, and a quick-edit box before submitting—just like a live interview room.
5. **Calibrated 4-Pillar Hiring Scorecard & Top 1% Rewrite** — Strict `1.0–5.0` grading across Framing, Execution, Metrics, and Tradeoffs, verbatim quote highlights, a side-by-side **Strong-Hire rewrite**, and a 1-click **6-minute drill** targeting your lowest-scoring pillar.

---

## Product Tour

### 1. Track & Difficulty Selector (28 Curated Prompts)
Filter by interview track, company style (*Consumer Growth* vs. *B2B SaaS*), and difficulty (*APM Entry*, *Senior APM / AI PM*, *Bar Raiser*). Launch either a full **25-minute mock** or a focused **6-minute stage drill**.

<img src="docs/screenshots/03-practice-tracks.png" alt="Northstar Track and Difficulty Selector with 28 curated prompts" width="100%" />

<br />

### 2. Live Mock Interview Room (Voice + Hidden Clues)
A calm split-screen room mirroring real interviews: live 25-minute timer, 5-stage progress tracker, **Candidate vs. Group PM** presence tiles, real-time word/pacing guardrails, and a live counter showing how many hidden clues you have uncovered.

<img src="docs/screenshots/04-interview-room.png" alt="Northstar Live Interview Room showing hidden clue unlock and stage progress" width="100%" />

<br />

### 3. Calibrated 4-Pillar Scorecard & Root-Cause Reveal
Immediately after finishing, Northstar delivers an objective hiring verdict, pillar-by-pillar scores, quote-level highlights, a reveal of the hidden RCA root cause and missed clues, a side-by-side **Strong-Hire answer rewrite**, and a targeted retry drill.

<img src="docs/screenshots/05-scorecard.png" alt="Northstar Calibrated 4-Pillar Scorecard with Strong Hire verdict and RCA root cause reveal" width="100%" />

<br />

### 4. Progress Dashboard & Rubric Transparency
Track your **7-day multi-session practice streak**, pillar averages, and weakest-pillar focus—plus an interactive rubric page where anyone can test how Northstar handles a weak answer vs. a Strong-Hire answer vs. gibberish.

<table>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/07-dashboard.png" alt="Northstar Candidate Progress Dashboard" width="100%" />
      <p align="center"><sub><b>Progress Dashboard</b> — Multi-session habit goal, average bar score & history</sub></p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/06-rubric-calibration.png" alt="Northstar 4-Pillar Hiring Rubric and Guardrails" width="100%" />
      <p align="center"><sub><b>Hiring Rubric & Calibration</b> — Hard caps prevent flattering scores</sub></p>
    </td>
  </tr>
</table>

---

## Key Product Decisions

Writing the PRD and shipping v1.0 forced several deliberate tradeoffs:

- **Anti-sycophancy over feel-good praise:** Generic AI tutors inflate scores to delight users, which hurts candidates in real interviews. Northstar explicitly anchors against a **2.0 Weak** and **4.5 Strong Hire** example and caps answers missing user segmentation or measurable metrics at **≤ 2.5 / 5.0**.
- **Short, challenging turns over walls of text:** Real interviewers interrupt and probe. Keeping every prompt brief and focused on a single follow-up question creates genuine interview rhythm and stops 500-word monologues.
- **Hidden context stays hidden until earned:** RCA prompts withhold the underlying cause until candidates earn each clue through structured diagnosis—building real analytical habits rather than trivia guessing.
- **Zero-friction live demo:** Recruiters and candidates can jump straight into a full mock at the live link with **no sign-up wall and no API key required**, while optional live AI providers can be plugged in anytime.
- **Actionable loop over static grades:** A score alone rarely improves performance. Pairing every scorecard with a **Strong-Hire rewrite** and a **1-click 6-minute drill** targeting the weakest pillar closes the learning loop.

---

## Success Metrics & Quality Bar

| Metric | Goal | Status in v1.0 |
| :--- | :--- | :--- |
| **North Star Metric** | **7-Day Multi-Session Completion Rate** (users completing 2+ full mocks in 7 days) | Tracked live in Dashboard |
| **Interviewer Pacing** | Every interviewer turn stays brief (< 60 words) and ends with a clear question | **100%** adherence verified |
| **Scoring Consistency** | Score spread **< 0.30** when grading the same transcript 5 times | **0.00** variance (calibrated mode) |
| **Weak-Answer Honesty** | Answers lacking metrics or segmentation strictly capped **≤ 2.5 / 5.0** | Verified (weak anchor scored **1.6**) |
| **Response Speed** | Snappy follow-ups (< 1.5s) and fast scorecards (< 5s) | Sub-second in built-in engine |

---

## What’s Next (v2 Roadmap)

- **Personalized Resume & Target-Company Mode:** Tailor follow-up pressure to specific APM programs (consumer marketplaces, B2B SaaS, or AI-native startups) and candidate project histories.
- **Shareable Mentor Review Links:** Generate read-only scorecard links so peers or alumni mentors can add inline comments next to quote highlights.
- **Cohort Benchmarks & Streaks:** Anonymized pillar percentiles and 14-day structured loop-prep plans leading up to interview week.
- **Cloud Accounts & Cross-Device Sync:** Persistent session history across desktop and mobile prep sessions.

---

<details>
<summary><b>Run Locally (for reviewers who want to inspect the code)</b></summary>

<br />

```bash
git clone https://github.com/QuantamRam/northstar-apm-coach.git
cd northstar-apm-coach
npm install
npm run build
npm run start
```

Open `http://localhost:3000`. Everything works out of the box with zero API keys. To optionally connect OpenAI (including Whisper transcription) or Gemini, copy `.env.example` to `.env.local` and add your key.

To run the built-in quality checks (persona pacing, RCA clue unlocking, guardrails, and grading consistency):

```bash
npm run eval:check
```

</details>

---

<div align="center">

**Designed, specified, and shipped by [Ram Chandar](https://github.com/QuantamRam)**
<br />
*Q1 Portfolio Build — Open to APM & Product Builder roles.*

[![Live Demo](https://img.shields.io/badge/Try%20Northstar%20Live-→-5B38F5?style=flat-square)](https://northstar-apm-coach.netlify.app)

</div>
