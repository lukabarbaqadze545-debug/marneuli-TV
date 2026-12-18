'use client';

import { useCopy } from './ui';

import { ArrowDown, ArrowRight, CalendarDays, Clapperboard, MapPin, Play, Radio, Search, Video } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { categories, locale, places, stories, type Category, type Story } from '@/lib/data';
import { Empty, Image, PageTitle, useLanguage, useText } from './ui';
import { dateLabel, demoEditionDate } from '@/lib/dates';
import { publicStories } from '@/lib/storage';
import { loadMedia, subtitleFile, subtitleLanguages } from '@/lib/media';
import { languageLabels, type Lang } from '@/lib/data';

export function StoryCard({ item }: { item: Story }) {
  const tx = useCopy();
  const t = useText();
  return <Link href={`/article/${item.id}`} className="story-card">
    <div className="story-picture"><Image name={item.image} alt=""/>{item.video && <span className="play-chip"><Play size={14} fill="currentColor"/> {tx("VIDEO")}</span>}</div>
    <div className="story-body"><div className="article-kicker">{t(categories[item.category])} <span/> {t(places[item.town])}</div><h3>{t(item.title)}</h3><div className="story-bottom"><p>{t(item.summary)}</p><ArrowRight size={17}/></div></div>
  </Link>;
}

export function News() {
  const tx = useCopy();
  const t = useText();
  const [category, setCategory] = useState<Category | ''>('');
  const [showAll, setShowAll] = useState(false);
  const [updates, setUpdates] = useState<Story[]>([]);
  const language = useLanguage();
  useEffect(() => setUpdates(publicStories()), []);
  const edition = stories.map(story => updates.find(item => item.id === story.id) ?? story);
  const feature = edition[0];
  const additional = updates.filter(item => !stories.some(story => story.id === item.id));
  const listing = (category ? [...additional, ...edition].filter(s => s.category === category) : [...additional, ...edition.slice(1)]).slice(0,showAll ? undefined : 4);
  return <div className="wrap news-page">
    <div className="news-heading">
      <div><div className="eyebrow"><span className="short-rule"/>{t(['THE REGIONAL EDITION','რეგიონული გამოცემა','REGİONAL BURAXILIŞ','РЕГИОНАЛЬНЫЙ ВЫПУСК'])}</div>
        <h1>{t(['The region, in focus.','რეგიონი ყურადღების ცენტრში.','Region diqqət mərkəzində.','Регион в фокусе.'])}</h1></div>
      <div className="edition-date"><CalendarDays size={18}/><strong>{tx('Demo edition')}</strong><time dateTime={demoEditionDate}>{dateLabel(language, new Date(demoEditionDate), 'edition')}</time></div>
    </div>
    <div className="news-lead">
      <Link className="hero-story" href={`/article/${feature.id}`}>
        <div className="lead-photo"><Image name={feature.image} alt={tx("The Khrami River valley in Kvemo Kartli")}/><span>{tx("KVEMO KARTLI, GEORGIA")}</span></div>
        <div className="hero-content"><span className="hero-kicker">{t(['REGIONAL SPOTLIGHT','რეგიონის ფოკუსი','REGİONUN GÜNDƏMİ','КРУПНЫМ ПЛАНОМ'])}</span>
          <div className="hero-place"><MapPin size={14}/>{t(places[feature.town])} · {t(categories.Culture)}</div>
          <h2>{t(feature.title)}</h2><p>{t(feature.summary)}</p>
          <span className="hero-cta">{t(['Read the story','წაიკითხეთ სტატია','Məqaləni oxu','Читать материал'])}<ArrowRight size={17}/></span>
        </div>
      </Link>
      <aside className="latest"><div className="latest-head"><div><div className="eyebrow"><span className="teal-dot"/>{t(['NEWS DESK','რედაქცია','XƏBƏR MASASI','РЕДАКЦИЯ'])}</div><h2>{t(['Latest updates','ბოლო ამბები','Son xəbərlər','Последние новости'])}</h2></div></div>
        <div className="feed">{edition.slice(1,5).map(item => <Link key={item.id} href={`/article/${item.id}`} className="feed-item"><time>{item.time}</time><div><span className="feed-cat">{t(categories[item.category])} · {t(places[item.town])}</span><h3>{t(item.title)}</h3></div><ArrowRight size={15}/></Link>)}</div>
        <Link className="latest-link" href="/search">{t(['Browse all news','ყველა სიახლე','Bütün xəbərlər','Все новости'])}<ArrowRight size={16}/></Link>
      </aside>
    </div>
    <div className="section-heading" id="latest"><div><div className="eyebrow"><span className="short-rule"/>{t(['ACROSS KVEMO KARTLI','ქვემო ქართლში','KVEMO KARTLİ BOYU','ПО ВСЕМУ КВЕМО-КАРТЛИ'])}</div><h2>{t(['Around the region','რეგიონის ამბები','Region üzrə','По региону'])}</h2></div>
      <div className="pills" aria-label={tx("News categories")}><button className={category === '' ? 'selected' : ''} onClick={() => setCategory('')}>{t(['All stories','ყველა ამბავი','Bütün xəbərlər','Все материалы'])}</button>{(['Infrastructure','Culture','Agriculture','Community','Events'] as const).map(c => <button key={c} className={category === c ? 'selected' : ''} onClick={() => setCategory(c)}>{t(categories[c])}</button>)}</div>
    </div>
    <div className="story-grid">{listing.map(item => <StoryCard key={item.id} item={item}/>)}</div>
    {!category && <div className="center-action"><button className="button secondary" onClick={() => setShowAll(!showAll)}>{showAll ? t(['Show fewer stories','ნაკლები სტატია','Daha az göstər','Показать меньше']) : t(['More stories','მეტი ამბავი','Daha çox xəbər','Больше материалов'])}<ArrowDown size={16}/></button></div>}
    <div className="news-promo"><div><Clapperboard size={25}/><h2>{t(['Region News on video','Region News-ის ვიდეოები','Region News videoları','Видео Region News'])}</h2></div><Link className="button secondary" href="/archive">{t(['Open video archive','ვიდეოარქივი','Video arxivi','Открыть видеоархив'])}<ArrowRight size={17}/></Link></div>
  </div>;
}

export function SearchNews() {
  const tx = useCopy();
  const t = useText();
  const language = useLanguage();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [extra,setExtra] = useState<Story[]>([]);
  useEffect(() => { setQuery(new URLSearchParams(location.search).get('q') ?? ''); setExtra(publicStories()); }, []);
  const filtered = [...extra,...stories.filter(item => !extra.some(local => local.id === item.id))].filter(s => (!category || s.category === category) && [s.place,s.town,...s.title,locale(s.summary,language)].join(' ').toLowerCase().includes(query.toLowerCase().trim()));
  return <div className="wrap standard-page"><PageTitle eyebrow={tx("NEWS DESK")} title={t(['Search regional news','რეგიონის ამბების ძებნა','Regional xəbərləri axtar','Поиск новостей региона'])} description={t(['Browse the demonstration newsroom archive.','დაათვალიერეთ რედაქციის დემოარქივი.','Demo xəbər arxivinə baxın.','Изучите демонстрационный архив редакции.'])}/>
    <div className="filterbar"><label className="input-icon"><Search size={18}/><input aria-label={tx("Search stories")} value={query} onChange={e=>setQuery(e.target.value)} placeholder={t(['Search stories…','სტატიების ძებნა…','Xəbərləri axtar…','Поиск материалов…'])}/></label>
      <select aria-label={tx("Filter by category")} value={category} onChange={e=>setCategory(e.target.value)}><option value="">{t(['All categories','ყველა კატეგორია','Bütün kateqoriyalar','Все категории'])}</option>{Object.entries(categories).map(([key,label])=><option key={key} value={key}>{t(label)}</option>)}</select></div>
    <div className="story-grid">{filtered.map(item=><StoryCard key={item.id} item={item}/>)}</div>{!filtered.length && <Empty>{t(['No matching stories.','შესაბამისი სტატიები ვერ მოიძებნა.','Uyğun xəbər tapılmadı.','Подходящих материалов нет.'])}</Empty>}
  </div>;
}

export function Article({ id }: { id: string }) {
  const tx = useCopy();
  const [local,setLocal] = useState<Story[]>([]);
  useEffect(() => setLocal(publicStories()), []);
  const t = useText();
  const language = useLanguage();
  const story = [...local, ...stories].find(s=>s.id === id);
  if (!story) return <div className="wrap standard-page"><Empty>{tx("Story unavailable.")} <Link href="/">{tx("Back to news")}</Link></Empty></div>;
  const caption = t(['Demonstration editorial content','სარედაქციო მასალის დემო','Demo redaksiya materialı','Демонстрационный редакционный материал']);
  return <article className="wrap article-page">
    <Link href="/" className="text-link">← {t(['Regional news','რეგიონის ამბები','Regional xəbərlər','Новости региона'])}</Link>
    <PageTitle eyebrow={<><span className="short-rule"/>{t(categories[story.category])} · {t(places[story.town])}</>} title={t(story.title)} description={t(story.summary)}/>
    <div className="article-meta"><span>{caption}</span><span>{dateLabel(language, new Date(story.date), 'long')}</span></div>
    <Image className="article-photo" name={story.image} alt={tx(story.place)}/>
    <div className="article-copy"><p>{t(story.summary)}</p><p>{stories.some(item => item.id === story.id) && t(['This sample shows how the regional newsroom can pair local photography and a location on the map with multilingual reporting. The image depicts a real place and is used for illustration.','ეს ნიმუში აჩვენებს, როგორ შეიძლება ადგილობრივი ფოტოების, რუკის და მრავალენოვანი რეპორტაჟის გაერთიანება. ფოტო რეალურ ადგილს ასახავს.','Bu nümunə yerli fotoşəkli, xəritəni və çoxdilli reportajı birləşdirir. Foto real məkanı göstərir.','Пример сочетает местную фотографию, точку на карте и многоязычный материал. На снимке реальное место.'])}</p>
    {stories.some(item => item.id === story.id) && <Link className="button secondary" href={`/map?story=${story.id}`}><MapPin size={17}/>{t(['View on regional map','რეგიონის რუკაზე ნახვა','Regional xəritədə bax','Показать на карте'])}</Link>}</div>
  </article>;
}

const archiveVideos = stories.filter(story => story.video);

export function Watch({ live }: { live?: boolean }) {
  const tx = useCopy();
  const [current, setCurrent] = useState(archiveVideos[0]);
  const [failedVideo, setFailedVideo] = useState<string>();
  const t = useText();
  const language = useLanguage();
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get('video');
    const matching = archiveVideos.find(video => video.id === requested);
    if (!live && matching) setCurrent(matching);
  }, [live]);
  const [tracks, setTracks] = useState<{ language: Lang; url: string }[]>([]);
  useEffect(() => {
    const cues = loadMedia()[current.id]?.published;
    const ready = !live && cues ? subtitleLanguages.filter(language => cues.some(cue => cue.text[language].trim())).map(language => ({
      language, url: URL.createObjectURL(new Blob([subtitleFile(cues, language, 'vtt')], {type:'text/vtt'})),
    })) : [];
    setTracks(ready);
    return () => ready.forEach(track => URL.revokeObjectURL(track.url));
  }, [current.id,live]);
  return <div className="wrap standard-page">
    <PageTitle eyebrow={<><Radio size={16}/> {tx("REGION NEWS TELEVISION")}</>} title={live ? t(['Watch Region News','უყურეთ Region News-ს','Region News-a baxın','Смотрите Region News']) : t(['Video archive','ვიდეოარქივი','Video arxivi','Видеоархив'])} description={t(['Play sample programmes from the Region 360 demonstration reel.','ნახეთ Region 360-ის დემო-გადაცემები.','Region 360 demo proqramlarına baxın.','Смотрите демонстрационные программы Region 360.'])} actions={<Link className="button secondary" href={live ? '/archive' : '/live'}><Video size={17}/>{live ? t(['Video archive','ვიდეოარქივი','Video arxivi','Видеоархив']) : t(['Live TV','პირდაპირი ეთერი','Canlı TV','Прямой эфир'])}</Link>}/>
    <div className="watch-grid"><div><div className="video-shell"><span className="video-label">{tx(live ? 'SIMULATED LIVE · DEMO' : 'ARCHIVE · DEMO')}</span><video key={current.id} onError={() => setFailedVideo(current.id)} aria-label={t(current.title)} controls loop={live} playsInline preload="metadata" poster={`/media/${current.image}.webp`} src={`/media/${current.id}.mp4`}>
      {tracks.map(track => <track key={track.language} kind="subtitles" srcLang={track.language} label={languageLabels[track.language]} src={track.url} default={track.language === language}/>)}
    </video></div>{failedVideo === current.id && <p className="page-status" role="status">{tx("This video is unavailable. Try another programme.")}</p>}<h2 className="media-title">{t(current.title)}</h2><p>{t(current.summary)}</p>{tracks.length > 0 && <p className="article-kicker">{tx("Reviewed subtitles")}</p>}</div>
    <aside className="panel watch-list"><h2>{t(['Programmes','გადაცემები','Proqramlar','Программы'])}</h2>{archiveVideos.map(s => <button className={s.id === current.id ? 'active' : ''} key={s.id} onClick={()=>setCurrent(s)}><Image name={s.image} alt=""/><span>{t(s.title)}</span><Play size={16}/></button>)}</aside></div>
  </div>;
}
