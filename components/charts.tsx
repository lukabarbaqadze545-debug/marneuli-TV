'use client';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { dateLabel } from '@/lib/dates';
import { copy } from '@/lib/copy';
import type { Lang } from '@/lib/data';
import { useCopy, useLanguage } from './ui';

export const audience = [
  {date:'Jun 12', readers:1250, video:620},{date:'Jun 13', readers:1620, video:770},{date:'Jun 14',readers:1440,video:690},
  {date:'Jun 15',readers:2180,video:1000},{date:'Jun 16',readers:2070,video:940},{date:'Jun 17',readers:2620,video:1320},{date:'Jun 18',readers:2980,video:1500},
];
export function AudienceChart() {
  const tx = useCopy();
  const language = useLanguage();
  const numbers = new Intl.NumberFormat(language, {notation:'compact',maximumFractionDigits:1});
  const data = audience.map((entry,index) => ({...entry,date:dateLabel(language,new Date(Date.UTC(2026,5,index+12)), 'chart')}));
  return <div className="audience-chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={data} margin={{left:-12,right:16,top:12,bottom:0}}>
    <CartesianGrid stroke="#e8edf2" vertical={false}/><XAxis dataKey="date" tick={{fontSize:12,fill:'#657587'}} tickLine={false} axisLine={false}/><YAxis tick={{fontSize:12,fill:'#657587'}} tickLine={false} axisLine={false} tickFormatter={n=>numbers.format(n)}/>
    <Tooltip/><Area isAnimationActive={false} type="monotone" name={tx("News visits")} dataKey="readers" stroke="#326342" strokeWidth={2.8} fill="#e0ebdb"/><Area isAnimationActive={false} type="monotone" name={tx("Video starts")} dataKey="video" stroke="#9c4635" strokeWidth={2} strokeDasharray="5 4" fill="transparent"/>
  </AreaChart></ResponsiveContainer></div>;
}
const indicators = {
  economy:[{name:'Agriculture',value:76},{name:'Retail',value:65},{name:'Services',value:51},{name:'Production',value:41}],
  demographics:[{name:'Under 18',value:24},{name:'18–34',value:29},{name:'35–59',value:36},{name:'60+',value:11}],
};
export function StudioChart({ mode, language }: {mode:'economy'|'demographics'; language:Lang}) {
  const tx = (value:string) => copy(value, language);
  const items = indicators[mode].map(item => ({ ...item, name: tx(item.name) }));
  return <div className="studio-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={items} margin={{top:14,left:4,right:21,bottom:8}}>
    <CartesianGrid stroke="#304964" vertical={false}/><YAxis domain={[0,mode==='economy'?100:40]} tick={{fill:'#d0e3f4',fontSize:13}} tickFormatter={n=>mode==='economy'?String(n):`${n}%`} tickLine={false} axisLine={false}/>
    <XAxis dataKey="name" tick={{fill:'#d0e3f4',fontSize:13}} tickLine={false} axisLine={false}/><Tooltip cursor={{fill:'#1a3b59'}} contentStyle={{background:'#112b44',borderColor:'#47647d',color:'#fff'}} itemStyle={{color:'#8be4dd'}}/><Bar isAnimationActive={false} name={tx(mode==='economy'?'Illustrative index':'Illustrative share (%)')} dataKey="value" fill="#58cfcb" radius={[5,5,0,0]} maxBarSize={85}/>
  </BarChart></ResponsiveContainer></div>;
}
