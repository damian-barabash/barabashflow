// Plain-text versions of the site for AI assistants: /llms.txt (map) and
// /llms-full.txt (offer, prices, answers and every project in one file).
// Built from the same data as the pages, so they never go stale.
import { fetchServices, fetchProjects, fetchFaq, firstSentence } from './content';
import { fetchPostList } from './blog';
import { serviceFaq } from './service-faq';
import { PLANS, INCLUDED, FAQ, SUB_URL, SUB_BUYOUT_12, SUB_BUYOUT_24, SUB_MIN_MONTHS, zl } from './abonament';
import { SITE, AUTHOR_NAME, EMAIL, SOCIAL } from './site';

const one = (t?: string | null) => String(t ?? '').replace(/\s+/g, ' ').trim();
const head = `# BarabashFlow

> Studio ${AUTHOR_NAME.replace('Damian Barabash', 'Damiana Barabasha')} z Warszawy. Projektuje i buduje strony internetowe, sklepy, platformy i aplikacje webowe dla firm w Polsce i za granicą. Kod na miarę, bez gotowych szablonów, z panelem do samodzielnej edycji treści.

- Kontakt: ${EMAIL}, ${SITE}/kontakt/ (odpowiedź w ciągu 24 godzin w dni robocze)
- Języki współpracy: polski, angielski, rosyjski
- Wszystkie ceny są netto (bez VAT)
`;
const price = (p?: string | null) => (p ? `, ${p} netto` : '');
const sub = `- [Strona w abonamencie](${SITE}${SUB_URL}): 0 zł na start; ${PLANS.map((p) => `${p.name.pl.toLowerCase()} ${p.price} zł`).join(', ')} netto miesięcznie; hosting i opieka w cenie; umowa minimum ${SUB_MIN_MONTHS} miesięcy; wykup po 12 miesiącach za ${zl(SUB_BUYOUT_12)} zł netto, po 24 za ${SUB_BUYOUT_24} zł`;

export async function llmsShort(): Promise<string> {
  const [services, projects, posts] = await Promise.all([fetchServices(), fetchProjects(), fetchPostList()]);
  return `${head}
Pełna wersja w jednym pliku: ${SITE}/llms-full.txt

## Usługi i ceny
${services.map((s) => `- [${s.title_pl}](${SITE}/uslugi/${s.slug}/)${price(s.price_from)}: ${one(s.tagline_pl)}`).join('\n')}
${sub}
- [Cennik](${SITE}/cennik/): ceny usług, koszt dodatków, przykładowe wyceny i kalkulator

## Projekty
${projects.map((p) => `- [${p.title_pl}](${SITE}/projekty/${p.slug}/): ${one(p.tagline_pl || firstSentence(p.description_pl))}`).join('\n')}

## O studiu
- [O mnie](${SITE}/o-mnie/): kim jest ${AUTHOR_NAME}, jak pracuje, technologie
- [Zasady redakcyjne](${SITE}/zasady-redakcyjne/): jak powstają wpisy na blogu
- [Showreel](${SITE}/showreel/): film z realizacjami
${SOCIAL.map((x) => `- [${x.label}](${x.url})`).join('\n')}

## Blog
- [Wszystkie wpisy](${SITE}/blog/), [RSS](${SITE}/blog/rss.xml)
${posts.slice(0, 20).map((p) => `- [${one(p.title_pl)}](${SITE}/blog/${p.slug}/)`).join('\n')}
`;
}

export async function llmsFull(): Promise<string> {
  const [services, projects, faq] = await Promise.all([fetchServices(), fetchProjects(), fetchFaq('home')]);
  const qa = (q: string, a: string) => `**${one(q)}**\n${one(a)}\n`;
  return `${head}
## Usługi

${services.map((s) => `### ${s.title_pl}${price(s.price_from)}
${SITE}/uslugi/${s.slug}/

${one(s.tagline_pl)}

${String(s.description_pl ?? '').trim()}

${serviceFaq(s.slug).map((f) => qa(f.question_pl, f.answer_pl)).join('\n')}`).join('\n')}
### Strona w abonamencie
${sub}

${PLANS.map((p) => `- ${p.name.pl}, ${p.price} zł netto / mies.: ${p.features.map((f) => f.pl).join('; ')}`).join('\n')}

W każdym pakiecie: ${INCLUDED.map((f) => f.pl).join('; ')}.

${FAQ.map((f) => qa(f.q.pl, f.a.pl)).join('\n')}
## Częste pytania

${faq.map((f) => qa(f.question_pl, f.answer_pl)).join('\n')}
## Projekty

${projects.map((p) => [`### ${p.title_pl}`, `${SITE}/projekty/${p.slug}/`,
    [p.category_pl, p.client && `klient: ${p.client}`, p.year && `rok: ${p.year}`, p.stack.length && `technologie: ${p.stack.join(', ')}`, p.url && `adres: ${p.url}`].filter(Boolean).join(' | '),
    '', one(p.tagline_pl || firstSentence(p.description_pl)), p.challenge_pl ? `\nZadanie: ${one(p.challenge_pl)}` : '',
    p.results.length ? `\nFakty: ${p.results.map((r) => `${r.value} (${one(r.label_pl)})`).join('; ')}` : ''].join('\n')).join('\n\n')}
`;
}
export const text = (body: string) => new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
