'use client';

import { useCopy } from './ui';

import { ArrowRight, BadgeCheck, BriefcaseBusiness, CalendarDays, ChevronLeft, ChevronRight, ClipboardList, MapPin, Megaphone, Plus, Sprout } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { communityItems,towns,type CommunityItem } from '@/lib/data';
import { dateLabel, demoEditionDate, monthLabel, shortMonthLabel, shortWeekLabel } from '@/lib/dates';
import { read, seedSubmissions, storage, write, type Submission } from '@/lib/storage';
import { DemoNotice, Empty, Modal, PageTitle, useLanguage } from './ui';

const tabs = [{name:'All activity',icon:CalendarDays},{name:'Events',icon:CalendarDays},{name:'Announcements',icon:Megaphone},{name:'Jobs',icon:BriefcaseBusiness},{name:'Agriculture',icon:Sprout}];
const topics = ['Local history walk','Community seed swap','Neighbourhood clean-up','Youth film screening','Produce exchange'];

function toItem(s:Submission):CommunityItem {
  return {id:s.id,category:'Events',kind:'Moderated submission',day:s.slot.includes('27')?27:28,month:5,year:2026,time:s.slot.includes('11:00')?'11:00':'12:00',town:s.town,title:s.topic,description:'Sample community submission approved in the editorial dashboard.',location:'Illustrative community venue'};
}
export function Community() {
  const tx = useCopy();
  const language = useLanguage();
  const [tab,setTab] = useState('All activity');
  const [month,setMonth] = useState(new Date(demoEditionDate).getUTCMonth());
  const [year,setYear] = useState(new Date(demoEditionDate).getUTCFullYear());
  const [day,setDay] = useState<number>();
  const [town,setTown] = useState('');
  const [event,setEvent] = useState<CommunityItem>();
  const [submitOpen,setSubmitOpen] = useState(false);
  const [sent,setSent] = useState(false);
  const [approved,setApproved] = useState<CommunityItem[]>([]);
  useEffect(()=>setApproved(read(storage.submissions,seedSubmissions).filter(s=>s.status==='Approved').map(toItem)),[]);
  const monthName = monthLabel(language, month, year);
  const shortMonth = shortMonthLabel(language, month);
  const dayLabel = (date:number) => dateLabel(language, new Date(Date.UTC(year,month,date)), 'day');
  const leading = (new Date(year,month,1).getDay()+6)%7;
  const days = new Date(year,month+1,0).getDate();
  const items = [...communityItems,...approved].filter(c=>c.month===month && c.year===year && (!town || c.town===town) && (tab==='All activity'||c.category===tab));
  const filtered = items.filter(c=>!day || c.day===day).sort((a,b)=>a.day-b.day);
  function changeMonth(offset:number) {
    const next = new Date(year,month+offset,1);
    setMonth(next.getMonth());setYear(next.getFullYear());setDay(undefined);
  }
  function submit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const values = new FormData(e.currentTarget);
    const s:Submission = {id:crypto.randomUUID(),town:String(values.get('town')),topic:String(values.get('topic')),slot:String(values.get('slot')),status:'Pending'};
    write(storage.submissions,[s,...read(storage.submissions,seedSubmissions)]);
    setSent(true);
  }
  return <div className="wrap standard-page community-page">
    <PageTitle eyebrow={<><CalendarDays size={16}/> {tx("COMMUNITY DESK")}</>} title={tx("Community & events")} description={tx("Find regional events, job opportunities, announcements and agricultural updates.")} actions={<button className="button" onClick={()=>{setSubmitOpen(true);setSent(false);}}><Plus size={18}/> {tx("Submit an event")}</button>}/>
    <div className="community-nav"><div className="pills">{tabs.map(({name,icon:Icon})=><button key={name} className={tab===name?'selected':''} onClick={()=>{setTab(name);setDay(undefined);}}><Icon size={16}/>{tx(name)}</button>)}</div><select value={town} aria-label={tx("Community municipality")} onChange={e=>{setTown(e.target.value);setDay(undefined);}}><option value="">{tx("All municipalities")}</option>{towns.map(t=><option key={t} value={t}>{tx(t)}</option>)}</select></div>
    <div className="community-grid">
      <div><div className="calendar panel"><div className="panel-title"><div><div className="eyebrow">{tx("Demo calendar")}</div><h2>{monthName}</h2></div><div className="calendar-controls"><button className="icon-btn" aria-label={tx("Previous month")} onClick={()=>changeMonth(-1)}><ChevronLeft size={19}/></button><button className="icon-btn" aria-label={tx("Next month")} onClick={()=>changeMonth(1)}><ChevronRight size={19}/></button></div></div>
        <div className="calendar-grid">{Array.from({length:7},(_,i)=><span key={i} className="weekday">{shortWeekLabel(language,(i+1)%7)}</span>)}{Array.from({length:leading},(_,i)=><span key={`empty-${i}`}/>)}{Array.from({length:days},(_,i)=>{
          const d=i+1; const due=items.some(e=>e.day===d);
          return <button key={d} aria-label={`${monthName} ${tx("day")} ${d}${due ? `, ${tx("has activity")}` : ""}`} aria-pressed={day===d} className={`${day===d?'selected':''} ${due?'has-event':''} ${new Date(Date.UTC(year,month,d)).toISOString().slice(0,10)===demoEditionDate?'demo-day':''}`} onClick={()=>setDay(day===d?undefined:d)}>{d}{due&&<i/>}</button>;
        })}</div>
        <div className="calendar-foot"><span><i className="teal-dot"/> {tx("Activity scheduled")}</span><button className="text-link" onClick={()=>{setMonth(5);setYear(2026);setDay(undefined);}}>{tx("Reset calendar")}</button></div>
      </div>
      <div className="community-callout"><div className="metric-icon"><ClipboardList size={22}/></div><h3>{tx("Share a community update")}</h3><p>{tx("Send a sample event to the editorial desk for review before it appears on the calendar.")}</p><button className="text-link" onClick={()=>{setSubmitOpen(true);setSent(false);}}>{tx("Make a submission")} <ArrowRight size={16}/></button></div></div>
      <div className="panel agenda"><div className="panel-title"><div><div className="eyebrow">{tx("COMMUNITY LISTINGS")}</div><h2>{day ? dayLabel(day) : tx('Scheduled demo activity')}</h2></div><span className="outlined-status">{filtered.length} {tx("listings")}</span></div>
        {filtered.map(item=><button className="agenda-item" key={item.id} onClick={()=>setEvent(item)}><span className="date-tile"><strong>{item.day}</strong><small>{shortMonth}</small></span><span className="agenda-copy"><span className={`kind ${item.kind.startsWith('Official')?'official':item.kind.startsWith('Sponsored')?'sponsored':''}`}>{tx(item.kind)}</span><strong>{tx(item.title)}</strong><span className="agenda-meta"><MapPin size={14}/>{tx(item.town)}<span>·</span>{tx(item.time)}</span><span className="agenda-desc">{tx(item.description)}</span></span><ArrowRight size={19}/></button>)}
        {!filtered.length&&<Empty>{tx("No listings for this selection.")}</Empty>}
      </div>
    </div><DemoNotice>{tx("All listings are demonstration entries. The official notice label illustrates how verified announcements would be presented.")}</DemoNotice>
    {event&&<Modal title={tx(event.title)} close={()=>setEvent(undefined)}><span className="kind">{tx(event.kind)}</span><p>{tx(event.description)}</p><ul className="detail-list"><li>{dayLabel(event.day)} · {tx(event.time)}</li><li>{tx(event.town)} · {tx(event.location)}</li></ul><DemoNotice>{tx("Illustrative listing for the Region 360 prototype.")}</DemoNotice></Modal>}
    {submitOpen&&<Modal title={tx("Submit a community event")} close={()=>setSubmitOpen(false)}>{sent?<div className="form-confirm" role="status"><BadgeCheck size={26}/><div><strong>{tx("Sent to the demo moderation queue")}</strong><p>{tx("The submission appears on the calendar after approval in the editorial dashboard.")}</p></div></div>:<form className="field-grid" onSubmit={submit}><DemoNotice>{tx("This demo accepts sample choices and has no personal information fields.")}</DemoNotice><label>{tx("Event topic")}<select aria-label={tx("Event topic")} name="topic">{topics.map(t=><option key={t} value={t}>{tx(t)}</option>)}</select></label><label>{tx("Municipality")}<select aria-label={tx("Municipality")} name="town">{towns.map(t=><option key={t} value={t}>{tx(t)}</option>)}</select></label><label>{tx("Sample time slot")}<select aria-label={tx("Sample time slot")} name="slot"><option value="Saturday, 27 June · 11:00">{tx("Saturday, 27 June · 11:00")}</option><option value="Sunday, 28 June · 12:00">{tx("Sunday, 28 June · 12:00")}</option></select></label><button className="button">{tx("Submit for review")} <ArrowRight size={17}/></button></form>}</Modal>}
  </div>;
}
