import { categories, places, stories, towns, type Category, type Lang, type Localized, type Story } from './data';

export type Stage = 'Draft' | 'In review' | 'Approved' | 'Scheduled' | 'Published';
export type DeskArticle = { id:string; titles:Record<Lang,string>; body:Record<Lang,string>; stage:Stage; category:Category; town:string; schedule:string; updated:string; image:string };
export type Submission = { id:string; town:string; topic:string; slot:string; status:'Pending'|'Approved'|'Declined' };
export type Campaign = { id:string; name:string; plan:string; town:string; goal:string; status:'Inquiry'|'Planned'|'Active'|'Complete' };

export const storage = {
  articles:'r360-articles-v1', submissions:'r360-submissions-v1', campaigns:'r360-campaigns-v1',
};
export function read<T>(key:string, fallback:T):T {
  if (typeof window === 'undefined') return fallback;
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) as T : fallback; } catch { return fallback; }
}
export function write<T>(key:string,value:T) { localStorage.setItem(key,JSON.stringify(value)); }

function makeArticle(item:Story,stage:Stage, i:number):DeskArticle {
  const [en,ka,az,ru] = item.title;
  const [bodyEn,bodyKa,bodyAz,bodyRu] = item.summary;
  return { id:item.id, titles:{en,ka,az,ru}, body:{en:bodyEn,ka:bodyKa,az:bodyAz,ru:bodyRu}, stage, category:item.category,town:item.town,schedule:stage==='Scheduled'?'2026-06-22T13:30':'',updated:`2026-06-${18-i}`,image:item.image };
}
export const seedArticles = [
  makeArticle(stories[0],'Published',0),makeArticle(stories[1],'In review',1),makeArticle(stories[2],'Scheduled',2),
  makeArticle(stories[3],'Draft',3),makeArticle(stories[4],'Approved',4),
];

export function publicStories():Story[] {
  const items = read(storage.articles, seedArticles);
  return items.filter(a=>a.stage==='Published' || (a.stage==='Scheduled' && a.schedule && new Date(a.schedule).getTime() <= Date.now())).map(a=>{
    const original = stories.find(s=>s.id===a.id);
    const town = towns.includes(a.town) ? a.town : 'Marneuli';
    const location = stories.find(s=>s.town===town) ?? stories[0];
    const localized = (record:Record<Lang,string>):Localized => {
      const fallback = record.en || record.ka || record.az || record.ru;
      return [record.en || fallback,record.ka || fallback,record.az || fallback,record.ru || fallback];
    };
    return {
      id:a.id,title:localized(a.titles),summary:localized(a.body),town,place:original?.place ?? places[town][0],
      category:a.category in categories?a.category:'Community',date:a.schedule.slice(0,10) || a.updated,
      time:a.schedule.slice(11,16) || '12:00',image:a.image,coords:original?.coords ?? location.coords,video:original?.video,
    };
  });
}

export const seedCampaigns:Campaign[] = [
  {id:'a1', name:'Valley Harvest Collective',plan:'Directory Plus',town:'Marneuli',goal:'Directory discovery',status:'Active'},
  {id:'a2', name:'Rustavi Pantry',plan:'Sponsored Story',town:'Rustavi',goal:'Promote a product',status:'Planned'},
  {id:'a3', name:'Demo advertiser',plan:'Broadcast + Digital',town:'Bolnisi',goal:'Broadcast sponsorship',status:'Inquiry'},
];

export const seedSubmissions:Submission[] = [
  {id:'s1', town:'Bolnisi',topic:'Local history walk',slot:'Saturday, 27 June · 11:00',status:'Pending'},
  {id:'s2', town:'Marneuli',topic:'Community seed swap',slot:'Sunday, 28 June · 12:00',status:'Pending'},
];
