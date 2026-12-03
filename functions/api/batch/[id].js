import {readJSON,json} from "../../_shared.js";
export async function onRequestGet({env,params}){const b=await readJSON(env,`batches/${params.id}`.replace(/$/,'.json'));return b?json(b):json({error:"Batch not found"},404)}
