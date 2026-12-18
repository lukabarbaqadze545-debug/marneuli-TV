export const languages = ['en', 'ka', 'az', 'ru'] as const;
export type Lang = typeof languages[number];
export type Localized = [string, string, string, string];
export const locale = (s: Localized, lang: Lang) => s[languages.indexOf(lang)];
export const languageLabels = { en: 'English', ka: 'ქართული', az: 'Azərbaycanca', ru: 'Русский' };
export const nav = [
  { path: '/', mobileLabel: ['News','ამბები','Xəbərlər','Новости'], label: ['News','ახალი ამბები','Xəbərlər','Новости'] },
  { path: '/map', mobileLabel: ['Map','რუკა','Xəritə','Карта'], label: ['Regional Map','რეგიონის რუკა','Regional xəritə','Карта региона'] },
  { path: '/marketplace', mobileLabel: ['Business','ბიზნესი','Biznes','Бизнес'], label: ['Marketplace','ბიზნესი','Biznes kataloqu','Бизнес-каталог'] },
  { path: '/community', mobileLabel: ['Community','თემი','İcma','События'], label: ['Community','თემი','İcma','Сообщество'] },
  { path: '/studio', mobileLabel: ['TV Studio','სტუდია','Studiyası','Студия'], label: ['TV Studio','ტელესტუდია','TV studiyası','Телестудия'] },
] as { path: string; label: Localized; mobileLabel: Localized }[];

export const categories = {
  Culture: ['Culture','კულტურა','Mədəniyyət','Культура'],
  Infrastructure: ['Infrastructure','ინფრასტრუქტურა','İnfrastruktur','Инфраструктура'],
  Agriculture: ['Agriculture','სოფლის მეურნეობა','Kənd təsərrüfatı','Сельское хозяйство'],
  Community: ['Community','თემი','İcma','Сообщество'],
  Events: ['Events','ღონისძიებები','Tədbirlər','События'],
} satisfies Record<string, Localized>;
export type Category = keyof typeof categories;
export const towns = ['Bolnisi','Dmanisi','Gardabani','Marneuli','Rustavi','Tetritsqaro','Tsalka'];

export const places: Record<string, Localized> = {
  Bolnisi: ['Bolnisi','ბოლნისი','Bolnisi','Болниси'],
  Dmanisi: ['Dmanisi','დმანისი','Dmanisi','Дманиси'],
  Gardabani: ['Gardabani','გარდაბანი','Qardabani','Гардабани'],
  Marneuli: ['Marneuli','მარნეული','Marneuli','Марнеули'],
  Rustavi: ['Rustavi','რუსთავი','Rustavi','Рустави'],
  Tetritsqaro: ['Tetritsqaro','თეთრიწყარო','Tetritskaro','Тетрицкаро'],
  Tsalka: ['Tsalka','წალკა','Tsalka','Цалка'],
};

export type Story = {
  id: string; town: string; place: string; category: Category; date: string; time: string;
  title: Localized; summary: Localized; image: string; coords: [number, number]; video?: boolean;
};

export const stories: Story[] = [
  { id:'khrami-valley', town:'Tetritsqaro', place:'Khrami Valley', category:'Culture', date:'2026-06-18', time:'12:30', image:'valley', coords:[41.499,44.454], video:true,
    title:['Life along the Khrami Valley','ცხოვრება ხრამის ხეობაში','Xram vadisində həyat','Жизнь в долине Храми'],
    summary:['A visual journey through the landscapes, villages and heritage of Kvemo Kartli.','ვიზუალური მოგზაურობა ქვემო ქართლის პეიზაჟებში, სოფლებში და კულტურულ მემკვიდრეობაში.','Kvemo Kartlinin mənzərələri, kəndləri və irsi ilə vizual səyahət.','Визуальное путешествие по пейзажам, сёлам и наследию Квемо-Картли.'] },
  { id:'imiri-bridge', town:'Marneuli', place:'Imiri', category:'Infrastructure', date:'2026-06-18', time:'11:45', image:'bridge', coords:[41.426,44.854],
    title:['Tracking a bridge upgrade in Imiri','იმირში ხიდის განახლების მონიტორინგი','İmiridə körpü yenilənməsinin izlənməsi','Как отслеживать ремонт моста в Имири'],
    summary:['See how a project tracker could show progress, construction milestones and local access updates.','ნახეთ, როგორ შეიძლება პროექტის ეტაპებისა და გზის მდგომარეობის ჩვენება.','Layihənin gedişatını, mərhələlərini və yol məlumatlarını xəritədə izləyin.','Пример карты с этапами работ и информацией о проезде.'] },
  { id:'bolnisi-growers', town:'Bolnisi', place:'Bolnisi', category:'Agriculture', date:'2026-06-18', time:'10:15', image:'fields', coords:[41.447,44.538],
    title:['A season in the fields of Bolnisi','ერთი სეზონი ბოლნისის მინდვრებში','Bolnisi tarlalarında bir mövsüm','Один сезон на полях Болниси'],
    summary:['A sample rural affairs feature on seasonal growing, local producers and the journey to market.','სოფლის თემაზე შექმნილი ნიმუში სეზონურ მოსავალზე, მწარმოებლებსა და ბაზარზე.','Mövsümi əkin, yerli istehsalçılar və bazara gedən yol haqqında nümunə.','Пример материала о сезонных работах, местных производителях и рынках.'] },
  { id:'rustavi-voices', town:'Rustavi', place:'Rustavi', category:'Community', date:'2026-06-18', time:'09:40', image:'rustavi', coords:[41.549,44.997],
    title:['Neighbourhood voices from Rustavi','რუსთავის უბნების ხმები','Rustavi məhəllələrinin səsləri','Голоса районов Рустави'],
    summary:['A demonstration of how the newsroom could present ideas from residents across the city.','ნიმუში იმისა, როგორ შეიძლება რედაქციამ ქალაქის მცხოვრებთა იდეები წარმოადგინოს.','Redaksiyanın şəhər sakinlərinin fikirlərini necə təqdim edə biləcəyinə nümunə.','Пример того, как редакция может представить идеи горожан.'] },
  { id:'dmanisi-heritage', town:'Dmanisi', place:'Patara Dmanisi', category:'Culture', date:'2026-06-17', time:'17:05', image:'fortress', coords:[41.336,44.343], video:true,
    title:['A closer look at Dmanisi’s heritage','დმანისის მემკვიდრეობა ახლოდან','Dmanisi irsinə yaxından baxış','Наследие Дманиси крупным планом'],
    summary:['An illustrated example of place-based coverage, using photography from the Dmanisi fortress.','დმანისის ციხის ფოტოებით შექმნილი კულტურული გაშუქების ნიმუში.','Dmanisi qalasının fotoşəkilləri ilə məkan əsaslı nümunə reportaj.','Пример репортажа с места событий с фотографиями крепости Дманиси.'] },
  { id:'tsalka-weekend', town:'Tsalka', place:'Tsalka', category:'Events', date:'2026-06-20', time:'11:00', image:'tsalka', coords:[41.594,44.090],
    title:['A weekend guide to Tsalka','შაბათ-კვირის გზამკვლევი წალკაში','Tsalkada həftəsonu bələdçisi','Выходные в Цалке'],
    summary:['A sample calendar entry for outdoor activities and local gatherings.','ღია ცის ქვეშ აქტივობებისა და ადგილობრივი შეხვედრების კალენდრის ნიმუში.','Açıq hava fəaliyyəti və yerli görüşlər üçün nümunə təqvim qeydi.','Пример календарной записи для прогулок и местных встреч.'] },
  { id:'gardabani-irrigation', town:'Gardabani', place:'Gardabani', category:'Infrastructure', date:'2026-06-17', time:'15:10', image:'bolnisi', coords:[41.459,45.091],
    title:['Following an irrigation project','სარწყავი პროექტის მონიტორინგი','Suvarma layihəsinin izlənməsi','Мониторинг ирригационного проекта'],
    summary:['A sample infrastructure timeline showing a planning, works and review phase.','ინფრასტრუქტურული პროექტის ეტაპების ნიმუში: დაგეგმვა, სამუშაოები და შემოწმება.','Planlaşdırma, iş və baxış mərhələlərini göstərən nümunə.','Пример графика с этапами планирования, работ и проверки.'] },
];

export const businesses = [
  { id:'harvest', name:'Valley Harvest Collective', town:'Marneuli', category:'Agriculture', image:'produce', sponsored:true, products:['Seasonal vegetable boxes','Wholesale produce','Farm pickup'], description:'A sample grower collective profile showcasing produce boxes and wholesale enquiries.' },
  { id:'bread', name:'Bolnisi Bakehouse', town:'Bolnisi', category:'Food & Drink', image:'bakery', sponsored:false, products:['Sourdough loaves','Flatbread','Bakery workshops'], description:'A sample independent bakery profile with a rotating product catalogue and workshop listings.' },
  { id:'clay', name:'Khrami Clay Studio', town:'Tetritsqaro', category:'Craft & Retail', image:'craft', sponsored:false, products:['Handmade ceramics','Studio workshops','Gift sets'], description:'A sample craft studio profile for locally made ceramics and hands-on classes.' },
  { id:'weekend', name:'Tsalka Weekend Co.', town:'Tsalka', category:'Services', image:'tsalka', sponsored:false, products:['Guided walks','Group itineraries','Outdoor workshops'], description:'A sample tourism profile that demonstrates how a guide could promote regional itineraries.' },
  { id:'pantry', name:'Rustavi Pantry', town:'Rustavi', category:'Food & Drink', image:'market', sponsored:true, products:['Pantry boxes','Seasonal preserves','Market stalls'], description:'A sponsored sample profile for a pantry products producer.' },
];

export const communityItems = [
  { id:'c1', category:'Events', kind:'Community event', day:20, month:5, year:2026, time:'10:00–14:00', town:'Marneuli', title:'Saturday growers’ market', description:'A sample gathering for seasonal produce, seed swaps and conversations with local growers.', location:'Central market area' },
  { id:'c2', category:'Events', kind:'Community event', day:21, month:5, year:2026, time:'11:00–13:00', town:'Dmanisi', title:'Dmanisi heritage walk', description:'A sample guided walk exploring the landscape around the Dmanisi archaeological site.', location:'Dmanisi heritage district' },
  { id:'c3', category:'Announcements', kind:'Official notice · Sample', day:23, month:5, year:2026, time:'09:00', town:'Gardabani', title:'Public consultation notice', description:'An illustrative template for a municipality-issued consultation notice. This event is fictional.', location:'Municipal meeting room' },
  { id:'c4', category:'Jobs', kind:'Job listing', day:24, month:5, year:2026, time:'Applications due', town:'Rustavi', title:'Video production assistant', description:'A fictional media role covering field production and editing support for regional programmes.', location:'Production office' },
  { id:'c5', category:'Agriculture', kind:'Market bulletin · Sample', day:25, month:5, year:2026, time:'Weekly update', town:'Bolnisi', title:'Seasonal produce bulletin', description:'A sample market bulletin tracking availability of tomatoes, herbs and stone fruit with no live price data.', location:'Regional produce desk' },
  { id:'c6', category:'Events', kind:'Sponsored · Sample', day:27, month:5, year:2026, time:'14:00–16:00', town:'Tetritsqaro', title:'Open studio ceramics workshop', description:'A fictional workshop illustrating how promoted community events are displayed.', location:'Khrami Clay Studio (sample)' },
];
export type CommunityItem = typeof communityItems[number];

export const packages = [
  { name:'Directory Plus', price:90, description:'Featured business profile, product catalogue and directory placement.' },
  { name:'Sponsored Story', price:280, description:'Disclosed partner feature, homepage placement and sample performance report.' },
  { name:'Broadcast + Digital', price:590, description:'Broadcast sponsorship slate, directory feature and a digital campaign.' },
];
