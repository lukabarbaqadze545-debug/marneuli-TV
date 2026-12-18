'use client';

import { ArrowDownRight, ArrowRight, ArrowUpRight, BarChart3, CalendarClock, ChevronRight, CircleCheck, ClipboardCheck, FileText, House, LayoutDashboard, Megaphone, Plus, Search, Users, Video } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { categories, languageLabels, languages, packages, towns, type Category, type Lang } from '@/lib/data';
import { read, seedArticles, seedCampaigns, seedSubmissions, storage, write, type Campaign, type DeskArticle, type Stage, type Submission } from '@/lib/storage';
import { AudienceChart } from './charts';
import { Brand, DemoNotice, Empty, Modal } from './ui';

const panels = [{name:'Overview',icon:LayoutDashboard},{name:'Articles',icon:FileText},{name:'Publishing',icon:CalendarClock},{name:'Advertising',icon:Megaphone},{name:'Moderation',icon:ClipboardCheck},{name:'Analytics',icon:BarChart3}] as const;
type Tab = typeof panels[number]['name'];
const stages:Stage[] = ['Draft','In review','Approved','Scheduled','Published'];
const emptyRecord = {en:'',ka:'',az:'',ru:''};
const titleOf = (a:DeskArticle) => a.titles.en || a.titles.ka || a.titles.az || a.titles.ru || 'Untitled draft';
const transition:Record<Stage,Stage[]> = {
  Draft:['Draft','In review'], 'In review':['In review','Draft','Approved'], Approved:['Approved','Draft','Scheduled','Published'],
  Scheduled:['Scheduled','Approved','Published'], Published:['Published','Draft'],
};

export function Dashboard() {
  const [tab,setTab] = useState<Tab>('Overview');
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
    write(storage.articles,next);setArticles(next);setDraft(undefined);setNotice(`Saved “${titleOf(saved)}”.`);
  }
  function saveCampaign(e:FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if(!editCampaign) return;
    const next = [editCampaign,...campaigns.filter(c=>c.id!==editCampaign.id)];
    write(storage.campaigns,next);setCampaigns(next);setEditCampaign(undefined);setNotice('Demo campaign saved.');
  }
  function moderate(id:string,status:Submission['status']) {
    const next = submissions.map(s=>s.id===id?{...s,status}:s);
    write(storage.submissions,next);setSubmissions(next);setNotice(`Submission ${status.toLowerCase()}.`);
  }
  const scheduled = articles.filter(a=>a.stage==='Scheduled');
  const review = articles.filter(a=>a.stage==='In review');
  const pending = submissions.filter(s=>s.status==='Pending');
  const visible = articles.filter(a=>(tab!=='Publishing'||a.stage==='Scheduled'||a.stage==='Published') && (!filter||a.stage===filter) && [a.town,a.category,...Object.values(a.titles)].join(' ').toLowerCase().includes(query.toLowerCase().trim()));
  const counts = [
    {label:'News visits',value:'13.2k',info:'Sample audience',color:'blue',icon:Users},
    {label:'Video starts',value:'6.8k',info:'Sample audience',color:'teal',icon:Video},
    {label:'Editorial review',value:String(review.length+pending.length).padStart(2,'0'),info:`${review.length} article · ${pending.length} submissions`,color:'amber',icon:ClipboardCheck},
    {label:'Open campaigns',value:String(campaigns.filter(a=>a.status!=='Complete').length).padStart(2,'0'),info:'Sample advertiser activity',color:'purple',icon:Megaphone},
  ];
  const renderArticles = (rows:DeskArticle[]) => <div className="table-scroll"><table className="desk-table"><thead><tr><th>Story</th><th>Languages</th><th>Status</th><th>{tab==='Publishing'?'Publication time':'Updated'}</th><th><span className="sr-only">Edit</span></th></tr></thead><tbody>
    {rows.map(a=><tr key={a.id}><td><button className="table-story" onClick={()=>openArticle(a)}><span className="table-file"><FileText size={17}/></span><span><strong>{titleOf(a)}</strong><small>{a.category} · {a.town}</small></span></button></td><td><div className="mini-langs">{languages.filter(l=>a.titles[l]&&a.body[l]).map(l=><span key={l}>{l.toUpperCase()}</span>)}</div></td><td><span className={`stage ${a.stage.toLowerCase().replace(' ','-')}`}>{a.stage}</span></td><td>{tab==='Publishing' && a.schedule ? a.schedule.replace('T',' ') : a.updated}</td><td><button className="icon-btn" aria-label={`Edit ${titleOf(a)}`} onClick={()=>openArticle(a)}><ChevronRight size={18}/></button></td></tr>)}
    </tbody></table>{!rows.length&&<Empty>No articles match these filters.</Empty>}</div>;
  const renderChart = () => <div className="panel dashboard-chart"><div className="panel-title"><div><div className="eyebrow">SAMPLE AUDIENCE</div><h2>Audience activity</h2></div><span className="outlined-status">12–18 June 2026</span></div><AudienceChart/><div className="chart-key"><span><i/>News visits</span><span><i/>Video starts</span></div></div>;
  return <div className="dashboard-layout">
    <aside className="desk-sidebar"><Brand light/><div className="desk-context"><span className="desk-initial">R</span><span><strong>Region News</strong><small>Editorial workspace</small></span></div><span className="desk-label">WORKSPACE</span>
      <nav aria-label="Editorial workspace">{panels.map(({name,icon:Icon})=><button key={name} aria-current={tab===name?'page':undefined} onClick={()=>select(name)}><Icon size={19}/>{name}{name==='Moderation'&&pending.length>0&&<span className="sidebar-count">{pending.length}</span>}</button>)}</nav>
      <div className="sidebar-foot"><Link href="/"><House size={17}/> Public site <ArrowUpRight size={15}/></Link><div><span className="teal-dot"/> Local demo workspace</div></div>
    </aside>
    <main className="dash-main">
      <div className="desk-topbar"><div>Region News <ChevronRight size={14}/> <strong>{tab}</strong></div><div><span className="desk-role">DEMO EDITOR</span><span className="desk-avatar">ED</span></div></div>
      <div className="dash-content">
        <div className="dash-heading"><div><div className="eyebrow"><span className="short-rule"/> NEWSROOM OPERATIONS</div><h1>{tab==='Overview'?'Editorial dashboard':tab}</h1><p>{tab==='Overview'?'Manage multilingual coverage, publishing and commercial activity.':({Articles:'Create and review multilingual articles.',Publishing:'Review publication status and scheduled release times.',Advertising:'Review advertising inquiries and manage sample campaigns.',Moderation:'Review community submissions before they appear on the public calendar.',Analytics:'Explore sample readership and video activity.'}[tab])}</p></div>
        {tab==='Advertising' ? <button className="button" onClick={()=>setEditCampaign({id:crypto.randomUUID(),name:'Demo advertiser',plan:packages[0].name,town:towns[0],goal:'Directory discovery',status:'Planned'})}><Plus size={18}/> New campaign</button> : <button className="button" onClick={()=>openArticle()}><Plus size={18}/> New article</button>}</div>
        {notice&&<div className="desk-notice" role="status"><CircleCheck size={17}/>{notice}<button onClick={()=>setNotice('')} aria-label="Dismiss status">×</button></div>}
        {tab==='Overview'&&<>
          <div className="metrics">{counts.map(({label,value,info,color,icon:Icon})=><div className="panel metric" key={label}><div className={`metric-icon ${color}`}><Icon size={20}/></div><div><span>{label}</span><strong>{value}</strong><small>{info}</small></div></div>)}</div>
          <div className="dash-middle">{renderChart()}<section className="panel commercial"><div className="panel-title"><div><div className="eyebrow">COMMERCIAL DESK</div><h2>Advertising pipeline</h2></div><Megaphone size={20}/></div>
            {(['Inquiry','Planned','Active'] as const).map((s,index)=><div className="pipeline-row" key={s}><span className={`pipeline-dot tone-${index}`}/><span>{s==='Inquiry'?'Incoming inquiries':s==='Planned'?'Campaigns planned':'Active placements'}</span><strong>{campaigns.filter(c=>c.status===s).length}</strong></div>)}
            <button className="text-link" onClick={()=>select('Advertising')}>Manage advertising <ArrowRight size={16}/></button>
          </section></div>
          <section className="panel"><div className="panel-title"><div><div className="eyebrow">EDITORIAL WORKFLOW</div><h2>Recent articles</h2></div><button className="button secondary" onClick={()=>select('Articles')}>All articles <ArrowRight size={16}/></button></div>{renderArticles(articles.slice(0,5))}</section>
        </>}
        {(tab==='Articles'||tab==='Publishing')&&<section className="panel"><div className="panel-title"><h2>{tab==='Publishing'?`${scheduled.length} scheduled`:'Content library'}</h2><div className="desk-filters"><label className="input-icon"><Search size={17}/><input aria-label="Find an article" placeholder="Find an article" value={query} onChange={e=>setQuery(e.target.value)}/></label><select aria-label="Filter editorial status" value={filter} onChange={e=>setFilter(e.target.value as Stage)}><option value="">All statuses</option>{stages.map(s=><option key={s}>{s}</option>)}</select></div></div>{renderArticles(visible)}<div className="panel-padding"><DemoNotice>Scheduled content appears in portal listings when its local publication time arrives and the page loads.</DemoNotice></div></section>}
        {tab==='Advertising'&&<div className="panel"><div className="panel-title"><h2>Campaigns & inquiries</h2><span className="outlined-status">{campaigns.length} campaigns</span></div><div className="table-scroll"><table className="desk-table"><thead><tr><th>Advertiser</th><th>Package</th><th>Municipality</th><th>Status</th><th>Sample value</th><th></th></tr></thead><tbody>{campaigns.map(c=><tr key={c.id}><td><button className="table-story" onClick={()=>setEditCampaign(c)}><span className="table-file"><Megaphone size={17}/></span><span><strong>{c.name}</strong><small>{c.goal}</small></span></button></td><td>{c.plan}</td><td>{c.town}</td><td><span className="stage">{c.status}</span></td><td>₾{packages.find(p=>p.name===c.plan)?.price}</td><td><button className="icon-btn" aria-label={`Manage ${c.name}`} onClick={()=>setEditCampaign(c)}><ChevronRight size={18}/></button></td></tr>)}</tbody></table></div></div>}
        {tab==='Moderation'&&<div className="panel"><div className="panel-title"><h2>Community submissions</h2><span className="outlined-status">{pending.length} pending</span></div><div className="table-scroll"><table className="desk-table"><thead><tr><th>Submission</th><th>Event slot</th><th>Status</th><th>Actions</th></tr></thead><tbody>{submissions.map(s=><tr key={s.id}><td><strong>{s.topic}</strong><small>{s.town}</small></td><td>{s.slot}</td><td><span className={`stage ${s.status.toLowerCase()}`}>{s.status}</span></td><td><div className="row-actions">{s.status!=='Approved'&&<button className="button secondary" onClick={()=>moderate(s.id,'Approved')}>Approve</button>}{s.status!=='Declined'&&<button className="button secondary" onClick={()=>moderate(s.id,'Declined')}>Decline</button>}</div></td></tr>)}</tbody></table></div></div>}
        {tab==='Analytics'&&<>{renderChart()}<DemoNotice>Audience counts are a fictional dataset for demonstrating the newsroom’s analytics.</DemoNotice></>}
      </div>
    </main>
    {draft&&<Modal title={draft.updated?'Edit article':'Create an article'} close={()=>setDraft(undefined)}><form className="field-grid" onSubmit={saveArticle}>
      <DemoNotice>Use sample editorial content and fictional details.</DemoNotice><div className="pills">{languages.map(l=><button type="button" key={l} className={editLanguage===l?'selected':''} onClick={()=>setEditLanguage(l)}>{languageLabels[l]}</button>)}</div>
      <label>Title · {languageLabels[editLanguage]}<input aria-label="Article title" value={draft.titles[editLanguage]} onChange={e=>setDraft({...draft,titles:{...draft.titles,[editLanguage]:e.target.value}})} maxLength={130}/></label>
      <label>Body · {languageLabels[editLanguage]}<textarea aria-label="Article body" value={draft.body[editLanguage]} onChange={e=>setDraft({...draft,body:{...draft.body,[editLanguage]:e.target.value}})} rows={4} maxLength={3000}/></label>
      <div className="form-columns"><label>Municipality<select value={draft.town} onChange={e=>setDraft({...draft,town:e.target.value})}>{towns.map(t=><option key={t}>{t}</option>)}</select></label><label>Category<select value={draft.category} onChange={e=>setDraft({...draft,category:e.target.value as Category})}>{Object.keys(categories).map(c=><option key={c}>{c}</option>)}</select></label></div>
      <label>Editorial status<select aria-label="Editorial status" value={draft.stage} onChange={e=>setDraft({...draft,stage:e.target.value as Stage})}>{transition[articles.find(a=>a.id===draft.id)?.stage??'Draft'].map(s=><option key={s}>{s}</option>)}</select></label>
      {draft.stage==='Scheduled'&&<label>Publish at (local browser time)<input type="datetime-local" aria-label="Publish at" required value={draft.schedule} onChange={e=>setDraft({...draft,schedule:e.target.value})}/></label>}
      {formError&&<div className="form-error" role="alert">{formError}</div>}<button className="button">Save article <ArrowRight size={17}/></button>
    </form></Modal>}
    {editCampaign&&<Modal title="Manage demo campaign" close={()=>setEditCampaign(undefined)}><form className="field-grid" onSubmit={saveCampaign}><DemoNotice>Amounts and activity are demonstration data.</DemoNotice><label>Advertising package<select value={editCampaign.plan} onChange={e=>setEditCampaign({...editCampaign,plan:e.target.value})}>{packages.map(p=><option key={p.name}>{p.name}</option>)}</select></label><label>Municipality<select value={editCampaign.town} onChange={e=>setEditCampaign({...editCampaign,town:e.target.value})}>{towns.map(t=><option key={t}>{t}</option>)}</select></label><label>Campaign status<select value={editCampaign.status} onChange={e=>setEditCampaign({...editCampaign,status:e.target.value as Campaign['status']})}>{['Inquiry','Planned','Active','Complete'].map(s=><option key={s}>{s}</option>)}</select></label><button className="button">Save campaign <ArrowDownRight size={17}/></button></form></Modal>}
  </div>;
}
