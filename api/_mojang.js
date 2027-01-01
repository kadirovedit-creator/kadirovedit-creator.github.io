const FAMOUS_PLAYERS = [
  'Dream', 'Technoblade', 'ClownPierce', 'Grian', 'TommyInnit', 'Ph1LzA',
  'Notch', 'MumboJumbo', 'Sapnap', 'GeorgeNotFound', 'CaptainSparklez', 'Tubbo',
  'Ranboo', 'Quackity', 'WilburSoot', 'BadBoyHalo', 'Skeppy', 'Punz',
  'Purpled', 'Fruitberries', 'Illumina', 'Feinberg', 'Couriway', 'SmallAnt',
  'DanTDM', 'Stampylonghead', 'PrestonPlayz', 'PopularMMOs', 'SSundee', 'BajanCanadian',
  'Etho', 'BDoubleO100', 'GoodTimesWithScar', 'ImpulseSV', 'TangoTek', 'Xisuma',
  'Iskall85', 'PearlescentMoon', 'GeminiTay', 'Keralis', 'Docm77', 'Boffy',
  'Fundy', 'KarlJacobs', 'Hannahxxrose', 'Ponk', 'Antfrost', 'Eret',
  'JackManifoldTV', 'Nihachu', 'Rekrap2', 'Branzy'
];

const FAMOUS_PLAYER_MAP = new Map(FAMOUS_PLAYERS.map((u) => [u.toLowerCase(), u]));

async function fetchJson(url, timeoutMs = 4500) {
  const res = await fetch(url, {
    signal: AbortSignal.timeout(timeoutMs),
    headers: { 'User-Agent': 'COFCLIENT-Web/1.0' }
  });
  return res;
}

async function fetchMojangSkin(username) {
  const uuidRes = await fetchJson(`https://api.mojang.com/users/profiles/minecraft/${encodeURIComponent(username)}`);
  if (uuidRes.status === 404 || uuidRes.status === 204) {
    return { status: 404, error: `"${username}" topilmadi.` };
  }
  if (!uuidRes.ok) return { status: 502, error: 'Mojang API xatosi.' };
  const uuidData = await uuidRes.json();

  const profRes = await fetchJson(`https://sessionserver.mojang.com/session/minecraft/profile/${uuidData.id}`);
  if (!profRes.ok) return { status: 502, error: 'Profilni olishda xatolik.' };
  const profData = await profRes.json();

  const texProp = (profData.properties || []).find((p) => p.name === 'textures');
  if (!texProp) return { status: 404, error: 'Skin topilmadi.' };
  const texJson = JSON.parse(Buffer.from(texProp.value, 'base64').toString('utf8'));
  const skinInfo = texJson?.textures?.SKIN;
  if (!skinInfo?.url) return { status: 404, error: 'Maxsus skin yo‘q.' };

  const imgRes = await fetchJson(skinInfo.url);
  if (!imgRes.ok) return { status: 502, error: 'Skin rasmini yuklab bo‘lmadi.' };
  const imgBuf = Buffer.from(await imgRes.arrayBuffer());
  const skinModel = skinInfo.metadata?.model === 'slim' ? 'slim' : 'classic';
  return {
    status: 200,
    ok: true,
    username: uuidData.name || username,
    skinBase64: imgBuf.toString('base64'),
    skinModel
  };
}

async function fetchMojangCape(username) {
  const crypto = require('crypto');
  try {
    const uuidRes = await fetchJson(`https://api.mojang.com/users/profiles/minecraft/${encodeURIComponent(username)}`);
    if (!uuidRes.ok) return null;
    const uuidData = await uuidRes.json();
    const profRes = await fetchJson(`https://sessionserver.mojang.com/session/minecraft/profile/${uuidData.id}`);
    if (!profRes.ok) return null;
    const profData = await profRes.json();
    const texProp = (profData.properties || []).find((p) => p.name === 'textures');
    if (!texProp) return null;
    const texJson = JSON.parse(Buffer.from(texProp.value, 'base64').toString('utf8'));
    const capeInfo = texJson?.textures?.CAPE;
    if (!capeInfo?.url) return null;
    const imgRes = await fetchJson(capeInfo.url);
    if (!imgRes.ok) return null;
    const imgBuf = Buffer.from(await imgRes.arrayBuffer());
    const hash = crypto.createHash('sha256').update(imgBuf).digest('hex').slice(0, 16);
    return {
      username: uuidData.name || username,
      capeBase64: imgBuf.toString('base64'),
      hash
    };
  } catch {
    return null;
  }
}

module.exports = {
  FAMOUS_PLAYERS,
  FAMOUS_PLAYER_MAP,
  fetchMojangSkin,
  fetchMojangCape
};
