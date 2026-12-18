'use client';

import { ArrowRight, BadgeCheck, BriefcaseBusiness, ChevronRight, Handshake, MapPin, Search, Store, TrendingUp } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { businesses, packages, towns } from '@/lib/data';
import { read, seedCampaigns, storage, write, type Campaign } from '@/lib/storage';
import { DemoNotice, Empty, Image, Modal, PageTitle } from './ui';

const businessCategories = ['All businesses','Agriculture','Food & Drink','Craft & Retail','Services'];
const goals = ['Directory discovery','Promote a product','Broadcast sponsorship','Community event promotion'];

export function Marketplace() {
  const [category,setCategory] = useState('All businesses');
  const [town,setTown] = useState('');
  const [query,setQuery] = useState('');
  const [profile,setProfile] = useState<typeof businesses[number]>();
  const [inquiry,setInquiry] = useState('');
  const [sent,setSent] = useState(false);
  const filtered = businesses.filter(b=>(category==='All businesses' || b.category===category) && (!town || b.town===town) && [b.name,b.category,b.town,...b.products].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  const start = (plan:string) => {setSent(false);setInquiry(plan);};
  function submit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const campaign:Campaign = {id:crypto.randomUUID(),name:'Demo advertiser',plan:String(form.get('plan')),town:String(form.get('town')),goal:String(form.get('goal')),status:'Inquiry'};
    write(storage.campaigns,[campaign,...read(storage.campaigns,seedCampaigns)]);
    setSent(true);
  }
  return <div className="wrap standard-page market-page">
    <PageTitle eyebrow={<><Store size={16}/> REGIONAL COMMERCE</>} title="Local marketplace" description="Explore the businesses, products and services that connect Kvemo Kartli." actions={<button className="button secondary" onClick={()=>start(packages[0].name)}><Handshake size={18}/> Advertising inquiry</button>}/>
    <div className="market-feature">
      <div className="market-banner-copy"><span className="banner-tag"><TrendingUp size={15}/> PARTNER WITH REGION 360</span><h2>Local business.<br/>Regional reach.</h2><p>Connect your brand with audiences across the region through directory listings, sponsored stories and television placements.</p><button className="button white" onClick={()=>document.getElementById('advertising')?.scrollIntoView({behavior:'smooth'})}>Explore advertising <ArrowRight size={17}/></button></div>
      <div className="market-banner-photo"><Image name="market" alt="Colourful produce at an illustrative market stall"/><span>Illustrative photography</span></div>
    </div>
    <div className="section-heading"><div><div className="eyebrow"><span className="short-rule"/> THE BUSINESS DIRECTORY</div><h2>Discover local businesses</h2></div><span className="outlined-status"><span className="teal-dot"/> {filtered.length} demo listings</span></div>
    <div className="market-filters"><div className="pills">{businessCategories.map(c=><button className={category===c?'selected':''} key={c} onClick={()=>setCategory(c)}>{c}</button>)}</div><div className="market-search"><label className="input-icon"><Search size={17}/><input aria-label="Search businesses" placeholder="Search businesses" value={query} onChange={e=>setQuery(e.target.value)}/></label><select aria-label="Business municipality" value={town} onChange={e=>setTown(e.target.value)}><option value="">All municipalities</option>{towns.map(t=><option key={t}>{t}</option>)}</select></div></div>
    <div className="business-grid">{filtered.map(b=><button className="business-card" key={b.id} onClick={()=>setProfile(b)}><div className="business-image"><Image name={b.image}/>{b.sponsored && <span className="ad-label"><BadgeCheck size={14}/> SPONSORED · DEMO</span>}</div><div className="business-body"><div className="article-kicker">{b.category}</div><h3>{b.name}</h3><div className="business-foot"><span><MapPin size={15}/>{b.town}</span><span>View profile <ChevronRight size={15}/></span></div></div></button>)}</div>
    {!filtered.length && <Empty>No businesses match these filters.</Empty>}
    <section id="advertising"><div className="section-heading"><div><div className="eyebrow"><span className="short-rule"/> ADVERTISING</div><h2>Media packages</h2></div></div>
    <div className="package-grid">{packages.map((p,i)=><div className="panel package-card" key={p.name}><div className="metric-icon"><BriefcaseBusiness size={22}/></div><h3>{p.name}</h3><div className="package-price">₾{p.price} <small>illustrative {i===0?'monthly':'package'} price</small></div><p>{p.description}</p><button className="button secondary" onClick={()=>start(p.name)}>Start demo inquiry <ArrowRight size={16}/></button></div>)}</div>
    <DemoNotice>Fictional businesses, sample pricing and staged advertising inquiries. Entries stay in this browser.</DemoNotice></section>
    {profile && <Modal title={profile.name} close={()=>setProfile(undefined)}><Image className="dialog-photo" name={profile.image}/><div className="article-kicker">{profile.category} · {profile.town}{profile.sponsored?' · Sponsored demo':''}</div><p>{profile.description}</p><h3>Products & services</h3><ul className="detail-list">{profile.products.map(p=><li key={p}>{p}</li>)}</ul><DemoNotice>Sample business profile. Photography is illustrative.</DemoNotice></Modal>}
    {inquiry && <Modal title="Advertising inquiry" close={()=>setInquiry('')}>{sent ? <div className="form-confirm" role="status"><BadgeCheck size={26}/><div><strong>Demo inquiry saved</strong><p>It is available under Advertising in the editorial dashboard on this browser.</p></div></div> : <form className="field-grid" onSubmit={submit}><DemoNotice>Choose sample options. This form uses a fictional advertiser and has no contact fields.</DemoNotice><label>Package<select aria-label="Package" name="plan" defaultValue={inquiry}>{packages.map(p=><option key={p.name}>{p.name}</option>)}</select></label><label>Target municipality<select aria-label="Target municipality" name="town">{towns.map(t=><option key={t}>{t}</option>)}</select></label><label>Campaign goal<select aria-label="Campaign goal" name="goal">{goals.map(g=><option key={g}>{g}</option>)}</select></label><button className="button" type="submit">Save demo inquiry <ArrowRight size={17}/></button></form>}</Modal>}
  </div>;
}
