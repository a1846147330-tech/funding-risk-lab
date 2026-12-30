(function(root,factory){const a=factory();if(typeof module!=='undefined'&&module.exports)module.exports=a;else root.GradRisk=a;})(globalThis,()=>{
'use strict';
const D={tuition:12000,living:10500,fees:1500,funding:13500,hours:12,weekly:4,costCap:35,stress:10,haircut:20,correlation:60,risk:50,tail:10,grants:[
{name:'Community opportunity',amount:3000,prob:60,hours:5,fee:0,eligible:true,due:2,pay:8,group:''},
{name:'Campus access award',amount:2200,prob:70,hours:4,fee:0,eligible:true,due:1,pay:1,group:''},
{name:'Graduate merit award',amount:2000,prob:60,hours:4,fee:0,eligible:true,due:3,pay:3,group:'merit'},
{name:'Research travel bursary',amount:1500,prob:35,hours:3,fee:0,eligible:false,due:2,pay:2,group:''},
{name:'Independent fellowship',amount:4500,prob:35,hours:6,fee:20,eligible:true,due:3,pay:7,group:'merit'},
{name:'Early access fund',amount:1300,prob:85,hours:2,fee:5,eligible:true,due:1,pay:1,group:''},
{name:'Completion grant',amount:2400,prob:50,hours:3,fee:10,eligible:true,due:3,pay:12,group:''}]};
const eps=1e-8;
function validate(s){
 for(const k of ['tuition','living','fees','funding','hours','weekly','costCap','stress','haircut','correlation','risk','tail'])if(!Number.isFinite(s[k])||s[k]<0)throw Error('Invalid '+k);
 for(const k of ['stress','haircut','correlation','risk'])if(s[k]>100)throw Error(k+' must be in 0–100');
 if(s.tail<=0||s.tail>100||s.hours>150||s.weekly>150||!Array.isArray(s.grants)||s.grants.length>12)throw Error('Tail must be in (0,100]; at most 12 awards and 150 hours.');
 for(const g of s.grants){if(typeof g.name!=='string'||!g.name.trim()||typeof g.group!=='string'||typeof g.eligible!=='boolean')throw Error('Invalid candidate label/group/eligibility');
 for(const k of ['amount','prob','hours','fee','due','pay'])if(!Number.isFinite(g[k])||g[k]<0)throw Error('Invalid award '+k);
 if(g.prob>100||g.hours<=0||g.due<1||g.due>4||g.pay<1||g.pay>12||!Number.isInteger(g.due)||!Number.isInteger(g.pay))throw Error('Due week 1–4, payment month 1–12, positive hours, chance 0–100');}
}
function feasible(s,ids){
 let time=0,fee=0;const deadline=[0,0,0,0],groups=new Set();
 for(const i of ids){const g=s.grants[i];if(!g.eligible)return false;time+=g.hours;fee+=g.fee;deadline[g.due-1]+=g.hours;
 if(g.group){if(groups.has(g.group))return false;groups.add(g.group);}}
 if(time>s.hours+eps||fee>s.costCap+eps)return false;
 let h=0;for(let j=0;j<4;j++){h+=deadline[j];if(h>(j+1)*s.weekly+eps)return false;}return true;
}
function probabilities(s,g,regime){const p=g.prob/100*(1-s.haircut/100);const d=Math.min(p,1-p)*s.correlation/100;return p+regime*d;}
function shortfalls(s,ids,mask,fee){
 let bal=s.funding-fee,peak=Math.max(0,-bal);const path=[];
 for(let m=1;m<=12;m++){for(let j=0;j<ids.length;j++)if((mask>>j)&1){const g=s.grants[ids[j]];if(g.pay===m)bal+=g.amount;}
 bal-=(s.living/12+(m===1||m===7?s.tuition/2:0)+(m===1?s.fees:0))*(1+s.stress/100);
 peak=Math.max(peak,-bal);path.push(Math.max(0,-bal));}
 return {peak,final:Math.max(0,-bal),path};
}
function weightedTail(rows,a){let left=a,sum=0;for(const r of [...rows].sort((a,b)=>b.peak-a.peak)){const q=Math.min(left,r.weight);sum+=q*r.peak;left-=q;if(left<=eps)break;}return sum/a;}
function evaluate(s,ids,detail=false){
 let fee=0,hours=0,net=0;for(const i of ids){const g=s.grants[i];fee+=g.fee;hours+=g.hours;net+=g.amount*g.prob/100*(1-s.haircut/100)-g.fee;}
 const rows=[],monthly=Array(12).fill(0);let mean=0,end=0,zero=0,total=0;
 for(let mask=0;mask<(1<<ids.length);mask++){
 let weight=0;for(const r of [-1,1]){let w=.5;for(let j=0;j<ids.length;j++){const p=probabilities(s,s.grants[ids[j]],r);w*=((mask>>j)&1)?p:1-p;}weight+=w;}
 if(weight===0)continue;const a=shortfalls(s,ids,mask,fee);mean+=weight*a.peak;end+=weight*a.final;total+=weight;if(a.peak<eps)zero+=weight;
 if(detail)for(let m=0;m<12;m++)monthly[m]+=weight*a.path[m];
 rows.push({peak:a.peak,weight});
 }
 const cvar=weightedTail(rows,s.tail/100),objective=(1-s.risk/100)*mean+s.risk/100*cvar;
 let out={ids:[...ids],hours,fee,net,mean,end,cvar,objective,zero,total,
 proxy:Math.max(0,(s.tuition+s.living+s.fees)*(1+s.stress/100)-s.funding-net)};
 if(detail){out.monthly=monthly;out.distribution=rows.sort((a,b)=>a.peak-b.peak);out.noAward=shortfalls(s,ids,0,fee).peak;}
 return out;
}
function better(a,b,key='objective'){return a[key]<b[key]-eps||(Math.abs(a[key]-b[key])<=eps&&(a.mean<b.mean-eps||(Math.abs(a.mean-b.mean)<=eps&&(a.fee<b.fee-eps||(Math.abs(a.fee-b.fee)<=eps&&(a.hours<b.hours-eps))))));}
function solve(s){validate(s);let best=evaluate(s,[]),meanOnly=best,proxy=best,checked=0;const n=s.grants.length;
 function dfs(i,ids){if(!feasible(s,ids))return;if(i===n){const x=evaluate(s,ids);checked++;if(better(x,best))best=x;if(better(x,meanOnly,'mean'))meanOnly=x;if(better(x,proxy,'proxy'))proxy=x;return;}
 dfs(i+1,ids);ids.push(i);dfs(i+1,ids);ids.pop();}
 dfs(0,[]);
 const order=s.grants.map((g,i)=>i).filter(i=>s.grants[i].eligible).sort((i,j)=>{const score=i=>(s.grants[i].amount*s.grants[i].prob/100*(1-s.haircut/100)-s.grants[i].fee)/s.grants[i].hours;return score(j)-score(i)||i-j;});
 let greedy=evaluate(s,[]);for(const i of order){const ids=[...greedy.ids,i];if(feasible(s,ids)){const x=evaluate(s,ids);if(x.proxy<greedy.proxy-eps)greedy=x;}}
 const detail=x=>evaluate(s,x.ids,true);return {checked,none:detail({ids:[]}),best:detail(best),meanOnly:detail(meanOnly),proxy:detail(proxy),greedy:detail(greedy)};
}
return {D,validate,feasible,probabilities,shortfalls,weightedTail,evaluate,solve};
});
