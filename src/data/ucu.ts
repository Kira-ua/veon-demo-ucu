// Content of the УКУ homepage. Every value comes from veon/client.json (fact id or field in comments)
// or from design/concept.md. Nothing here is invented: no events with dates, no reviews, no ratings.

export const contacts = {
  admissionPhone: { label: "+38 097 015-34-36", short: "097 015-34-36", href: "tel:+380970153436" }, // contacts.phones[2]
  generalPhone: { label: "+38 032 240-99-40", href: "tel:+380322409940" }, // contacts.phones[0]
  businessPhone: { label: "+38 098 350-35-56", href: "tel:+380983503556" }, // contacts.phones[3]
  email: { label: "info@ucu.edu.ua", href: "mailto:info@ucu.edu.ua" }, // contacts.emails[0], загальна пошта
  telegram: { label: "@UCUadmission", href: "https://t.me/UCUadmission" }, // contacts.messengers[0]
} as const;

export const addresses = {
  legal: "вул. Іларіона Свєнціцького, 17, Львів, 79011", // contacts.addresses[0]
  campus: "вул. Козельницька, 2, Львів", // contacts.addresses[1]
  faculty: "просп. Святого Івана Павла ІІ, 35а, Львів", // contacts.addresses[2]
  business: "вул. Козельницька, 2а, оф. 312, Львів, 79026", // contacts.addresses[3]
} as const;

// socials with status "confirmed" only
export const socials = [
  { name: "Instagram УКУ", href: "https://www.instagram.com/ucu_official/" },
  { name: "Facebook УКУ", href: "https://www.facebook.com/UkrainianCatholicUniversity" },
  { name: "Facebook Центру абітурієнта", href: "https://www.facebook.com/UCUadmission" },
  { name: "YouTube УКУ", href: "https://www.youtube.com/channel/UCtlA4CoiCUYd4cdD1681IWw" },
] as const;

export const nav = [
  { href: "#programy", label: "Програми" },
  { href: "#vartist", label: "Вартість і стипендії" },
  { href: "#vstup", label: "Вступ" },
  { href: "#kampus", label: "Кампус" },
  { href: "#novyny", label: "Новини" },
  { href: "#kontakty", label: "Контакти" },
] as const;

// products_services[0] (агрегатор education.ua; перелік підтвердити в замовника)
export const bachelor = [
  "Богослов’я",
  "Історія, філологія, культурологія (Artes Liberales)",
  "Соціологія",
  "Етика-Політика-Економіка",
  "Право",
  "Психологія",
  "Соціальна робота",
  "Комп’ютерні науки",
  "ІТ та бізнес-аналітика",
  "Робототехніка",
] as const;

export interface MasterProgram { name: string; price: string; grant?: string }

// products_services[1] and [2], грн на рік для вступників 2026 року
export const masters: MasterProgram[] = [
  { name: "Богослов’я", price: "280 000", grant: "стипендія до 80%" },
  { name: "Християнська педагогіка та організація дозвілля", price: "210 000", grant: "стипендія до 80%" },
  { name: "Журналістика", price: "210 000" },
  { name: "Медіакомунікації", price: "210 000" },
  { name: "Право", price: "210 000" },
  { name: "Майбутнє спадщини (культурологія, музеєзнавство)", price: "140 000" },
  { name: "Управління неприбутковими організаціями", price: "280 000" },
  { name: "Публічне управління та адміністрування", price: "280 000" },
  { name: "Клінічна психологія (КПТ / психодинамічна)", price: "280 000" },
  { name: "Фізична терапія", price: "280 000" },
  { name: "Ерготерапія", price: "280 000" },
  { name: "Науки про дані", price: "428 000" },
  { name: "Менеджмент маркетингової діяльності", price: "396 000" },
  { name: "Інновації та підприємництво", price: "450 000" },
  { name: "Управління організаціями, які впливають", price: "520 000" },
  { name: "Управління технологіями", price: "750 000" },
  { name: "Бізнес-адміністрування", price: "1 200 000" },
];

// business_lines[2]
export const phd = ["Богослов’я", "Історія"] as const;

// addresses[1], addresses[2]
export const campusPlaces = [
  { name: "Академічний корпус", note: "Університетське містечко, Козельницька, 2" },
  { name: "Центр Шептицького", note: "Університетське містечко, Козельницька, 2" },
  { name: "Колегіуми", note: "гуртожитки на Університетському містечку" },
  { name: "Храм Святої Софії", note: "Університетське містечко, Козельницька, 2" },
  { name: "Корпус Філософсько-богословського факультету", note: "просп. Святого Івана Павла ІІ, 35а" },
] as const;

// Headlines from the client's current homepage (audit/screens/home-mobile-s02.png), без дат
export const news = [
  {
    title: "«Благодійність — це готовність ризикнути», — виконавчий директор фонду «Таблеточки» В’ячеслав Биков в УКУ",
    text: "«Наш успіх визначається не сумою зібраних грошей чи кількістю успішних кампаній, а досягнутими результатами».",
  },
  { title: "Різні шляхи до покликання: документальний фільм «Accepting the Call»" },
  { title: "В УКУ створили новий Інститут українських та європейських досліджень" },
] as const;

export const future = "Розділ у розробці";
