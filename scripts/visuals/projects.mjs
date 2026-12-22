// Portfolio visuals config: one entry per project with a public address.
// pages = desktop pages used in the "cascade" image (defaults to the main url scrolled).
// app = native app screens (1170×2532) used in the phones image instead of the mobile site.
const OSIRIS_RAW = `${process.env.HOME}/Desktop/Osiris_Publik/_исходники/shots/raw/pl`;

export const PROJECTS = [
  { slug: 'star-media', name: 'Star Media', url: 'https://star-media.pl' },
  { slug: 'transbionet', name: 'TransBioNet', url: 'https://transbionet.eu' },
  { slug: 'osiris', name: 'OSIRIS', url: 'https://myosiris.app/pl/', domain: 'myosiris.app',
    app: { dir: OSIRIS_RAW, shots: ['2-calendar.png', '1-today.png', '3-chat.png'], bg: '#eee9dd' } },
  { slug: 'wellbeauty-b2b', name: 'WellBeauty B2B', url: 'https://wellbeautyb2b.pl/' },
  { slug: 'mercedes-maybach-autoforum', name: 'Mercedes-Maybach · Autoforum', url: 'https://autoforum.barabashflow.pl/',
    pages: ['https://autoforum.barabashflow.pl/', 'https://autoforum.barabashflow.pl/mercedes.html', 'https://autoforum.barabashflow.pl/maybach.html'],
    mobilePages: ['https://autoforum.barabashflow.pl/mercedes.html', 'https://autoforum.barabashflow.pl/', 'https://autoforum.barabashflow.pl/maybach.html'] },
  { slug: 'thoriana-racing-trackday', name: 'Thoriana Racing TrackDay', url: 'https://thorianaracing.pl/' },
  { slug: 'aino-pottery-club', name: 'Aino Pottery Club', url: 'https://aino.astrelle.pl/' },
  { slug: 'fastline-supercars', name: 'Fastline Supercars', url: 'https://fastlinesupercars.pl/' },
  { slug: 'heels-on-the-track', name: 'Heels on the Track', url: 'https://heelsonthetrack.pl/' },
  { slug: 'tableflow', name: 'TableFlow AI', url: 'https://tableflow.studio/' },
  { slug: 'hubijas', name: 'HUBIJAS', url: 'https://hubijas.pl/' },
  { slug: 'ticket-flow', name: 'TicketFlowOs', url: 'https://ticketflow.pl/' },
  { slug: 'sake-control', name: 'SakeControl', url: 'https://sakecontrol.pl/' },
  { slug: 'fxckinghellkid10', name: 'fxckinghellkid10', url: 'https://fxckinghellkid10.com',
    pages: ['https://fxckinghellkid10.com/#/c/cover-arts', 'https://fxckinghellkid10.com/#/c/clothing-design', 'https://fxckinghellkid10.com/#/c/stage-visual'] },
  { slug: 'catmon', name: 'CatMon', url: 'https://catmongame.app' },
  { slug: 'horin', name: 'HORIN', url: 'https://horin.pl' },
  { slug: 'steadd', name: 'STEADD', url: 'https://steadd.pl' },
  { slug: 'dbdc-studio', name: 'DBDC Studio', url: 'https://dbdcstudio.pl' },
  { slug: 'astrelle', name: 'Astrelle', url: 'https://astrelle.pl' },
  { slug: 'matma-online', name: 'Matma Online', url: 'https://matmaonline.pl' },
];

export const domainOf = (p) => p.domain || new URL(p.url).hostname.replace(/^www\./, '');
