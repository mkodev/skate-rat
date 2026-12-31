import fs from 'fs';
let v=fs.readFileSync('v3.mjs','utf8');
v=v.replace(/for\(const x of \[0[\s\S]*?go\(\);for/,
`go();G.S.p.x=-6;G.S.p.s=-6;let l='';for(let i=0;i<4;i++){H.tap('flip');for(let q=0;q<48;q++){G.stick(0,1);H.one();if(i>0&&q%6==0){const p=G.S.p;l+=[p.st,p.z.toFixed(1),p.s.toFixed(1),p.y.toFixed(1),p.vz.toFixed(1),p.vs.toFixed(1),p.skid,p.push.toFixed(2)].join(' ')+'\\n'}}}o.push('LOG\\n'+l);go();for`);
fs.writeFileSync('v5.mjs',v);
