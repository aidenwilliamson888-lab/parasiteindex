import {readJSON,KEY_INDEX,makeFeed,discoveryHTML,json} from "../_shared.js";
export async function onRequestGet({env,request,params}){
 const name=params.file||"";
 if(name==="master.xml"||name==="master.html"){
  const idx=await readJSON(env,KEY_INDEX,{ids:[]});let all=[];
  for(const id of idx.ids){const b=await readJSON(env,`batches/${id}.json`);if(b)all.push(...b.items)}
  const master={id:"master",items:all};if(name.endsWith(".html"))return new Response(discoveryHTML(master),{headers:{"Content-Type":"text/html; charset=utf-8"}});
  return new Response(await makeFeed(env,request,master),{headers:{"Content-Type":"application/rss+xml; charset=utf-8"}});
 }
 const m=name.match(/^([a-z0-9]+)\.(xml|html)$/i);if(!m)return new Response("Not found",{status:404});
 const b=await readJSON(env,`batches/${m[1]}.json`);if(!b)return new Response("Not found",{status:404});
 if(m[2]==="html")return new Response(discoveryHTML(b),{headers:{"Content-Type":"text/html; charset=utf-8"}});
 const cached=await env.DATA.get(`feeds/${b.id}.xml`);if(cached)return new Response(cached.body,{headers:{"Content-Type":"application/rss+xml; charset=utf-8"}});
 return new Response(await makeFeed(env,request,b),{headers:{"Content-Type":"application/rss+xml; charset=utf-8"}});
}
