const FALLBACK_STATS = {
  onlinePlayers: 48,
  maxPlayers: 300,
  registeredUsers: 380,
  totalDownloads: 1420,
  version: '2.4.0',
  supportedMc: '1.8 — 1.21.4'
};

module.exports = async function handler(_req, res) {
  let payload = FALLBACK_STATS;
  try {
    const r = await fetch('https://cofclimet-232551883918.asia-east1.run.app/api/stats', {
      signal: AbortSignal.timeout(1800),
      headers: { Accept: 'application/json' }
    });
    if (r.ok) {
      const data = await r.json();
      if (data && typeof data === 'object') payload = data;
    }
  } catch {
    // Return fast fallback so homepage stats never stall
  }

  res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300, stale-while-revalidate=3600');
  return res.status(200).json(payload);
};
