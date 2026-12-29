/**
 * COFCLIENT — Centralized Uzbekistan Minecraft Server Directory Database
 *
 * Unlimited server entries supported. Add, edit, or remove servers here
 * without touching UI components.
 *
 * Supported categories:
 *   PvP, SMP, Survival, Anarchy, BoxPvP, BedWars, SkyBlock,
 *   Lifesteal, MiniGames, Vanilla, Other
 *
 * IMPORTANT:
 * - Online status, player counts, versions, and MOTD are ALWAYS fetched in
 *   real time from api.mcsrvstat.us/3/{ip}. Never hardcode fake online numbers.
 * - Duplicates removed after live IP/port verification:
 *     - play.nurlicraft.uz -> duplicate of mc.nurlicraft.uz (94.158.53.182:25565)
 *     - restmine.stax.uz   -> duplicate of restmine.uz (65.108.106.30:20438)
 *     - ir.skyblock.uz     -> duplicate of skyblock.uz (130.61.171.39:25566)
 * - Hosting status endpoint excluded:
 *     - node.mchost.uz (MCHost platform status, not a playable server)
 */
window.COFCLIENT_CATEGORIES = [
  'PvP',
  'SMP',
  'Survival',
  'Anarchy',
  'BoxPvP',
  'BedWars',
  'SkyBlock',
  'Lifesteal',
  'MiniGames',
  'Vanilla',
  'Other'
];

window.COFCLIENT_SERVERS = [
  {
    id: 'afandismp',
    name: 'AFANDI SMP',
    ip: 'afandismp.uz',
    bedrockPort: 26072,
    website: 'https://afandismp.uz',
    logo: 'assets/servers/afandismp.png',
    categories: ['SMP', 'PvP', 'Survival'],
    edition: ['Java', 'Bedrock'],
    verified: true,
    description: "O'zbekistonning faol Minecraft SMP va PvP serveri. Java va Bedrock (Cross-play) qo'llab-quvvatlanadi.",
    socials: [
      { label: 'Rasmiy sayt', url: 'https://afandismp.uz' }
    ]
  },
  {
    id: 'buxankasmp',
    name: 'BUXANKASMP',
    ip: 'buxankasmp.uz',
    bedrockPort: null,
    website: 'https://buxankasmp.uz',
    logo: 'assets/servers/buxankasmp.png',
    categories: ['SMP', 'Survival', 'PvP'],
    edition: ['Java', 'Bedrock'],
    verified: true,
    description: "O'zbekcha Survival SMP va FFA serveri: Java va Bedrock cross-play, klanlar va PvP.",
    socials: [
      { label: 'Rasmiy sayt', url: 'https://buxankasmp.uz' }
    ]
  },
  {
    id: 'articraft',
    name: 'ARTICRAFT',
    ip: 'play.articraft.uz',
    bedrockPort: null,
    website: 'https://articraft.uz',
    logo: 'assets/servers/articraft.png',
    categories: ['Anarchy', 'PvP', 'Survival', 'SMP'],
    edition: ['Java'],
    verified: true,
    description: "Anarxiya, Battle Royale, PvP va Survival rejimlariga ega yirik o'zbek Minecraft serveri.",
    socials: [
      { label: 'Rasmiy sayt', url: 'https://articraft.uz' },
      { label: 'Qoidalar', url: 'https://articraft.uz/rules' },
      { label: 'Telegram', url: 'https://t.me/articraftmc' }
    ]
  },
  {
    id: 'nurlicraft',
    name: 'NURLICRAFT',
    ip: 'mc.nurlicraft.uz',
    bedrockPort: null,
    website: 'https://www.nurlicraft.uz',
    logo: 'assets/servers/nurlicraft.png',
    categories: ['PvP', 'Anarchy', 'BedWars', 'MiniGames', 'Survival', 'Vanilla'],
    edition: ['Java'],
    verified: true,
    description: "O'zbekiston TAS-IX tarmog'idagi past pingli Minecraft serveri: Anarxiya, BedWars, PvP va mini-o'yinlar.",
    socials: [
      { label: 'Rasmiy sayt', url: 'https://www.nurlicraft.uz' }
    ]
  },
  {
    id: 'minestax',
    name: 'MINESTAX',
    ip: 'mc.minestax.uz',
    bedrockPort: null,
    website: 'https://minestax.uz',
    logo: 'assets/servers/minestax.png',
    categories: ['Anarchy', 'PvP', 'BoxPvP', 'BedWars', 'Survival', 'MiniGames'],
    edition: ['Java'],
    verified: true,
    description: "O'zbek Minecraft Java serveri: Anarxiya, BoxPvP, BedWars, Arcade va Survival rejimlariga ega.",
    socials: [
      { label: 'Rasmiy sayt', url: 'https://minestax.uz' },
      { label: 'Telegram', url: 'https://t.me/minestaxuz' },
      { label: 'Discord', url: 'https://discord.com/invite/XHGNnz5sp2' },
      { label: 'YouTube', url: 'https://www.youtube.com/@minestaxuz' }
    ]
  },
  {
    id: 'beastsmp',
    name: 'BEAST SMP',
    ip: 'beastsmp.uz',
    bedrockPort: null,
    website: null,
    logo: 'assets/servers/beastsmp.png',
    categories: ['SMP', 'Survival'],
    edition: ['Java', 'Bedrock'],
    verified: true,
    description: "Survival va SMP rejimiga ega o'zbek Minecraft serveri (Java + Bedrock).",
    socials: []
  },
  {
    id: 'kennymc',
    name: 'KENNYMC',
    ip: 'kennymc.uz',
    bedrockPort: null,
    website: null,
    logo: 'assets/servers/kennymc.png',
    categories: ['Anarchy', 'Survival'],
    edition: ['Java', 'Bedrock'],
    verified: true,
    description: "O'zbekcha Minecraft anarxiya serveri (KENNYMC 3.0).",
    socials: [
      { label: 'Telegram', url: 'https://t.me/kennymc_uz' }
    ]
  },
  {
    id: 'skyblockuz',
    name: "O'ZBEK SKYBLOCK",
    ip: 'skyblock.uz',
    bedrockPort: null,
    website: null,
    logo: 'assets/servers/skyblockuz.png',
    categories: ['SkyBlock', 'Survival'],
    edition: ['Java'],
    verified: true,
    description: "O'zbekistonning maxsus SkyBlock Minecraft serveri (1.8.x – 1.20.x).",
    socials: [
      { label: 'Telegram', url: 'https://t.me/SkyBlock_uz' }
    ]
  },
  {
    id: 'dragonmc',
    name: 'DRAGONMC',
    ip: 'dragonmc.uz',
    bedrockPort: null,
    website: 'https://www.dragonmc.uz',
    logo: 'assets/servers/dragonmc.png',
    categories: ['Survival', 'Lifesteal', 'SMP', 'Vanilla', 'PvP'],
    edition: ['Java'],
    verified: true,
    description: "DragonMc NetWork — Survival, Earth, Lifesteal, Economy va SMP rejimlariga ega o'zbek serveri.",
    socials: [
      { label: 'Rasmiy sayt', url: 'https://www.dragonmc.uz' }
    ]
  },
  {
    id: '2b2tuz',
    name: '2B2T UZBEKISTAN',
    ip: '2b2t.uz',
    bedrockPort: null,
    website: null,
    logo: 'assets/servers/2b2tuz.png',
    categories: ['Anarchy', 'Vanilla', 'Survival'],
    edition: ['Java'],
    verified: true,
    description: "O'zbekistonning qoidalarsiz klassik anarxiya va vanilla serveri.",
    socials: [
      { label: 'Telegram', url: 'https://t.me/+K5KGtykp1IgzNjYy' }
    ]
  },
  {
    id: 'elitemc',
    name: 'ELITEMC',
    ip: 'mc.elitemc.uz',
    bedrockPort: null,
    website: 'https://elitehost.uz/server-list',
    logo: 'assets/servers/elitemc.png',
    categories: ['Anarchy', 'PvP', 'SMP', 'Lifesteal', 'BedWars', 'Survival'],
    edition: ['Java'],
    verified: true,
    description: "EliteHost rasmiy o'zbek Minecraft serveri: Anarxiya, Duels, SMP va BedWars rejimlari.",
    socials: [
      { label: 'EliteHost katalogi', url: 'https://elitehost.uz/server-list' }
    ]
  },
  {
    id: 'vortexmc',
    name: 'VORTEXMC',
    ip: 'vortexmc.uz',
    bedrockPort: null,
    website: null,
    logo: 'assets/servers/vortexmc.png',
    categories: ['Anarchy', 'PvP', 'SMP', 'Survival'],
    edition: ['Java'],
    verified: true,
    description: "O'zbekcha Anarxiya, Duel va SMP serveri — klanlar, ranglar va kitlar.",
    socials: []
  },
  {
    id: 'restmine',
    name: 'RESTMINE',
    ip: 'restmine.uz',
    bedrockPort: null,
    website: null,
    logo: 'assets/servers/restmine.png',
    categories: ['Anarchy', 'PvP'],
    edition: ['Java'],
    verified: true,
    description: "O'zbekcha Anarxiya Minecraft serveri (1.16.5 – 1.21.11).",
    socials: []
  },
  {
    id: 'infernomc',
    name: 'INFERNOMC',
    ip: 'inferno.beast.uz',
    bedrockPort: null,
    website: null,
    logo: 'assets/servers/infernomc.png',
    categories: ['Survival', 'PvP', 'Vanilla'],
    edition: ['Java'],
    verified: true,
    description: "Premium Survival, iqtisodiyot, auksion va PvP rejimlariga ega o'zbek serveri.",
    socials: []
  },
  {
    id: 'nexlite',
    name: 'NEXLITE',
    ip: 'play.nexlite.uz',
    bedrockPort: null,
    website: null,
    logo: 'assets/servers/nexlite.png',
    categories: ['Anarchy', 'MiniGames'],
    edition: ['Java'],
    verified: true,
    description: "Anarxiya va mini-o'yinlar rejimiga ega zamonaviy Minecraft serveri.",
    socials: []
  },
  {
    id: 'coremine',
    name: 'COREMINE',
    ip: 'coremine.uz',
    bedrockPort: null,
    website: 'https://mchost.uz/server-list',
    logo: 'assets/servers/coremine.png',
    categories: ['SMP', 'Survival'],
    edition: ['Java'],
    verified: true,
    description: "Klanlar, iqtisodiyot va yangi mavsumli o'zbekcha SMP serveri (1.21.11).",
    socials: [
      { label: 'MCHost katalogi', url: 'https://mchost.uz/server-list' }
    ]
  },
  {
    id: 'beastmine',
    name: 'BEASTMINE',
    ip: 'beastmine.uz',
    bedrockPort: null,
    website: 'https://mchost.uz/server-list',
    logo: 'assets/servers/beastmine.png',
    categories: ['Anarchy', 'BoxPvP', 'Survival', 'MiniGames'],
    edition: ['Java', 'Bedrock'],
    verified: true,
    description: "Anarchy, BoxPvP, Survival va MiniGames rejimlariga ega server (Java + Bedrock).",
    socials: [
      { label: 'MCHost katalogi', url: 'https://mchost.uz/server-list' }
    ]
  },
  {
    id: 'legomc',
    name: 'LEGOMC',
    ip: 'lego.gomc.uz',
    bedrockPort: null,
    website: null,
    logo: 'assets/servers/legomc.png',
    categories: ['Anarchy', 'Survival', 'Other'],
    edition: ['Java'],
    verified: true,
    description: "Eventlar, iqtisodiyot va anarxiya rejimlariga ega 24/7 o'zbek serveri.",
    socials: []
  },
  {
    id: 'thelightpvp',
    name: 'THE LIGHT PVP',
    ip: 'light.gomc.uz',
    bedrockPort: null,
    website: null,
    logo: 'assets/servers/thelightpvp.png',
    categories: ['PvP', 'MiniGames'],
    edition: ['Java'],
    verified: true,
    description: "PvP Practice, KitPvP va OP PvP uchun maxsus o'zbek serveri (1.21.11).",
    socials: []
  },
  {
    id: 'wizardplay',
    name: 'WIZARD / MASTERCRAFT',
    ip: 'wizardplay.uz',
    bedrockPort: null,
    website: null,
    logo: 'assets/servers/wizardplay.png',
    categories: ['Anarchy', 'Survival', 'Other'],
    edition: ['Java'],
    verified: false,
    description: "Anarxiya va Survival serveri (vaqtincha texnik ishlar / 1 slot rejimida).",
    socials: []
  },
  {
    id: 'undeadmc',
    name: 'UNDEADMC',
    ip: 'undeadmc.uz',
    bedrockPort: null,
    website: null,
    logo: null,
    categories: ['Anarchy', 'PvP', 'SMP'],
    edition: ['Java'],
    verified: false,
    description: "O'zbekistondagi SMP va Anarchy serveri (hozir offline bo'lishi mumkin — real holat yuqorida tekshiriladi).",
    socials: []
  },
  {
    id: 'netherrise',
    name: 'NETHERRISE',
    ip: 'netherrise.uz',
    bedrockPort: null,
    website: null,
    logo: null,
    categories: ['Survival', 'Anarchy', 'Other'],
    edition: ['Java'],
    verified: false,
    description: "O'zbek Minecraft hamjamiyati serveri (real-time holat avtomatik tekshiriladi).",
    socials: []
  },
  {
    id: 'bytemc',
    name: 'BYTEMC',
    ip: 'bytemc.uz',
    bedrockPort: null,
    website: null,
    logo: null,
    categories: ['BedWars', 'MiniGames', 'SMP', 'Survival'],
    edition: ['Java'],
    verified: false,
    description: "BedWars, MiniGames va Survival SMP yo'nalishidagi o'zbek serveri.",
    socials: []
  },
  {
    id: 'quarx',
    name: 'QUARX',
    ip: 'quarx.uz',
    bedrockPort: null,
    website: null,
    logo: null,
    categories: ['Lifesteal', 'SMP', 'Survival'],
    edition: ['Java'],
    verified: false,
    description: "Lifesteal va SMP yo'nalishidagi o'zbekcha Minecraft serveri.",
    socials: []
  },
  {
    id: 'finexbest',
    name: 'FINEX BEST NETWORK',
    ip: 'finex.best',
    bedrockPort: null,
    website: null,
    logo: null,
    categories: ['SkyBlock', 'Survival', 'PvP', 'SMP'],
    edition: ['Java'],
    verified: false,
    description: "O'zbekiston o'yinchilari uchun yaratilgan Survival, SkyBlock va OneBlock platformasi.",
    socials: []
  },
  {
    id: 'elitegomc',
    name: 'ELITE SMP',
    ip: 'elite.gomc.uz',
    bedrockPort: null,
    website: null,
    logo: null,
    categories: ['SMP', 'Survival'],
    edition: ['Java'],
    verified: false,
    description: "Iqtisodiyot va Survival SMP yo'nalishidagi o'zbek serveri.",
    socials: []
  },
  {
    id: 'waruevil',
    name: 'WARUEVIL ANARCHY',
    ip: 'waruevil.uz',
    bedrockPort: null,
    website: null,
    logo: null,
    categories: ['Anarchy', 'PvP'],
    edition: ['Java'],
    verified: false,
    description: "Anarxiya va PvP serveri (Eslatma: node.mchost.uz hosting status manzili chiqarib tashlangan).",
    socials: []
  }
];
