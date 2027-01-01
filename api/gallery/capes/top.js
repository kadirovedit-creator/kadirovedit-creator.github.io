const { fetchMojangCape } = require('../../_mojang');

const TOP_CAPES_SPEC = [
  { label: 'Migrator', owners: ['Technoblade', 'BadBoyHalo', 'Couriway'] },
  { label: 'MINECON 2011', owners: ['CaptainSparklez', 'BdoubleO100'] },
  { label: 'MINECON 2012', owners: ['Sapnap'] },
  { label: 'MINECON 2013', owners: ['impulseSV', 'Eret', 'TimeDeo'] },
  { label: 'MINECON 2015', owners: ['Illumina', 'Vezid'] },
  { label: 'MINECON 2016', owners: ['Ranboo', 'SSundee', 'hannahxxrose'] },
  { label: 'Cherry Blossom', owners: ['HitoriGotou', 'Hogtron'] },
  { label: 'Purple Heart', owners: ['Purpled'] },
  { label: 'MCC 15th Year', owners: ['Grian'] },
  { label: 'Mojang Classic', owners: ['Dinnerbone', 'Grumm', 'slicedlime'] },
  { label: 'Mojang Studios', owners: ['jeb_', 'LadyAgnes', 'Marc'] },
  { label: 'Realms MapMaker', owners: ['Pyrotheum'] },
  { label: 'Snow Golem', owners: ['Ph1LzA', 'Xisuma', 'PearlescentMoon', 'GeminiTay', 'Docm77'] }
];

module.exports = async function handler(_req, res) {
  const results = await Promise.all(
    TOP_CAPES_SPEC.map(async (spec) => {
      const hits = await Promise.all(spec.owners.map((owner) => fetchMojangCape(owner)));
      const hit = hits.find(Boolean);
      if (!hit) return { missing: spec.label };
      return {
        cape: {
          id: `top-${hit.hash}`,
          name: spec.label,
          owner: hit.username,
          owners: [hit.username],
          capeBase64: hit.capeBase64
        }
      };
    })
  );

  const capes = results.filter((r) => r.cape).map((r) => r.cape);
  const missing = results.filter((r) => r.missing).map((r) => r.missing);

  res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=21600, stale-while-revalidate=86400');
  return res.status(200).json({ ok: true, count: capes.length, capes, missing });
};
