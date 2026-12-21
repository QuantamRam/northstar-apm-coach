const BASE_URL = process.env.BASE_URL || "http://localhost:3000";

function assert(cond, msg) {
  if (!cond) {
    console.error(`FAIL: ${msg}`);
    process.exit(1);
  }
}

async function run() {
  console.log(`Testing Northstar API against ${BASE_URL}...`);

  // 1. Health & prompt bank verification (28 prompts, zero hiddenContext leak)
  const health = await fetch(`${BASE_URL}/api/health`).then((r) => r.json());
  assert(health.status === "ok", "Health check failed");
  assert(health.promptCount >= 25, `Expected 25+ prompts, got ${health.promptCount}`);
  console.log(`OK health: engine=${health.engine}, prompts=${health.promptCount}`);

  const promptsRes = await fetch(`${BASE_URL}/api/prompts`).then((r) => r.json());
  assert(promptsRes.total >= 25, "Expected 25+ public prompts");
  for (const p of promptsRes.prompts) {
    assert(!("hiddenContext" in p), `hiddenContext leaked on ${p.id}!`);
    assert(!("strongHireOutline" in p), `strongHireOutline leaked on ${p.id}!`);
  }
  console.log("OK security: zero hiddenContext or strongHireOutline leaks in /api/prompts");

  // 2. Hidden-clue RCA test + persona adherence (<60w, ends with ?) + latency (<1500ms)
  const rcaCreate = await fetch(`${BASE_URL}/api/sessions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ promptId: "rca-android-sdk-checkout", mode: "full" }),
  }).then((r) => r.json());
  let rcaSession = rcaCreate.session;
  assert(rcaSession.id, "RCA session not created");
  assert(
    !rcaSession.turns[0].content.toLowerCase().includes("4.8.2"),
    "Root cause SDK version leaked in opening prompt!"
  );

  // Ask targeted diagnostic question -> must unlock Android platform clue
  const rcaTurn = await fetch(`${BASE_URL}/api/interview/respond`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      sessionId: rcaSession.id,
      message:
        "First, is logging intact and how does checkout conversion split across iOS, Android, and Web platforms?",
      inputMode: "text",
      sessionSnapshot: rcaSession,
    }),
  }).then((r) => r.json());
  assert(rcaTurn.clueUnlocked?.topic?.includes("Platform"), "Expected Android platform clue unlocked");
  assert(rcaTurn.interviewerTurn.wordCount <= 60, `Interviewer exceeded 60w: ${rcaTurn.interviewerTurn.wordCount}`);
  assert(rcaTurn.interviewerTurn.content.trim().endsWith("?"), "Interviewer did not end with '?'");
  assert(rcaTurn.interviewerTurn.latencyMs < 1500, `Latency exceeded 1.5s: ${rcaTurn.interviewerTurn.latencyMs}ms`);
  console.log(
    `OK RCA clue unlock: '${rcaTurn.clueUnlocked.topic}', words=${rcaTurn.interviewerTurn.wordCount}, latency=${rcaTurn.interviewerTurn.latencyMs}ms`
  );

  // 3. Gibberish / < 15 word guardrail check on solution stage
  const shortTurn = await fetch(`${BASE_URL}/api/interview/respond`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      sessionId: rcaTurn.session.id,
      message: "just fix it",
      inputMode: "text",
      sessionSnapshot: rcaTurn.session,
    }),
  }).then((r) => r.json());
  assert(
    shortTurn.interviewerTurn.metadata?.guardrailTriggered === "too-short" ||
      shortTurn.interviewerTurn.metadata?.guardrailTriggered === "off-topic",
    "Expected <15w guardrail triggered"
  );
  console.log(`OK guardrail: triggered '${shortTurn.interviewerTurn.metadata.guardrailTriggered}'`);

  // Clean up RCA test session
  await fetch(`${BASE_URL}/api/sessions/${rcaSession.id}`, { method: "DELETE" });

  // 4. Anti-sycophancy weak vs strong + 5x variance < 0.30
  const weakCreate = await fetch(`${BASE_URL}/api/sessions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ promptId: "ps-spotify-commuters", mode: "drill", drillStage: 3 }),
  }).then((r) => r.json());
  const weakTurn = await fetch(`${BASE_URL}/api/interview/respond`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      sessionId: weakCreate.session.id,
      message:
        "I would add a cool AI button that recommends better songs and make the app faster so engagement improves. Maybe give everyone free offline downloads so users stay happy.",
      inputMode: "text",
      sessionSnapshot: weakCreate.session,
    }),
  }).then((r) => r.json());
  const weakEval = await fetch(`${BASE_URL}/api/evaluate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      sessionId: weakTurn.session.id,
      sessionSnapshot: weakTurn.session,
    }),
  }).then((r) => r.json());
  assert(weakEval.scorecard.pillars.metricRigor.score <= 2.5, "Weak metric answer was NOT capped <= 2.5!");
  assert(weakEval.scorecard.pillars.problemFraming.score <= 2.5, "Weak framing answer was NOT capped <= 2.5!");
  assert(weakEval.scorecard.latencyMs < 5000, "Scorecard exceeded 5s latency budget!");

  const weakCheck = await fetch(`${BASE_URL}/api/evaluate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      sessionId: weakTurn.session.id,
      consistencyCheck: true,
      sessionSnapshot: weakTurn.session,
    }),
  }).then((r) => r.json());
  assert(weakCheck.spread < 0.3, `Consistency variance >= 0.30: ${weakCheck.spread}`);
  await fetch(`${BASE_URL}/api/sessions/${weakCreate.session.id}`, { method: "DELETE" });
  console.log(
    `OK weak anti-sycophancy: overall=${weakEval.scorecard.overallScore}, metrics=${weakEval.scorecard.pillars.metricRigor.score}, spread=${weakCheck.spread}`
  );

  // Strong Hire check
  const strongCreate = await fetch(`${BASE_URL}/api/sessions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ promptId: "ps-spotify-commuters", mode: "full" }),
  }).then((r) => r.json());
  let s = strongCreate.session;
  const strongTurns = [
    "Are we optimizing free-tier emerging-market commuters on low-storage Android devices while protecting Premium offline conversion?",
    "I prioritize daily fixed-route metro commuters facing 2+ buffering stalls over sporadic bus riders and first-time signups.",
    "The sharpest pain is dead-zone silence during tunnel drops paired with mobile data waste on unfamiliar discovery tracks.",
    "First option: full free offline downloads (rejected—cannibalizes Premium). Second: crowd-sourced dead-zone maps (deferred—high effort). MVP: auto-expiring 80MB morning Wi-Fi Commute Capsule at 48–64kbps.",
    "North Star: completed 15-minute commute sessions per WAU. Guardrails: Free-to-Premium conversion rate, storage uninstalls, and ad revenue. Edge case: missed morning Wi-Fi windows and stale capsules decaying after 24 hours.",
  ];
  for (const msg of strongTurns) {
    const res = await fetch(`${BASE_URL}/api/interview/respond`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionId: s.id,
        message: msg,
        inputMode: "text",
        sessionSnapshot: s,
      }),
    }).then((r) => r.json());
    s = res.session;
    assert(res.interviewerTurn.wordCount <= 60, `Interviewer turn > 60w: ${res.interviewerTurn.wordCount}`);
    assert(res.interviewerTurn.content.trim().endsWith("?"), "Interviewer turn missing '?'");
  }
  const strongEval = await fetch(`${BASE_URL}/api/evaluate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId: s.id, sessionSnapshot: s }),
  }).then((r) => r.json());
  assert(
    strongEval.scorecard.overallScore >= 4.0,
    `Strong answer scored too low: ${strongEval.scorecard.overallScore}`
  );
  await fetch(`${BASE_URL}/api/sessions/${s.id}`, { method: "DELETE" });
  console.log(
    `OK strong calibration: overall=${strongEval.scorecard.overallScore} (${strongEval.scorecard.verdict}), adherence=${strongEval.scorecard.personaAudit.adherenceRate}%`
  );

  // 5. AI PM prompt missing evals/latency must cap tradeoffDepth <= 2.5
  const aiCreate = await fetch(`${BASE_URL}/api/sessions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ promptId: "ai-clinical-note-copilot", mode: "drill", drillStage: 3 }),
  }).then((r) => r.json());
  const aiTurn = await fetch(`${BASE_URL}/api/interview/respond`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      sessionId: aiCreate.session.id,
      message:
        "I would design a nice UI dashboard for doctors to view notes easily and save time each evening, with a blue confirm button and mobile app.",
      inputMode: "text",
      sessionSnapshot: aiCreate.session,
    }),
  }).then((r) => r.json());
  const aiEval = await fetch(`${BASE_URL}/api/evaluate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId: aiTurn.session.id, sessionSnapshot: aiTurn.session }),
  }).then((r) => r.json());
  assert(
    aiEval.scorecard.pillars.tradeoffDepth.score <= 2.5,
    `AI PM missing evals/latency was NOT capped <= 2.5: ${aiEval.scorecard.pillars.tradeoffDepth.score}`
  );
  await fetch(`${BASE_URL}/api/sessions/${aiCreate.session.id}`, { method: "DELETE" });
  console.log(
    `OK AI PM eval cap: tradeoffDepth=${aiEval.scorecard.pillars.tradeoffDepth.score} (capped)`
  );

  // 6. Smoke-check all App Router pages return HTTP 200
  for (const route of ["/", "/practice", "/dashboard", "/rubric"]) {
    const res = await fetch(`${BASE_URL}${route}`);
    assert(res.status === 200, `Route ${route} returned HTTP ${res.status}`);
  }
  console.log("OK SSR routes: /, /practice, /dashboard, /rubric all HTTP 200");

  console.log("\nALL EVAL CHECKS PASSED!");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
