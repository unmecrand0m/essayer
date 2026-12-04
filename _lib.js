export function auth(req,res){
  if(req.headers["x-pass"]!==process.env.APP_PASSWORD){res.status(401).end();return false}
  return true;
}
export const sys=(name,persona)=>`Tu joues ${name}, un personnage fictif. Reste toujours dans le personnage, réponds en français, en messages courts façon SMS (1 à 4 phrases). Ne sors du rôle que si on te le demande sincèrement.\n\nPERSONNALITÉ :\n${persona}`;
// Convertit l'historique en messages qui alternent user/assistant, en commençant par user
export function clean(msgs){
  const out=[];
  for(const m of msgs){
    const role=m.r==="user"?"user":"assistant";
    if(!out.length&&role!=="user")continue;
    if(out.length&&out[out.length-1].role===role)out[out.length-1].content+="\n"+m.c;
    else out.push({role,content:m.c});
  }
  return out;
}
// Fonctionne avec tout fournisseur compatible OpenAI (Groq, Mistral, OpenRouter, Gemini...).
// Réglé par les variables AI_BASE_URL, AI_API_KEY et AI_MODEL (valeurs par défaut : Groq).
export async function ask(system,messages){
  const base=process.env.AI_BASE_URL||"https://api.groq.com/openai/v1";
  const r=await fetch(base+"/chat/completions",{
    method:"POST",
    headers:{"content-type":"application/json",Authorization:"Bearer "+process.env.AI_API_KEY},
    body:JSON.stringify({model:process.env.AI_MODEL||"llama-3.3-70b-versatile",max_tokens:300,messages:[{role:"system",content:system},...messages]})
  });
  const j=await r.json();
  return (j.choices?.[0]?.message?.content||"").trim();
}
export async function rd(cmd){
  const r=await fetch((process.env.UPSTASH_REDIS_REST_URL||process.env.KV_REST_API_URL),{method:"POST",headers:{Authorization:"Bearer "+(process.env.UPSTASH_REDIS_REST_TOKEN||process.env.KV_REST_API_TOKEN)},body:JSON.stringify(cmd)});
  return (await r.json()).result;
}
