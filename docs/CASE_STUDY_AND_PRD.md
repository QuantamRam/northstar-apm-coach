# Northstar — Product Case Study, Discovery & PRD (v1.0 MVP)

**Author / Product Builder:** Ram Chandar ([GitHub](https://github.com/QuantamRam))  
**Role Positioning:** AI Product Manager / Associate Product Manager  
**Status:** Shipped (`v1.0 MVP`)  
**Live Application:** https://northstar-apm-coach.netlify.app  
**Interactive Case Study Page:** https://northstar-apm-coach.netlify.app/case-study  

---

## 1. Executive Summary (TL;DR for Founders & Hiring Managers)

Breaking into Associate Product Manager (APM) and AI PM roles requires structured product thinking under time pressure—knowing when to ask scoping questions, how to pick a high-leverage user segment, how to diagnose regressions methodically, and how to defend exact North Star metrics and guardrails.

Existing prep tools leave candidates underprepared:
- **Peer mocks** vary dramatically in quality and rarely push back on missing edge cases or hand-wavy metrics.
- **Paid human coaching** ($120–$250/hr) prices out students and self-taught builders who need 15–20 deliberate reps.
- **Generic LLM chats** (*“Interview me for a PM role”*) suffer from sycophancy bias—praising bloated 500-word essays and accepting vague phrases like *“improve engagement”*.

**Northstar** fixes this with a structured, dual-agent mock interview simulator that forces real-time stage-by-stage scoping, holds hidden RCA clues privately until earned through sharp diagnostic questions, and scores full transcripts against a strict 4-pillar hiring rubric anchored to real Weak (`2.0`) and Strong Hire (`4.5`) examples.

---

## 2. Discovery Insights & Target Personas

### Persona 1 — Off-Campus APM Applicant (Final-Year Grad)
- **Job-to-be-Done:** *“When preparing for Q1 APM loops, I want realistic, time-boxed mock interviews that push back on weak metrics so I stop rambling and structure my answers clearly.”*
- **Observed Pain:** Candidates jump straight into UI solutions during the first 60 seconds, treat all users as a monolith, and forget counter-metrics when presenting launch plans.

### Persona 2 — Technical Builder Transitioning to AI PM
- **Job-to-be-Done:** *“When practicing AI product design prompts, I want feedback on whether I properly addressed latency, evals, and failure modes—not just generic UI ideas.”*
- **Observed Pain:** Engineers pivoting to PM can describe model architectures, yet miss product guardrails like p95 time-to-first-token, golden offline evals, hallucination budgets, and human-in-the-loop escape hatches.

### Competitive Landscape Matrix

| Dimension | Generic ChatGPT / Claude | Peer Mock Communities | Paid Coaching ($150+/hr) | **Northstar (v1.0)** |
| :--- | :--- | :--- | :--- | :--- |
| **Response Style** | Long praise essays | Depends on partner | Concise & realistic | **2–3 sentences (< 60 words), always probes** |
| **Hidden RCA Logs** | Spoils or improvises | Rarely prepared | High quality | **Server-gated clues unlocked by diagnosis** |
| **Grading Honesty** | Sycophantic (~4.5 default) | Subjective | Calibrated | **Hard caps ≤ 2.5 when metrics/segments missing** |
| **Actionable Rewrite** | Manual follow-up | Verbal notes | Written notes | **Stage-by-stage Strong-Hire rewrite + 6m drill** |
| **Cost & Friction** | Free, unstructured | Scheduling overhead | Expensive | **Free, 24/7, zero sign-up wall** |

---

## 3. Full Product Requirements Document (PRD v1.0)

### F1. Interview Track & Difficulty Selector (`P0`)
- **User Story:** As a candidate, I can choose a track (**Product Sense & Design**, **Root Cause Analysis**, **Metrics & Execution**, or **AI Product Strategy**), company style (**Consumer Growth** vs. **B2B SaaS**), and difficulty (**APM Entry**, **Senior APM / AI PM**, **Bar Raiser**).
- **Acceptance Criteria:**
  - Curated bank of **28 realistic prompts** (7 per track) with confidential server-side context.
  - RCA cases hold real underlying root causes (e.g., *Android SDK v4.8.2 callback regression after 3DS redirect*) and release clues **only** when the candidate asks targeted diagnostic questions.

### F2. Adaptive Probing & Anti-Ramble Interviewer Persona (`P0 — Core Differentiator`)
- **User Story:** Instead of dumping a 500-word essay in one turn, the interviewer moves me through 5 realistic stages (**Clarify → User Segmentation → Pain Points → Solutions → Metrics & Tradeoffs**) and challenges weak reasoning.
- **Acceptance Criteria:**
  - **Agent A** stays within 2–3 crisp sentences (**strictly ≤ 60 words**), never gives away the solution, and ends every turn with a clear follow-up question.
  - Probes vague phrases (*“You mentioned ‘improve engagement’—which exact metric and guardrail would you track?”*).
  - Built-in **25-minute countdown timer** (pause/resume) and **Stage 1–5 progress tracker**.

### F3. Dual-Mode Input: Text + Browser Speech-to-Text (`P1`)
- **User Story:** I can speak answers out loud like a live interview or type cleanly.
- **Acceptance Criteria:**
  - Real-time browser **Web Speech API** transcription with a live **Web Audio API microphone waveform**, editable transcript draft box prior to submit, and optional server Whisper endpoint (`/api/transcribe`).

### F4. Calibrated 4-Pillar Hiring Rubric & Scorecard (`P0`)
- **User Story:** At the end of a session, I receive an objective `1.0–5.0` scorecard across 4 core PM competencies.
- **Acceptance Criteria:**
  - **Agent B** parses the transcript into a strict schema scoring:
    1. **Problem Framing & User Empathy (1–5)**
    2. **Structured Execution & Prioritization (1–5)**
    3. **Metric Rigor & Guardrails (1–5)**
    4. **Tradeoff & Edge-Case Depth (1–5)**
  - Surfaces verbatim quote highlights (`What worked` vs. `Where you lost points`), unlocks hidden RCA root causes with a clue checklist, and provides Markdown copy / printable PDF export.

### F5. “Top 1% Answer Rewrite” & Actionable Drill Plan (`P1`)
- **User Story:** After seeing my score, I can inspect how a Strong Hire candidate would structure the exact same prompt and immediately practice my weakest stage.
- **Acceptance Criteria:**
  - Side-by-side comparison (`Your Response` vs. `Calibrated Strong-Hire Structure`) across all 5 stages.
  - Automatically identifies the candidate's **lowest-scoring pillar** and launches a **1-click 6-minute focused drill**.

### Non-Functional Requirements & AI Guardrails
- **Anti-Sycophancy Calibration:** Grader anchors against a `2.0 Weak` example and a `4.5 Strong Hire` example; missing metrics, missing user segmentation, missing tradeoffs, or AI PM prompts omitting latency/evals/failure modes are strictly capped at **≤ 2.5 / 5.0**.
- **Gibberish / Thin-Answer Guardrail:** Submitting off-topic text or `< 15 words` on solution stages pauses advancement and prompts structured reasoning rather than hallucinating a grade.
- **Latency Budgets:** `< 1.5s` interviewer turn; `< 5.0s` end-of-session scorecard.

---

## 4. Key Product & Architecture Decisions

1. **Decoupled Dual-Agent Architecture (`Agent A` vs. `Agent B`):** Separating the conversational interviewer (`temperature: 0.35`, `< 60 words`) from the end-of-session grader (`temperature: 0`, strict JSON schema) keeps live follow-ups snappy while ensuring deterministic, uninflated scoring.
2. **Server-Side Confidential Context Stripping:** Prompt metadata sent to the catalog endpoint strictly strips `hiddenContext` and `strongHireOutline` so candidates cannot inspect root causes in network tabs before finishing.
3. **Zero-Config Deterministic Fallback Alongside Live LLMs:** Recruiters and candidates can run the entire product instantaneously with zero API keys via the calibrated deterministic engine, while teams can flip on OpenAI (`gpt-4o-mini` + `whisper-1`) or Gemini (`gemini-2.5-flash`) via environment variables with automatic latency fallback.
4. **Editable Speech Drafts Before Submit:** Raw voice transcription routinely mishears PM terminology (`p95`, `LTV/CAC`, `3DS`). Placing a quick-edit text box and word counter right below the live waveform preserves natural spoken rhythm without punishing transcription glitches.

---

## 5. Success Metrics & Verified Eval Quality Bar

- **North Star Metric:** **7-Day Multi-Session Completion Rate** (% of candidates completing 2+ full mock interviews within 7 days) — instrumented directly in the `/dashboard` view.

| Quality Gate | Target Bar | Measured Verification Result |
| :--- | :--- | :--- |
| **Grader Consistency (5 runs @ temp=0)** | `< 0.30` variance | **0.00** spread (calibrated engine) |
| **Interviewer Word Discipline** | `100%` `< 60 words` & ends with `?` | **100%** adherence enforced server-side |
| **Weak 2.0 Anchor Calibration** | Strictly capped `≤ 2.5 / 5.0` | **1.6 / 5.0** overall (`1.5` Metrics) |
| **AI PM Missing Evals/Latency Cap** | Strictly capped `≤ 2.5 / 5.0` | **1.5 / 5.0** Tradeoff Depth |
| **RCA Hidden Clue Protection** | `0` root-cause leaks pre-completion | Verified across all 28 prompts |

---

## 6. Post-Launch Roadmap (`v1.1 → v2.0`)

1. **Resume-Aware Follow-Up Mode:** Ingest candidate resumes to probe real past project metrics during behavioral/product deep-dives.
2. **Shareable Mentor Feedback Links:** Read-only scorecard URLs allowing alumni or PM mentors to leave inline annotations next to candidate quote highlights.
3. **Cohort Percentiles & 14-Day Loop Plans:** Anonymized pillar percentiles across APM tracks and structured daily drill schedules leading into loop week.
4. **Cloud Auth & Multi-Device Sync:** Optional Supabase Auth + Postgres persistence for cross-device history sync.
