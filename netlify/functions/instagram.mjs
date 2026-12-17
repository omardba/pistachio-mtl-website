// Set these in Netlify environment variables (never commit credentials).
export default async () => {
 const token=process.env.INSTAGRAM_ACCESS_TOKEN,id=process.env.INSTAGRAM_USER_ID,version=process.env.INSTAGRAM_GRAPH_VERSION || 'v25.0';
 const respond=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json','Cache-Control':status===200?'public, max-age=300':'no-store'}});
 if(!token||!id)return respond({error:'Instagram account not configured'},503);
 try {
  const url=new URL(`https://graph.instagram.com/${version}/${encodeURIComponent(id)}/media`);
  url.searchParams.set('fields','id,media_type,media_url,thumbnail_url,permalink,caption,timestamp');url.searchParams.set('limit','6');
  const res=await fetch(url,{headers:{Authorization:`Bearer ${token}`},signal:AbortSignal.timeout(8000)});
  if(!res.ok)return respond({error:'Instagram unavailable'},502);
  const data=await res.json();const posts=(data.data||[]).map(({id,media_type,media_url,thumbnail_url,permalink,caption,timestamp})=>({id,image:media_type==='VIDEO'?thumbnail_url:media_url,permalink,caption,timestamp})).filter(x=>x.image&&x.permalink);
  return respond({posts});
 }catch{return respond({error:'Instagram unavailable'},502);}
};
