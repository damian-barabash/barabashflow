// Questions shown on each /uslugi/<slug>/ page and on /cennik/. Facts only from
// the offer itself (services, abonament.ts, home FAQ) — keep them in sync.
import { PLANS, SUB_BUYOUT_12, SUB_BUYOUT_24, SUB_MIN_MONTHS, zl } from './abonament';
import type { Faq } from './content';
type Row = [pl: string, en: string, ru: string];
const plan = (k: string) => PLANS.find((p) => p.key === k)!.price;
const Q: Record<string, [Row, Row][]> = {
  'strony-internetowe': [
    [['Ile kosztuje strona internetowa dla firmy?', 'How much does a company website cost?', 'Сколько стоит сайт для компании?'],
     ['Landing page kosztuje od 1 500 zł netto, strona wizytówka zwykle 3 500–7 000 zł, a rozbudowana strona z CMS i wersjami językowymi 7 000–15 000 zł netto. Dokładną wycenę dostajesz w 24 godziny od briefu.', 'A landing page starts at 1 500 zł net, a business-card site is usually 3 500–7 000 zł and a larger site with a CMS and several languages 7 000–15 000 zł net. You get an exact quote within 24 hours of the brief.', 'Лендинг стоит от 1 500 zł нетто, сайт-визитка обычно 3 500–7 000 zł, а большой сайт с CMS и языковыми версиями 7 000–15 000 zł нетто. Точную смету вы получаете за 24 часа после брифа.']],
    [['Czy mogę zapłacić w abonamencie?', 'Can I pay by subscription?', 'Можно ли платить по подписке?'],
     [`Tak. Landing kosztuje ${plan('landing')} zł, a strona firmowa ${plan('site')} zł netto miesięcznie, bez opłaty na start. Hosting i opieka są w cenie, umowa trwa minimum ${SUB_MIN_MONTHS} miesięcy.`, `Yes. A landing page is ${plan('landing')} zł and a company website ${plan('site')} zł net a month, with nothing to pay upfront. Hosting and care are included, the minimum term is ${SUB_MIN_MONTHS} months.`, `Да. Лендинг стоит ${plan('landing')} zł, сайт компании ${plan('site')} zł нетто в месяц, без оплаты на старте. Хостинг и поддержка включены, договор минимум на ${SUB_MIN_MONTHS} месяцев.`]],
    [['Czy sam zmienię teksty i zdjęcia?', 'Can I change text and photos myself?', 'Смогу ли я сам менять тексты и фото?'],
     ['Tak. Dostajesz panel z polami dopasowanymi do Twojej strony i do codziennych zmian nie potrzebujesz programisty.', 'Yes. You get a panel with fields made for your site, so everyday changes need no developer.', 'Да. Вы получаете панель с полями под ваш сайт, для повседневных правок программист не нужен.']],
    [['Do kogo należy strona?', 'Who owns the website?', 'Кому принадлежит сайт?'],
     [`Kupiona strona jest Twoja od razu po zapłacie. W abonamencie staje się Twoja po wykupie: za ${zl(SUB_BUYOUT_12)} zł netto po 12 miesiącach albo za ${SUB_BUYOUT_24} zł po 24.`, `A site you buy is yours right after payment. On subscription it becomes yours after the buyout: ${zl(SUB_BUYOUT_12)} zł net after 12 months or ${SUB_BUYOUT_24} zł after 24.`, `Купленный сайт ваш сразу после оплаты. По подписке он становится вашим после выкупа: ${zl(SUB_BUYOUT_12)} zł нетто через 12 месяцев или ${SUB_BUYOUT_24} zł через 24.`]],
  ],
  'sklepy-internetowe': [
    [['Ile kosztuje sklep internetowy?', 'How much does an online store cost?', 'Сколько стоит интернет-магазин?'],
     [`Od 8 000 zł netto. Cenę podnoszą integracje, liczba podstron i wersje językowe. Mniejszy sklep możesz też mieć w abonamencie za ${plan('shop')} zł netto miesięcznie.`, `From 8 000 zł net. Integrations, the number of pages and extra languages raise the price. A smaller store is also available on subscription for ${plan('shop')} zł net a month.`, `От 8 000 zł нетто. Цену повышают интеграции, количество страниц и языковые версии. Небольшой магазин доступен и по подписке за ${plan('shop')} zł нетто в месяц.`]],
    [['Jakie płatności można podłączyć?', 'Which payments can be connected?', 'Какие способы оплаты можно подключить?'],
     ['Przelewy24, Stripe, PayU i BLIK. Podłączam też kurierów i faktury.', 'Przelewy24, Stripe, PayU and BLIK. I also connect couriers and invoicing.', 'Przelewy24, Stripe, PayU и BLIK. Также подключаю службы доставки и счета.']],
    [['Sklep na miarę czy WooCommerce?', 'A custom store or WooCommerce?', 'Магазин на заказ или WooCommerce?'],
     ['To zależy od skali. Mały, dopracowany asortyment dobrze działa w sklepie na miarę. Duży sklep z gotowymi integracjami wdrażam na WooCommerce lub Shopify.', 'It depends on the scale. A small, curated range works well in a custom store. For a large store with ready-made integrations I use WooCommerce or Shopify.', 'Зависит от масштаба. Небольшому ассортименту подходит магазин на заказ. Большой магазин с готовыми интеграциями делаю на WooCommerce или Shopify.']],
    [['Czy mogę sprzedawać vouchery i usługi?', 'Can I sell vouchers and services?', 'Можно ли продавать ваучеры и услуги?'],
     ['Tak: vouchery, kody rabatowe, produkty cyfrowe, szkolenia i kursy obok zwykłych produktów.', 'Yes: vouchers, discount codes, digital products, training and courses alongside regular products.', 'Да: ваучеры, промокоды, цифровые товары, обучение и курсы наряду с обычными товарами.']],
  ],
  'platformy-i-aplikacje': [
    [['Ile kosztuje platforma lub aplikacja webowa?', 'How much does a platform or web app cost?', 'Сколько стоит платформа или веб-приложение?'],
     ['Od 15 000 zł netto. Konta użytkowników i panel są już w tej cenie, a integracje i kolejne moduły wyceniam osobno po briefie.', 'From 15 000 zł net. User accounts and a dashboard are included, while integrations and further modules are quoted after the brief.', 'От 15 000 zł нетто. Аккаунты пользователей и панель уже включены, интеграции и дополнительные модули оцениваю после брифа.']],
    [['Czy można zacząć od mniejszej wersji?', 'Can we start with a smaller version?', 'Можно ли начать с меньшей версии?'],
     ['Tak. Platformy buduję etapami, a postęp widzisz na żywo na adresie testowym.', 'Yes. I build platforms in stages and you watch the progress live on a test address.', 'Да. Платформы делаю поэтапно, а прогресс вы видите вживую на тестовом адресе.']],
    [['Do kogo należy kod?', 'Who owns the code?', 'Кому принадлежит код?'],
     ['Do Ciebie. Używam otwartych technologii: React, Next.js, Astro i Supabase (PostgreSQL), więc projekt może przejąć inny programista.', 'You do. I use open technologies: React, Next.js, Astro and Supabase (PostgreSQL), so another developer can take the project over.', 'Вам. Я использую открытые технологии: React, Next.js, Astro и Supabase (PostgreSQL), поэтому проект может принять другой разработчик.']],
    [['Z czym można połączyć platformę?', 'What can the platform connect to?', 'С чем можно связать платформу?'],
     ['Z zewnętrznymi API, systemem CRM, e-mailem, kalendarzami, płatnościami oraz komunikatorami Slack i Telegram.', 'With external APIs, a CRM, e-mail, calendars, payments, and the Slack and Telegram messengers.', 'С внешними API, CRM, почтой, календарями, оплатой, а также мессенджерами Slack и Telegram.']],
  ],
  'cms-seo-opieka': [
    [['Ile kosztuje opieka nad stroną?', 'How much does website care cost?', 'Сколько стоит поддержка сайта?'],
     ['Od 500 zł netto miesięcznie. Zakres ustalamy po obejrzeniu strony: monitoring, kopie, aktualizacje, poprawki i treści.', 'From 500 zł net a month. We agree the scope after I look at the site: monitoring, backups, updates, fixes and content.', 'От 500 zł нетто в месяц. Объём согласуем после осмотра сайта: мониторинг, копии, обновления, правки и контент.']],
    [['Co obejmuje techniczne SEO?', 'What does technical SEO cover?', 'Что входит в техническое SEO?'],
     ['Strukturę strony pod frazy Twoich klientów, szybkie ładowanie, dane strukturalne schema.org, mapę strony i Google Search Console.', 'A site structure built around what your clients search for, fast loading, schema.org structured data, a sitemap and Google Search Console.', 'Структуру сайта под запросы ваших клиентов, быструю загрузку, структурированные данные schema.org, карту сайта и Google Search Console.']],
    [['Czy gwarantujesz pierwsze miejsce w Google?', 'Do you guarantee first place in Google?', 'Гарантируете ли вы первое место в Google?'],
     ['Nie. Nikt nie może tego uczciwie obiecać. Mogę zadbać o to, na co mamy wpływ: technikę, treści i szybkość.', 'No. Nobody can honestly promise that. I take care of what we can influence: the technical side, content and speed.', 'Нет. Честно этого не может обещать никто. Я отвечаю за то, на что мы влияем: технику, контент и скорость.']],
    [['Jak szybko reagujesz na zgłoszenia?', 'How fast do you respond?', 'Как быстро вы реагируете?'],
     ['W ciągu 24 godzin w dni robocze.', 'Within 24 hours on working days.', 'В течение 24 часов в рабочие дни.']],
  ],
};
export function serviceFaq(slug: string): Faq[] {
  return (Q[slug] || []).map(([q, a], i) => ({ id: `${slug}-${i}`, placement: slug, sort_order: i, question_pl: q[0], question_en: q[1], question_ru: q[2], answer_pl: a[0], answer_en: a[1], answer_ru: a[2] }));
}
export const faqLd = (items: Faq[]) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map((f) => ({ '@type': 'Question', name: f.question_pl, acceptedAnswer: { '@type': 'Answer', text: f.answer_pl } })) });
