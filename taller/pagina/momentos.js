/* Momentos de la partida con personas inventadas, para revisar pantallas sin jugar */
const NOM=['Ana','Beto','Caro','Don Memo','Elena','Fer'],S={gente:Object.fromEntries(NOM.map((n,i)=>['p'+i,{n,a:[3,14,27,38,45,51][i],t:i}])),resp:{}},P=window.PRODUCTOS;
const base=(e,m,x={})=>({e,m,r:3,a:['p0','p1','p2','p3'],n:{},fu:[{p:'p0',r:1},{p:'p1',r:2},{p:'p3',r:3}],u:[],tot:{p0:1915,p1:14000,p3:3000},rl:[],js:[],g:'M',x:5,t:0,...x});
const pr=q=>P.find(p=>p.id===q.id).precio;
/* Avanza el juego contestando r[momento] hasta llegar al momento f */
function hasta(v,f,R){for(let i=0;i<60&&v.m.f!==f;i++){v.t=0;const q=G.pide(v,99),c=R[v.m.f],r=typeof c==='function'?c(v.m):c;S.resp=q&&r!==undefined?{[G.turno(v)]:{x:v.x,v:r}}:{};const u=G.auto(S,v,P,99000)||G.sigue(S,v,P,99000);if(!u)break;v={...v,...u,x:v.x+1}}S.resp={};return v}
/* Casi todo en orden: cambia los dos últimos */
const orden=m=>{const o=[0,1,2,3,4].sort((a,b)=>pr(m.it[a])-pr(m.it[b]));[o[3],o[4]]=[o[4],o[3]];return o.join('')};
const D={d:.5},M={
 'montana juega':()=>[hasta(base('j',G.arma('montana','p3',P,[])),'juega',{}),9],
 'montana sube':()=>[hasta(base('j',G.arma('montana','p3',P,[])),'sube',{juega:m=>pr(m.it[0])+9}),3.2],
 'montana cae':()=>{const v=hasta(base('j',G.arma('montana','p3',P,[])),'fin',{juega:m=>pr(m.it[m.i])+14});return[v,3]},
 'plinko precios':()=>[hasta(base('j',G.arma('plinko','p1',P,[])),'precios',{}),9],
 'plinko fichas':()=>[hasta(base('j',G.arma('plinko','p1',P,[])),'fichas',{precios:'0110'}),5],
 'plinko cae':()=>{let v=hasta(base('j',G.arma('plinko','p1',P,[])),'tira',{precios:'0110'});S.resp={p1:{x:v.x,v:5}};const u=G.auto(S,v,P,0);S.resp={};return[{...v,...u},2.6]},
 'plinko llega':()=>{let v=hasta(base('j',G.arma('plinko','p1',P,[])),'tira',{precios:'0110'});S.resp={p1:{x:v.x,v:5}};const u=G.auto(S,v,P,0);S.resp={};return[{...v,...u},7]},
 'tiempo juega':()=>{const v=hasta(base('j',G.arma('tiempo','p2',P,[])),'juega',{});v.m={...v.m,hi:[[900,1]]};return[v,26]},
 'tiempo fin':()=>[{...base('j',{...G.arma('tiempo','p2',P,[]),f:'fin',g:1,gp:[715],prs:[715,1915],va:715,que:0})},4],
 'reloj juega':()=>{const v=hasta(base('j',G.arma('reloj','p4',P,[])),'juega',{});v.m={...v.m,ac:2,in:2};return[v,20]},
 'reloj fin':()=>{const m=G.arma('reloj','p4',P,[]);return[base('j',{...m,f:'fin',prs:m.it.map(pr),g:1,ac:1,va:900,que:0}),3]},
 'zona sube':()=>[hasta(base('j',G.arma('zona','p5',P,[])),'sube',{}),11],
 'zona fin':()=>[hasta(base('j',G.arma('zona','p5',P,[])),'fin',{sube:500}),3],
 'melon elige':()=>[hasta(base('j',G.arma('melon','p0',P,[])),'elige',{}),3],
 'melon fin':()=>[hasta(base('j',G.arma('melon','p0',P,[])),'fin',{elige:'m'}),3],
 'golf ordena':()=>[hasta(base('j',G.arma('golf','p2',P,[])),'ordena',{}),3],
 'golf revisa':()=>[hasta(base('j',G.arma('golf','p2',P,[])),'revisa',{ordena:orden}),6],
 'golf tira':()=>[hasta(base('j',G.arma('golf','p2',P,[])),'tira',{ordena:orden}),2.3],
 'golf rueda':()=>[hasta(base('j',G.arma('golf','p2',P,[])),'rueda',{ordena:orden,tira:900}),1.1],
 'golf fin':()=>[hasta(base('j',G.arma('golf','p2',P,[])),'fin',{ordena:orden,tira:50}),3],
 'plinko sale':()=>{const v=hasta(base('j',G.arma('plinko','p1',P,[])),'sale',{});v.m.vi=1;return[v,9]},
 'tiempo sale':()=>[hasta(base('j',G.arma('tiempo','p2',P,[])),'sale',{}),9],
 'reloj sale':()=>{const v=hasta(base('j',G.arma('reloj','p4',P,[])),'sale',{});v.m.vi=2;return[v,9]},
 'golf sale':()=>{const v=hasta(base('j',G.arma('golf','p2',P,[])),'sale',{});v.m.vi=3;return[v,9]},
 'exp':()=>[base('j',G.arma('reloj','p4',P,[])),3],
 'rul gira':()=>[base('rul',{...G.armaRuleta(base('rul')),f:'gira',de:0,idx:7,vu:2,ti:{p0:[75]},i:0}),6.2],
 'rul otra':()=>[base('rul',{...G.armaRuleta(base('rul')),f:'otra',idx:7,i:1,ti:{p0:[75],p3:[40]}}),3],
 'rul fin':()=>[base('rul',{...G.armaRuleta(base('rul')),f:'fin',idx:11,i:2,w:'p3',ti:{p0:[75,40],p3:[40,45],p1:[80]}}),3],
 'gradas llama':()=>[{...base('sube',null,{i:2,az:0,a:['p0','p1','p2','p3']})},1.2],
 'gradas sortea':()=>[{...base('sube',null,{i:2,az:1,lis:['p4','p5','p2'],a:['p0','p1','p2','p3']})},2],
 'paq cosa':()=>{const v=hasta(base('paq',G.armaPaquete(base('',null,{rl:[{w:'p1',o:[]},{w:'p3',o:[]}]}),P)),'sale',{});v.m.vi=0;return[v,9]},
 'paq viaje':()=>{const v=hasta(base('paq',G.armaPaquete(base('',null,{rl:[{w:'p1',o:[]},{w:'p3',o:[]}]}),P)),'sale',{}),q=location.hash.split('=')[1];v.m.vi=1;if(q)v.m.pq[0][1]=P.find(p=>p.id===q);return[v,9]},
 'paq auto':()=>{const v=hasta(base('paq',G.armaPaquete(base('',null,{rl:[{w:'p1',o:[]},{w:'p3',o:[]}]}),P)),'sale',{});v.m.vi=2;return[v,9]},
 'paq sale1':()=>{const v=hasta(base('paq',G.armaPaquete(base('',null,{rl:[{w:'p1',o:[]},{w:'p3',o:[]}]}),P)),'sale',{});v.m.vi=0;return[v,9]},
 'paq sale2':()=>{const v=hasta(base('paq',G.armaPaquete(base('',null,{rl:[{w:'p1',o:[]},{w:'p3',o:[]}]}),P)),'sale',{});v.m.vi=1;return[v,9]},
 'paq sale3':()=>{const v=hasta(base('paq',G.armaPaquete(base('',null,{rl:[{w:'p1',o:[]},{w:'p3',o:[]}]}),P)),'sale',{});v.m.vi=2;return[v,9]},
 'paq elige':()=>[hasta(base('paq',G.armaPaquete(base('',null,{rl:[{w:'p1',o:[]},{w:'p3',o:[]}]}),P)),'ve1',{}),3],
 'paq revela':()=>[hasta(base('paq',G.armaPaquete(base('',null,{rl:[{w:'p1',o:[]},{w:'p3',o:[]}]}),P)),'r2',{ve1:'j',of1:30000,of2:32000}),3],
 'paq fin':()=>[hasta(base('paq',G.armaPaquete(base('',null,{rl:[{w:'p1',o:[]},{w:'p3',o:[]}]}),P)),'fin',{ve1:'j',of1:20000,of2:22000}),3]};
