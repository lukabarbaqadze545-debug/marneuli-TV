'use client';

import { ArrowRight, CalendarDays, ChevronDown, CircleHelp, Globe2, Map, Menu, Newspaper, Radio, Search, Store, X } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { languageLabels, languages, locale, nav, type Lang, type Localized } from '@/lib/data';

import { copy } from '@/lib/copy';

const languageEvent = 'r360-language-change';
const storedLanguage = (): Lang => {
  const value = window.localStorage.getItem('r360-language') as Lang;
  return languages.includes(value) ? value : 'en';
};
const serverLanguage = (): Lang => 'en';
function listenLanguage(callback: () => void) {
  window.addEventListener(languageEvent, callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener(languageEvent, callback);
    window.removeEventListener('storage', callback);
  };
}

export const useLanguage = () => useSyncExternalStore(listenLanguage, storedLanguage, serverLanguage);
export function DocumentLanguage() {
  const language = useLanguage();
  useEffect(() => { document.documentElement.lang = language; }, [language]);
  return null;
}

export const useText = () => {
  const language = useLanguage();
  return useCallback((s: Localized) => locale(s, language), [language]);
};
export const useCopy = () => {
  const language = useLanguage();
  return useCallback((value: string) => copy(value, language), [language]);
};

export function LanguageSwitcher() {
  const language = useLanguage();
  const tx = useCopy();
  return <label className="language"><Globe2 size={17}/><select data-testid="language-switcher" aria-label={tx('Language')} value={language} onChange={e => {
    localStorage.setItem('r360-language', e.target.value);
    window.dispatchEvent(new Event(languageEvent));
  }}>{languages.map(l => <option key={l} value={l} lang={l}>{languageLabels[l]}</option>)}</select><ChevronDown size={12}/></label>;
}

export function Brand({ light = false }: { light?: boolean }) {
  const tx = useCopy();
  return <Link href="/" className={`brand ${light ? 'light' : ''}`} aria-label={tx('Region 360 home')}>
    <span className="brand-icon"><span></span><span></span><span></span></span>
    <span>REGION<span className="brand-number">360</span></span>
  </Link>;
}

export function Shell({ path, children }: { path: string; children: ReactNode }) {
  const [mobile, setMobile] = useState(false);
  const [search, setSearch] = useState(false);
  const [searchError, setSearchError] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const navigation = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!mobile) return;
    navigation.current?.querySelector('a')?.focus({ preventScroll: true });
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setMobile(false); menuButton.current?.focus(); }
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [mobile]);
  const t = useText();
  const tx = useCopy();
  return <>
    <div className="utility"><div className="wrap utility-inner">
      <span><span className="utility-dot"></span><span className="utility-full">{t(['REGION NEWS · KVEMO KARTLI, GEORGIA','REGION NEWS · ქვემო ქართლი, საქართველო','REGION NEWS · Kvemo Kartli, Gürcüstan','REGION NEWS · Квемо-Картли, Грузия'])}</span><span className="utility-mobile">REGION NEWS</span></span>
      <span className="utility-right"><Link className="utility-desk" href="/dashboard">{t(['Editorial desk','რედაქცია','Redaksiya','Редакция'])}</Link><CircleHelp size={13}/><span className="utility-full">{t(['Unofficial concept · Demo data','არაოფიციალური კონცეფცია · დემო','Qeyri-rəsmi konsepsiya · Demo','Неофициальный концепт · Демо'])}</span><span className="utility-mobile">{t(['Demo data','საცდელი მონაცემები','Demo məlumatları','Демоданные'])}</span></span>
    </div></div>
    <header className="site-header"><div className="wrap header-inner">
      <Brand/>
      <nav ref={navigation} id="site-navigation" aria-label={tx("Primary")} className={mobile ? 'nav open' : 'nav'}>{nav.map(item => <Link key={item.path} href={item.path} aria-current={path === item.path ? 'page' : undefined} onClick={() => setMobile(false)}>{t(item.label)}</Link>)}<Link href="/media-studio" aria-current={path === "/media-studio" ? "page" : undefined} onClick={() => setMobile(false)}>{tx("Media Studio")}</Link><Link className="mobile-desk-link" href="/dashboard" onClick={() => setMobile(false)}>{tx("Editorial dashboard")}</Link></nav>
      <div className="header-actions">
        <button className="icon-btn search-launch" aria-label={t(['Search','ძებნა','Axtarış','Поиск'])} onClick={() => { setMobile(false); setSearchError(false); setSearch(true); }}><Search size={20}/></button>
        <button ref={menuButton} className="icon-btn mobile-menu" aria-label={tx("Toggle navigation")} aria-controls="site-navigation" aria-expanded={mobile} onClick={() => setMobile(value => !value)}>{mobile ? <X/> : <Menu/>}</button>
        <div className="header-services">
          <LanguageSwitcher/>
          <Link className="button live-button" href="/live" aria-current={path === '/live' ? 'page' : undefined}><Radio size={17}/><span>{t(['Live TV','პირდაპირი ეთერი','Canlı TV','Прямой эфир'])}</span></Link>
        </div>
      </div>
    </div></header>
    <main>{children}</main>
    <nav className="mobile-dock" aria-label={tx('Mobile navigation')}>
      {nav.slice(0,4).map((item,index) => {
        const Icon = [Newspaper, Map, Store, CalendarDays][index];
        return <Link key={item.path} href={item.path} aria-current={path === item.path ? 'page' : undefined}><Icon size={19}/><span>{t(item.mobileLabel)}</span></Link>;
      })}
      <Link href="/live" aria-current={path === '/live' ? 'page' : undefined}><Radio size={19}/><span>{t(['Live','ეთერი','Canlı','Эфир'])}</span></Link>
    </nav>
    <footer><div className="wrap footer-inner"><div><Brand/><p>{tx('Unofficial digital product concept for Region News (formerly Marneuli TV).')}</p></div><div className="footer-links"><Link href="/archive">{tx('Video archive')} <ArrowRight size={14}/></Link><Link href="/media-studio">{tx('Media Studio')} <ArrowRight size={14}/></Link><Link href="/dashboard">{tx('Editorial dashboard')} <ArrowRight size={14}/></Link></div></div></footer>
    {search && <Modal title={t(['Search regional coverage','ძიება რეგიონულ ამბებში','Regional xəbərlərdə axtarış','Поиск по новостям региона'])} close={() => setSearch(false)}>
      <form className="search-modal" action="/search" onSubmit={event => {
        if (!String(new FormData(event.currentTarget).get('q') ?? '').trim()) {
          event.preventDefault(); setSearchError(true);
        }
      }}><label htmlFor="site-query">{t(['Search by topic, story or place','ძებნა თემით ან ადგილით','Mövzu və ya yer üzrə axtar','Поиск по теме или месту'])}</label>
        <input id="site-query" name="q" autoFocus aria-invalid={searchError} onChange={() => setSearchError(false)} placeholder={tx("e.g. Marneuli")}/>{searchError && <p role="alert">{tx("Enter a search term.")}</p>}<button className="button"><Search size={17}/>{t(['Search','ძებნა','Axtar','Найти'])}</button>
      </form>
    </Modal>}
  </>;
}

export function Modal({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const tx = useCopy();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { dialog.current?.showModal(); }, []);
  return <dialog ref={dialog} className="dialog" aria-label={title} onCancel={close} onClick={e => { if (e.target === e.currentTarget) close(); }}>
    <div className="dialog-inner"><div className="dialog-head"><h2>{title}</h2><button className="icon-btn" aria-label={tx("Close")} onClick={close}><X size={21}/></button></div>{children}</div>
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
  const tx = useCopy();
  return <div className="demo-notice"><CircleHelp size={16}/><span>{children ?? tx('Demonstration data for the Region 360 concept.')}</span></div>;
}
