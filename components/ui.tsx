'use client';

import { ArrowRight, ChevronDown, CircleHelp, Globe2, Menu, Radio, Search, X } from 'lucide-react';
import Link from 'next/link';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { languageLabels, languages, locale, nav, type Lang, type Localized } from '@/lib/data';

const LanguageContext = createContext<Lang>('en');
export const useLanguage = () => useContext(LanguageContext);
export const useText = () => {
  const language = useLanguage();
  return (s: Localized) => locale(s, language);
};

export function Brand({ light = false }: { light?: boolean }) {
  return <Link href="/" className={`brand ${light ? 'light' : ''}`} aria-label="Region 360 home">
    <span className="brand-icon"><span></span><span></span><span></span></span>
    <span>REGION<span className="brand-number">360</span></span>
  </Link>;
}

export function Shell({ path, children }: { path: string; children: ReactNode }) {
  const [language, setLanguage] = useState<Lang>('en');
  const [mobile, setMobile] = useState(false);
  const [search, setSearch] = useState(false);
  useEffect(() => {
    const stored = localStorage.getItem('r360-language') as Lang;
    if (languages.includes(stored)) {
      setLanguage(stored);
      document.documentElement.lang = stored;
    }
  }, []);
  const t = (s: Localized) => locale(s, language);
  return <LanguageContext.Provider value={language}>
    <div className="utility"><div className="wrap utility-inner">
      <span><span className="utility-dot"></span>{t(['REGION NEWS · KVEMO KARTLI, GEORGIA','REGION NEWS · ქვემო ქართლი, საქართველო','REGION NEWS · Kvemo Kartli, Gürcüstan','REGION NEWS · Квемо-Картли, Грузия'])}</span>
      <span className="utility-right"><Link className="utility-desk" href="/dashboard">{t(['Editorial desk','რედაქცია','Redaksiya','Редакция'])}</Link><CircleHelp size={13}/>{t(['Unofficial concept · Demo data','არაოფიციალური კონცეფცია · დემო','Qeyri-rəsmi konsepsiya · Demo','Неофициальный концепт · Демо'])}</span>
    </div></div>
    <header className="site-header"><div className="wrap header-inner">
      <Brand/>
      <nav aria-label="Primary" className={mobile ? 'nav open' : 'nav'}>{nav.map(item => <Link key={item.path} href={item.path} aria-current={path === item.path ? 'page' : undefined} onClick={() => setMobile(false)}>{t(item.label)}</Link>)}</nav>
      <div className="header-actions">
        <button className="icon-btn search-launch" aria-label={t(['Search','ძებნა','Axtarış','Поиск'])} onClick={() => setSearch(true)}><Search size={20}/></button>
        <label className="language"><Globe2 size={17}/><select aria-label="Language" value={language} onChange={e => {
          const value = e.target.value as Lang;
          setLanguage(value);
          localStorage.setItem('r360-language',value);
          document.documentElement.lang = value;
        }}>{languages.map(l => <option key={l} value={l}>{languageLabels[l]}</option>)}</select><ChevronDown size={12}/></label>
        <Link className="button live-button" href="/live"><Radio size={17}/><span>{t(['Live TV','პირდაპირი ეთერი','Canlı TV','Прямой эфир'])}</span></Link>
        <button className="icon-btn mobile-menu" aria-label="Toggle navigation" onClick={() => setMobile(!mobile)}>{mobile ? <X/> : <Menu/>}</button>
      </div>
    </div></header>
    <main>{children}</main>
    <footer><div className="wrap footer-inner"><div><Brand/><p>Unofficial digital product concept for Region News (formerly Marneuli TV).</p></div><div className="footer-links"><Link href="/archive">Video archive <ArrowRight size={14}/></Link><Link href="/dashboard">Editorial dashboard <ArrowRight size={14}/></Link></div></div></footer>
    {search && <Modal title={t(['Search regional coverage','ძიება რეგიონულ ამბებში','Regional xəbərlərdə axtarış','Поиск по новостям региона'])} close={() => setSearch(false)}>
      <form className="search-modal" action="/search"><label htmlFor="site-query">{t(['Search by topic, story or place','ძებნა თემით ან ადგილით','Mövzu və ya yer üzrə axtar','Поиск по теме или месту'])}</label>
        <input id="site-query" name="q" autoFocus required placeholder="e.g. Marneuli"/><button className="button"><Search size={17}/>{t(['Search','ძებნა','Axtar','Найти'])}</button>
      </form>
    </Modal>}
  </LanguageContext.Provider>;
}

export function Modal({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { dialog.current?.showModal(); }, []);
  return <dialog ref={dialog} className="dialog" onCancel={close} onClick={e => { if (e.target === e.currentTarget) close(); }}>
    <div className="dialog-inner"><div className="dialog-head"><h2>{title}</h2><button className="icon-btn" aria-label="Close" onClick={close}><X size={21}/></button></div>{children}</div>
  </dialog>;
}

export function PageTitle({ eyebrow, title, description, actions }: { eyebrow: ReactNode; title: string; description: string; actions?: ReactNode }) {
  return <div className="page-title"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{actions && <div className="page-actions">{actions}</div>}</div>;
}

export function Image({ name, alt = '', className = '' }: { name: string; alt?: string; className?: string }) {
  return <img src={`/media/${name}.webp`} alt={alt} className={className} />;
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="empty">{children}</div>;
}

export function DemoNotice({ children }: { children?: ReactNode }) {
  return <div className="demo-notice"><CircleHelp size={16}/><span>{children ?? 'Demonstration data for the Region 360 concept.'}</span></div>;
}
