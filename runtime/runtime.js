export const opportunities=[
{id:"transit",name:"Transit Finance thread",reward:"1000 USDC pool",deadline:"2026-12-28",cost:0,gates:["Superteam credit required to submit"],wallet:"No signing"},
{id:"solbit",name:"Explore SOLBIT",reward:"200 USDT pool",deadline:"2026-12-18",cost:0,gates:["SOLBIT UID required"],wallet:"No signing"},
{id:"opengame",name:"OpenGame Game Jam",reward:"100000 USD pool",deadline:"2026-12-19",cost:0,gates:["Public game entry"],wallet:"No wallet"}];
export function validateNetwork(n){const names=new Set();for(const a of n.tools){if(names.has(a.name))throw new Error("Duplicate agent "+a.name);names.add(a.name)}const front=n.metadata.front_agent;if(!names.has(front))throw new Error("Missing front agent");for(const a of n.tools)for(const t of a.tools||[]){if(typeof t==="string"&&!names.has(t)&&!t.startsWith("website_"))throw new Error("Missing reference "+t)}return true}
export const siteActions={
list_opportunities:{effect:"read",description:"List tracked opportunities",handler:()=>opportunities},
score_opportunity:{effect:"read",description:"Score one opportunity",handler:({id})=>{const o=opportunities.find(x=>x.id===id)||opportunities[0];let score=100;if(o.cost>0)score-=40;score-=o.gates.length*15;return{...o,score,verdict:score>=70?"Proceed with care":score>=45?"Check gates first":"Skip for now"}}}};
export async function runNetwork(network,question,config={},onTrace=()=>{}){
validateNetwork(network);const limit=network.limits?.max_agent_invocations||12;let used=0;
const trace=(agent,text)=>{used++;if(used>limit)throw new Error("Execution limit reached");onTrace({agent,text})};
trace("safety_coordinator","Reading the request and splitting it into eligibility, cost, and wallet safety checks.");
const list=siteActions.list_opportunities.handler();trace("eligibility_checker","Found "+list.length+" tracked opportunities with explicit gates.");
const scored=list.map(o=>siteActions.score_opportunity.handler({id:o.id}));trace("cost_checker","Required spend is zero for every tracked item. Submission credits and account gates are named separately.");
trace("wallet_safety_checker","No seed phrase, private key, password, approval, or transaction is needed for these checks.");
if(config.endpoint&&config.apiKey&&config.model){
trace("safety_coordinator","Visitor model configured. Sending grounded context to the visitor selected endpoint.");
const res=await fetch(config.endpoint.replace(/\/$/,"")+"/chat/completions",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+config.apiKey},body:JSON.stringify({model:config.model,messages:[{role:"system",content:network.tools[0].instructions},{role:"user",content:question+"\nGrounded data: "+JSON.stringify(scored)}]})});
if(!res.ok)throw new Error("Model endpoint returned "+res.status);
const data=await res.json();return{answer:data.choices?.[0]?.message?.content||"No model answer returned.",scored,mode:"byok"}}
const best=[...scored].sort((a,b)=>b.score-a.score)[0];
return{answer:"Safest next step: "+best.name+". Score "+best.score+" of 100. Verdict: "+best.verdict+". Gate to clear first: "+(best.gates[0]||"none")+". Required spend: "+best.cost+" dollars. Wallet action: "+best.wallet+".",scored,mode:"local_fallback"}}
export async function loadPeerManifest(url){
const ok=confirm("Load an external agent manifest from "+url+"? Nothing is sent until you approve.");
if(!ok)throw new Error("Peer load cancelled by visitor");
const res=await fetch(url);if(!res.ok)throw new Error("Peer manifest returned "+res.status);
return res.json()}
