import { stories, type Lang } from './data';
import { read } from './storage';

export const mediaClips = stories.filter(story => story.video).map(story => ({
  ...story, duration: story.id === 'khrami-valley' ? 11 : 10,
}));
export const mediaStorage = 'r360-media-studio-v1';
export type SubtitleLang = Exclude<Lang, 'en'>;
export type Cue = { id: string; start: number; end: number; text: Record<Lang, string> };
export type MediaStage = 'Draft' | 'In review' | 'Approved' | 'Published';
export type MediaEdit = { cues: Cue[]; stage: MediaStage; from: number; to: number; vertical: boolean; published?: Cue[] };
export type MediaLibrary = Record<string, MediaEdit>;

export const subtitleLanguages: SubtitleLang[] = ['ka', 'az', 'ru'];
export const mediaStages: Record<MediaStage, MediaStage[]> = {
  Draft: ['In review'], 'In review': ['Draft', 'Approved'], Approved: ['Draft', 'Published'], Published: ['Draft'],
};

export function samples(id: string): Cue[] {
  if (id === 'khrami-valley') return [
    { id: 'valley-1', start: 0, end: 3.4, text: { en: 'The Khrami River runs through Kvemo Kartli.', ka: 'მდინარე ხრამი ქვემო ქართლში მიედინება.', az: 'Xram çayı Kvemo Kartlidən keçir.', ru: 'Река Храми протекает через Квемо-Картли.' } },
    { id: 'valley-2', start: 3.4, end: 7.3, text: { en: 'The valley opens between steep, forested slopes.', ka: 'ხეობა ციცაბო, ტყიან ფერდობებს შორის იშლება.', az: 'Vadi dik, meşəli yamaclar arasında açılır.', ru: 'Долина раскрывается между крутыми лесистыми склонами.' } },
    { id: 'valley-3', start: 7.3, end: 11, text: { en: 'A regional landscape from the Region News archive.', ka: 'რეგიონის პეიზაჟი Region News-ის სადემონსტრაციო არქივიდან.', az: 'Region News demo arxivindən regional mənzərə.', ru: 'Пейзаж региона из демонстрационного архива Region News.' } },
  ];
  return [
    { id: 'dmanisi-1', start: 0, end: 4.6, text: { en: 'A view of the fortress at Dmanisi.', ka: 'დმანისის ციხის ხედი.', az: 'Dmanisi qalasının mənzərəsi.', ru: 'Вид на крепость Дманиси.' } },
    { id: 'dmanisi-2', start: 4.6, end: 10, text: { en: 'The stone walls look out across the surrounding hills.', ka: 'ქვის კედლებიდან მიმდებარე ბორცვები ჩანს.', az: 'Daş divarlardan ətraf təpələr görünür.', ru: 'Со стен крепости видны окружающие холмы.' } },
  ];
}

export function initialMedia(): MediaLibrary {
  return Object.fromEntries(mediaClips.map(clip => [
    clip.id, { cues: samples(clip.id), stage: 'Draft', from: 0, to: clip.duration, vertical: false },
  ]));
}

export function loadMedia(): MediaLibrary {
  return read(mediaStorage, initialMedia());
}

export function timestamp(seconds: number, separator = '.') {
  const milliseconds = Math.round(seconds * 1000);
  const pad = (number: number, places = 2) => String(number).padStart(places, '0');
  return `${pad(Math.floor(milliseconds / 3600000))}:${pad(Math.floor(milliseconds / 60000) % 60)}:${pad(Math.floor(milliseconds / 1000) % 60)}${separator}${pad(milliseconds % 1000, 3)}`;
}

export function subtitleFile(cues: Cue[], language: Lang, format: 'srt' | 'vtt') {
  const separator = format === 'vtt' ? '.' : ',';
  const blocks = cues.filter(cue => cue.text[language].trim()).map((cue, index) => {
    const text = cue.text[language].trim().replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replace(/\n{2,}/g, '\n');
    return `${index + 1}\n${timestamp(cue.start, separator)} --> ${timestamp(cue.end, separator)}\n${format === 'vtt' ? text : cue.text[language].trim().replace(/\n{2,}/g, '\n')}`;
  });
  return (format === 'vtt' ? 'WEBVTT\n\n' : '') + blocks.join('\n\n') + '\n';
}
