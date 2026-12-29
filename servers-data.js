/**
 * COFCLIENT — Centralized Uzbekistan Minecraft Server Directory Configuration
 * Add, edit, or remove servers here without touching UI components.
 * Note: Player counts, online status, MOTD, and live versions are ALWAYS fetched
 * in real time from api.mcsrvstat.us/3/{ip}. Never hardcode fake online numbers.
 */
window.COFCLIENT_SERVERS = [
  {
    id: 'afandismp',
    name: 'AFANDI SMP',
    ip: 'afandismp.uz',
    bedrockPort: 26072,
    website: 'https://afandismp.uz',
    logo: 'assets/servers/afandismp.png',
    categories: ['SMP', 'PvP'],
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
    categories: ['SMP'],
    edition: ['Java'],
    verified: false,
    description: "O'zbekcha Survival SMP serveri: omon qolish, klanlar va PvP.",
    socials: [
      { label: 'Sayt', url: 'https://buxankasmp.uz' }
    ]
  },
  {
    id: 'minestax',
    name: 'MINESTAX',
    ip: 'mc.minestax.uz',
    bedrockPort: null,
    website: 'https://minestax.uz',
    logo: 'assets/servers/minestax.png',
    categories: ['Anarchy', 'PvP'],
    edition: ['Java'],
    verified: true,
    description: "O'zbek Minecraft Java serveri: Anarxiya, BoxPvP va Survival rejimlariga ega.",
    socials: [
      { label: 'Rasmiy sayt', url: 'https://minestax.uz' },
      { label: 'Telegram', url: 'https://t.me/minestaxuz' },
      { label: 'Discord', url: 'https://discord.com/invite/XHGNnz5sp2' },
      { label: 'YouTube', url: 'https://www.youtube.com/@minestaxuz' }
    ]
  },
  {
    id: 'nurlicraft',
    name: 'NURLICRAFT',
    ip: 'play.nurlicraft.uz',
    bedrockPort: null,
    website: 'https://www.nurlicraft.uz',
    logo: 'assets/servers/nurlicraft.png',
    categories: ['PvP', 'Anarchy'],
    edition: ['Java'],
    verified: true,
    description: "O'zbekiston TAS-IX tarmog'idagi Minecraft serveri (Anarxiya va PvP).",
    socials: [
      { label: 'Rasmiy sayt', url: 'https://www.nurlicraft.uz' }
    ]
  },
  {
    id: 'articraft',
    name: 'ARTICRAFT',
    ip: 'play.articraft.uz',
    bedrockPort: null,
    website: 'https://articraft.uz',
    logo: 'assets/servers/articraft.png',
    categories: ['Anarchy', 'SMP'],
    edition: ['Java'],
    verified: true,
    description: "Anarxiya, Battle Royale, PvP va Survival rejimlariga ega o'zbek Minecraft serveri.",
    socials: [
      { label: 'Rasmiy sayt', url: 'https://articraft.uz' },
      { label: 'Qoidalar', url: 'https://articraft.uz/rules' },
      { label: 'Telegram', url: 'https://t.me/articraftmc' }
    ]
  },
  {
    id: 'beastsmp',
    name: 'BEAST SMP',
    ip: 'beastsmp.uz',
    bedrockPort: null,
    website: null,
    logo: 'assets/servers/beastsmp.png',
    categories: ['SMP'],
    edition: ['Java'],
    verified: false,
    description: "O'zbekistonning klassik va zamonaviy Survival SMP serveri.",
    socials: []
  },
  {
    id: 'kennymc',
    name: 'KENNYMC',
    ip: 'kennymc.uz',
    bedrockPort: null,
    website: null,
    logo: 'assets/servers/kennymc.png',
    categories: ['Anarchy'],
    edition: ['Java', 'Bedrock'],
    verified: false,
    description: "O'zbekcha Minecraft anarxiya serveri (24/7 ishlaydi).",
    socials: []
  }
];
