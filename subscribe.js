import {auth,rd} from "./_lib.js";
export default async function handler(req,res){
  if(!auth(req,res))return;
  const raw=await rd(["GET","state"]);
  const st=raw?JSON.parse(raw):{};
  if(req.method==="GET"){ // messages envoyés en notif pendant que l'appli était fermée
    const p=st.pending||[];
    if(p.length){st.pending=[];await rd(["SET","state",JSON.stringify(st)])}
    return res.json({pending:p});
  }
  const {sub,name,persona,msgs}=req.body;
  await rd(["SET","state",JSON.stringify({...st,sub,name,persona,msgs:msgs.slice(-20),lastSeen:Date.now()})]);
  res.json({ok:1});
}
