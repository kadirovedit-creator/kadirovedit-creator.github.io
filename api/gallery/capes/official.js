const { FAMOUS_PLAYERS, fetchMojangCape } = require('../../_mojang');

const OFFICIAL_CAPE_CANDIDATES = Array.from(new Set([
  ...FAMOUS_PLAYERS,
  'Dinnerbone', 'jeb_', 'Grumm', 'slicedlime', 'LadyAgnes', 'Marc_IRL',
  'MHF_Alex', 'Xisumavoid', 'Docm77', 'EthosLab', 'CaptainSparklez',
  'Technoblade', 'Dream', 'ClownPierce', 'Grian', 'MumboJumbo'
]));

module.exports = async function handler(_req, res) {
  const byHash = new Map();
  const concurrency = 16;

  for (let i = 0; i < OFFICIAL_CAPE_CANDIDATES.length; i += concurrency) {
    const batch = OFFICIAL_CAPE_CANDIDATES.slice(i, i + concurrency);
    const results = await Promise.all(batch.map((name) => fetchMojangCape(name)));
    for (const r of results) {
      if (r && r.hash && r.capeBase64) {
        if (!byHash.has(r.hash)) {
          byHash.set(r.hash, {
            id: `official-${r.hash}`,
            name: r.username,
            owners: [r.username],
            capeBase64: r.capeBase64
          });
        } else {
          const item = byHash.get(r.hash);
          if (!item.owners.includes(r.username)) {
            item.owners.push(r.username);
          }
        }
      }
    }
  }

  const capes = Array.from(byHash.values());
  res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=21600, stale-while-revalidate=86400');
  return res.status(200).json({
    ok: true,
    count: capes.length,
    checked: OFFICIAL_CAPE_CANDIDATES.length,
    capes
  });
};
