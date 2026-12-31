// helpers for the recording tests: a scripted run that makes combos, and pictures of the editor
export const rlib2=()=>{A(5);
 window.REC=()=>{B(0,4,1);A(1);B(0,0,1);A(3);B(0,0,0);A(1);B(0,4,0);A(2)};
 window.wait=async f=>{for(let i=0;i<400;i++){if(f())return true;await new Promise(r=>setTimeout(r,20))}return false};
 window.lastTake=()=>[...G.shelf.takes.values()].sort((a,b)=>a.made-b.made).at(-1);
 // skate, flip, grab, manual, land, push: keeps going down the middle
 window.tricks=(n=6)=>{for(let i=0;i<n;i++){T(0,2,2);A(16);B(0,0,1);A(20);B(0,0,0);A(3);T(0,i%2?1:2,i%2?14:2);A(24);if(G.S.p.st==='air')A(12);T(0,7,2);A(26);T(0,7,1);B(0,0,1);A(16);B(0,0,0);A(4);T(0,2,2);A(70)}};
 window.takeOf=async(f)=>{REC();f();REC();const t=lastTake();G.goHome();return t.id};
 window.edit=async id=>{if(!G.film){if(G.phase!=='menu')T(0,9);if(G.card!=='tapes')$('tapb').click();G.openFilm(id);await wait(()=>G.film)}A(2)}};
