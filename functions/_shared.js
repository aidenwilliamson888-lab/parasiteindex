export const HUB = "https://pubsubhubbub.appspot.com/";
export const MAX_BATCH = 1000;
export const KEY_INDEX = "meta/index.json";
export const xml = s => String(s ?? "").replace(/[<>&'"]/g, c => ({ "<":"&lt;", ">":"&gt;", "&":"&amp;", "'":"&apos;", '"':"&quot;" }[c]));
export const json = (data, status=200) => Response.json(data, {status, headers:{"Cache-Control":"no-store"}});
export async function readJSON(env,key,fallback=null){const o=await env.DATA.get(key);if(!o)return fallback;try{return await o.json()}catch{return fallback}}
export async function writeJSON(env,key,value){await env.DATA.put(key,JSON.stringify(value),{httpMetadata:{contentType:"application/json; charset=utf-8"}})}
export function baseURL(request){return new URL(request.url).origin}
export async function makeFeed(env,request,batch){
 const origin=baseURL(request), feedUrl=origin+"/feed/"+encodeURIComponent(batch.id)+".xml";
 const items=(batch.items||[]).map(x=>`<item><title>${xml(x.title||x.url)}</title><link>${xml(x.url)}</link><guid isPermaLink="true">${xml(x.url)}</guid><description>${xml(x.statusLabel||"Queued for discovery; indexing not guaranteed.")}</description>${x.checkedAt?`<pubDate>${new Date(x.checkedAt).toUTCString()}</pubDate>`:""}</item>`).join("");
 return `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${xml("Parasite Indexing Engine - "+batch.id)}</title><link>${xml(origin)}</link><description>Public URL discovery feed for batch ${xml(batch.id)}.</description><atom:link href="${xml(feedUrl)}" rel="self" type="application/rss+xml"/><atom:link href="${HUB}" rel="hub"/>${items}</channel></rss>`;
}
export async function publishHub(feedUrl){try{const body=new URLSearchParams({ "hub.mode":"publish","hub.url":feedUrl });const r=await fetch(HUB,{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body});return {status:r.status,accepted:r.status===204||r.ok,detail:"Hub response only confirms notification handling, not Google indexing."}}catch(e){return {status:0,accepted:false,detail:String(e)}}}
export function discoveryHTML(batch){const links=(batch.items||[]).map(x=>`<li><a href="${xml(x.url)}">${xml(x.title||x.url)}</a></li>`).join("");return `<!doctype html><html><head><meta charset="utf-8"><title>${xml(batch.id)} URL discovery</title><meta name="robots" content="index,follow"></head><body><h1>${xml(batch.id)}</h1><ul>${links}</ul></body></html>`}
