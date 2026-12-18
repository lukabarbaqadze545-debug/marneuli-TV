'use client';

import { useCopy } from './ui';

import { ArrowUpRight, BarChart3, CalendarClock, Clapperboard, Globe2, Map, Maximize, Minimize, Radio, Rows3, Tv, Users } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { languageLabels, languages, locale, stories, type Lang } from '@/lib/data';
import { copy } from '@/lib/copy';
import { dateLabel, demoEditionDate } from '@/lib/dates';
import { StudioChart } from './charts';
import { StudioMap } from './map-loader';
import { Image, useLanguage } from './ui';

const scenes = [
  {id:'bulletin',title:'Regional bulletin',detail:'Opening shot & headline',icon:Tv},
  {id:'map',title:'Coverage map',detail:'Interactive news markers',icon:Map},
  {id:'projects',title:'Project timeline',detail:'Infrastructure milestones',icon:CalendarClock},
  {id:'economy',title:'Economic indicators',detail:'Sample sector activity',icon:BarChart3},
  {id:'demographics',title:'Demographic profile',detail:'Sample age distribution',icon:Users},
] as const;
type Scene = typeof scenes[number]['id'];
const headlines = {
  bulletin:['Kvemo Kartli in focus','ქვემო ქართლი ყურადღების ცენტრში','Kvemo Kartli diqqət mərkəzində','Квемо-Картли в фокусе'],
  map:['Stories across Kvemo Kartli','ამბები ქვემო ქართლიდან','Kvemo Kartli üzrə xəbərlər','Новости Квемо-Картли'],
  projects:['Infrastructure project tracker','ინფრასტრუქტურული პროექტები','İnfrastruktur layihələri','Инфраструктурные проекты'],
  economy:['Regional economic indicators','რეგიონის ეკონომიკური მაჩვენებლები','Regional iqtisadi göstəricilər','Экономика региона'],
  demographics:['Regional demographic profile','რეგიონის დემოგრაფიული პროფილი','Regional demoqrafik profil','Демография региона'],
} as const;
export function Studio() {
  const tx = useCopy();
  const [scene,setScene] = useState<Scene>('bulletin');
  const uiLanguage = useLanguage();
  const [graphicsLanguage,setLang] = useState<Lang>();
  const lang = graphicsLanguage ?? uiLanguage;
  const gfx = (value: string) => copy(value, lang);
  const [lower,setLower] = useState(true);
  const [full,setFull] = useState(false);
  const [theater,setTheater] = useState(false);
  const [marker,setMarker] = useState('imiri-bridge');
  const [project,setProject] = useState('imiri-bridge');
  const stage = useRef<HTMLDivElement>(null);
  const headline = headlines[scene][languages.indexOf(lang)];
  const markerStory = stories.find(s=>s.id===marker);
  const projectStory = stories.find(s=>s.id===project)!;
  useEffect(()=>{
    const handle = () => setFull(document.fullscreenElement===stage.current);
    document.addEventListener('fullscreenchange',handle);
    return ()=>document.removeEventListener('fullscreenchange',handle);
  },[]);
  useEffect(()=>{
    const handle = (e:KeyboardEvent) => { if(e.key==='Escape') setTheater(false); };
    document.addEventListener('keydown',handle);
    return ()=>document.removeEventListener('keydown',handle);
  },[]);
  async function toggleFullscreen() {
    if(theater) {setTheater(false);return;}
    if(document.fullscreenElement) {await document.exitFullscreen();return;}
    try { if (!stage.current?.requestFullscreen) throw new Error(); await stage.current.requestFullscreen(); }
    catch { setTheater(true); }
  }
  return <div className="studio-page"><div className="wrap studio-wrap">
    <div className="studio-title"><div><div className="eyebrow"><Radio size={17}/> {tx("REGION NEWS TELEVISION")}</div><h1>{tx("Broadcast studio")}</h1><p>{tx("Prepare multilingual graphics and regional visuals for on-air presentation.")}</p></div><button className="button studio-button" onClick={toggleFullscreen}><Maximize size={19}/> {tx("Present fullscreen")}</button></div>
    <div className="studio-layout">
      <div className="studio-monitor"><div className="monitor-bar"><span><span className="teal-dot"/> {tx("PROGRAM PREVIEW")}</span><span>16:9 <i/> 1920 × 1080</span></div>
        <div ref={stage} lang={lang} className={`broadcast-stage ${theater?'theater':''}`}><div className={`broadcast-content scene-${scene}`}>
          {scene==='bulletin' && <Image name="bolnisi" className="broadcast-photo" alt={gfx("Landscape in Bolnisi Municipality, Kvemo Kartli")}/>}
          {scene==='map' && <StudioMap items={stories} selected={marker} onSelect={setMarker} studio language={lang}/>}
          {scene==='projects' && <div className="broadcast-data"><span className="broadcast-small">{gfx("DEMO INFRASTRUCTURE SEQUENCE")}</span><h2>{locale(projectStory.title,lang)}</h2><div className="broadcast-timeline">{[['01','May 2026','Survey'],['02','June 2026','Works phase'],['03','September 2026','Review']].map(([n,date,title])=><div key={n}><b>{n}</b><strong>{gfx(title)}</strong><span>{gfx(date)}</span></div>)}</div></div>}
          {(scene==='economy'||scene==='demographics')&&<div className="broadcast-data chart-data"><span className="broadcast-small">{gfx("ILLUSTRATIVE DATASET ·")} {gfx(scene==='economy'?'SAMPLE INDEX':'SAMPLE PERCENTAGES')}</span><h2>{headline}</h2><StudioChart mode={scene} language={lang}/></div>}
          <div className="on-air-top"><span className="tv-wordmark"><b>REGION</b> NEWS</span><span className="on-air"><span/> {gfx("DEMO BROADCAST")}</span></div>
          {scene==='bulletin'&&<div className="image-place"><span/> {gfx("KVEMO KARTLI, GEORGIA")}</div>}
          {lower&&<div className={`lower-third ${scene==='map'?'map-third':''}`}><div className="lower-label">{locale(['REGIONAL BULLETIN','რეგიონული გამოშვება','REGİONAL BURAXILIŞ','РЕГИОНАЛЬНЫЙ ВЫПУСК'],lang)}</div><div className="lower-headline">{scene==='map' && markerStory ? locale(markerStory.title,lang) : headline}</div><div className="lower-strip"><span>REGION 360</span><span>{gfx(scene==='map'&&markerStory?markerStory.place:'KVEMO KARTLI')} <i/> <time dateTime={demoEditionDate}>{dateLabel(lang, new Date(demoEditionDate), "long")}</time></span></div></div>}
          {(full||theater)&&<button className="stage-exit" aria-label={tx("Exit fullscreen")} onClick={toggleFullscreen}><Minimize size={20}/></button>}
        </div></div>
        <div className="monitor-footer"><span><Radio size={15}/> {tx(scenes.find(s=>s.id===scene)!.title)}</span><span>{tx("DEMO OUTPUT")} <button className="icon-btn" aria-label={tx("Fullscreen monitor")} onClick={toggleFullscreen}><Maximize size={17}/></button></span></div>
      </div>
      <aside className="studio-controls"><div className="studio-control-head"><div><div className="eyebrow">{tx("PRODUCTION")}</div><h2>{tx("Scene rundown")}</h2></div><Clapperboard size={21}/></div>
        {scenes.map(({id,title,detail,icon:Icon},index)=><button key={id} aria-pressed={id===scene} className={`scene-option ${id===scene?'active':''}`} onClick={()=>setScene(id)}><span className="scene-icon"><Icon size={19}/></span><span><strong>{tx(title)}</strong><small>{tx(detail)}</small></span><span className="scene-num">0{index+1}</span></button>)}
        <div className="studio-settings"><label><Globe2 size={17}/> {tx("Graphics language")}<select aria-label={tx("Graphics language")} value={graphicsLanguage ?? "site"} onChange={e=>setLang(e.target.value === "site" ? undefined : e.target.value as Lang)}><option value="site">{tx("Follow site language")}</option>{languages.map(l=><option key={l} value={l}>{languageLabels[l]}</option>)}</select></label>
          <button className="lower-toggle" aria-pressed={lower} onClick={()=>setLower(!lower)}><Rows3 size={17}/> {tx("Lower third")} <span className={lower?'switch on':'switch'}><i/></span></button>
          {scene==='projects'&&<label><CalendarClock size={17}/> {tx("Demo project")}<select aria-label={tx("Demo project")} value={project} onChange={e=>setProject(e.target.value)}><option value="imiri-bridge">{tx("Imiri bridge")}</option><option value="gardabani-irrigation">{tx("Gardabani irrigation")}</option></select></label>}
        </div>
      </aside>
    </div>
    <div className="studio-footnote"><span><span className="teal-dot"/> {tx("Region 360 production demo")}</span><span>{tx("Sample graphics and programme elements")} <ArrowUpRight size={14}/></span></div>
  </div></div>;
}
