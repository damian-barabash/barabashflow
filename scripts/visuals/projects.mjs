// Portfolio visuals config: one entry per project with a public address.
// accent = brand colour (corner blocks), phonesBg = background of the "phones" image.
// pages = desktop pages used in the "cascade" image (defaults to the main url scrolled).
// app = native app screens (1170×2532) used in the phones image instead of the mobile site.
const OSIRIS_RAW = `${process.env.HOME}/Desktop/Osiris_Publik/_исходники/shots/raw/pl`;

export const PROJECTS = [
  { slug: 'star-media', name: 'Star Media', url: 'https://star-media.pl', accent: '#c9a34b', phonesBg: '#141414' },
  { slug: 'transbionet', name: 'TransBioNet', url: 'https://transbionet.eu', accent: '#25817a', phonesBg: '#202b57' },
  { slug: 'osiris', name: 'OSIRIS', url: 'https://myosiris.app/pl/', domain: 'myosiris.app', accent: '#e2582b', phonesBg: '#2f8794',
    app: { dir: OSIRIS_RAW, shots: ['2-calendar.png', '1-today.png', '3-chat.png'], bg: '#eee9dd' } },
  { slug: 'wellbeauty-b2b', name: 'WellBeauty B2B', url: 'https://wellbeautyb2b.pl/', accent: '#407a4b', phonesBg: '#407a4b' },
  { slug: 'mercedes-maybach-autoforum', name: 'Mercedes-Maybach · Autoforum', url: 'https://autoforum.barabashflow.pl/', accent: '#111111', phonesBg: '#141414',
    pages: ['https://autoforum.barabashflow.pl/', 'https://autoforum.barabashflow.pl/mercedes.html', 'https://autoforum.barabashflow.pl/maybach.html'],
    mobilePages: ['https://autoforum.barabashflow.pl/mercedes.html', 'https://autoforum.barabashflow.pl/', 'https://autoforum.barabashflow.pl/maybach.html'] },
  { slug: 'thoriana-racing-trackday', name: 'Thoriana Racing TrackDay', url: 'https://thorianaracing.pl/', accent: '#1e2794', phonesBg: '#1e2794' },
  { slug: 'aino-pottery-club', name: 'Aino Pottery Club', url: 'https://aino.astrelle.pl/', accent: '#b8462f', phonesBg: '#e5ded0' },
  { slug: 'fastline-supercars', name: 'Fastline Supercars', url: 'https://fastlinesupercars.pl/', accent: '#e30613', phonesBg: '#e10713' },
  { slug: 'heels-on-the-track', name: 'Heels on the Track', url: 'https://heelsonthetrack.pl/', accent: '#e4002b', phonesBg: '#111111' },
  { slug: 'tableflow', name: 'TableFlow AI', url: 'https://tableflow.studio/', accent: '#2a3480', phonesBg: 'linear-gradient(135deg,#2a3480 0%,#a784a3 60%,#d3b5bd 100%)' },
  { slug: 'hubijas', name: 'HUBIJAS', url: 'https://hubijas.pl/', accent: '#011bff', phonesBg: '#011cfd' },
  { slug: 'ticket-flow', name: 'TicketFlowOs', url: 'https://ticketflow.pl/', accent: '#ff2a19', phonesBg: '#0a0a0a' },
  { slug: 'sake-control', name: 'SakeControl', url: 'https://sakecontrol.pl/', accent: '#22c45e', phonesBg: '#d4e3d9' },
  { slug: 'fxckinghellkid10', name: 'fxckinghellkid10', url: 'https://fxckinghellkid10.com', accent: '#00e600', phonesBg: '#0a0a0a',
    pages: ['https://fxckinghellkid10.com/#/c/cover-arts', 'https://fxckinghellkid10.com/#/c/clothing-design', 'https://fxckinghellkid10.com/#/c/stage-visual'] },
  { slug: 'catmon', name: 'CatMon', url: 'https://catmongame.app', accent: '#e5322c', phonesBg: '#e3322c' },
  { slug: 'horin', name: 'HORIN', url: 'https://horin.pl', accent: '#0a0a0a', phonesBg: '#cbcbc9' },
  { slug: 'steadd', name: 'STEADD', url: 'https://steadd.pl', accent: '#2d3df0', phonesBg: '#2d3eee' },
  { slug: 'dbdc-studio', name: 'DBDC Studio', url: 'https://dbdcstudio.pl', accent: '#f47918', phonesBg: '#f17916' },
  { slug: 'astrelle', name: 'Astrelle', url: 'https://astrelle.pl', accent: '#4d7b35', phonesBg: '#4c7a34' },
  { slug: 'matma-online', name: 'Matma Online', url: 'https://matmaonline.pl', accent: '#31134f', phonesBg: '#31134f' },
];

export const YEAR = 2026;
export const domainOf = (p) => p.domain || new URL(p.url).hostname.replace(/^www\./, '');
