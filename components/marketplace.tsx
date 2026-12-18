'use client';

import { useCopy } from './ui';

import Link from 'next/link';
import { ArrowRight, BadgeCheck, BriefcaseBusiness, ChevronRight, Handshake, MapPin, Search, Store, TrendingUp } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { businesses, packages, towns } from '@/lib/data';
import { read, seedCampaigns, storage, write, type Campaign } from '@/lib/storage';
import { DemoNotice, Empty, Image, Modal, PageTitle } from './ui';

const businessCategories = ['All businesses','Agriculture','Food & Drink','Craft & Retail','Services'];
const goals = ['Directory discovery','Promote a product','Broadcast sponsorship','Community event promotion'];

export function Marketplace() {
  const tx = useCopy();
  const [category,setCategory] = useState('All businesses');
  const [town,setTown] = useState('');
  const [query,setQuery] = useState('');
  const [profile,setProfile] = useState<typeof businesses[number]>();
  const [inquiry,setInquiry] = useState('');
  const [sent,setSent] = useState(false);
  const filtered = businesses.filter(b=>(category==='All businesses' || b.category===category) && (!town || b.town===town) && [b.name,b.category,b.town,...b.products,tx(b.name),tx(b.category),tx(b.town),...b.products.map(tx)].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  const start = (plan:string) => {setSent(false);setInquiry(plan);};
  function submit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const campaign:Campaign = {id:crypto.randomUUID(),name:'Demo advertiser',plan:String(form.get('plan')),town:String(form.get('town')),goal:String(form.get('goal')),status:'Inquiry'};
    write(storage.campaigns,[campaign,...read(storage.campaigns,seedCampaigns)]);
    setSent(true);
  }
  return <div className="wrap standard-page market-page">
    <PageTitle eyebrow={<><Store size={16}/> {tx("REGIONAL COMMERCE")}</>} title={tx("Local marketplace")} description={tx("Explore the businesses, products and services that connect Kvemo Kartli.")} actions={<button className="button secondary" onClick={()=>start(packages[0].name)}><Handshake size={18}/> {tx("Advertising inquiry")}</button>}/>
    <div className="market-feature">
      <div className="market-banner-copy"><span className="banner-tag"><TrendingUp size={15}/> {tx("PARTNER WITH REGION 360")}</span><h2>{tx("Local business.")}<br/>{tx("Regional reach.")}</h2><p>{tx("Connect your brand with audiences across the region through directory listings, sponsored stories and television placements.")}</p><button className="button white" onClick={()=>document.getElementById('advertising')?.scrollIntoView({behavior:'smooth'})}>{tx("Explore advertising")} <ArrowRight size={17}/></button></div>
      <div className="market-banner-photo"><Image name="market" alt={tx("Colourful produce at an illustrative market stall")}/><span>{tx("Illustrative photography")}</span></div>
    </div>
    <div className="section-heading"><div><div className="eyebrow"><span className="short-rule"/> {tx("THE BUSINESS DIRECTORY")}</div><h2>{tx("Discover local businesses")}</h2></div><span className="outlined-status"><span className="teal-dot"/> {filtered.length} {tx("demo listings")}</span></div>
    <div className="market-filters"><div className="pills">{businessCategories.map(c=><button className={category===c?'selected':''} key={c} onClick={()=>setCategory(c)}>{tx(c)}</button>)}</div><div className="market-search"><label className="input-icon"><Search size={17}/><input aria-label={tx("Search businesses")} placeholder={tx("Search businesses")} value={query} onChange={e=>setQuery(e.target.value)}/></label><select aria-label={tx("Business municipality")} value={town} onChange={e=>setTown(e.target.value)}><option value="">{tx("All municipalities")}</option>{towns.map(t=><option key={t} value={t}>{tx(t)}</option>)}</select></div></div>
    <div className="business-grid">{filtered.map(b=><button className="business-card" key={b.id} onClick={()=>setProfile(b)}><div className="business-image"><Image name={b.image} alt=""/>{b.sponsored && <span className="ad-label"><BadgeCheck size={14}/> {tx("SPONSORED · DEMO")}</span>}</div><div className="business-body"><div className="article-kicker">{tx(b.category)}</div><h3>{tx(b.name)}</h3><div className="business-foot"><span><MapPin size={15}/>{tx(b.town)}</span><span>{tx("View profile")} <ChevronRight size={15}/></span></div></div></button>)}</div>
    {!filtered.length && <Empty>{tx("No businesses match these filters.")}</Empty>}
    <section id="advertising"><div className="section-heading"><div><div className="eyebrow"><span className="short-rule"/> {tx("ADVERTISING")}</div><h2>{tx("Media packages")}</h2></div><Link className="button secondary" href="/advertising">{tx("Advertising workspace")} <ArrowRight size={16}/></Link></div>
    <div className="package-grid">{packages.map((p,i)=><div className="panel package-card" key={p.name}><div className="metric-icon"><BriefcaseBusiness size={22}/></div><h3>{tx(p.name)}</h3><div className="package-price">₾{p.price} <small>{tx(i===0 ? "Sample monthly price" : "Sample package price")}</small></div><p>{tx(p.description)}</p><button className="button secondary" onClick={()=>start(p.name)}>{tx("Start demo inquiry")} <ArrowRight size={16}/></button></div>)}</div>
    <DemoNotice>{tx("Fictional businesses, sample pricing and staged advertising inquiries. Entries stay in this browser.")}</DemoNotice></section>
    {profile && <Modal title={tx(profile.name)} close={()=>setProfile(undefined)}><Image className="dialog-photo" name={profile.image} alt=""/><div className="article-kicker">{tx(profile.category)} · {tx(profile.town)}{profile.sponsored ? ` · ${tx("Sponsored demo")}` : ""}</div><p>{tx(profile.description)}</p><h3>{tx("Products & services")}</h3><ul className="detail-list">{profile.products.map(p=><li key={p}>{tx(p)}</li>)}</ul><DemoNotice>{tx("Sample business profile. Photography is illustrative.")}</DemoNotice></Modal>}
    {inquiry && <Modal title={tx("Advertising inquiry")} close={()=>setInquiry('')}>{sent ? <div className="form-confirm" role="status"><BadgeCheck size={26}/><div><strong>{tx("Demo inquiry saved")}</strong><p>{tx("It is available under Advertising in the editorial dashboard on this browser.")}</p></div></div> : <form className="field-grid" onSubmit={submit}><DemoNotice>{tx("Choose sample options. This form uses a fictional advertiser and has no contact fields.")}</DemoNotice><label>{tx("Package")}<select aria-label={tx("Package")} name="plan" defaultValue={inquiry}>{packages.map(p=><option key={p.name} value={p.name}>{tx(p.name)}</option>)}</select></label><label>{tx("Target municipality")}<select aria-label={tx("Target municipality")} name="town">{towns.map(t=><option key={t} value={t}>{tx(t)}</option>)}</select></label><label>{tx("Campaign goal")}<select aria-label={tx("Campaign goal")} name="goal">{goals.map(g=><option key={g} value={g}>{tx(g)}</option>)}</select></label><button className="button" type="submit">{tx("Save demo inquiry")} <ArrowRight size={17}/></button></form>}</Modal>}
  </div>;
}
