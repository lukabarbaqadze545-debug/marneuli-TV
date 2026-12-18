import { Article } from '@/components/news';
import { Shell } from '@/components/ui';
export default async function Page({params}:{params:Promise<{id:string}>}) {
  const {id} = await params;
  return <Shell path="/"><Article id={id}/></Shell>;
}
