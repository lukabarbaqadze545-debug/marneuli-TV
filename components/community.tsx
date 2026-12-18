'use client';

import { ArrowRight, BadgeCheck, BriefcaseBusiness, CalendarDays, ChevronLeft, ChevronRight, ClipboardList, MapPin, Megaphone, Plus, Sprout } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { communityItems,towns,type CommunityItem } from '@/lib/data';
import { read, seedSubmissions, storage, write, type Submission } from '@/lib/storage';
import { DemoNotice, Empty, Modal, PageTitle } from './ui';

const tabs = [{name:'All activity',icon:CalendarDays},{name:'Events',icon:CalendarDays},{name:'Announcements',icon:Megaphone},{name:'Jobs',icon:BriefcaseBusiness},{name:'Agriculture',icon:Sprout}];
const topics = ['Local history walk','Community seed swap','Neighbourhood clean-up','Youth film screening','Produce exchange'];

function toItem(s:Submission):CommunityItem {
  return {id:s.id,category:'Events',kind:'Moderated submission',day:s.slot.includes('27')?27:28,month:5,year:2026,time:s.slot.includes('11:00')?'11:00':'12:00',town:s.town,title:s.topic,description:'Sample community submission approved in the editorial dashboard.',location:'Illustrative community venue'};
}
export function Community() {
  const [tab,setTab] = useState('All activity');
  const [month,setMonth] = useState(5);
  const [year,setYear] = useState(2026);
  const [day,setDay] = useState<number>();
  const [town,setTown] = useState('');
  const [event,setEvent] = useState<CommunityItem>();
  const [submitOpen,setSubmitOpen] = useState(false);
  const [sent,setSent] = useState(false);
  const [approved,setApproved] = useState<CommunityItem[]>([]);
  useEffect(()=>setApproved(read(storage.submissions,seedSubmissions).filter(s=>s.status==='Approved').map(toItem)),[]);
  const monthName = new Intl.DateTimeFormat('en',{month:'long',year:'numeric'}).format(new Date(year,month,1));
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
    <PageTitle eyebrow={<><CalendarDays size={16}/> COMMUNITY DESK</>} title="Community & events" description="Find regional events, job opportunities, announcements and agricultural updates." actions={<button className="button" onClick={()=>{setSubmitOpen(true);setSent(false);}}><Plus size={18}/> Submit an event</button>}/>
    <div className="community-nav"><div className="pills">{tabs.map(({name,icon:Icon})=><button key={name} className={tab===name?'selected':''} onClick={()=>{setTab(name);setDay(undefined);}}><Icon size={16}/>{name}</button>)}</div><select value={town} aria-label="Community municipality" onChange={e=>{setTown(e.target.value);setDay(undefined);}}><option value="">All municipalities</option>{towns.map(t=><option key={t}>{t}</option>)}</select></div>
    <div className="community-grid">
      <div><div className="calendar panel"><div className="panel-title"><div><div className="eyebrow">REGIONAL CALENDAR</div><h2>{monthName}</h2></div><div className="calendar-controls"><button className="icon-btn" aria-label="Previous month" onClick={()=>changeMonth(-1)}><ChevronLeft size={19}/></button><button className="icon-btn" aria-label="Next month" onClick={()=>changeMonth(1)}><ChevronRight size={19}/></button></div></div>
        <div className="calendar-grid">{['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(w=><span key={w} className="weekday">{w}</span>)}{Array.from({length:leading},(_,i)=><span key={`empty-${i}`}/>)}{Array.from({length:days},(_,i)=>{
          const d=i+1; const due=items.some(e=>e.day===d);
          return <button key={d} aria-label={`${monthName} day ${d}${due?', has activity':''}`} aria-pressed={day===d} className={`${day===d?'selected':''} ${due?'has-event':''} ${d===18&&month===5&&year===2026?'today':''}`} onClick={()=>setDay(day===d?undefined:d)}>{d}{due&&<i/>}</button>;
        })}</div>
        <div className="calendar-foot"><span><i className="teal-dot"/> Activity scheduled</span><button className="text-link" onClick={()=>{setMonth(5);setYear(2026);setDay(undefined);}}>Reset calendar</button></div>
      </div>
      <div className="community-callout"><div className="metric-icon"><ClipboardList size={22}/></div><h3>Share a community update</h3><p>Send a sample event to the editorial desk for review before it appears on the calendar.</p><button className="text-link" onClick={()=>{setSubmitOpen(true);setSent(false);}}>Make a submission <ArrowRight size={16}/></button></div></div>
      <div className="panel agenda"><div className="panel-title"><div><div className="eyebrow">COMMUNITY LISTINGS</div><h2>{day ? `${day} ${monthName.split(' ')[0]}` : 'Upcoming activity'}</h2></div><span className="outlined-status">{filtered.length} listings</span></div>
        {filtered.map(item=><button className="agenda-item" key={item.id} onClick={()=>setEvent(item)}><span className="date-tile"><strong>{item.day}</strong><small>{monthName.split(' ')[0].slice(0,3)}</small></span><span className="agenda-copy"><span className={`kind ${item.kind.startsWith('Official')?'official':item.kind.startsWith('Sponsored')?'sponsored':''}`}>{item.kind}</span><strong>{item.title}</strong><span className="agenda-meta"><MapPin size={14}/>{item.town}<span>·</span>{item.time}</span><span className="agenda-desc">{item.description}</span></span><ArrowRight size={19}/></button>)}
        {!filtered.length&&<Empty>No listings for this selection.</Empty>}
      </div>
    </div><DemoNotice>All listings are demonstration entries. The official notice label illustrates how verified announcements would be presented.</DemoNotice>
    {event&&<Modal title={event.title} close={()=>setEvent(undefined)}><span className="kind">{event.kind}</span><p>{event.description}</p><ul className="detail-list"><li>{event.day} {monthName} · {event.time}</li><li>{event.town} · {event.location}</li></ul><DemoNotice>Illustrative listing for the Region 360 prototype.</DemoNotice></Modal>}
    {submitOpen&&<Modal title="Submit a community event" close={()=>setSubmitOpen(false)}>{sent?<div className="form-confirm" role="status"><BadgeCheck size={26}/><div><strong>Sent to the demo moderation queue</strong><p>The submission appears on the calendar after approval in the editorial dashboard.</p></div></div>:<form className="field-grid" onSubmit={submit}><DemoNotice>This demo accepts sample choices and has no personal information fields.</DemoNotice><label>Event topic<select aria-label="Event topic" name="topic">{topics.map(t=><option key={t}>{t}</option>)}</select></label><label>Municipality<select aria-label="Municipality" name="town">{towns.map(t=><option key={t}>{t}</option>)}</select></label><label>Sample time slot<select aria-label="Sample time slot" name="slot"><option>Saturday, 27 June · 11:00</option><option>Sunday, 28 June · 12:00</option></select></label><button className="button">Submit for review <ArrowRight size={17}/></button></form>}</Modal>}
  </div>;
}
