'use client';

import { useCopy } from './ui';

import { ArrowDownRight, ArrowRight, ArrowUpRight, BarChart3, CalendarClock, ChevronRight, CircleCheck, ClipboardCheck, FileText, House, LayoutDashboard, Megaphone, Plus, Search, Users, Video } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { categories, languageLabels, languages, packages, towns, type Category, type Lang } from '@/lib/data';
import { read, seedArticles, seedCampaigns, seedSubmissions, storage, write, type Campaign, type DeskArticle, type Stage, type Submission } from '@/lib/storage';
import { AudienceChart } from './charts';
import { Brand, DemoNotice, Empty, LanguageSwitcher, Modal, useLanguage } from './ui';

const panels = [{name:'Overview',icon:LayoutDashboard},{name:'Articles',icon:FileText},{name:'Publishing',icon:CalendarClock},{name:'Advertising',icon:Megaphone},{name:'Moderation',icon:ClipboardCheck},{name:'Analytics',icon:BarChart3}] as const;
type Tab = typeof panels[number]['name'];
const stages:Stage[] = ['Draft','In review','Approved','Scheduled','Published'];
const emptyRecord = {en:'',ka:'',az:'',ru:''};
const transition:Record<Stage,Stage[]> = {
  Draft:['Draft','In review'], 'In review':['In review','Draft','Approved'], Approved:['Approved','Draft','Scheduled','Published'],
  Scheduled:['Scheduled','Approved','Published'], Published:['Published','Draft'],
};

export function Dashboard({ initialTab = 'Overview' }: { initialTab?: Tab }) {
  const tx = useCopy();
  const language = useLanguage();
  const titleOf = (a:DeskArticle) => a.titles[language] || a.titles.en || a.titles.ka || a.titles.az || a.titles.ru || tx('Untitled draft');
  const [tab,setTab] = useState<Tab>(initialTab);
  const [articles,setArticles] = useState(seedArticles);
  const [campaigns,setCampaigns] = useState(seedCampaigns);
  const [submissions,setSubmissions] = useState(seedSubmissions);
  const [draft,setDraft] = useState<DeskArticle>();
  const [editLanguage,setEditLanguage] = useState<Lang>('ka');
  const [editCampaign,setEditCampaign] = useState<Campaign>();
  const [query,setQuery] = useState('');
  const [filter,setFilter] = useState<Stage | ''>('');
  const [notice,setNotice] = useState('');
  const [formError,setFormError] = useState('');
  useEffect(()=>{
    setArticles(read(storage.articles,seedArticles));
    setCampaigns(read(storage.campaigns,seedCampaigns));
    setSubmissions(read(storage.submissions,seedSubmissions));
  },[]);
  function select(next:Tab) {setTab(next);setQuery('');setFilter('');}
  function openArticle(a?:DeskArticle) {
    const next:DeskArticle = a ?? { id:crypto.randomUUID(),titles:{...emptyRecord},body:{...emptyRecord},stage:'Draft',category:'Community',town:'Marneuli',schedule:'',updated:'',image:'valley' };
    setDraft(next);
    setEditLanguage(a ? (languages.find(l=>a.titles[l]) ?? 'ka') : 'ka');
    setFormError('');
  }
  function saveArticle(e:FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!draft) return;
    if (!languages.some(l=>draft.titles[l].trim() && draft.body[l].trim())) {setFormError('Add a title and body in at least one language.');return;}
    if (draft.stage==='Scheduled' && (!draft.schedule || new Date(draft.schedule).getTime() <= Date.now())) {setFormError('Choose a publication date and time in the future.');return;}
    const saved = {...draft,schedule:draft.stage==='Scheduled'?draft.schedule:'',updated:new Date().toISOString().slice(0,10)};
    const next = [saved,...articles.filter(a=>a.id!==saved.id)];
    write(storage.articles,next);setArticles(next);setDraft(undefined);setNotice(`${tx("Saved")} “${titleOf(saved)}”.`);
  }
  function saveCampaign(e:FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if(!editCampaign) return;
    const next = [editCampaign,...campaigns.filter(c=>c.id!==editCampaign.id)];
    write(storage.campaigns,next);setCampaigns(next);setEditCampaign(undefined);setNotice('Demo campaign saved.');
  }
  function moderate(id:string,status:Submission['status']) {
    const next = submissions.map(s=>s.id===id?{...s,status}:s);
    write(storage.submissions,next);setSubmissions(next);setNotice(status === "Approved" ? "Submission approved." : "Submission declined.");
  }
  const scheduled = articles.filter(a=>a.stage==='Scheduled');
  const review = articles.filter(a=>a.stage==='In review');
  const pending = submissions.filter(s=>s.status==='Pending');
  const visible = articles.filter(a=>(tab!=='Publishing'||a.stage==='Scheduled'||a.stage==='Published') && (!filter||a.stage===filter) && [a.town,a.category,tx(a.town),tx(a.category),...Object.values(a.titles)].join(' ').toLowerCase().includes(query.toLowerCase().trim()));
  const compact = new Intl.NumberFormat(language, { notation: 'compact', maximumFractionDigits: 1 });
  const counts = [
    {label:'News visits',value:compact.format(13200),info:'Sample audience',color:'blue',icon:Users},
    {label:'Video starts',value:compact.format(6800),info:'Sample audience',color:'teal',icon:Video},
    {label:'Editorial review',value:String(review.length+pending.length).padStart(2,'0'),info:`${review.length} ${tx('article')} · ${pending.length} ${tx('submissions')}`,color:'amber',icon:ClipboardCheck},
    {label:'Open campaigns',value:String(campaigns.filter(a=>a.status!=='Complete').length).padStart(2,'0'),info:'Sample advertiser activity',color:'purple',icon:Megaphone},
  ];
  const renderArticles = (rows:DeskArticle[]) => <div className="table-scroll"><table className="desk-table"><thead><tr><th>{tx("Story")}</th><th>{tx("Languages")}</th><th>{tx("Status")}</th><th>{tx(tab==='Publishing'?'Publication time':'Updated')}</th><th><span className="sr-only">{tx("Edit")}</span></th></tr></thead><tbody>
    {rows.map(a=><tr key={a.id}><td><button className="table-story" onClick={()=>openArticle(a)}><span className="table-file"><FileText size={17}/></span><span><strong>{titleOf(a)}</strong><small>{tx(a.category)} · {tx(a.town)}</small></span></button></td><td data-label={tx("Languages")}><div className="mini-langs">{languages.filter(l=>a.titles[l]&&a.body[l]).map(l=><span key={l}>{l.toUpperCase()}</span>)}</div></td><td data-label={tx("Status")}><span className={`stage ${a.stage.toLowerCase().replace(' ','-')}`}>{tx(a.stage)}</span></td><td data-label={tx(tab==='Publishing'?'Publication time':'Updated')}>{tab==='Publishing' && a.schedule ? a.schedule.replace('T',' ') : a.updated}</td><td><button className="icon-btn" aria-label={`${tx("Edit")} ${titleOf(a)}`} onClick={()=>openArticle(a)}><ChevronRight size={18}/></button></td></tr>)}
    </tbody></table>{!rows.length&&<Empty>{tx("No articles match these filters.")}</Empty>}</div>;
  const renderChart = () => <div className="panel dashboard-chart"><div className="panel-title"><div><div className="eyebrow">{tx("SAMPLE AUDIENCE")}</div><h2>{tx("Audience activity")}</h2></div><span className="outlined-status">{tx("12–18 June 2026")}</span></div><AudienceChart/><div className="chart-key"><span><i/>{tx("News visits")}</span><span><i/>{tx("Video starts")}</span></div></div>;
  return <div className="dashboard-layout">
    <aside className="desk-sidebar"><Brand light/><div className="desk-context"><span className="desk-initial">{tx("R")}</span><span><strong>{tx("Region News")}</strong><small>{tx("Editorial workspace")}</small></span></div><span className="desk-label">{tx("WORKSPACE")}</span>
      <nav aria-label={tx("Editorial workspace")}>{panels.map(({name,icon:Icon})=><button key={name} aria-current={tab===name?'page':undefined} onClick={()=>select(name)}><Icon size={19}/>{tx(name)}{name==='Moderation'&&pending.length>0&&<span className="sidebar-count">{pending.length}</span>}</button>)}</nav>
      <div className="sidebar-foot"><Link href="/media-studio"><Video size={17}/>{tx("Media Studio")}<ArrowUpRight size={15}/></Link><Link href="/"><House size={17}/> {tx("Public site")} <ArrowUpRight size={15}/></Link><div><span className="teal-dot"/> {tx("Local demo workspace")}</div></div>
    </aside>
    <main className="dash-main">
      <div className="desk-topbar"><div>{tx("Region News")} <ChevronRight size={14}/> <strong>{tx(tab)}</strong></div><div><LanguageSwitcher/><span className="desk-role">{tx("DEMO EDITOR")}</span><span className="desk-avatar">{tx("ED")}</span></div></div>
      <div className="dash-content">
        <div className="dash-heading"><div><div className="eyebrow"><span className="short-rule"/> {tx("NEWSROOM OPERATIONS")}</div><h1>{tx(tab==='Overview'?'Editorial dashboard':tab === 'Advertising' && initialTab === 'Advertising' ? 'Advertising workspace' : tab)}</h1><p>{tx(tab==='Overview'?'Manage multilingual coverage, publishing and commercial activity.':({Articles:'Create and review multilingual articles.',Publishing:'Review publication status and scheduled release times.',Advertising:'Review advertising inquiries and manage sample campaigns.',Moderation:'Review community submissions before they appear on the public calendar.',Analytics:'Explore sample readership and video activity.'}[tab]))}</p></div>
        {tab==='Advertising' ? <button className="button" onClick={()=>setEditCampaign({id:crypto.randomUUID(),name:'Demo advertiser',plan:packages[0].name,town:towns[0],goal:'Directory discovery',status:'Planned'})}><Plus size={18}/> {tx("New campaign")}</button> : <button className="button" onClick={()=>openArticle()}><Plus size={18}/> {tx("New article")}</button>}</div>
        {notice&&<div className="desk-notice" role="status"><CircleCheck size={17}/>{tx(notice)}<button onClick={()=>setNotice('')} aria-label={tx("Dismiss status")}>×</button></div>}
        {tab==='Overview'&&<>
          <div className="metrics">{counts.map(({label,value,info,color,icon:Icon})=><div className="panel metric" key={label}><div className={`metric-icon ${color}`}><Icon size={20}/></div><div><span>{tx(label)}</span><strong>{value}</strong><small>{tx(info)}</small></div></div>)}</div>
          <div className="dash-middle">{renderChart()}<section className="panel commercial"><div className="panel-title"><div><div className="eyebrow">{tx("COMMERCIAL DESK")}</div><h2>{tx("Advertising pipeline")}</h2></div><Megaphone size={20}/></div>
            {(['Inquiry','Planned','Active'] as const).map((s,index)=><div className="pipeline-row" key={s}><span className={`pipeline-dot tone-${index}`}/><span>{tx(s==='Inquiry'?'Incoming inquiries':s==='Planned'?'Campaigns planned':'Active placements')}</span><strong>{campaigns.filter(c=>c.status===s).length}</strong></div>)}
            <button className="text-link" onClick={()=>select('Advertising')}>{tx("Manage advertising")} <ArrowRight size={16}/></button>
          </section></div>
          <section className="panel"><div className="panel-title"><div><div className="eyebrow">{tx("EDITORIAL WORKFLOW")}</div><h2>{tx("Recent articles")}</h2></div><button className="button secondary" onClick={()=>select('Articles')}>{tx("All articles")} <ArrowRight size={16}/></button></div>{renderArticles(articles.slice(0,5))}</section>
        </>}
        {(tab==='Articles'||tab==='Publishing')&&<section className="panel"><div className="panel-title"><h2>{tab==='Publishing'?`${scheduled.length} ${tx('scheduled')}`:tx('Content library')}</h2><div className="desk-filters"><label className="input-icon"><Search size={17}/><input aria-label={tx("Find an article")} placeholder={tx("Find an article")} value={query} onChange={e=>setQuery(e.target.value)}/></label><select aria-label={tx("Filter editorial status")} value={filter} onChange={e=>setFilter(e.target.value as Stage)}><option value="">{tx("All statuses")}</option>{stages.map(s=><option key={s} value={s}>{tx(s)}</option>)}</select></div></div>{renderArticles(visible)}<div className="panel-padding"><DemoNotice>{tx("Scheduled content appears in portal listings when its local publication time arrives and the page loads.")}</DemoNotice></div></section>}
        {tab==='Advertising' && <section className="commercial-brief">
          <div><span className="ad-label">{tx("Paid placement")}</span><h2>{tx("Media packages and sponsorship")}</h2><p>{tx("Sponsored listings are marked and appear in the business directory.")}</p><Link href="/marketplace#advertising" className="text-link">{tx("Business directory")} <ArrowUpRight size={15}/></Link></div>
          <div><span className="commercial-editorial">{tx("Independent journalism")}</span><h2>{tx("Editorial workspace")}</h2><p>{tx("News coverage remains in the public newsroom.")}</p><Link href="/" className="text-link">{tx("Public site")} <ArrowUpRight size={15}/></Link></div>
        </section>}
        {tab==='Advertising'&&<div className="panel"><div className="panel-title"><h2>{tx("Campaigns & inquiries")}</h2><span className="outlined-status">{campaigns.length} {tx("campaigns")}</span></div><div className="table-scroll"><table className="desk-table"><thead><tr><th>{tx("Advertiser")}</th><th>{tx("Package")}</th><th>{tx("Municipality")}</th><th>{tx("Status")}</th><th>{tx("Sample value")}</th><th></th></tr></thead><tbody>{campaigns.map(c=><tr key={c.id}><td><button className="table-story" onClick={()=>setEditCampaign(c)}><span className="table-file"><Megaphone size={17}/></span><span><strong>{tx(c.name)}</strong><small>{tx(c.goal)}</small></span></button></td><td data-label={tx("Package")}>{tx(c.plan)}</td><td data-label={tx("Municipality")}>{tx(c.town)}</td><td data-label={tx("Status")}><span className="stage">{tx(c.status)}</span></td><td data-label={tx("Sample value")}>₾{packages.find(p=>p.name===c.plan)?.price}</td><td><button className="icon-btn" aria-label={`${tx("Manage")} ${tx(c.name)}`} onClick={()=>setEditCampaign(c)}><ChevronRight size={18}/></button></td></tr>)}</tbody></table></div></div>}
        {tab==='Moderation'&&<div className="panel"><div className="panel-title"><h2>{tx("Community submissions")}</h2><span className="outlined-status">{pending.length} {tx("pending")}</span></div><div className="table-scroll"><table className="desk-table"><thead><tr><th>{tx("Submission")}</th><th>{tx("Event slot")}</th><th>{tx("Status")}</th><th>{tx("Actions")}</th></tr></thead><tbody>{submissions.map(s=><tr key={s.id}><td><strong>{tx(s.topic)}</strong><small>{tx(s.town)}</small></td><td data-label={tx("Event slot")}>{tx(s.slot)}</td><td data-label={tx("Status")}><span className={`stage ${s.status.toLowerCase()}`}>{tx(s.status)}</span></td><td><div className="row-actions">{s.status!=='Approved'&&<button className="button secondary" onClick={()=>moderate(s.id,'Approved')}>{tx("Approve")}</button>}{s.status!=='Declined'&&<button className="button secondary" onClick={()=>moderate(s.id,'Declined')}>{tx("Decline")}</button>}</div></td></tr>)}</tbody></table></div></div>}
        {tab==='Analytics'&&<>{renderChart()}<DemoNotice>{tx("Audience counts are a fictional dataset for demonstrating the newsroom’s analytics.")}</DemoNotice></>}
      </div>
    </main>
    {draft&&<Modal title={tx(draft.updated?'Edit article':'Create an article')} close={()=>setDraft(undefined)}><form className="field-grid" onSubmit={saveArticle}>
      <DemoNotice>{tx("Use sample editorial content and fictional details.")}</DemoNotice><div className="pills">{languages.map(l=><button type="button" key={l} className={editLanguage===l?'selected':''} onClick={()=>setEditLanguage(l)}>{languageLabels[l]}</button>)}</div>
      <label>{tx("Title ·")} {languageLabels[editLanguage]}<input aria-label={tx("Article title")} value={draft.titles[editLanguage]} onChange={e=>setDraft({...draft,titles:{...draft.titles,[editLanguage]:e.target.value}})} maxLength={130}/></label>
      <label>{tx("Body ·")} {languageLabels[editLanguage]}<textarea aria-label={tx("Article body")} value={draft.body[editLanguage]} onChange={e=>setDraft({...draft,body:{...draft.body,[editLanguage]:e.target.value}})} rows={4} maxLength={3000}/></label>
      <div className="form-columns"><label>{tx("Municipality")}<select value={draft.town} onChange={e=>setDraft({...draft,town:e.target.value})}>{towns.map(t=><option key={t} value={t}>{tx(t)}</option>)}</select></label><label>{tx("Category")}<select value={draft.category} onChange={e=>setDraft({...draft,category:e.target.value as Category})}>{Object.keys(categories).map(c=><option key={c} value={c}>{tx(c)}</option>)}</select></label></div>
      <label>{tx("Editorial status")}<select aria-label={tx("Editorial status")} value={draft.stage} onChange={e=>setDraft({...draft,stage:e.target.value as Stage})}>{transition[articles.find(a=>a.id===draft.id)?.stage??'Draft'].map(s=><option key={s} value={s}>{tx(s)}</option>)}</select></label>
      {draft.stage==='Scheduled'&&<label>{tx("Publish at (local browser time)")}<input type="datetime-local" aria-label={tx("Publish at")} value={draft.schedule} onChange={e=>setDraft({...draft,schedule:e.target.value})}/></label>}
      {formError&&<div className="form-error" role="alert">{tx(formError)}</div>}<button className="button">{tx("Save article")} <ArrowRight size={17}/></button>
    </form></Modal>}
    {editCampaign&&<Modal title={tx("Manage demo campaign")} close={()=>setEditCampaign(undefined)}><form className="field-grid" onSubmit={saveCampaign}><DemoNotice>{tx("Amounts and activity are demonstration data.")}</DemoNotice><label>{tx("Advertising package")}<select value={editCampaign.plan} onChange={e=>setEditCampaign({...editCampaign,plan:e.target.value})}>{packages.map(p=><option key={p.name} value={p.name}>{tx(p.name)}</option>)}</select></label><label>{tx("Municipality")}<select value={editCampaign.town} onChange={e=>setEditCampaign({...editCampaign,town:e.target.value})}>{towns.map(t=><option key={t} value={t}>{tx(t)}</option>)}</select></label><label>{tx("Campaign status")}<select value={editCampaign.status} onChange={e=>setEditCampaign({...editCampaign,status:e.target.value as Campaign['status']})}>{['Inquiry','Planned','Active','Complete'].map(s=><option key={s} value={s}>{tx(s)}</option>)}</select></label><button className="button">{tx("Save campaign")} <ArrowDownRight size={17}/></button></form></Modal>}
  </div>;
}
