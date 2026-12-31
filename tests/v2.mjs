import fs from 'fs';
let v=fs.readFileSync('v1.mjs','utf8');
v=v.replace(/go\(\);const v=\[\];for[\s\S]*?o\.push\('kicks '\+v\);/,
`for(const x of [0,-6,6,-9,9]){go();G.S.p.x=x;G.S.p.s=x;const v=[];for(let i=0;i<6;i++){H.tap('flip');for(let q=0;q<48;q++){G.stick(0,1);H.one()}v.push((Math.hypot(G.S.p.vs,G.S.p.vz)*2.237).toFixed(0)+G.S.p.st[0]+'z'+G.S.p.z.toFixed(0))}o.push('kicks x'+x+' '+v)}go();for(let i=0;i<10;i++){H.tap('grind');H.run(.45)}o.push('mash slow v'+G.S.p.vz.toFixed(1)+' z'+G.S.p.z.toFixed(0)+' '+G.S.p.st);`);
fs.writeFileSync('v3.mjs',v);
