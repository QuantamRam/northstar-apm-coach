<div align="center">

# Northstar — AI Mock APM Interview & Product Sense Coach

**An AI mock interview coach that pushes back like a senior Group PM, guards hidden RCA clues, and scores transcripts against a strict 4-pillar hiring bar.**

[![Live Demo](https://img.shields.io/badge/Live%20App-northstar--apm--coach.netlify.app-5B38F5?style=for-the-badge)](https://northstar-apm-coach.netlify.app)
[![Case Study & PRD](https://img.shields.io/badge/Read-Case%20Study%20%26%20PRD-0EA5E9?style=for-the-badge)](docs/CASE_STUDY_AND_PRD.md)
[![Built by](https://img.shields.io/badge/Product%20Builder-Ram%20Chandar-10B981?style=for-the-badge)](https://github.com/QuantamRam)

[**Launch Live App →**](https://northstar-apm-coach.netlify.app) &nbsp;•&nbsp; [**Interactive Case Study & PRD →**](https://northstar-apm-coach.netlify.app/case-study) &nbsp;•&nbsp; [**Full Case Study Doc →**](docs/CASE_STUDY_AND_PRD.md)

<br />

<img src="docs/screenshots/01-landing-hero.png" alt="Northstar — AI Mock APM Interview & Product Sense Coach" width="100%" />

</div>

---

## The Short Story (For Founders & Hiring Managers)

Generic AI mock interviews fail candidates because they are **sycophantic**—if you paste a vague 500-word essay saying *"we'll add AI and improve engagement,"* standard chatbots tell you *"Great answer!"* Real APM and AI PM interviewers interrupt, demand exact metrics and guardrails, and test whether you can uncover hidden root causes systematically.

**I designed, specified, and shipped Northstar (v1.0)** to bring calibrated Group-PM rigor to every candidate:

- **28 Realistic Prompts Across 4 Tracks:** *Product Sense*, *Hidden-Clue Root Cause Analysis (RCA)*, *Metrics & Execution*, and *AI Product Strategy* across Consumer Growth and B2B SaaS.
- **Hidden-Clue RCA Mechanics:** In RCA cases (e.g., *“Checkout conversion dropped 18% overnight”*), the root cause (Android SDK v4.8.2 callback regression) stays hidden on the server and unlocks **only** when the candidate asks targeted diagnostic questions.
- **Anti-Ramble & Anti-Sycophancy Guardrails:** Interviewer turns stay **under 60 words** and always end with a sharp follow-up question. End-of-session grading caps answers lacking user segmentation, measurable metrics, or AI latency/evals at **≤ 2.5 / 5.0**.
- **Top 1% Rewrite + 1-Click 6-Minute Drill:** Every scorecard pairs verbatim transcript highlights with a side-by-side **Strong-Hire rewrite** and launches a focused retry drill targeting your lowest-scoring pillar.

> 📄 **Want the full discovery insights, competitive teardown, PRD specs, and product tradeoffs?** Read the [**Product Case Study & PRD**](docs/CASE_STUDY_AND_PRD.md) or view it live inside the app at [**`/case-study`**](https://northstar-apm-coach.netlify.app/case-study) (with 1-click Copy for Notion).

---

## Product Tour

### 1. Track & Difficulty Selector — 28 Curated Scenarios
Filter by interview track, company style (*Consumer Growth* vs. *B2B SaaS*), and difficulty (*APM Entry*, *Senior APM / AI PM*, *Bar Raiser*). Switch cleanly between a **Full 25-Minute Mock** and a **6-Minute Single-Stage Drill**.

<img src="docs/screenshots/03-practice-tracks.png" alt="Northstar Track & Difficulty Selector" width="100%" />

### 2. Live Dual-Agent Interview Room — Voice Input & Hidden Clues
Time-boxed 25-minute countdown, 5-stage progress tracker (*Clarify → Users → Pain → Solutions → Metrics*), live speech-to-text with audio waveform + editable draft box, and live hidden-clue discovery tags.

<img src="docs/screenshots/04-interview-room.png" alt="Northstar Live Interview Room" width="100%" />

### 3. Calibrated 4-Pillar Scorecard & Strong-Hire Rewrite
Scores **Problem Framing**, **Structured Execution**, **Metric Rigor & Guardrails**, and **Tradeoff & Edge-Case Depth** (`1.0–5.0`), uncovers missed RCA clues, shows quote-level evidence, and generates a side-by-side Strong-Hire rewrite.

<img src="docs/screenshots/05-scorecard.png" alt="Northstar Calibrated 4-Pillar Scorecard" width="100%" />

### 4. Habit Loop & Rubric Calibration
<table>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/07-dashboard.png" alt="Northstar Candidate Dashboard" width="100%" />
      <p align="center"><sub><b>Progress Dashboard</b> — Tracks the 7-day Multi-Session Completion North Star KPI</sub></p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/06-rubric-calibration.png" alt="Northstar Hiring Rubric & Eval Harness" width="100%" />
      <p align="center"><sub><b>Calibration Harness</b> — Live test runner for Weak 2.0, Strong 4.5 &amp; Gibberish guardrails</sub></p>
    </td>
  </tr>
</table>

---

## Verified Quality Bar

| Product / AI Bar | Target | Verified Result |
| :--- | :--- | :--- |
| **North Star Metric** | 7-Day Multi-Session Completion Rate | Tracked live in `/dashboard` |
| **Interviewer Discipline** | `< 60 words` & ends with `?` | **100%** adherence |
| **Grader Consistency (5 runs)** | `< 0.30` variance (`temp = 0`) | **0.00** variance |
| **Anti-Sycophancy Floor** | Weak answers capped `≤ 2.5 / 5.0` | Weak anchor **1.6 / 5.0** |
| **Hidden-Clue Security** | Zero root-cause leaks pre-completion | Verified across all 28 prompts |

---

<details>
<summary><b>Run Locally or Connect Your Own AI Key (Optional)</b></summary>

<br />

```bash
git clone https://github.com/QuantamRam/northstar-apm-coach.git
cd northstar-apm-coach
npm install
npm run build
npm run start
```

Open `http://localhost:3000`. Runs out of the box with zero API keys using the deterministic calibrated engine. Copy `.env.example` to `.env.local` and set `OPENAI_API_KEY` (also enables Whisper `/api/transcribe`) or `GEMINI_API_KEY` to switch to live LLM mode.

Verify all API & rubric checks against a running instance:
```bash
npm run eval:check
```

</details>

---

<div align="center">

**Built & shipped by [Ram Chandar](https://github.com/QuantamRam)** • *AI Product Builder • Open to APM / AI PM Roles*

</div>
