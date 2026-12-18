import type { Lang } from './data';

export const demoEditionDate = '2026-06-18';
const supportedDateLocales = new Set(Intl.DateTimeFormat.supportedLocalesOf(['en', 'ka', 'az', 'ru']));

const monthNames: Record<Lang, string[]> = {
  en: ['January','February','March','April','May','June','July','August','September','October','November','December'],
  ka: ['იანვარი','თებერვალი','მარტი','აპრილი','მაისი','ივნისი','ივლისი','აგვისტო','სექტემბერი','ოქტომბერი','ნოემბერი','დეკემბერი'],
  az: ['yanvar','fevral','mart','aprel','may','iyun','iyul','avqust','sentyabr','oktyabr','noyabr','dekabr'],
  ru: ['январь','февраль','март','апрель','май','июнь','июль','август','сентябрь','октябрь','ноябрь','декабрь'],
};
const monthGenitiveRu = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
const weekNames: Record<Lang, string[]> = {
  en: ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],
  ka: ['კვირა','ორშაბათი','სამშაბათი','ოთხშაბათი','ხუთშაბათი','პარასკევი','შაბათი'],
  az: ['bazar','bazar ertəsi','çərşənbə axşamı','çərşənbə','cümə axşamı','cümə','şənbə'],
  ru: ['воскресенье','понедельник','вторник','среда','четверг','пятница','суббота'],
};
const shortWeek: Record<Lang, string[]> = {
  en: ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],
  ka: ['კვი','ორშ','სამ','ოთხ','ხუთ','პარ','შაბ'],
  az: ['Baz','B.e.','Ç.a.','Çər','C.a.','Cüm','Şən'],
  ru: ['Вс','Пн','Вт','Ср','Чт','Пт','Сб'],
};
const upperFirst = (value: string, language: Lang) => language === 'ka' ? value : value.slice(0,1).toLocaleUpperCase(language) + value.slice(1);

export const monthLabel = (language: Lang, month: number, year: number) => {
  const date = new Date(Date.UTC(year, month, 1));
  if (supportedDateLocales.has(language)) {
    const formatter = new Intl.DateTimeFormat(language, { month: 'long', year: 'numeric', timeZone: 'UTC' });
    return upperFirst(formatter.format(date), language);
  }
  return `${upperFirst(monthNames[language][month], language)} ${year}`;
};
export const shortMonthLabel = (language: Lang, month: number) => monthNames[language][month].slice(0,3);
export const shortWeekLabel = (language: Lang, day: number) => shortWeek[language][day];

export function dateLabel(language: Lang, date: Date, format: 'edition' | 'long' | 'day' | 'chart') {
  if (supportedDateLocales.has(language)) {
    const options: Intl.DateTimeFormatOptions = { day: 'numeric', month: format === 'chart' ? 'short' : 'long', timeZone: 'UTC' };
    if (format === 'edition' || format === 'long') options.year = 'numeric';
    if (format === 'edition') options.weekday = 'long';
    const formatted = new Intl.DateTimeFormat(language, options).format(date);
    return format === 'edition' ? upperFirst(formatted, language) : formatted;
  }
  const month = date.getUTCMonth();
  const day = date.getUTCDate();
  const year = date.getUTCFullYear();
  const word = language === 'ru' ? monthGenitiveRu[month] : monthNames[language][month];
  if (format === 'chart') return language === 'en' ? `${shortMonthLabel(language, month)} ${day}` : `${day} ${shortMonthLabel(language, month)}`;
  const partial = language === 'en' ? `${word} ${day}` : `${day} ${word}`;
  if (format === 'day') return partial;
  const full = `${partial}${language === 'en' ? ',' : ''} ${year}`;
  return format === 'edition' ? `${upperFirst(weekNames[language][date.getUTCDay()],language)}, ${full}` : full;
}
