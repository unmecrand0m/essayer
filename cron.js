import webpush from "web-push";
import {rd,ask,sys,clean} from "./_lib.js";
export default async function handler(req,res){
  if(req.headers.authorization!=="Bearer "+process.env.CRON_SECRET)return res.status(401).end();
  const raw=await rd(["GET","state"]);
  if(!raw)return res.json({skip:"pas d'état"});
  const st=JSON.parse(raw);
  if(!st.sub||Date.now()-st.lastSeen<6*3600e3)return res.json({skip:"contact récent"});
  const text=await ask(sys(st.name,st.persona),clean([...(st.msgs||[]),
    {r:"user",c:"[Je n’ai rien écrit depuis un moment. Écris-moi un petit message spontané (1 à 2 phrases) pour reprendre contact.]"}]));
  webpush.setVapidDetails("mailto:toi@example.com",process.env.VAPID_PUBLIC,process.env.VAPID_PRIVATE);
  await webpush.sendNotification(st.sub,JSON.stringify({title:st.name,body:text}));
  st.pending=[...(st.pending||[]),{r:"ai",c:text}];
  st.lastSeen=Date.now();
  await rd(["SET","state",JSON.stringify(st)]);
  res.json({sent:1});
}
