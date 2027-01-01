const { FAMOUS_PLAYERS } = require('../_mojang');

module.exports = function handler(_req, res) {
  res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800');
  return res.status(200).json({ ok: true, players: FAMOUS_PLAYERS });
};
