import {readJSON,writeJSON,json} from "../../_shared.js";
export async function onRequestPost({request,env,params}){
 const key=`batches/${params.id}.json`;const b=await readJSON(env,key);if(!b)return json({error:"Batch not found"},404);
 const body=await request.json().catch(()=>({}));const value=String(body.url||"").trim();
 if(value){try{const u=new URL(value);if(!["http:","https:"].includes(u.protocol))throw new Error();b.feedburnerUrl=u.toString()}catch{return json({error:"FeedBurner URL must be a valid HTTP(S) URL."},400)}}else b.feedburnerUrl="";
 b.updatedAt=new Date().toISOString();await writeJSON(env,key,b);return json({saved:true});
}
