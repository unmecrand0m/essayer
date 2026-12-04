import {auth,ask,sys,clean} from "./_lib.js";
export default async function handler(req,res){
  if(!auth(req,res))return;
  if(req.method!=="POST")return res.status(405).end();
  const {name,persona,msgs}=req.body;
  const text=await ask(sys(name,persona),clean(msgs.slice(-40)));
  res.json({text});
}
