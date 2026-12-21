const base = process.env.TEST_BASE_URL || 'http://localhost:3000';
const durationMs = Number(process.env.HEALTH_DURATION_MS || 120_000);
const intervalMs = Number(process.env.HEALTH_INTERVAL_MS || 10_000);

const samples = [];
const deadline = Date.now() + durationMs;

while (Date.now() <= deadline) {
  const t0 = Date.now();
  try {
    const res = await fetch(`${base}/api/health`);
    const body = await res.json().catch(() => ({}));
    samples.push({
      at: new Date().toISOString(),
      status: res.status,
      ok: Boolean(res.status === 200 && body.ok === true),
      latencyMs: body.latencyMs ?? (Date.now() - t0),
      database: body.database,
    });
  } catch (error) {
    samples.push({
      at: new Date().toISOString(),
      status: 0,
      ok: false,
      error: error instanceof Error ? error.message : 'fetch_failed',
    });
  }
  if (Date.now() + intervalMs > deadline) break;
  await new Promise((r) => setTimeout(r, intervalMs));
}

const passed = samples.filter((s) => s.ok).length;
console.log(JSON.stringify({
  ok: passed === samples.length && samples.length > 0,
  base,
  totalChecks: samples.length,
  passed,
  failed: samples.length - passed,
  samples,
}, null, 2));

if (passed !== samples.length || samples.length === 0) process.exitCode = 1;
