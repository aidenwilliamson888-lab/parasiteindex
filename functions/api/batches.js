import {readJSON,writeJSON,json,KEY_INDEX,MAX_BATCH} from "../_shared.js";
export async function onRequestGet({env}) {
 const idx=await readJSON(env,KEY_INDEX,{ids:[]}); const batches=[];
 for(const id of idx.ids){const b=await readJSON(env,`batches/${id}.json`);if(b)batches.push({id:b.id,name:b.name,total:b.items.length,checked:b.items.filter(x=>x.checkedAt).length,status:b.status,feedburnerUrl:b.feedburnerUrl||""})}
 batches.reverse();return json({totalBatches:batches.length,totalUrls:batches.reduce((n,b)=>n+b.total,0),totalChecked:batches.reduce((n,b)=>n+b.checked,0),batches});
}
export async function onRequestPost({request,env}) {
 const body=await request.json().catch(()=>({}));const raw=Array.isArray(body.urls)?body.urls:[];
 if(!raw.length)return json({error:"Provide at least one URL."},400);
 if(raw.length>MAX_BATCH)return json({error:"Maximum 1,000 URLs per batch."},400);
 const idx=await readJSON(env,KEY_INDEX,{ids:[]});const seen=new Set();
 for(const id of idx.ids){const old=await readJSON(env,`batches/${id}.json`);for(const it of old?.items||[])seen.add(it.url)}
 const items=[],local=new Set();
 for(const entry of raw){try{const u=new URL(String(entry).trim());if(!["http:","https:"].includes(u.protocol))continue;u.hash="";const url=u.toString();if(local.has(url)||seen.has(url))continue;local.add(url);items.push({url,title:"",statusLabel:"Queued",checkedAt:null,checkStatus:"queued"})}catch{}}
 if(!items.length)return json({error:"No new valid HTTP(S) URLs found; all may be duplicates."},400);
 const id="b"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
 const batch={id,name:body.name||`Batch ${idx.ids.length+1}`,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),status:"queued",items,feedburnerUrl:"",hub:{status:"not-published"}};
 await writeJSON(env,`batches/${id}.json`,batch);idx.ids.push(id);await writeJSON(env,KEY_INDEX,idx);
 return json({batch:{id,total:items.length}},201);
}
