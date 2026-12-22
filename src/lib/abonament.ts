// "Strona w abonamencie" — the subscription product (2026-11-30). One source
// for the page /strona-w-abonamencie/, the home/services banner, the promo
// pop-up and /oferta/. Prices are net (PLN / month). Keep SUB in
// supabase/functions/leads/index.ts in sync when a price changes.
export type Tri = { pl: string; en: string; ru: string };
export const tr = (o: Tri) => ({ 'data-lm-pl': o.pl, 'data-lm-en': o.en, 'data-lm-ru': o.ru });

export const SUB_URL = '/strona-w-abonamencie/';
export const SUB_MIN_MONTHS = 12;
export const SUB_BUYOUT_12 = 2000; // zł net after 12 paid months
export const SUB_BUYOUT_24 = 1; // zł after 24 paid months
export const zl = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

export type PlanKey = 'landing' | 'site' | 'shop';
export interface Plan { key: PlanKey; price: number; name: Tri; who: Tri; features: Tri[]; cta: Tri; featured?: boolean }

export const PLANS: Plan[] = [
  {
    key: 'landing', price: 229,
    name: { pl: 'Landing', en: 'Landing', ru: 'Лендинг' },
    who: { pl: 'Jedna usługa, jedna kampania, jeden cel', en: 'One service, one campaign, one goal', ru: 'Одна услуга, одна кампания, одна цель' },
    features: [
      { pl: 'Jedna strona, do 6 sekcji', en: 'One page, up to 6 sections', ru: 'Одна страница, до 6 секций' },
      { pl: 'Formularz zapytań i szybki kontakt', en: 'Enquiry form and quick contact', ru: 'Форма заявки и быстрый контакт' },
      { pl: 'Projekt na telefon i komputer', en: 'Designed for phone and desktop', ru: 'Дизайн для телефона и компьютера' },
      { pl: 'Gotowy w ok. 2 tygodnie', en: 'Ready in about 2 weeks', ru: 'Готов примерно за 2 недели' },
    ],
    cta: { pl: 'Wybieram Landing', en: 'Choose Landing', ru: 'Выбираю Лендинг' },
  },
  {
    key: 'site', price: 359, featured: true,
    name: { pl: 'Strona', en: 'Website', ru: 'Сайт' },
    who: { pl: 'Firma z pełną ofertą', en: 'A company with a full offer', ru: 'Компания с полным предложением' },
    features: [
      { pl: 'Do 8 podstron: oferta, realizacje, o firmie, kontakt', en: 'Up to 8 pages: offer, work, about, contact', ru: 'До 8 страниц: услуги, работы, о компании, контакты' },
      { pl: 'Panel CMS do samodzielnej edycji treści', en: 'CMS panel to edit content yourself', ru: 'Панель CMS для самостоятельного редактирования' },
      { pl: 'Podstawowe SEO i formularz zapytań', en: 'Basic SEO and enquiry form', ru: 'Базовое SEO и форма заявки' },
      { pl: 'Gotowa w 2–3 tygodnie', en: 'Ready in 2–3 weeks', ru: 'Готов за 2–3 недели' },
    ],
    cta: { pl: 'Wybieram Stronę', en: 'Choose Website', ru: 'Выбираю Сайт' },
  },
  {
    key: 'shop', price: 579,
    name: { pl: 'Sklep', en: 'Store', ru: 'Магазин' },
    who: { pl: 'Sprzedaż online', en: 'Selling online', ru: 'Продажи онлайн' },
    features: [
      { pl: 'Katalog produktów, koszyk i zamówienia', en: 'Product catalogue, cart and orders', ru: 'Каталог товаров, корзина и заказы' },
      { pl: 'Płatności online przez operatora płatności', en: 'Online payments through a payment provider', ru: 'Онлайн-оплата через платёжного оператора' },
      { pl: 'Panel produktów i zamówień', en: 'Products and orders panel', ru: 'Панель товаров и заказов' },
      { pl: 'Termin ustalamy po briefie', en: 'Timeline agreed after the brief', ru: 'Срок согласуем после брифа' },
    ],
    cta: { pl: 'Wybieram Sklep', en: 'Choose Store', ru: 'Выбираю Магазин' },
  },
];
export const SUB_FROM = Math.min(...PLANS.map((p) => p.price));
export const planFor = (estType?: string): Plan | null =>
  estType === 'platform' ? null : PLANS.find((p) => p.key === (estType === 'landing' ? 'landing' : estType === 'shop' ? 'shop' : 'site'))!;

export const INCLUDED: Tri[] = [
  { pl: 'Indywidualny projekt, bez gotowych szablonów', en: 'Custom design, no ready-made templates', ru: 'Индивидуальный дизайн, без готовых шаблонов' },
  { pl: 'Hosting, certyfikat SSL i kopie zapasowe', en: 'Hosting, SSL certificate and backups', ru: 'Хостинг, SSL-сертификат и резервные копии' },
  { pl: 'Aktualizacje i naprawa błędów', en: 'Updates and bug fixes', ru: 'Обновления и исправление ошибок' },
  { pl: 'Zmiany treści do 1 godziny miesięcznie', en: 'Content changes, up to 1 hour a month', ru: 'Правки контента до 1 часа в месяц' },
  { pl: 'Domena zarejestrowana na Ciebie', en: 'Domain registered in your name', ru: 'Домен зарегистрирован на вас' },
  { pl: 'Jedna faktura miesięcznie, w koszty firmy', en: 'One invoice a month, a business expense', ru: 'Один счёт в месяц, в расходы фирмы' },
];

export const T = {
  badge: { pl: 'Nowa usługa', en: 'New service', ru: 'Новая услуга' },
  navLabel: { pl: 'Abonament', en: 'Subscription', ru: 'Подписка' },
  isNew: { pl: 'Nowość', en: 'New', ru: 'Новое' },
  h1: { pl: 'Strona internetowa w abonamencie', en: 'A website on subscription', ru: 'Сайт по подписке' },
  lead: {
    pl: 'Projektuję, buduję i utrzymuję stronę Twojej firmy. Ty płacisz stały abonament, a po roku możesz wykupić ją na własność.',
    en: 'I design, build and maintain your company website. You pay a flat monthly fee and can buy the site out after a year.',
    ru: 'Я проектирую, создаю и поддерживаю сайт вашей компании. Вы платите фиксированную подписку, а через год можете выкупить сайт.',
  },
  fact1: { pl: '0 zł na start', en: '0 zł upfront', ru: '0 zł на старте' },
  fact2: { pl: `od ${SUB_FROM} zł netto / mies.`, en: `from ${SUB_FROM} zł net / month`, ru: `от ${SUB_FROM} zł нетто / мес.` },
  fact3: { pl: 'umowa na 12 miesięcy', en: '12-month agreement', ru: 'договор на 12 месяцев' },
  ctaPlans: { pl: 'Zobacz pakiety', en: 'See the plans', ru: 'Смотреть пакеты' },
  ctaAsk: { pl: 'Zapytaj o abonament', en: 'Ask about the subscription', ru: 'Спросить о подписке' },
  ctaStart: { pl: 'Zamów stronę w abonamencie', en: 'Order a website on subscription', ru: 'Заказать сайт по подписке' },
  plansK: { pl: 'Pakiety', en: 'Plans', ru: 'Пакеты' },
  plansH: { pl: 'Trzy pakiety, jedna zasada: 0 zł na start', en: 'Three plans, one rule: 0 zł upfront', ru: 'Три пакета, одно правило: 0 zł на старте' },
  perMonth: { pl: 'zł netto / mies.', en: 'zł net / month', ru: 'zł нетто / мес.' },
  recommended: { pl: 'Polecany', en: 'Recommended', ru: 'Рекомендуем' },
  planNote: { pl: `Umowa na minimum ${SUB_MIN_MONTHS} miesięcy. Ceny netto, do faktury doliczam VAT. Domenę opłacasz osobno u rejestratora.`, en: `Minimum term ${SUB_MIN_MONTHS} months. Net prices, VAT is added to the invoice. You pay for the domain separately at the registrar.`, ru: `Договор минимум на ${SUB_MIN_MONTHS} месяцев. Цены нетто, к счёту добавляется НДС. Домен вы оплачиваете отдельно у регистратора.` },
  inclK: { pl: 'W każdym pakiecie', en: 'In every plan', ru: 'В каждом пакете' },
  inclH: { pl: 'Wszystko, czego strona potrzebuje, w jednej opłacie', en: 'Everything a website needs, in one fee', ru: 'Всё, что нужно сайту, в одном платеже' },
  buyK: { pl: 'Wykup', en: 'Buyout', ru: 'Выкуп' },
  buyH: { pl: 'Abonament, który kończy się własnością', en: 'A subscription that ends in ownership', ru: 'Подписка, которая заканчивается собственностью' },
  buy12t: { pl: 'Po 12 miesiącach', en: 'After 12 months', ru: 'Через 12 месяцев' },
  buy12p: { pl: `Wykupujesz stronę za ${zl(SUB_BUYOUT_12)} zł netto. Kod i treści są Twoje.`, en: `You buy the site out for ${zl(SUB_BUYOUT_12)} zł net. The code and content are yours.`, ru: `Вы выкупаете сайт за ${zl(SUB_BUYOUT_12)} zł нетто. Код и контент ваши.` },
  buy24t: { pl: 'Po 24 miesiącach', en: 'After 24 months', ru: 'Через 24 месяца' },
  buy24p: { pl: `Wykupujesz ją za ${SUB_BUYOUT_24} zł. Bez dopłat i bez warunków.`, en: `You buy it out for ${SUB_BUYOUT_24} zł. No extra fees, no conditions.`, ru: `Вы выкупаете его за ${SUB_BUYOUT_24} zł. Без доплат и условий.` },
  buyStayT: { pl: 'Albo zostajesz', en: 'Or you stay', ru: 'Или остаётесь' },
  buyStayP: { pl: 'Płacisz dalej abonament, a ja dalej opiekuję się stroną.', en: 'You keep paying the subscription and I keep looking after the site.', ru: 'Вы продолжаете платить подписку, а я продолжаю вести сайт.' },
  howK: { pl: 'Jak to działa', en: 'How it works', ru: 'Как это работает' },
  howH: { pl: 'Od rozmowy do działającej strony', en: 'From a conversation to a live website', ru: 'От разговора до работающего сайта' },
  how1t: { pl: 'Rozmowa i brief', en: 'Call and brief', ru: 'Разговор и бриф' },
  how1p: { pl: 'Opowiadasz o firmie, wybieramy pakiet i podpisujemy umowę. Bez opłaty wdrożeniowej.', en: 'You tell me about the company, we pick a plan and sign the contract. No setup fee.', ru: 'Вы рассказываете о компании, мы выбираем пакет и подписываем договор. Без платы за запуск.' },
  how2t: { pl: 'Projekt i budowa', en: 'Design and build', ru: 'Дизайн и разработка' },
  how2p: { pl: 'Projektuję i koduję stronę. Postęp widzisz na adresie testowym i zgłaszasz poprawki.', en: 'I design and code the site. You follow the progress on a test address and send corrections.', ru: 'Я проектирую и пишу сайт. Вы видите прогресс на тестовом адресе и присылаете правки.' },
  how3t: { pl: 'Start i opieka', en: 'Launch and care', ru: 'Запуск и поддержка' },
  how3p: { pl: 'Podpinam stronę pod Twoją domenę. Potem dbam o hosting, aktualizacje i zmiany treści.', en: 'I connect the site to your domain. Then I take care of hosting, updates and content changes.', ru: 'Я подключаю сайт к вашему домену. Дальше слежу за хостингом, обновлениями и правками.' },
  cmpK: { pl: 'Porównanie', en: 'Comparison', ru: 'Сравнение' },
  cmpH: { pl: 'Abonament czy zakup jednorazowy', en: 'Subscription or one-off purchase', ru: 'Подписка или разовая покупка' },
  cmpOnce: { pl: 'Zakup jednorazowy', en: 'One-off purchase', ru: 'Разовая покупка' },
  cmpSub: { pl: 'Abonament', en: 'Subscription', ru: 'Подписка' },
  cmpR1: { pl: 'Na start', en: 'Upfront', ru: 'На старте' },
  cmpR1b: { pl: '0 zł', en: '0 zł', ru: '0 zł' },
  cmpR2: { pl: 'Hosting i opieka', en: 'Hosting and care', ru: 'Хостинг и поддержка' },
  cmpR2a: { pl: 'osobno', en: 'separate', ru: 'отдельно' },
  cmpR2b: { pl: 'w cenie', en: 'included', ru: 'включено' },
  cmpR3: { pl: 'Zmiany treści', en: 'Content changes', ru: 'Правки контента' },
  cmpR3a: { pl: 'wyceniane osobno', en: 'quoted separately', ru: 'оцениваются отдельно' },
  cmpR3b: { pl: 'do 1 h miesięcznie w cenie', en: 'up to 1 h a month included', ru: 'до 1 ч в месяц включено' },
  cmpR4: { pl: 'Własność strony', en: 'Site ownership', ru: 'Право на сайт' },
  cmpR4a: { pl: 'od razu po zapłacie', en: 'right after payment', ru: 'сразу после оплаты' },
  cmpR4b: { pl: 'po wykupie (12 lub 24 miesiące)', en: 'after the buyout (12 or 24 months)', ru: 'после выкупа (12 или 24 месяца)' },
  cmpNote: { pl: 'Wolisz zapłacić raz i mieć stronę na własność od pierwszego dnia? Zobacz', en: 'Prefer to pay once and own the site from day one? See', ru: 'Хотите заплатить один раз и владеть сайтом с первого дня? Смотрите' },
  cmpLink: { pl: 'ofertę jednorazową', en: 'the one-off offer', ru: 'разовое предложение' },
  fairK: { pl: 'Uczciwie', en: 'Straight talk', ru: 'Честно' },
  fairH: { pl: 'Po roku decydujesz: zostajesz, wykupujesz albo rezygnujesz', en: 'After a year you decide: stay, buy out or leave', ru: 'Через год решаете: остаться, выкупить или уйти' },
  fairP: { pl: 'Bez kar i ukrytych opłat. Po 12 miesiącach możesz zrezygnować z końcem opłaconego miesiąca, wykupić stronę albo zostać.', en: 'No penalties and no hidden fees. After 12 months you can cancel at the end of a paid month, buy the site out or stay.', ru: 'Без штрафов и скрытых платежей. Через 12 месяцев можно уйти в конце оплаченного месяца, выкупить сайт или остаться.' },
  faqK: { pl: 'FAQ', en: 'FAQ', ru: 'FAQ' },
  faqH: { pl: 'Pytania o abonament', en: 'Questions about the subscription', ru: 'Вопросы о подписке' },
  bannerH: { pl: `Strona w abonamencie od ${SUB_FROM} zł miesięcznie`, en: `A website on subscription from ${SUB_FROM} zł a month`, ru: `Сайт по подписке от ${SUB_FROM} zł в месяц` },
  bannerP: { pl: 'Nie chcesz płacić całości z góry? 0 zł na start, hosting i opieka w cenie. Umowa na 12 miesięcy, potem wykup albo rezygnacja.', en: 'Rather not pay it all upfront? 0 zł to start, hosting and care included. A 12-month agreement, then buy out or leave.', ru: 'Не хотите платить всё сразу? 0 zł на старте, хостинг и поддержка включены. Договор на 12 месяцев, потом выкуп или отказ.' },
  popH: { pl: `Strona w abonamencie od ${SUB_FROM} zł / mies.`, en: `A website on subscription from ${SUB_FROM} zł / month`, ru: `Сайт по подписке от ${SUB_FROM} zł / мес.` },
  popP: { pl: '0 zł na start. Projekt, hosting i opieka w cenie, a po roku strona może być Twoja.', en: '0 zł upfront. Design, hosting and care included, and after a year the site can be yours.', ru: '0 zł на старте. Дизайн, хостинг и поддержка включены, а через год сайт может стать вашим.' },
  popLater: { pl: 'Nie teraz', en: 'Not now', ru: 'Не сейчас' },
  ofK: { pl: 'Albo w abonamencie', en: 'Or on subscription', ru: 'Или по подписке' },
  ofP: { pl: '0 zł na start, hosting i opieka w cenie, wykup po 12 miesiącach.', en: '0 zł upfront, hosting and care included, buyout after 12 months.', ru: '0 zł на старте, хостинг и поддержка включены, выкуп через 12 месяцев.' },
  ofLink: { pl: 'Jak działa abonament', en: 'How the subscription works', ru: 'Как работает подписка' },
} satisfies Record<string, Tri>;

export const FAQ: { q: Tri; a: Tri }[] = [
  {
    q: { pl: 'Czy płacę coś na start?', en: 'Do I pay anything upfront?', ru: 'Нужно ли что-то платить на старте?' },
    a: { pl: 'Nie ma opłaty wdrożeniowej. Abonament płacisz co miesiąc z góry, a pierwszą fakturę wystawiam przy podpisaniu umowy.', en: 'There is no setup fee. The subscription is paid monthly in advance and the first invoice is issued when we sign the contract.', ru: 'Платы за запуск нет. Подписка оплачивается ежемесячно вперёд, первый счёт выставляется при подписании договора.' },
  },
  {
    q: { pl: 'Na jak długo jest umowa?', en: 'How long is the contract?', ru: 'На какой срок договор?' },
    a: { pl: `Minimum ${SUB_MIN_MONTHS} miesięcy. Potem umowa trwa z miesiąca na miesiąc i możesz ją wypowiedzieć z końcem opłaconego miesiąca.`, en: `At least ${SUB_MIN_MONTHS} months. After that it runs month to month and you can cancel at the end of a paid month.`, ru: `Минимум ${SUB_MIN_MONTHS} месяцев. Дальше договор продлевается помесячно, расторгнуть можно в конце оплаченного месяца.` },
  },
  {
    q: { pl: 'Jak działa wykup strony?', en: 'How does the buyout work?', ru: 'Как работает выкуп сайта?' },
    a: { pl: `Po 12 opłaconych miesiącach możesz wykupić stronę za ${zl(SUB_BUYOUT_12)} zł netto, a po 24 miesiącach za ${SUB_BUYOUT_24} zł. Po wykupie kod i treści są Twoje i możesz je przenieść, dokąd chcesz.`, en: `After 12 paid months you can buy the site out for ${zl(SUB_BUYOUT_12)} zł net, and after 24 months for ${SUB_BUYOUT_24} zł. After the buyout the code and content are yours to move anywhere.`, ru: `После 12 оплаченных месяцев сайт можно выкупить за ${zl(SUB_BUYOUT_12)} zł нетто, после 24 месяцев за ${SUB_BUYOUT_24} zł. После выкупа код и контент ваши, их можно перенести куда угодно.` },
  },
  {
    q: { pl: 'Co się stanie, jeśli przestanę płacić?', en: 'What happens if I stop paying?', ru: 'Что будет, если я перестану платить?' },
    a: { pl: 'Dostaniesz przypomnienie. Jeśli po 7 dniach faktura nadal jest nieopłacona, strona zostaje wyłączona. Jej kopię trzymam przez 30 dni, więc po zapłacie wraca w ciągu jednego dnia. Domena cały czas jest Twoja.', en: 'You get a reminder. If the invoice is still unpaid after 7 days, the site is switched off. I keep a copy for 30 days, so after payment it is back within a day. The domain stays yours the whole time.', ru: 'Вы получите напоминание. Если через 7 дней счёт не оплачен, сайт отключается. Копию я храню 30 дней, после оплаты сайт возвращается в течение дня. Домен всё это время ваш.' },
  },
  {
    q: { pl: 'Czyja jest domena?', en: 'Who owns the domain?', ru: 'Чей домен?' },
    a: { pl: 'Twoja. Rejestrujesz ją na siebie i sam opłacasz u rejestratora, a ja pomagam ją wybrać i podpiąć. Jeśli masz już domenę, po prostu ją podłączam.', en: 'You do. You register it in your name and pay the registrar yourself; I help you choose and connect it. If you already have a domain, I simply connect it.', ru: 'Ваш. Вы регистрируете его на себя и сами оплачиваете у регистратора, а я помогаю выбрать и подключить. Если домен уже есть, я просто его подключаю.' },
  },
  {
    q: { pl: 'Jakie zmiany są w cenie?', en: 'Which changes are included?', ru: 'Какие правки включены?' },
    a: { pl: 'Zmiany treści do 1 godziny pracy miesięcznie: teksty, zdjęcia, ceny, nowa sekcja z gotowych elementów. Większe rzeczy, na przykład nowa funkcja albo przebudowa, wyceniam osobno przed rozpoczęciem.', en: 'Content changes of up to 1 hour of work a month: texts, photos, prices, a new section from existing elements. Bigger things such as a new feature or a rebuild are quoted separately before I start.', ru: 'Правки контента до 1 часа работы в месяц: тексты, фото, цены, новая секция из готовых элементов. Крупные вещи, например новая функция или перестройка, оцениваю отдельно до начала работ.' },
  },
  {
    q: { pl: 'Czy abonament wychodzi drożej niż zakup?', en: 'Is the subscription more expensive than buying?', ru: 'Подписка выходит дороже покупки?' },
    a: { pl: 'W dłuższym okresie tak, bo w cenie masz hosting, opiekę i zmiany, za które przy zakupie płaci się osobno. Abonament jest dla firm, które wolą stałą, niską opłatę zamiast kilku tysięcy złotych na start.', en: 'Over a longer period yes, because the price includes hosting, care and changes that are paid separately when you buy. The subscription is for companies that prefer a low flat fee over several thousand zł upfront.', ru: 'На длинной дистанции да, потому что в цену входят хостинг, поддержка и правки, за которые при покупке платят отдельно. Подписка для компаний, которым удобнее небольшой фиксированный платёж, чем несколько тысяч злотых на старте.' },
  },
  {
    q: { pl: 'Mam już stronę. Mogę przejść na abonament?', en: 'I already have a website. Can I switch to the subscription?', ru: 'У меня уже есть сайт. Можно перейти на подписку?' },
    a: { pl: 'Tak. Buduję nową wersję, przenoszę treści i podpinam ją pod Twoją obecną domenę, żeby nie stracić pozycji w Google.', en: 'Yes. I build a new version, move the content and connect it to your current domain so you keep your Google rankings.', ru: 'Да. Я делаю новую версию, переношу контент и подключаю её к вашему текущему домену, чтобы не потерять позиции в Google.' },
  },
];
