'use client';

import { useCopy } from './ui';

import L from 'leaflet';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, CalendarDays, ChevronRight, Layers3, LocateFixed, MapPin, Minus, Plus } from 'lucide-react';
import Link from 'next/link';
import { categories, locale, places, stories, towns, type Category, type Lang, type Localized, type Story } from '@/lib/data';
import { copy } from '@/lib/copy';
import { DemoNotice, Empty, Image, PageTitle, useLanguage, useText } from './ui';

export const mapColors: Record<Category,string> = {
  Infrastructure:'#245cca', Agriculture:'#308775', Culture:'#8257a8', Community:'#15728c', Events:'#d28335',
};

const center: L.LatLngTuple = [41.57,44.48];
const region: L.LatLngBoundsExpression = [[41.18,43.72],[41.91,45.26]];
const projectPaths: Record<string,L.LatLngTuple[]> = {
  'imiri-bridge': [[41.414,44.843],[41.420,44.849],[41.426,44.854],[41.432,44.859],[41.439,44.864]],
  'gardabani-irrigation': [[41.448,45.080],[41.459,45.091],[41.469,45.105],[41.474,45.107]],
};
const areaLabels: [string,L.LatLngTuple][] = [
  ['Tsalka',[41.708,43.997]],['Tetritsqaro',[41.659,44.505]],['Dmanisi',[41.402,44.085]],
  ['Bolnisi',[41.514,44.483]],['Marneuli',[41.355,44.873]],['Gardabani',[41.655,45.037]],['Rustavi',[41.566,45.015]],
];

export function GeoMap({ items, selected, onSelect, projects = true, studio = false, language }:
  { items: Story[]; selected: string; onSelect: (id:string)=>void; projects?: boolean; studio?:boolean; language?:Lang }) {
  const siteLanguage = useLanguage();
  const activeLanguage = language ?? siteLanguage;
  const tx = useCallback((value:string) => copy(value, activeLanguage), [activeLanguage]);
  const host = useRef<HTMLDivElement>(null);
  const instance = useRef<L.Map | null>(null);
  const dataLayer = useRef<L.LayerGroup | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [boundaryError, setBoundaryError] = useState(false);
  const t = useCallback((value:Localized) => locale(value, activeLanguage), [activeLanguage]);

  useEffect(() => {
    if (!host.current) return;
    const map = L.map(host.current, {
      zoomControl:false, attributionControl:false, minZoom:8, maxZoom:13, zoomSnap:.25,
      maxBounds:[[40.55,42.9],[42.7,46.25]], maxBoundsViscosity:.85, scrollWheelZoom:false,
    }).setView(center,9);
    map.fitBounds(region,{padding:[22,22],maxZoom:9.75});
    L.tileLayer('/tiles/{z}/{x}/{y}.png',{
      minNativeZoom:10,maxNativeZoom:10,noWrap:true,bounds:[[40.71,42.89],[42.43,46.06]],
    }).addTo(map);
    const outline = L.geoJSON(undefined,{interactive:false,style:{color:'#437b85',weight:1.3,opacity:.8,fillColor:'#197d8a',fillOpacity:.08,dashArray:'5 3'} }).addTo(map);
    const abort = new AbortController();
    fetch('/municipalities.geojson', { signal: abort.signal })
      .then(response => {
        if (!response.ok) throw new Error('Map boundaries request failed');
        return response.json();
      })
      .then(geo => outline.addData(geo))
      .catch(() => { if (!abort.signal.aborted) setBoundaryError(true); });
    dataLayer.current = L.layerGroup().addTo(map);
    instance.current = map;
    const resize = new ResizeObserver(() => map.invalidateSize());
    resize.observe(host.current);
    setMapReady(true);
    return () => { abort.abort(); resize.disconnect(); map.remove(); instance.current = null; };
  }, []);

  useEffect(() => {
    const layer = dataLayer.current;
    if (!layer || !mapReady) return;
    layer.clearLayers();
    for (const [label, coord] of areaLabels) {
      const icon = L.divIcon({className:'map-area-text',html:tx(label).toLocaleUpperCase(),iconSize:[125,16],iconAnchor:[62,8]});
      L.marker(coord,{icon,interactive:false,keyboard:false,zIndexOffset:-1000}).addTo(layer);
    }
    for (const item of items) {
      const color = mapColors[item.category];
      if (projects && projectPaths[item.id]) {
        L.polyline(projectPaths[item.id], {color,weight:5,opacity:.75,dashArray:'8 6'}).on('click',()=>onSelect(item.id)).addTo(layer);
      }
      const icon = L.divIcon({className:'custom-pin',html:`<div class="pin-core ${selected === item.id ? 'active' : ''}" style="--pin:${color}"><span></span></div>`,iconSize:[36,36],iconAnchor:[18,18]});
      L.marker(item.coords,{icon,alt:t(item.title),title:t(item.title),zIndexOffset:selected === item.id ? 1000 : 0})
        .on('click',()=>onSelect(item.id)).addTo(layer);
    }
  }, [items,selected,onSelect,projects,mapReady,t,tx]);

  return <div className={`geo-frame ${studio ? 'studio-geo' : ''}`}>
    <div ref={host} className="geo-canvas" aria-label={tx("Interactive map of Kvemo Kartli")}/>
    <div className="map-floating"><span className="teal-dot"/> {tx("KVEMO KARTLI")} <span className="map-country"> {tx("/ GEORGIA")}</span></div>
    <div className="map-controls"><button title={tx("Zoom in")} aria-label={tx("Zoom in")} onClick={()=>instance.current?.zoomIn()}><Plus size={19}/></button><button title={tx("Zoom out")} aria-label={tx("Zoom out")} onClick={()=>instance.current?.zoomOut()}><Minus size={19}/></button><button title={tx("Reset map view")} aria-label={tx("Reset map view")} onClick={()=>instance.current?.fitBounds(region,{padding:[22,22],maxZoom:9.75})}><LocateFixed size={18}/></button></div>
    {boundaryError && <p className="page-status map-status" role="status">{tx("Municipality boundaries are temporarily unavailable.")}</p>}
    <div className="map-attribution"><a href="https://www.openstreetmap.org/copyright">{tx("© OpenStreetMap")}</a>{tx(", SRTM ·")} <a href="https://opentopomap.org/about">{tx("© OpenTopoMap (CC BY-SA)")}</a> · <a href="https://www.geoboundaries.org/">{tx("geoBoundaries")}</a></div>
  </div>;
}

export function ProjectTimeline({ story }: { story: Story }) {
  const tx = useCopy();
  if (story.category === 'Infrastructure') return <div className="project-timeline"><h3>{tx("Sample project timeline")}</h3>{[['May 2026','Planning & survey'],['June 2026','Illustrative works phase'],['September 2026','Example review milestone']].map(([date,title],i)=><div key={date}><i className={i === 1 ? 'current' : ''}/><span><strong>{tx(title)}</strong><small>{tx(date)}</small></span></div>)}</div>;
  if (story.category === 'Events') return <div className="event-timeline"><CalendarDays size={18}/><span><strong>{tx("20 June 2026 ·")} {story.time}</strong><small>{tx("Illustrative event schedule")}</small></span></div>;
  return null;
}

export function RegionalMap() {
  const tx = useCopy();
  const [town,setTown] = useState('');
  const [village,setVillage] = useState('');
  const [category,setCategory] = useState('');
  const [active,setActive] = useState('imiri-bridge');
  const [projects,setProjects] = useState(true);
  const t = useText();
  useEffect(() => { const id = new URLSearchParams(location.search).get('story'); if(stories.some(s=>s.id===id)) setActive(id!); },[]);
  const locations = stories.filter(s=>!town || s.town===town);
  const filtered = locations.filter(s=>(!village || s.place===village) && (!category || s.category===category));
  const current = filtered.find(s=>s.id===active) ?? filtered[0];
  return <div className="wrap standard-page map-page"><PageTitle eyebrow={<><MapPin size={16}/> {tx("GEOGRAPHY & COVERAGE")}</>} title={tx("Regional news map")} description={tx("Explore stories, infrastructure projects and events across Kvemo Kartli.")} actions={<span className="outlined-status"><span className="teal-dot"/> {filtered.length} {tx("mapped locations")}</span>}/>
    <div className="filterbar map-filter"><label>{tx("Municipality")}<select aria-label={tx("Municipality")} value={town} onChange={e=>{setTown(e.target.value);setVillage('');}}><option value="">{tx("All")}</option>{towns.map(s=><option key={s} value={s}>{t(places[s])}</option>)}</select></label>
      <label>{tx("Village or locality")}<select aria-label={tx("Village or locality")} value={village} onChange={e=>setVillage(e.target.value)}><option value="">{tx("All")}</option>{locations.map(s=><option key={s.id} value={s.place}>{tx(s.place)}</option>)}</select></label>
      <label>{tx("Coverage")}<select aria-label={tx("Coverage")} value={category} onChange={e=>setCategory(e.target.value)}><option value="">{tx("All categories")}</option>{Object.keys(categories).map(c=><option key={c} value={c}>{tx(c)}</option>)}</select></label>
      <button className={projects ? 'button layer-toggle active' : 'button secondary layer-toggle'} aria-pressed={projects} onClick={()=>setProjects(!projects)}><Layers3 size={17}/> {tx("Project routes")}</button>
    </div>
    <div className="map-layout">
      <div className="map-panel"><GeoMap items={filtered} selected={current?.id ?? ''} onSelect={setActive} projects={projects}/><div className="map-legend">{Object.entries(mapColors).map(([label,color])=><button key={label} aria-pressed={category===label} onClick={()=>setCategory(category===label?'':label)}><i style={{background:color}}/>{tx(label)}</button>)}</div></div>
      <aside className="panel map-detail">
        <div className="panel-title"><div><div className="eyebrow">{tx("MAP DESK")}</div><h2>{tx("Location details")}</h2></div><MapPin size={22}/></div>
        {current ? <><Image name={current.image} className="map-detail-image" alt=""/><div className="map-detail-body"><div className="article-kicker" style={{color:mapColors[current.category]}}>{t(categories[current.category])} <span/> {tx(current.place)}</div><h3>{t(current.title)}</h3><p>{t(current.summary)}</p><ProjectTimeline story={current}/><Link className="text-link" href={`/article/${current.id}`}>{tx("Open full story")} <ArrowRight size={17}/></Link></div></> : <Empty>{tx("No coverage matches these filters.")}</Empty>}
      </aside>
    </div>
    <div className="map-list panel"><div className="panel-title"><h2>{tx("On the map")}</h2><span className="muted">{filtered.length} {tx("results")}</span></div>{filtered.map(s=><button key={s.id} className="map-result" onClick={()=>setActive(s.id)} aria-pressed={current?.id===s.id}><MapPin size={17} color={mapColors[s.category]}/><strong>{t(s.title)}</strong><span>{tx(s.place)}</span><ChevronRight size={17}/></button>)}</div>
    <DemoNotice>{tx("Real geography with historical municipality outlines. Story markers, routes and timelines illustrate sample coverage.")}</DemoNotice>
  </div>;
}
