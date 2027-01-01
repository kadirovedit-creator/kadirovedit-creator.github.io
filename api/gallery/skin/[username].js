const { FAMOUS_PLAYER_MAP, fetchMojangSkin } = require('../../_mojang');

module.exports = async function handler(req, res) {
  const raw = (req.query && req.query.username) ? String(req.query.username) : '';
  const key = raw.trim().toLowerCase();
  const canonical = FAMOUS_PLAYER_MAP.get(key);
  if (!canonical) {
    return res.status(404).json({ error: 'Bu nik galereyada mavjud emas.' });
  }
  try {
    const result = await fetchMojangSkin(canonical);
    if (result.status !== 200) {
      return res.status(result.status).json({ error: result.error });
    }
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800');
    return res.status(200).json({
      ok: true,
      username: result.username,
      skinBase64: result.skinBase64,
      skinModel: result.skinModel
    });
  } catch {
    return res.status(502).json({ error: "Mojang API bilan bog'lanishda xatolik." });
  }
};
