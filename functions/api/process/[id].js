import {readJSON,writeJSON,json,makeFeed,publishHub,baseURL} from "../../_shared.js";
export async function onRequestPost({request,env,params}){
 const key=`batches/${params.id}.json`;const b=await readJSON(env,key);if(!b)return json({error:"Batch not found"},404);
 const body=await request.json().catch(()=>({}));const limit=Math.min(25,Math.max(1,Number(body.limit)||10));
 const todo=b.items.filter(x=>!x.checkedAt).slice(0,limit);let processed=0;
 for(const item of todo){
  try{
   const r=await fetch(item.url,{redirect:"follow",headers:{"User-Agent":"Mozilla/5.0 (compatible; URLDiscoveryChecker/1.0)","Accept":"text/html,application/xhtml+xml,*/*"},signal:AbortSignal.timeout(10000)});
   const finalUrl=r.url||item.url, type=r.headers.get("content-type")||"", robotsHeader=r.headers.get("x-robots-tag")||"";
   let title="",metaRobots="",canonical="";
   if(type.includes("text/html")){const html=(await r.text()).slice(0,500000);title=(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]||"").replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim().slice(0,300);metaRobots=(html.match(/<meta[^>]+name=[\"']robots[\"'][^>]+content=[\"']([^\"']*)/i)?.[1]||"").toLowerCase();canonical=html.match(/<link[^>]+rel=[\"']canonical[\"'][^>]+href=[\"']([^\"']*)/i)?.[1]||""}
   item.title=title||item.title||finalUrl;item.finalUrl=finalUrl;item.httpStatus=r.status;item.contentType=type;item.robotsHeader=robotsHeader;item.metaRobots=metaRobots;item.canonical=canonical;item.checkedAt=new Date().toISOString();
   item.checkStatus=(r.status>=200&&r.status<300&&!/noindex/i.test(robotsHeader+" "+metaRobots))?"reachable":"review";
   item.statusLabel=`HTTP ${r.status}; ${item.checkStatus}; indexability is not guaranteed`;processed++;
  }catch(e){item.checkStatus="unknown";item.statusLabel="Fetch failed or blocked: "+String(e).slice(0,160);item.checkedAt=new Date().toISOString();processed++}
 }
 const remaining=b.items.filter(x=>!x.checkedAt).length;b.status=remaining?"processing":"checked";b.updatedAt=new Date().toISOString();
 await writeJSON(env,key,b);
 const feed=await makeFeed(env,request,b);await env.DATA.put(`feeds/${b.id}.xml`,feed,{httpMetadata:{contentType:"application/rss+xml; charset=utf-8"}});
 const hub=await publishHub(baseURL(request)+"/feed/"+encodeURIComponent(b.id)+".xml");b.hub={...hub,at:new Date().toISOString()};await writeJSON(env,key,b);
 return json({processed,remaining,hub});
}
