/* Mitopía v20.8 · 169: el interior de cada juego dibujado para su región.
   Cada juego conserva sus reglas y sus medidas de toque; cambia todo lo que se ve dentro del tablero.
   Técnica igual que la isla: una sola luz arriba a la derecha, tres grosores de línea, paleta corta. */
(function(){
"use strict";
if(typeof GAMES==="undefined")return;
const TAU=Math.PI*2;
const T={
  f(e,c,lw=2.6){c&&(e.fillStyle=c,e.fill());lw&&(e.lineWidth=lw,e.strokeStyle=OUT,e.lineJoin="round",e.lineCap="round",e.stroke())},
  el(e,x,y,rx,ry,c,lw,rot=0){e.beginPath();e.ellipse(x,y,Math.abs(rx),Math.abs(ry),rot,0,TAU);T.f(e,c,lw)},
  rr(e,x,y,w,h,r,c,lw){r=Math.min(r,w/2,h/2);e.beginPath();e.moveTo(x+r,y);e.arcTo(x+w,y,x+w,y+h,r);e.arcTo(x+w,y+h,x,y+h,r);e.arcTo(x,y+h,x,y,r);e.arcTo(x,y,x+w,y,r);e.closePath();T.f(e,c,lw)},
  po(e,p,c,lw){e.beginPath();for(let i=0;i<p.length;i+=2)i?e.lineTo(p[i],p[i+1]):e.moveTo(p[i],p[i+1]);e.closePath();T.f(e,c,lw)},
  ln(e,p,c,lw=2){e.beginPath();for(let i=0;i<p.length;i+=2)i?e.lineTo(p[i],p[i+1]):e.moveTo(p[i],p[i+1]);e.lineWidth=lw;e.strokeStyle=c||OUT;e.lineCap="round";e.lineJoin="round";e.stroke()},
  hi(e,x,y,rx,ry,rot=.6,al=.5){e.save();e.globalAlpha*=al;e.fillStyle="#fff";e.beginPath();e.ellipse(x,y,rx,ry,rot,0,TAU);e.fill();e.restore()},
  sh(e,x,y,rx,al=.16){e.fillStyle="rgba(30,15,40,"+al+")";e.beginPath();e.ellipse(x,y,rx,rx*.24,0,0,TAU);e.fill()},
  face(e,x,y,s=1,m=0){e.fillStyle=OUT;e.beginPath();e.ellipse(x-5*s,y,1.9*s,2.6*s,0,0,TAU);e.ellipse(x+5*s,y,1.9*s,2.6*s,0,0,TAU);e.fill();
    e.fillStyle="#fff";e.beginPath();e.arc(x-4.4*s,y-1*s,.75*s,0,TAU);e.arc(x+5.6*s,y-1*s,.75*s,0,TAU);e.fill();
    e.fillStyle="rgba(255,110,150,.5)";e.beginPath();e.ellipse(x-9.5*s,y+3.2*s,2.7*s,1.5*s,0,0,TAU);e.ellipse(x+9.5*s,y+3.2*s,2.7*s,1.5*s,0,0,TAU);e.fill();
    e.strokeStyle=OUT;e.lineWidth=Math.max(1,1.3*s);e.lineCap="round";e.beginPath();
    if(m===1){e.moveTo(x-2.6*s,y+5*s);e.quadraticCurveTo(x,y+2.6*s,x+2.6*s,y+5*s)}
    else if(m===2){e.moveTo(x-7.5*s,y-4.6*s);e.lineTo(x-3*s,y-3*s);e.moveTo(x+7.5*s,y-4.6*s);e.lineTo(x+3*s,y-3*s);e.moveTo(x-2.4*s,y+5*s);e.quadraticCurveTo(x,y+3*s,x+2.4*s,y+5*s)}
    else{e.moveTo(x-2.6*s,y+3*s);e.quadraticCurveTo(x,y+5.6*s,x+2.6*s,y+3*s)}
    e.stroke()},
  star(e,x,y,R,r,n,rot=0){e.beginPath();for(let i=0;i<n*2;i++){const a=rot-Math.PI/2+i*Math.PI/n,q=i%2?r:R;i?e.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q):e.moveTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}e.closePath()},
  cloud(e,x,y,w,c,lw=2.6){e.beginPath();e.moveTo(x-w*.46,y+10);e.quadraticCurveTo(x-w*.56,y-4,x-w*.38,y-8);e.quadraticCurveTo(x-w*.34,y-24,x-w*.12,y-18);e.quadraticCurveTo(x,y-32,x+w*.16,y-18);e.quadraticCurveTo(x+w*.38,y-24,x+w*.4,y-6);e.quadraticCurveTo(x+w*.56,y-2,x+w*.46,y+10);e.closePath();T.f(e,c,lw)},
  leaf(e,x,y,l,w,rot,c,lw=2){e.save();e.translate(x,y);e.rotate(rot);e.beginPath();e.moveTo(0,0);e.quadraticCurveTo(w,-l*.5,0,-l);e.quadraticCurveTo(-w,-l*.5,0,0);T.f(e,c,lw);lw&&T.ln(e,[0,-l*.12,0,-l*.82],OUT,1);e.restore()},
  flor(e,x,y,r,c,c2="#ffd23f",n=5){for(let i=0;i<n;i++){const a=i/n*TAU-1.57;e.beginPath();e.arc(x+Math.cos(a)*r*.62,y+Math.sin(a)*r*.62,r*.46,0,TAU);T.f(e,c,1.4)}e.beginPath();e.arc(x,y,r*.36,0,TAU);T.f(e,c2,1.2)},
  hongo(e,x,y,s,c="#ff5a6e"){T.rr(e,x-5*s,y-14*s,10*s,15*s,4*s,"#fff3df",2);e.beginPath();e.moveTo(x-17*s,y-12*s);e.quadraticCurveTo(x-16*s,y-34*s,x,y-34*s);e.quadraticCurveTo(x+16*s,y-34*s,x+17*s,y-12*s);e.quadraticCurveTo(x,y-7*s,x-17*s,y-12*s);T.f(e,c,2.4);
    e.fillStyle="#fff";e.beginPath();e.arc(x-7*s,y-21*s,3*s,0,TAU);e.arc(x+5*s,y-27*s,2.4*s,0,TAU);e.arc(x+9*s,y-17*s,2*s,0,TAU);e.fill();T.hi(e,x+8*s,y-28*s,3.4*s,1.6*s,.7,.45)},
  vela(e,x,y,s){T.rr(e,x-9*s,y-30*s,18*s,46*s,5*s,"#fff1e0",2.4);T.ln(e,[x-3*s,y-22*s,x-3*s,y-10*s],"#f1cfa8",2*s);glow(e,x,y-44*s,30*s,"rgba(255,180,60,.75)");e.beginPath();e.moveTo(x,y-58*s);e.quadraticCurveTo(x+9*s,y-42*s,x,y-34*s);e.quadraticCurveTo(x-9*s,y-42*s,x,y-58*s);T.f(e,"#ffb03a",2);T.el(e,x,y-40*s,2.6*s,4*s,"#fff3b0",0);T.face(e,x,y-12*s,.8*s,1)}
};
const sway=(t,k=1)=>Math.sin(t*1.6+k)*.08;
const tierra=(e,a,y,c,c2,ink=1)=>{e.beginPath();e.moveTo(0,y);for(let x=0;x<=a.gw+40;x+=40)e.quadraticCurveTo(x+20,y-5+hash(x)*6,x+40,y);e.lineTo(a.gw,a.gh);e.lineTo(0,a.gh);e.closePath();T.f(e,c,ink?2.6:0);if(c2){e.fillStyle=c2;e.fillRect(0,y+16,a.gw,a.gh-y)}};
const pet=(e,a,x,y,s,dir=1,rot=0)=>petAt(e,x,y,s,dir,a.hurtT>0?"surprised":"happy",rot,a.hurtT>0&&Math.sin(a.t*40)>0?.4:1);

/* ───────── 1 · Atrapar lo que cae: luciérnagas (Bosque) y pétalos (Bruma) ───────── */
const CAE={
  luciernagas:{sky:["#0f1a3e","#244a5a","#2f6a4a"],
    piso(e,a){const y=a.gh-50;
      for(let i=0;i<6;i++){const x=(i+.5)*a.gw/6+hash(i+2)*30-15,h=150+hash(i)*120;T.po(e,[x-10,y,x-7,y-h,x+7,y-h,x+10,y],"#1d3a40",0);e.fillStyle="#1f4a44";e.beginPath();e.arc(x,y-h,46+hash(i+5)*20,0,TAU);e.arc(x-34,y-h+22,30,0,TAU);e.arc(x+34,y-h+22,30,0,TAU);e.fill()}
      tierra(e,a,y,"#3f8a52","#2f6e44");
      for(let i=0;i<9;i++){const x=hash(i+11)*a.gw;T.leaf(e,x,y+8,22+hash(i)*10,7,-.5+hash(i+3),"#58b368",1.6);T.leaf(e,x+6,y+8,18,6,.5,"#4aa15c",1.6)}
      T.hongo(e,a.gw*.1,y+6,1.25);T.hongo(e,a.gw*.1+26,y+8,.8,"#ff8fb3");T.hongo(e,a.gw*.9,y+6,1.1,"#b98cff");
      const tx=a.gw*.78;T.rr(e,tx-26,y-22,52,30,8,"#8a5a3c",2.6);T.el(e,tx,y-22,26,8,"#c99a6a",2.6);e.strokeStyle="#8a5a3c";e.lineWidth=1.6;e.beginPath();e.ellipse(tx,y-22,15,4.5,0,0,TAU);e.stroke();e.beginPath();e.ellipse(tx,y-22,6,1.8,0,0,TAU);e.stroke();glow(e,tx,y-26,34,"rgba(200,255,140,.35)")},
    pieza(e,o,a){const b=Math.sin(o.ph*18)*.5;
      if(o.k==="bad"){e.save();e.translate(o.x,o.y);e.rotate(o.ph*1.4);T.star(e,0,0,19,11,9);T.f(e,"#9a5ae0",2.4);e.restore();T.hi(e,o.x+5,o.y-6,4,2,.6,.5);T.face(e,o.x,o.y+1,.85,2);return}
      const arco=o.k==="arco",c=arco?`hsl(${(G.t*200)%360},100%,72%)`:"#f4ff8a";
      glow(e,o.x,o.y+4,arco?44:30,arco?`hsla(${(G.t*200)%360},100%,70%,.8)`:"rgba(240,255,120,.85)");
      e.save();e.translate(o.x,o.y);
      e.globalAlpha=.75;T.el(e,-9,-9,9,4.6,"#eafcff",1.2,-.5+b);T.el(e,9,-9,9,4.6,"#eafcff",1.2,.5-b);e.globalAlpha=1;
      T.el(e,0,5,7.5,9,c,2.2);T.el(e,0,-4,6.6,6,"#5a3a2a",2.2);T.hi(e,3,2,2.4,1.4,.6,.7);
      T.ln(e,[-3,-9,-6,-14],OUT,1.4);T.ln(e,[3,-9,6,-14],OUT,1.4);T.face(e,0,-4,.52);
      if(arco){T.star(e,0,-19,6,2.6,5,G.t);T.f(e,"#ffe066",1.4)}
      e.restore()}},
  petalos:{sky:null,
    piso(e,a){const y=a.gh-50;
      for(let i=0;i<4;i++){const L=i<2,x=L?18+i*26:a.gw-18-(i-2)*26;for(let k=0;k<6;k++){T.rr(e,x-6,y-60*(k+1)-10,12,58,5,k%2?"#7fb86a":"#8cc474",2);T.ln(e,[x-6,y-60*k-12,x+6,y-60*k-12],OUT,1.6)}T.leaf(e,x,y-200-i*20,34,8,L?1.1:-1.1,"#9ad27e",1.6);T.leaf(e,x,y-280,30,7,L?.8:-.8,"#86c46c",1.6)}
      tierra(e,a,y,"#b9c9b4","#9fb39c");
      for(let i=0;i<7;i++){const x=(i+.5)*a.gw/7;T.el(e,x,y+22,34,9,i%2?"#d7dfd2":"#c7d2c2",1.8);T.hi(e,x+10,y+19,8,2,0,.5)}
      const lx=a.gw*.84;T.rr(e,lx-7,y-34,14,36,3,"#b5b0a8",2.4);T.rr(e,lx-16,y-60,32,26,5,"#c9c4bc",2.4);T.rr(e,lx-8,y-54,16,14,3,"#ffe9a6",1.6);glow(e,lx,y-47,26,"rgba(255,230,150,.6)");T.po(e,[lx-24,y-58,lx,y-80,lx+24,y-58],"#8f8a84",2.4);T.el(e,lx,y-82,4,4,"#8f8a84",2);
      T.el(e,a.gw*.16,y+2,26,14,"#8fa08c",2.4);T.el(e,a.gw*.16+22,y+6,16,9,"#a3b3a0",2.2);T.hi(e,a.gw*.16+8,y-6,8,3,.4,.4)},
    pieza(e,o,a){e.save();e.translate(o.x,o.y);
      if(o.k==="bad"){e.beginPath();e.moveTo(0,-20);e.quadraticCurveTo(15,2,0,15);e.quadraticCurveTo(-15,2,0,-20);T.f(e,"#9aa7b4",2.4);T.hi(e,4,-4,2.6,5,.4,.5);T.face(e,0,3,.7,1);e.restore();return}
      if(o.k==="arco"){glow(e,0,0,40,"rgba(255,220,110,.7)");e.rotate(Math.sin(o.ph*2)*.3);for(let i=-2;i<=2;i++)T.leaf(e,0,8,26,8,i*.5,i%2?"#ffd86a":"#ffe9a6",1.8);T.el(e,0,6,7,4,"#ff9ec4",1.6);e.restore();return}
      e.rotate(o.ph*2.2);e.beginPath();e.moveTo(0,14);e.bezierCurveTo(16,6,13,-14,3,-13);e.lineTo(0,-8);e.lineTo(-3,-13);e.bezierCurveTo(-13,-14,-16,6,0,14);T.f(e,["#ffb7d5","#ff9ec4","#ffd1e3"][Math.floor(o.x)%3],2.2);T.ln(e,[0,-6,0,9],"#e86a9a",1.2);T.hi(e,5,-2,2.4,5,.4,.5);e.restore()}}
};
GAMES.luciernagas.draw=function(e,a){const t=this.th||{},K=CAE[a.id]||CAE.luciernagas;gsky(e,a,...(t.sky||K.sky||CAE.luciernagas.sky));K.piso(e,a);for(const o of a.items)K.pieza(e,o,a);T.sh(e,a.x,a.gh-48,40);pet(e,a,a.x,a.gh-50,130,a.dir)};

/* ───────── 2 · Nado entre corales (Arrecife) ───────── */
GAMES.nado.draw=function(e,a){const t=this.th||{};gsky(e,a,...(t.sky||["#0a3466","#147fb0","#3cc8c8"]));
  e.save();e.globalCompositeOperation="lighter";for(let o=0;o<5;o++){e.fillStyle="rgba(200,250,255,.06)";e.beginPath();e.moveTo(o*a.gw/4,0);e.lineTo(o*a.gw/4+80,0);e.lineTo(o*a.gw/4+260,a.gh);e.lineTo(o*a.gw/4+160,a.gh);e.fill()}e.restore();
  for(let i=0;i<10;i++){const x=(hash(i)*a.gw*1.4-a.t*26*(1+i%3)*.4)%(a.gw+60);const bx=x<0?x+a.gw+60:x,by=a.gh-((a.t*40*(1+hash(i+4))+hash(i+2)*a.gh)%(a.gh+40));e.strokeStyle="rgba(230,250,255,.55)";e.lineWidth=1.6;e.beginPath();e.arc(bx,by,3+hash(i+7)*5,0,TAU);e.stroke()}
  for(let i=0;i<8;i++){const x=(i+.5)*a.gw/8,h=50+hash(i+3)*60,w=Math.sin(a.t*1.4+i)*10;e.beginPath();e.moveTo(x-7,a.gh);e.quadraticCurveTo(x-10+w,a.gh-h*.5,x+w*1.4,a.gh-h);e.quadraticCurveTo(x+10+w,a.gh-h*.5,x+7,a.gh);T.f(e,i%2?"#2f9a7a":"#3fb28a",1.8)}
  for(const o of a.cols){[[0,o.cy-o.gap/2,0],[o.cy+o.gap/2,a.gh,1]].forEach(([s,i,n])=>{const c=n?"#ff8fa8":"#ffb347",c2=n?"#ff6f93":"#ff9a2e",y0=n?s:-30,h=n?a.gh+30-s:i+30;
      T.rr(e,o.x-33,y0,66,h,26,c,3);
      for(let r=(n?s+46:i-46);n?r<a.gh:r>0;r+=n?44:-44){T.el(e,o.x-33,r,13,11,c,2.4);T.el(e,o.x+33,r+20*(n?1:-1),13,11,c,2.4);e.fillStyle=c;e.fillRect(o.x-26,r-10,52,40)}
      e.fillStyle="rgba(255,255,255,.3)";for(let r=(n?s+30:i-30),q=0;n?r<a.gh-10:r>10;r+=n?30:-30,q++){e.beginPath();e.arc(o.x-12+(q%2)*22,r,5,0,TAU);e.fill()}
      const cy=n?s:i;T.rr(e,o.x-42,cy-(n?4:22),84,26,13,c2,3);T.hi(e,o.x+22,cy-(n?-2:16),10,3,0,.45);
      for(let q=-2;q<=2;q++){const tx=o.x+q*15,w=Math.sin(a.t*3+q+o.x*.01)*4,d=n?-1:1;e.beginPath();e.moveTo(tx-4,cy+(n?-2:2));e.quadraticCurveTo(tx+w,cy+d*16,tx+w,cy+d*20);e.quadraticCurveTo(tx+w,cy+d*16,tx+4,cy+(n?-2:2));T.f(e,n?"#ffd1dd":"#ffe2a8",1.6)}
      if(n){e.save();e.translate(o.x+14,cy+50);e.rotate(.3);T.star(e,0,0,11,5,5);T.f(e,"#ffd23f",1.8);e.restore()}});
    if(o.pearl){glow(e,o.x,o.cy,32,"rgba(255,230,240,.8)");e.beginPath();e.moveTo(o.x-19,o.cy+5);e.quadraticCurveTo(o.x,o.cy+24,o.x+19,o.cy+5);e.closePath();T.f(e,"#c9a7ff",2.2);e.beginPath();e.moveTo(o.x-19,o.cy+3);e.quadraticCurveTo(o.x-16,o.cy-22,o.x+19,o.cy+3);e.closePath();T.f(e,"#e3d0ff",2.2);[-9,0,9].forEach(q=>T.ln(e,[o.x+q*.4,o.cy-12+Math.abs(q)*.5,o.x+q,o.cy+2],"#a888e0",1.2));T.el(e,o.x,o.cy+4,9,9,t.pearl||"#fffaf3",2);T.hi(e,o.x+3,o.cy+1,2.6,1.6,.6,.8)}}
  petAt(e,a.gw*.3,a.y+55,120,1,"happy",clamp(a.vy/1400,-.5,.6))};

/* ───────── 3 · Carreras: lava (Volcán) y patinaje (Escarcha) ───────── */
const CORRE={
  lava:{sky:["#22091a","#6a1a22","#ff6a2a"],
    lejos(e,a,x){T.po(e,[x-150,a.gy,x-34,a.gy-196,x+34,a.gy-196,x+150,a.gy],"#3a1420",0);T.po(e,[x-34,a.gy-196,x-18,a.gy-180,x,a.gy-190,x+18,a.gy-178,x+34,a.gy-196],"#ff7a2a",0);T.ln(e,[x-6,a.gy-186,x-14,a.gy-130,x-4,a.gy-90],"#ff9a3a",5);glow(e,x,a.gy-200,70,"rgba(255,120,40,.4)")},
    suelo(e,a){e.fillStyle="#2e2028";e.fillRect(0,a.gy,a.gw,a.gh-a.gy);e.fillStyle="#3c2a34";e.fillRect(0,a.gy,a.gw,14);
      for(let i=-1;i<8;i++){const x=i*150-a.dist%150;T.ln(e,[x+20,a.gy+34,x+52,a.gy+52,x+44,a.gy+78,x+84,a.gy+96],"#ff7a2a",3);T.ln(e,[x+52,a.gy+52,x+86,a.gy+46],"#ffb347",2)}},
    pozo(e,a,s){const l=s.x-s.w/2;glow(e,s.x,a.gy,s.w,"rgba(255,170,60,.55)");e.fillStyle="#ff6a1a";e.fillRect(l,a.gy,s.w,a.gh-a.gy);e.beginPath();e.moveTo(l,a.gy+10);for(let x=0;x<=s.w;x+=10)e.lineTo(l+x,a.gy+10+Math.sin(a.t*5+x*.3)*3);e.lineTo(l+s.w,a.gy);e.lineTo(l,a.gy);e.closePath();e.fillStyle="#ffcf3f";e.fill();
      for(let i=0;i<3;i++){const p=(a.t*.8+hash(i+s.w))%1;T.el(e,l+s.w*(.2+i*.3),a.gy+34-p*26,5*(1-p)+2,5*(1-p)+2,"#ffb347",1.4)}},
    roca(e,a,s){T.sh(e,s.x,a.gy+2,30);T.po(e,[s.x-28,a.gy,s.x-20,a.gy-40,s.x-4,a.gy-56,s.x+12,a.gy-46,s.x+28,a.gy],"#4a3458",3);T.po(e,[s.x-4,a.gy-56,s.x+12,a.gy-46,s.x+6,a.gy-18,s.x-6,a.gy-22],"#6a4c7c",0);T.hi(e,s.x+10,a.gy-40,3,7,.3,.5);T.face(e,s.x-2,a.gy-16,.9,2)},
    moneda(e,a,s){glow(e,s.x,s.y,30,"rgba(255,170,60,.9)");const f=Math.sin(a.t*9+s.x)*2;e.beginPath();e.moveTo(s.x,s.y-18-f);e.quadraticCurveTo(s.x+15,s.y-2,s.x+9,s.y+10);e.quadraticCurveTo(s.x,s.y+17,s.x-9,s.y+10);e.quadraticCurveTo(s.x-15,s.y-2,s.x,s.y-18-f);T.f(e,"#ff8a1a",2.2);T.el(e,s.x,s.y+4,5.5,7,"#ffe066",0);T.face(e,s.x,s.y+4,.6)}},
  patinaje:{sky:null,
    lejos(e,a,x){T.po(e,[x-150,a.gy,x,a.gy-200,x+150,a.gy],"#93a7b4",0);T.po(e,[x-45,a.gy-140,x,a.gy-200,x+45,a.gy-140,x+22,a.gy-152,x,a.gy-134,x-22,a.gy-150],"#fff",0);T.po(e,[x,a.gy-200,x+150,a.gy,x+70,a.gy],"rgba(40,60,90,.14)",0)},
    suelo(e,a){e.fillStyle="#bfe3f2";e.fillRect(0,a.gy,a.gw,a.gh-a.gy);e.fillStyle="#e9f8ff";e.fillRect(0,a.gy,a.gw,12);
      for(let i=-1;i<9;i++){const x=i*120-a.dist%120;T.ln(e,[x+10,a.gy+30,x+60,a.gy+26],"rgba(255,255,255,.9)",2.4);T.ln(e,[x+50,a.gy+62,x+110,a.gy+56],"rgba(255,255,255,.7)",2);T.ln(e,[x+20,a.gy+92,x+44,a.gy+90],"rgba(120,170,200,.5)",1.6)}},
    pozo(e,a,s){const l=s.x-s.w/2;e.fillStyle="#2f6f9a";e.fillRect(l,a.gy,s.w,a.gh-a.gy);e.fillStyle="#4a93bd";e.fillRect(l,a.gy,s.w,10);T.po(e,[l,a.gy,l+10,a.gy+9,l+4,a.gy+18,l-6,a.gy+12],"#e9f8ff",1.6);T.po(e,[l+s.w,a.gy,l+s.w-10,a.gy+9,l+s.w-3,a.gy+18,l+s.w+6,a.gy+12],"#e9f8ff",1.6);
      const b=Math.sin(a.t*2+s.w)*3;T.po(e,[s.x-16,a.gy+26+b,s.x-6,a.gy+16+b,s.x+14,a.gy+20+b,s.x+18,a.gy+32+b,s.x-8,a.gy+36+b],"#f4fcff",2)},
    roca(e,a,s){T.sh(e,s.x,a.gy+2,30,.12);e.beginPath();e.moveTo(s.x-30,a.gy);e.quadraticCurveTo(s.x-26,a.gy-36,s.x-6,a.gy-38);e.quadraticCurveTo(s.x-2,a.gy-56,s.x+12,a.gy-50);e.quadraticCurveTo(s.x+28,a.gy-34,s.x+30,a.gy);e.closePath();T.f(e,"#fff",3);e.beginPath();e.moveTo(s.x-30,a.gy);e.quadraticCurveTo(s.x-22,a.gy-14,s.x-4,a.gy-10);e.quadraticCurveTo(s.x-14,a.gy-4,s.x-12,a.gy);e.closePath();e.fillStyle="rgba(120,170,210,.4)";e.fill();T.face(e,s.x+2,a.gy-22,.9);T.ln(e,[s.x+22,a.gy-30,s.x+36,a.gy-42,s.x+33,a.gy-50],"#8a5a3c",2.4);T.ln(e,[s.x+36,a.gy-42,s.x+43,a.gy-42],"#8a5a3c",2.2)},
    moneda(e,a,s){glow(e,s.x,s.y,30,"rgba(170,230,255,.9)");e.save();e.translate(s.x,s.y);e.rotate(a.t*1.5);for(let i=0;i<6;i++){e.rotate(Math.PI/3);T.ln(e,[0,0,0,-15],"#4fc3ff",3);T.ln(e,[0,-9,-4,-13],"#4fc3ff",2);T.ln(e,[0,-9,4,-13],"#4fc3ff",2)}e.restore();T.el(e,s.x,s.y,4,4,"#fff",1.4)}}
};
GAMES.lava.draw=function(e,a){const t=this.th||{},K=CORRE[a.id]||CORRE.lava;gsky(e,a,...(t.sky||K.sky||CORRE.lava.sky));
  const o=a.dist*.2;for(let s=-1;s<5;s++)K.lejos(e,a,s*300-o%300+160);
  K.suelo(e,a);for(const s of a.obs)s.k==="pozo"&&K.pozo(e,a,s);
  T.ln(e,[0,a.gy,a.gw,a.gy],OUT,3);for(const s of a.obs)s.k==="pozo"&&(e.fillStyle=K===CORRE.lava?"#ff6a1a":"#4a93bd",e.fillRect(s.x-s.w/2+2,a.gy-2,s.w-4,5));
  for(const s of a.obs){s.k==="roca"&&K.roca(e,a,s);s.k==="brasa"&&!s.got&&K.moneda(e,a,s)}
  a.y>=a.gy-2&&T.sh(e,a.gw*.25,a.gy+3,34);petAt(e,a.gw*.25,a.y,120,1,"happy",a.vy*3e-4)};

/* ───────── 4 · Trineo veloz (Nieve) ───────── */
GAMES.trineo.draw=function(e,a){const t=this.th||{};gsky(e,a,...(t.sky||["#dff0ff","#f4fbff"]));
  const riel=!!t.rail,L=[0,1,2].map(s=>this.lx(a,s)),w=L[2]-L[0]+150,x0=L[0]-75;
  e.fillStyle=riel?"rgba(60,40,70,.55)":"rgba(255,255,255,.72)";e.fillRect(x0,0,w,a.gh);
  for(let s=0;s<3;s++){const x=L[s];e.fillStyle=riel?"rgba(120,90,160,.25)":"rgba(170,205,235,.28)";e.fillRect(x-54,0,108,a.gh);
    if(riel){e.fillStyle="#6b4228";for(let n=-(a.off%40);n<a.gh;n+=40)e.fillRect(x-40,n,80,8);e.fillStyle="#b9b0a6";e.fillRect(x-34,0,6,a.gh);e.fillRect(x+28,0,6,a.gh)}
    else{for(let n=-(a.off%70);n<a.gh;n+=70){T.ln(e,[x-22,n,x-22,n+34],"rgba(130,170,205,.7)",3);T.ln(e,[x+22,n+20,x+22,n+54],"rgba(130,170,205,.7)",3)}}}
  [[x0,-1],[x0+w,1]].forEach(([bx,d])=>{e.beginPath();e.moveTo(bx,-10);for(let y=-(a.off%90)-90;y<a.gh+90;y+=90)e.quadraticCurveTo(bx+d*-16,y+45,bx,y+90);e.lineTo(bx+d*400,a.gh+90);e.lineTo(bx+d*400,-10);e.closePath();T.f(e,riel?"#3a2a44":"#f7fcff",2.6);
    for(let y=-(a.off%180)-60;y<a.gh+80;y+=180){const px=bx+d*(34+hash(Math.floor((y+a.off)/180)+(d>0?9:3))*40);riel?T.po(e,[px-14,y+40,px-6,y+6,px+8,y,px+16,y+40],"#6a5a7a",2.2):pino(e,px,y+40,.7)}});
  for(const s of a.items){const i=this.lx(a,s.l);
    if(t.good==="gem"){if(s.k==="copo"){glow(e,i,s.y,30,"rgba(200,150,255,.6)");T.po(e,[i,s.y-18,i+14,s.y-4,i,s.y+18,i-14,s.y-4],"#b07cff",2.4);T.po(e,[i,s.y-18,i+14,s.y-4,i,s.y-2],"#d0acff",0);T.hi(e,i+4,s.y-9,2,4,.5,.7)}else{T.sh(e,i,s.y+22,40);T.po(e,[i-40,s.y+20,i-24,s.y-24,i+10,s.y-34,i+40,s.y+20],t.obs||"#6a5a7a",3);T.po(e,[i+10,s.y-34,i+40,s.y+20,i+14,s.y+20,i-2,s.y-10],"rgba(255,255,255,.14)",0);T.face(e,i-2,s.y+2,1,2)}continue}
    if(s.k==="pino"){T.sh(e,i,s.y+42,34,.12);pino(e,i,s.y+40,1.2)}
    else if(s.k==="roca"){T.sh(e,i,s.y+16,46,.12);e.beginPath();e.ellipse(i,s.y+12,44,30,0,Math.PI,0);e.closePath();T.f(e,"#8aa6c6",3);e.beginPath();e.ellipse(i,s.y-6,36,14,0,Math.PI,0);e.quadraticCurveTo(i+18,s.y+2,i,s.y-3);e.quadraticCurveTo(i-18,s.y+4,i-36,s.y-6);T.f(e,"#fff",2.2);T.face(e,i,s.y+4,1,1)}
    else{glow(e,i,s.y,28,"rgba(150,220,255,.7)");e.save();e.translate(i,s.y);e.rotate(G.t*2);for(let n=0;n<6;n++){e.rotate(Math.PI/3);T.ln(e,[0,0,0,-16],"#4fc3ff",3.4);T.ln(e,[0,-10,-5,-14],"#4fc3ff",2.2);T.ln(e,[0,-10,5,-14],"#4fc3ff",2.2)}e.restore();T.el(e,i,s.y,4,4,"#fff",1.4)}}
  const o=a.gh-170;T.sh(e,a.x,o+40,60,.14);
  T.ln(e,[a.x-58,o+36,a.x+56,o+36],OUT,7);T.ln(e,[a.x-58,o+36,a.x+56,o+36],riel?"#b9b0a6":"#e8384f",3.4);e.beginPath();e.moveTo(a.x+56,o+36);e.quadraticCurveTo(a.x+74,o+34,a.x+66,o+18);e.lineWidth=7;e.strokeStyle=OUT;e.stroke();e.lineWidth=3.4;e.strokeStyle=riel?"#b9b0a6":"#e8384f";e.stroke();
  T.ln(e,[a.x-40,o+34,a.x-40,o+22],OUT,4);T.ln(e,[a.x+40,o+34,a.x+40,o+22],OUT,4);
  T.rr(e,a.x-54,o+8,108,18,8,riel?"#8a5a3c":"#c98a4a",3);[-30,0,30].forEach(q=>T.ln(e,[a.x+q-12,o+13,a.x+q+12,o+13],"#f0c080",2));
  pet(e,a,a.x,o+14,120,1,(this.lx(a,a.lane)-a.x)*.004)};
function pino(e,x,y,s){T.rr(e,x-5*s,y-16*s,10*s,18*s,3*s,"#8a5a3c",2);[[0,34,30],[-22,28,24],[-42,22,18]].forEach(([dy,w,h],k)=>{T.po(e,[x-w*s,y+(dy-12)*s,x,y+(dy-12-h*1.5)*s,x+w*s,y+(dy-12)*s],k%2?"#3c8a6e":"#2f7a62",2.4);e.beginPath();e.moveTo(x-w*.46*s,y+(dy-12-h*.8)*s);e.lineTo(x,y+(dy-12-h*1.5)*s);e.lineTo(x+w*.46*s,y+(dy-12-h*.8)*s);e.quadraticCurveTo(x+w*.2*s,y+(dy-12-h*.6)*s,x,y+(dy-12-h*.84)*s);e.quadraticCurveTo(x-w*.2*s,y+(dy-12-h*.56)*s,x-w*.46*s,y+(dy-12-h*.8)*s);T.f(e,"#fff",1.6)})}

/* ───────── 5 · Repetir la secuencia: Ritmo neón (Ciudad Neón) y Coro de caracolas ───────── */
const SIGUE={
  ritmo:{sky:["#07041a","#2a0a4a","#5a1a6a"],cols:["#ff3df0","#2be4ff","#ffe066","#7cff6a"],
    fondo(e,a){for(let i=0;i<12;i++){const n=100+hash(i)*260,x=i*a.gw/12,w=a.gw/12-6,v=n*(.86+.14*Math.sin(a.t*3+i*1.7));e.fillStyle="#160d34";e.fillRect(x,a.gh-v,w,v);e.fillStyle=["#ff3df0","#2be4ff","#ffe066","#7cff6a"][i%4];e.fillRect(x,a.gh-v,w,4);
        for(let r=0;r<Math.floor(v/26);r++)for(let c=0;c<2;c++)if(hash(i*31+r*7+c)>.45){e.fillStyle=hash(i+r+c)>.5?"rgba(255,230,140,.75)":"rgba(140,230,255,.6)";e.fillRect(x+w*.2+c*w*.4,a.gh-v+14+r*26,w*.2,10)}}},
    tecla(e,a,i,n,c,on){const s=i.s,x=i.x-s/2,y=i.y-s/2;on&&glow(e,i.x,i.y,s,c+"aa");
      T.rr(e,x,y+6,s,s,26,"#0d0824",3);T.rr(e,x,y-(on?-3:0),s,s-6,26,on?c:shade(c,-.62),3);
      e.save();e.shadowColor=c;e.shadowBlur=on?26:10;e.lineWidth=4;e.strokeStyle=c;e.beginPath();const r=s*.34;e.arc(i.x,i.y-3+(on?3:0),r,0,TAU);e.stroke();e.restore();
      const cy=i.y-3+(on?3:0),k=s/150;e.save();e.translate(i.x,cy);e.scale(k,k);e.fillStyle=on?"#fff":c;e.strokeStyle=on?"#fff":c;e.lineWidth=6;e.lineCap="round";e.lineJoin="round";
      if(n===0){e.beginPath();e.ellipse(-12,18,13,10,-.3,0,TAU);e.fill();e.beginPath();e.moveTo(0,16);e.lineTo(0,-28);e.lineTo(22,-18);e.stroke()}
      else if(n===1){e.beginPath();e.moveTo(8,-32);e.lineTo(-16,4);e.lineTo(0,4);e.lineTo(-8,32);e.lineTo(18,-6);e.lineTo(3,-6);e.closePath();e.fill()}
      else if(n===2){T.star(e,0,0,30,13,5);e.fill()}
      else{e.beginPath();e.moveTo(0,26);e.bezierCurveTo(-44,-4,-22,-36,0,-14);e.bezierCurveTo(22,-36,44,-4,0,26);e.fill()}
      e.restore();T.hi(e,i.x+s*.26,y+s*.16,s*.1,s*.04,.5,on?.6:.25)}},
  coro:{sky:null,cols:["#ff9ec4","#ffcf3f","#7fe3d6","#c9a7ff"],
    fondo(e,a){const y=a.gh-150;for(let k=0;k<3;k++){e.beginPath();e.moveTo(0,y+k*22);for(let x=0;x<=a.gw+30;x+=30)e.quadraticCurveTo(x+15,y+k*22-7+Math.sin(a.t*1.6+k+x*.02)*4,x+30,y+k*22);e.lineTo(a.gw,a.gh);e.lineTo(0,a.gh);e.closePath();T.f(e,["#7fd6d0","#a6e6dc","#f6e3b4"][k],k===2?2.2:0)}
      e.fillStyle="#efd49a";e.fillRect(0,y+70,a.gw,a.gh);
      for(let i=0;i<10;i++){const x=hash(i+2)*a.gw,yy=y+78+hash(i+9)*60;i%3?T.el(e,x,yy,5,3,"#e3c282",0):(e.save(),e.translate(x,yy),T.star(e,0,0,9,4,5,hash(i)*3),T.f(e,"#ff9a7a",1.6),e.restore())}},
    tecla(e,a,i,n,c,on){const s=i.s,k=(on?1.08:1)*s/150;T.sh(e,i.x,i.y+s*.36,s*.4,.14);on&&glow(e,i.x,i.y,s*.95,c+"bb");
      e.save();e.translate(i.x,i.y);e.scale(k,k);const d=shade(c,-.28),l=shade(c,.3);
      if(n===0){e.beginPath();e.moveTo(-12,52);e.lineTo(-62,-6);e.quadraticCurveTo(-58,-46,-28,-52);e.quadraticCurveTo(0,-66,28,-52);e.quadraticCurveTo(58,-46,62,-6);e.lineTo(12,52);e.closePath();T.f(e,c,3.4);[-40,-20,0,20,40].forEach(q=>T.ln(e,[q*.2,46,q*1.2,-40+Math.abs(q)*.4],d,3));T.rr(e,-18,42,36,16,6,l,3)}
      else if(n===1){e.beginPath();e.moveTo(-58,30);e.quadraticCurveTo(-20,-60,40,-44);e.quadraticCurveTo(70,-30,54,6);e.quadraticCurveTo(36,50,-20,48);e.closePath();T.f(e,c,3.4);e.beginPath();e.moveTo(10,-10);e.quadraticCurveTo(44,-20,40,12);e.quadraticCurveTo(26,36,-14,32);e.quadraticCurveTo(-6,2,10,-10);T.f(e,"#ffe9f2",2.6);[-34,-16,0].forEach(q=>T.ln(e,[q-6,20+q*.3,q+10,-36-q*.4],d,2.6))}
      else if(n===2){T.el(e,0,0,56,50,c,3.4);e.strokeStyle=d;e.lineWidth=4;e.lineCap="round";e.beginPath();for(let q=0;q<70;q++){const an=q*.22,r=4+q*.62;q?e.lineTo(Math.cos(an)*r,Math.sin(an)*r*.9):e.moveTo(4,0)}e.stroke();T.el(e,42,30,16,10,l,3,-.4)}
      else{T.star(e,0,2,62,28,5,Math.sin(a.t*1.2)*.06);T.f(e,c,3.4);for(let q=0;q<5;q++){const an=-Math.PI/2+q*TAU/5;T.el(e,Math.cos(an)*30,2+Math.sin(an)*30,4,4,l,0)}}
      T.hi(e,24,-34,13,5,.5,.5);T.face(e,0,n===1?12:8,2.1,on?0:1);e.restore();
      if(on)for(let q=0;q<2;q++){const nx=i.x+(q?1:-1)*s*.42,ny=i.y-s*.4-Math.sin(a.t*8+q)*6;T.el(e,nx,ny+8,5,4,"#fff",1.6,-.3);T.ln(e,[nx+4,ny+7,nx+4,ny-8,nx+11,ny-5],"#fff",2.2)}}}
};
GAMES.ritmo.draw=function(e,a){const t=this.th||{},K=SIGUE[a.id]||SIGUE.ritmo;gsky(e,a,...(t.sky||K.sky||SIGUE.ritmo.sky));K.fondo(e,a);
  const s=[0,1,2,3].map(i=>(t.cols||K.cols)[i]||SIGUE.ritmo.cols[i]);
  this.pads(a).forEach((i,n)=>{K.tecla(e,a,i,n,s[n],a.lit===n);e.font='800 15px "Baloo 2",sans-serif';e.textAlign="center";e.textBaseline="middle";e.fillStyle="rgba(20,10,40,.6)";e.beginPath();e.arc(i.x-i.s/2+16,i.y-i.s/2+16,11,0,TAU);e.fill();e.fillStyle="#fff";e.fillText(n+1,i.x-i.s/2+16,i.y-i.s/2+17)});
  label(e,a.ph==="in"?"¡Tu turno!":a.ph==="show"?"Observa…":"¡Bien!",a.gw/2,118,22,a.ph==="in"?"#ff3df0":"rgba(45,27,61,.85)");
  petAt(e,a.gw/2,a.gh-8,90,Math.sin(a.t*4)>0?1:-1,"happy",Math.sin(a.t*8)*.08)};

/* ───────── 6 · Memoramas: del Faraón (Desierto) y de la plaza ───────── */
const MEMO={
  memorama:{sky:["#ff9a5a","#ffcf8a","#fff1c8"],
    mesa(e,a,x,y,w,h){T.sh(e,x+w/2,y+h+8,w*.5,.18);T.rr(e,x,y,w,h,18,"#e2b56a",3.2);T.rr(e,x+8,y+8,w-16,h-16,12,"#f0cf8e",2);
      for(let q=x+26;q<x+w-26;q+=22){T.po(e,[q,y+2.5,q+8,y+2.5,q+4,y+7],"#b9843e",0);T.po(e,[q,y+h-2.5,q+8,y+h-2.5,q+4,y+h-7],"#b9843e",0)}
      [[x+16,y+16],[x+w-16,y+16],[x+16,y+h-16],[x+w-16,y+h-16]].forEach(([cx,cy])=>T.el(e,cx,cy,5,5,"#3f8fd0",1.6))},
    dorso(e,w,h){T.rr(e,-w/2,-h/2,w,h,12,"#2b62d9",3);T.rr(e,-w/2+5,-h/2+5,w-10,h-10,8,null,0);e.strokeStyle="#ffcf3f";e.lineWidth=2.4;e.stroke();
      const s=w/70;T.el(e,0,-h*.2,7*s,7*s,"#ffcf3f",1.6);e.beginPath();e.moveTo(-6*s,-h*.05);e.quadraticCurveTo(-30*s,-h*.2,-24*s,h*.08);e.quadraticCurveTo(-14*s,h*.02,-6*s,h*.1);e.closePath();T.f(e,"#3fd0c0",1.6);e.beginPath();e.moveTo(6*s,-h*.05);e.quadraticCurveTo(30*s,-h*.2,24*s,h*.08);e.quadraticCurveTo(14*s,h*.02,6*s,h*.1);e.closePath();T.f(e,"#3fd0c0",1.6);
      T.el(e,0,h*.08,9*s,13*s,"#ffcf3f",2);T.ln(e,[0,-h*.06,0,h*.24],OUT,1.2);T.ln(e,[-8*s,h*.06,8*s,h*.06],OUT,1.2);T.el(e,0,-h*.06,5*s,3.6*s,"#e8a81a",1.6)}},
  memoplaza:{sky:null,
    mesa(e,a,x,y,w,h){T.sh(e,x+w/2,y+h+8,w*.5,.18);T.rr(e,x,y,w,h,14,"#fffaf0",3.2);e.save();e.beginPath();e.rect(x+3,y+3,w-6,h-6);e.clip();const q=28;for(let i=0;i*q<w;i++)for(let j=0;j*q<h;j++)if((i+j)%2){e.fillStyle="rgba(92,190,120,.5)";e.fillRect(x+i*q,y+j*q,q,q)}e.restore();
      T.rr(e,x,y,w,h,14,null,3.2);for(let i=0;i*18<w;i++)T.el(e,x+9+i*18,y+h+3,6,6,i%2?"#ff7aa8":"#ffd23f",1.6)},
    dorso(e,w,h){T.rr(e,-w/2,-h/2,w,h,12,"#fffdf6",3);T.rr(e,-w/2+5,-h/2+5,w-10,h-10,8,null,0);e.strokeStyle="#2f6fd6";e.lineWidth=2.4;e.stroke();
      const s=w/70;for(let i=0;i<8;i++){const an=i/8*TAU;T.leaf(e,0,0,22*s,7*s,an,i%2?"#2f6fd6":"#5fa0f0",1.2)}T.el(e,0,0,7*s,7*s,"#ffd23f",1.6);
      [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([i,j])=>{T.el(e,i*(w/2-13),j*(h/2-13),4*s,4*s,"#ff7aa8",1.2)})}}
};
GAMES.memorama.draw=function(e,a){const t=this.th||{},K=MEMO[a.id]||MEMO.memorama;gsky(e,a,...(t.sky||K.sky||MEMO.memorama.sky));
  const o=this.lay(a);if(!o.length)return;const f=o[0],l=o[o.length-1],m=16;
  K.mesa(e,a,f.x-f.w/2-m,f.y-f.h/2-m,l.x-f.x+f.w+m*2,l.y-f.y+f.h+m*2);
  a.cards.forEach((s,i)=>{const n=o[i],r=Math.abs(Math.cos(s.a*Math.PI));e.save();e.translate(n.x,n.y);e.scale(Math.max(.02,r),1);
    if(s.a>.5){T.rr(e,-n.w/2,-n.h/2,n.w,n.h,12,s.done?"#fff3c4":"#fffdf8",3);if(s.done){e.strokeStyle="#ffcf3f";e.lineWidth=3;T.rr(e,-n.w/2+4,-n.h/2+4,n.w-8,n.h-8,9,null,0);e.stroke()}
      const c=petImg(CARDP[s.id]);ready(c)&&e.drawImage(c,-n.w*.45,-n.h*.42,n.w*.9,n.w*.9*250/260);
      if(s.done){T.star(e,n.w/2-12,-n.h/2+12,8,3.6,5);T.f(e,"#ffcf3f",1.4)}}
    else K.dorso(e,n.w,n.h);
    e.restore()})};

/* ───────── 7 · Lluvia de asteroides (Espacio) ───────── */
GAMES.asteroides.draw=function(e,a){const t=this.th||{};gsky(e,a,...(t.sky||["#04021a","#170c46","#3a1a6a"]));
  for(let o=0;o<70;o++){const v=hash(o)*a.gw-a.t*14*(1+o%3),x=((v%a.gw)+a.gw)%a.gw,y=hash(o+9)*a.gh;e.globalAlpha=.35+.65*Math.abs(Math.sin(a.t*1.3+o));e.fillStyle=o%7?"#fff":"#ffe9a6";if(o%11){e.fillRect(x,y,2,2)}else{T.star(e,x,y,6,1.6,4);e.fill()}}
  e.globalAlpha=1;
  const px=a.gw*.16,py=150;glow(e,px,py,90,"rgba(190,150,255,.25)");T.el(e,px,py,34,34,"#b98cff",3);e.save();e.beginPath();e.arc(px,py,33,0,TAU);e.clip();e.fillStyle="#9a6ae8";e.fillRect(px-40,py+2,80,8);e.fillRect(px-40,py-16,80,5);e.fillStyle="#d0b0ff";e.fillRect(px-40,py+16,80,6);e.restore();T.hi(e,px+13,py-16,9,4,.6,.5);
  e.beginPath();e.ellipse(px,py+4,58,13,-.25,0,Math.PI);e.lineWidth=5;e.strokeStyle="#ffe9a6";e.stroke();e.lineWidth=1.6;e.strokeStyle=OUT;e.stroke();
  T.el(e,a.gw*.86,a.gh*.3,13,13,"#ffe9c8",2.4);T.el(e,a.gw*.86-4,a.gh*.3+3,3,3,"#e8c9a0",0);
  for(const o of a.stars){const p=1+Math.sin(a.t*5+o.x)*.08;glow(e,o.x,o.y,32,"rgba(255,230,100,.7)");T.star(e,o.x,o.y,15*p,7*p,5,Math.sin(a.t*2+o.y)*.2);T.f(e,t.star||"#ffe066",2.2);T.face(e,o.x,o.y+1,.6)}
  for(const o of a.rocks){const an=Math.atan2(o.vy,o.vx);
    for(let i=1;i<5;i++){e.globalAlpha=.3-i*.06;e.fillStyle=t.fire?(i%2?"#ffb020":"#ff5a1a"):"#c9b8ff";e.beginPath();e.arc(o.x-Math.cos(an)*i*o.r*.55,o.y-Math.sin(an)*i*o.r*.55,o.r*(1-i*.16),0,TAU);e.fill()}e.globalAlpha=1;
    e.save();e.translate(o.x,o.y);e.rotate(o.rot);e.beginPath();for(let s=0;s<=10;s++){const i=s/10*TAU,n=o.r*(.84+hash(s%10+Math.floor(o.r))*.26),i2=(s+.5)/10*TAU,n2=o.r*(.9+hash(s%10+3+Math.floor(o.r))*.2);s?e.quadraticCurveTo(Math.cos(i-.31)*n2*1.06,Math.sin(i-.31)*n2*1.06,Math.cos(i)*n,Math.sin(i)*n):e.moveTo(Math.cos(i)*n,Math.sin(i)*n)}e.closePath();T.f(e,t.rock||"#8a7ab4",2.8);
    const d=t.rock?shade(t.rock,-.25):"#6a5a94";T.el(e,o.r*.34,-o.r*.36,o.r*.2,o.r*.16,d,1.2);T.el(e,-o.r*.42,o.r*.36,o.r*.14,o.r*.11,d,1.2);T.el(e,o.r*.36,o.r*.42,o.r*.1,o.r*.08,d,1);e.restore();
    T.hi(e,o.x+o.r*.3,o.y-o.r*.55,o.r*.22,o.r*.09,.6,.4);o.r>24&&T.face(e,o.x-o.r*.1,o.y+o.r*.02,o.r/30,1)}
  glow(e,a.x,a.y-40,70,"rgba(120,200,255,.3)");pet(e,a,a.x,a.y+20,110,1,Math.sin(a.t*2)*.1);
  e.beginPath();e.arc(a.x,a.y-52,46,0,TAU);e.fillStyle="rgba(200,240,255,.14)";e.fill();e.lineWidth=2.4;e.strokeStyle="rgba(230,250,255,.8)";e.stroke();e.beginPath();e.arc(a.x,a.y-52,38,-1.2,-.5);e.lineWidth=4;e.strokeStyle="rgba(255,255,255,.7)";e.lineCap="round";e.stroke()};

/* ───────── 8 · Juegos de pelota: Selva (piedra), aldea (bejuco) y lago (muelle) ───────── */
const BOTA={
  pelota:{sky:["#5cc8b0","#bdf0c0","#fff3c0"],
    muro(e,a,d){const X=x=>d>0?x:a.gw-x,top=a.gh*.35,bot=a.gh-60,n=5;for(let k=0;k<n;k++){const y0=top+(bot-top)*k/n,y1=top+(bot-top)*(k+1)/n,x1=60+80*(k+1)/n;T.po(e,[X(0),y0,X(x1),y0,X(x1),y1,X(0),y1],k%2?"#a9b294":"#9aa384",2.6);T.po(e,[X(0),y0,X(x1),y0,X(x1),y0+7,X(0),y0+7],"#bcc5a6",0);
        const gx=X(x1-30);T.rr(e,gx-11,y0+16,22,22,5,"#8b9478",1.8);T.el(e,gx,y0+27,4,4,"#6f785e",0);T.ln(e,[gx-6,y0+33,gx+6,y0+33],"#6f785e",1.6);
        k%2||T.leaf(e,X(x1-6),y0+2,18,6,d*1.2,"#5fae5a",1.4)}},
    piso(e,a){const y=a.gh-60;e.fillStyle="#d9c79a";e.fillRect(0,y,a.gw,60);for(let x=0;x<a.gw;x+=70){T.ln(e,[x,y,x-14,a.gh],"#bfae82",1.6)}T.ln(e,[0,y+26,a.gw,y+26],"#bfae82",1.6);T.ln(e,[0,y,a.gw,y],OUT,2.6);T.el(e,a.gw/2,y+30,34,9,"rgba(232,56,79,.35)",0)},
    aro(e,a,o){T.ln(e,[o.x,0,o.x,o.y-48],"#7d6a4c",4);for(let i=0;i<12;i++){const an=i/12*TAU;e.save();e.translate(o.x+Math.cos(an)*40,o.y+Math.sin(an)*40);e.rotate(an);T.rr(e,-9,-10.5,18,21,4,i%2?"#b3bc9c":"#a2ab8c",2.2);e.restore()}
      [[-1,-1],[1,-1]].forEach(([q])=>{T.leaf(e,o.x+q*30,o.y-44,22,7,q*.7,"#e8384f",1.6);T.leaf(e,o.x+q*38,o.y-36,18,6,q*1.2,"#ffcf3f",1.4)});T.el(e,o.x,o.y-50,7,7,"#3fd0a0",2)},
    bola(e,a,s){T.el(e,s.x,s.y,s.r,s.r,"#3a2418",2.8);e.save();e.beginPath();e.arc(s.x,s.y,s.r-1,0,TAU);e.clip();T.ln(e,[s.x-s.r,s.y+4,s.x+s.r,s.y-6],"#6a4630",5);e.restore();T.hi(e,s.x+7,s.y-9,6,3,.6,.45)}},
  rebotecoco:{sky:null,
    muro(e,a,d){const X=x=>d>0?x:a.gw-x,top=a.gh*.35,bot=a.gh-60;for(let k=0;k<6;k++){const x=6+k*22,y0=top+ (k*(bot-top)/9),c=k%2?"#d9b46a":"#c9a258";T.po(e,[X(x-11),y0,X(x+11),y0,X(x+11),bot,X(x-11),bot],c,2.4);for(let y=y0+34;y<bot-8;y+=46)T.ln(e,[X(x-11),y,X(x+11),y],"#8a6a34",2);T.el(e,X(x),y0,11,4,"#e8cc8c",2)}
      [.45,.75].forEach(f=>{const y=top+(bot-top)*f;T.ln(e,[X(0),y,X(128),y+18],"#8a5a3c",6);T.ln(e,[X(0),y,X(128),y+18],"#c98a5a",2.6)});
      T.leaf(e,X(20),top+6,60,13,d*.9,"#4fa85a",2);T.leaf(e,X(10),top+10,54,12,d*.4,"#62bd6a",2);T.leaf(e,X(34),top+20,50,11,d*1.4,"#3f9a50",2)},
    piso(e,a){const y=a.gh-60;e.fillStyle="#f0d9a0";e.fillRect(0,y,a.gw,60);T.ln(e,[0,y,a.gw,y],OUT,2.6);for(let i=0;i<14;i++){const x=hash(i+4)*a.gw,yy=y+12+hash(i+8)*40;T.el(e,x,yy,8+hash(i)*8,2.4,"#e2c888",0)}T.el(e,a.gw*.2,y+30,7,5,"#ffb7c8",1.6);T.el(e,a.gw*.78,y+38,6,4,"#fff",1.6)},
    aro(e,a,o){T.ln(e,[o.x-30,0,o.x-28,o.y-30],"#6f9a4a",3.4);T.ln(e,[o.x+30,0,o.x+28,o.y-30],"#6f9a4a",3.4);e.lineWidth=17;e.strokeStyle=OUT;e.beginPath();e.arc(o.x,o.y,40,0,TAU);e.stroke();e.lineWidth=11.5;e.strokeStyle="#9a6a3a";e.stroke();
      for(let i=0;i<18;i++){const an=i/18*TAU;T.ln(e,[o.x+Math.cos(an)*35,o.y+Math.sin(an)*35,o.x+Math.cos(an+.22)*45,o.y+Math.sin(an+.22)*45],"#c99a5a",2.6)}
      for(let i=0;i<5;i++){const an=-2.6+i*.55;T.leaf(e,o.x+Math.cos(an)*46,o.y+Math.sin(an)*46,17,6,an+1.57,i%2?"#62bd6a":"#4fa85a",1.4)}T.flor(e,o.x,o.y-46,7,"#ff7aa8")},
    bola(e,a,s){T.el(e,s.x,s.y,s.r,s.r*.94,"#8a5a3c",2.8);for(let i=0;i<5;i++)T.ln(e,[s.x-12+i*6,s.y+6+hash(i)*8,s.x-10+i*6,s.y+13+hash(i)*6],"#6a3f24",1.4);[[-5,-3],[5,-3],[0,5]].forEach(([q,w])=>T.el(e,s.x+q-2,s.y+w-6,2.6,3,"#3a2418",0));T.hi(e,s.x+9,s.y-11,5,2.4,.6,.4)}},
  rebotelago:{sky:null,
    muro(e,a,d){const X=x=>d>0?x:a.gw-x,top=a.gh*.35,bot=a.gh-60;[[14,0],[58,70],[104,150]].forEach(([x,dy],k)=>{T.po(e,[X(x-13),top+dy,X(x+13),top+dy,X(x+13),bot,X(x-13),bot],k%2?"#b08a5a":"#a07a4c",2.6);T.el(e,X(x),top+dy,13,5,"#d0aa76",2.4);for(let y=top+dy+40;y<bot;y+=60)T.ln(e,[X(x-9),y,X(x-9),y+22],"#7e5d36",1.6)});
      e.beginPath();e.moveTo(X(14),top+26);e.quadraticCurveTo(X(36),top+96,X(58),top+96);e.quadraticCurveTo(X(82),top+176,X(104),top+176);e.lineWidth=6;e.strokeStyle=OUT;e.stroke();e.lineWidth=3;e.strokeStyle="#f3e2b8";e.stroke();
      T.el(e,X(36),top+112,13,13,"#ff5a4e",2.4);T.el(e,X(36),top+112,5,5,"#fff",1.6);T.rr(e,X(14)-10,top-16,20,16,4,"#ffd23f",2.2)},
    piso(e,a){const y=a.gh-60;e.fillStyle="#3fb6c8";e.fillRect(0,y+22,a.gw,40);for(let i=0;i<8;i++){const x=(i*130+a.t*18)%(a.gw+80)-40;T.ln(e,[x,y+44,x+18,y+41,x+36,y+44],"rgba(255,255,255,.7)",2)}
      T.rr(e,-10,y,a.gw+20,24,4,"#c99a66",2.6);for(let x=40;x<a.gw;x+=64)T.ln(e,[x,y+1,x,y+23],"#9a7242",1.8);for(let x=20;x<a.gw;x+=64){T.el(e,x,y+7,1.6,1.6,"#7e5d36",0);T.el(e,x,y+17,1.6,1.6,"#7e5d36",0)}},
    aro(e,a,o){e.lineWidth=18;e.strokeStyle=OUT;e.beginPath();e.arc(o.x,o.y,40,0,TAU);e.stroke();e.lineWidth=12.5;e.strokeStyle="#fff";e.stroke();for(let i=0;i<4;i++){e.beginPath();e.arc(o.x,o.y,40,i*Math.PI/2+.2+a.t*.3,i*Math.PI/2+.98+a.t*.3);e.strokeStyle="#ff5a4e";e.stroke()}
      e.beginPath();e.arc(o.x,o.y,48,.3,2.84);e.lineWidth=2.2;e.strokeStyle="#f3e2b8";e.stroke();T.ln(e,[o.x,o.y-47,o.x,0],"#f3e2b8",2.2)},
    bola(e,a,s){T.el(e,s.x,s.y,s.r,s.r,"#fff",2.8);e.save();e.beginPath();e.arc(s.x,s.y,s.r-1.2,0,TAU);e.clip();const r0=a.t*1.5;["#ff5a4e","#ffd23f","#3fb6f0"].forEach((c,i)=>{e.beginPath();e.moveTo(s.x,s.y);e.arc(s.x,s.y,s.r,r0+i*TAU/3,r0+i*TAU/3+TAU/6);e.closePath();e.fillStyle=c;e.fill()});e.restore();T.el(e,s.x,s.y,4,4,"#fff",1.4);T.hi(e,s.x+8,s.y-10,5,2.4,.6,.6)}}
};
BOTA.herraduras=BOTA.estadio=BOTA.pelota;BOTA.coco=BOTA.rebotecoco;
GAMES.pelota.draw=function(e,a){const t=this.th||{},K=BOTA[a.id]||BOTA.pelota;gsky(e,a,...(t.sky||K.sky||BOTA.pelota.sky));
  K.muro(e,a,1);K.muro(e,a,-1);K.piso(e,a);K.aro(e,a,a.ring);const s=a.ball;T.sh(e,s.x,a.gh-56,20*clamp(1-(a.gh-s.y)/700,.3,1));K.bola(e,a,s);T.sh(e,a.x,a.gh-57,42);pet(e,a,a.x,a.gh-60,140,a.dir||1)};

/* ───────── 9 · Subir rebotando: Olimpo (nubes de mármol) y hadas (hongos y flores) ───────── */
const SUBE={
  saltos:{
    aire(e,a){for(let s=0;s<7;s++){const y=((s*170-a.cy*.3)%(a.gh+200)+a.gh+200)%(a.gh+200)-100,x=hash(s)*a.gw;e.fillStyle="rgba(255,255,255,.42)";e.beginPath();e.ellipse(x,y,70,26,0,0,TAU);e.ellipse(x+46,y+10,46,18,0,0,TAU);e.fill()}
      for(let s=0;s<3;s++){const y=((s*420-a.cy*.55)%(a.gh+500)+a.gh+500)%(a.gh+500)-250,x=(s%2?a.gw-46:46);e.globalAlpha=.5;T.rr(e,x-16,y,32,190,3,"#f4f0e6",2);[-9,0,9].forEach(q=>T.ln(e,[x+q,y+10,x+q,y+180],"#d9d2c2",2));T.rr(e,x-24,y-12,48,14,4,"#fffaf0",2);T.el(e,x-22,y-5,6,6,"#fffaf0",2);T.el(e,x+22,y-5,6,6,"#fffaf0",2);e.globalAlpha=1}},
    base(e,a,s){const oro=s.k==="oro",c=oro?"#ffe9a6":"#fff";
      if(s.k==="mov")[-1,1].forEach(d=>{const f=Math.sin(a.t*9)*.25;e.save();e.translate(s.x+d*s.w*.4,s.y+4);e.rotate(d*(-.5+f));T.leaf(e,0,0,30,9,d*1.57,"#fff",2);T.leaf(e,0,5,22,7,d*1.75,"#eaf3ff",1.6);e.restore()});
      T.cloud(e,s.x,s.y+14,s.w,c,2.8);e.beginPath();e.moveTo(s.x-s.w*.4,s.y+24);e.quadraticCurveTo(s.x,s.y+34,s.x+s.w*.4,s.y+24);e.lineTo(s.x+s.w*.46,s.y+24);e.quadraticCurveTo(s.x,s.y+14,s.x-s.w*.46,s.y+24);e.closePath();e.fillStyle=oro?"rgba(220,160,40,.3)":"rgba(120,160,220,.22)";e.fill();
      [-1,1].forEach(d=>{e.beginPath();const cx=s.x+d*s.w*.3,cy=s.y+10;for(let q=0;q<22;q++){const an=q*.42,r=1.5+q*.36;q?e.lineTo(cx+Math.cos(an)*r*d,cy+Math.sin(an)*r):e.moveTo(cx,cy)}e.lineWidth=1.8;e.strokeStyle=oro?"#d79a1a":"#9ab4dc";e.stroke()});
      T.hi(e,s.x+s.w*.2,s.y-4,s.w*.09,3.4,.2,.8);
      if(oro)[-1,1].forEach(d=>{for(let q=0;q<3;q++)T.leaf(e,s.x+d*(s.w*.16+q*11),s.y+26,13,4.4,d*(1.2+q*.2),"#8ac05a",1.2)})},
    premio(e,a,s){e.save();e.translate(s.x,s.y-60);e.rotate(Math.sin(a.t*3)*.3);glow(e,0,0,26,"rgba(255,220,110,.6)");T.leaf(e,0,20,40,9,0,"#ffcf3f",2);for(let q=1;q<5;q++){T.ln(e,[0,20-q*8,-6,14-q*8],"#d79a1a",1.2);T.ln(e,[0,20-q*8,6,14-q*8],"#d79a1a",1.2)}e.restore()}},
  vuelohada:{
    aire(e,a){for(let s=0;s<18;s++){const y=((hash(s+3)*900-a.cy*.4+a.t*12)%(a.gh+60)+a.gh+60)%(a.gh+60)-30,x=hash(s)*a.gw+Math.sin(a.t+s)*14;e.globalAlpha=.35+.5*Math.abs(Math.sin(a.t*2+s));T.star(e,x,y,5+hash(s+7)*4,1.6,4);e.fillStyle=s%3?"#fff":"#ffe9a6";e.fill()}e.globalAlpha=1},
    base(e,a,s){const w=s.w;
      if(s.k==="oro"){glow(e,s.x,s.y+6,w*.6,"rgba(255,225,120,.55)");T.rr(e,s.x-3,s.y+10,6,34,3,"#62bd6a",1.8);for(let q=0;q<9;q++){const an=Math.PI+q/8*Math.PI;T.el(e,s.x+Math.cos(an)*w*.34,s.y+12+Math.sin(an)*13,w*.13,9,q%2?"#ffe07a":"#fff0a8",2,an)}T.el(e,s.x,s.y+10,w*.3,9,"#ffb347",2.4);T.hi(e,s.x+w*.1,s.y+6,w*.08,2.4,0,.6);return}
      if(s.k==="mov"){[-1,1].forEach(d=>{const f=Math.sin(a.t*14)*.2;e.save();e.translate(s.x+d*8,s.y+8);e.rotate(d*(-.9+f));e.globalAlpha=.75;T.el(e,d*26,0,28,8,"#e8fbff",1.6);e.restore()});e.globalAlpha=1;
        e.beginPath();e.moveTo(s.x-w*.5,s.y+10);e.quadraticCurveTo(s.x,s.y-10,s.x+w*.5,s.y+8);e.quadraticCurveTo(s.x,s.y+30,s.x-w*.5,s.y+10);T.f(e,"#7cc86a",2.8);T.ln(e,[s.x-w*.42,s.y+10,s.x+w*.42,s.y+9],"#4f9a48",1.6);[-.25,0,.25].forEach(q=>T.ln(e,[s.x+q*w,s.y+10,s.x+q*w+8,s.y+2],"#4f9a48",1.2));T.hi(e,s.x+w*.18,s.y+3,w*.09,2.4,-.1,.5);return}
      const c=["#ff7a8e","#ff9ec4","#b98cff"][Math.floor(s.x+s.w)%3];T.rr(e,s.x-9,s.y+14,18,26,7,"#fff3df",2.4);
      e.beginPath();e.moveTo(s.x-w*.5,s.y+18);e.quadraticCurveTo(s.x-w*.46,s.y-12,s.x,s.y-10);e.quadraticCurveTo(s.x+w*.46,s.y-12,s.x+w*.5,s.y+18);e.quadraticCurveTo(s.x,s.y+26,s.x-w*.5,s.y+18);T.f(e,c,2.8);
      e.fillStyle="#fff";e.beginPath();e.arc(s.x-w*.24,s.y+4,6,0,TAU);e.arc(s.x+w*.06,s.y-1,7.5,0,TAU);e.arc(s.x+w*.3,s.y+8,5,0,TAU);e.fill();T.hi(e,s.x+w*.24,s.y-4,w*.09,3,.3,.5)},
    premio(e,a,s){e.save();e.translate(s.x,s.y-60);e.rotate(a.t*1.5);glow(e,0,0,26,"rgba(255,220,255,.7)");T.star(e,0,0,15,5,4);T.f(e,"#fff0a8",2);e.restore();T.el(e,s.x,s.y-60,3,3,"#fff",0)}}
};
SUBE.ascensonube=SUBE.saltos;
GAMES.saltos.draw=function(e,a){const t=this.th||{},K=SUBE[a.id]||SUBE.saltos,o=clamp(-a.cy/8e3,0,1);
  gsky(e,a,mixc(t.sky?t.sky[0]:"#6cb8ff",t.top?t.top[0]:"#ffcf6a",o),mixc(t.sky?t.sky[1]:"#c6e8ff",t.top?t.top[1]:"#fff0c0",o));K.aire(e,a);
  e.save();e.translate(0,-a.cy);
  for(const s of a.pl){const i=1+Math.sin((s.sq||0)*20)*(s.sq||0)*.3;e.save();e.translate(s.x,s.y+12);e.scale(i,1/i);e.translate(-s.x,-(s.y+12));K.base(e,a,s);e.restore();s.f&&!s.got&&K.premio(e,a,s)}
  petAt(e,a.x,a.y,110,a.dir,"happy",clamp(a.vy*3e-4,-.2,.2));e.restore()};

/* ───────── 10 · Tocar a quien asoma: calaveritas (Mictlán), espíritus (bosque de faroles) y guardianes (cumbre) ───────── */
const ASOMA={
  calaveritas:{sky:["#120624","#3a1450","#7a2a6a"],
    techo(e,a){T.ln(e,[0,64,a.gw,64],"#fff3df",2);for(let s=0;s<a.gw;s+=60){e.save();e.translate(s+30,66);e.rotate(Math.sin(a.t*2+s)*.08);const c=["#ff5fa2","#ffe066","#7fd3ff","#9be36a","#ff9a1a"][s/60%5];T.po(e,[-25,0,25,0,25,34,13,42,0,34,-13,42,-25,34],c,1.8);e.fillStyle="rgba(40,20,60,.35)";e.beginPath();e.arc(0,14,6,0,TAU);e.fill();[[-13,10],[13,10],[-13,24],[13,24],[0,28]].forEach(([x,y])=>{T.po(e,[x,y-4,x+4,y,x,y+4,x-4,y],null,0);e.fill()});e.restore()}},
    hoyo(e,n,r){T.el(e,n.x,n.y,r*.44,r*.13,"#24143a",2.8)},
    frente(e,n,r,a){e.beginPath();e.moveTo(n.x-r*.44,n.y+r*.02);e.quadraticCurveTo(n.x,n.y+r*.32,n.x+r*.44,n.y+r*.02);e.quadraticCurveTo(n.x,n.y+r*.19,n.x-r*.44,n.y+r*.02);T.f(e,"#5a3a2a",2.6);
      [-.34,-.17,0,.17,.34].forEach((q,k)=>{const y=n.y+r*(.12+(.34-Math.abs(q))*.22);T.flor(e,n.x+q*r,y,r*.065,k%2?"#ffb43a":"#ff9a1a","#ffd86a",6)});
      T.rr(e,n.x+r*.36,n.y-r*.16,r*.09,r*.2,3,"#fff1e0",1.8);glow(e,n.x+r*.405,n.y-r*.2,12,"rgba(255,180,60,.8)");T.el(e,n.x+r*.405,n.y-r*.2,2.6,4.4,"#ffb03a",1)},
    sale(e,n,r,c,s,a){const d=s.k==="oro";if(s.k==="vela"){T.vela(e,n.x,c+14,r/110);return}
      d&&glow(e,n.x,c-10,r*.55,"rgba(255,220,90,.8)");const R=r*.23,b=d?"#ffd86a":"#fff8f2";
      e.beginPath();e.arc(n.x,c-14,R,Math.PI*.92,Math.PI*.08);e.quadraticCurveTo(n.x+R*.86,c+R*.28,n.x+R*.56,c+R*.3);e.lineTo(n.x+R*.5,c+R*.66);e.lineTo(n.x-R*.5,c+R*.66);e.lineTo(n.x-R*.56,c+R*.3);e.quadraticCurveTo(n.x-R*.86,c+R*.28,n.x-R*.99,c-14+R*.25);e.closePath();T.f(e,b,2.8);
      [-1,1].forEach(f=>{T.el(e,n.x+f*R*.42,c-12,R*.27,R*.3,f<0?"#ff5fa2":"#3fb6f0",1.6);T.el(e,n.x+f*R*.42,c-12,R*.15,R*.18,OUT,0);T.el(e,n.x+f*R*.47,c-15,R*.05,R*.05,"#fff",0)});
      e.fillStyle=OUT;heartP(e,n.x,c+R*.02,R*.13);e.fill();[-.3,-.1,.1,.3].forEach(q=>T.ln(e,[n.x+q*R,c+R*.36,n.x+q*R,c+R*.62],OUT,1.2));T.ln(e,[n.x-R*.44,c+R*.48,n.x+R*.44,c+R*.48],OUT,1.2);
      T.flor(e,n.x,c-14-R*.62,R*.2,"#ff9a1a","#ffd86a",6);[-1,1].forEach(f=>{e.beginPath();e.arc(n.x+f*R*.72,c-2,R*.1,0,TAU*.8);e.lineWidth=1.4;e.strokeStyle=f<0?"#9be36a":"#b98cff";e.stroke()});T.hi(e,n.x+R*.46,c-14-R*.6,R*.16,R*.07,.6,.6)}},
  espiritus:{sky:null,
    techo(e,a){e.beginPath();e.moveTo(0,52);e.quadraticCurveTo(a.gw/2,84,a.gw,52);e.lineWidth=2.4;e.strokeStyle="#6a4a2a";e.stroke();for(let s=0;s<a.gw;s+=74){const x=s+37,y=52+32*(1-Math.pow((x-a.gw/2)/(a.gw/2),2)),w=Math.sin(a.t*1.6+s)*.08;e.save();e.translate(x,y);e.rotate(w);glow(e,0,22,34,"rgba(255,200,110,.5)");T.ln(e,[0,0,0,8],OUT,1.6);T.rr(e,-6,6,12,5,2,"#6a4a2a",1.6);T.el(e,0,24,13,15,["#ff9a5a","#ffd86a","#ff7a8e"][s/74%3],2.2);T.ln(e,[-6,12,-6,36],"rgba(120,50,20,.35)",1.2);T.ln(e,[6,12,6,36],"rgba(120,50,20,.35)",1.2);T.rr(e,-5,38,10,4,2,"#6a4a2a",1.6);T.hi(e,5,17,3,5,.3,.55);e.restore()}},
    hoyo(e,n,r){T.el(e,n.x,n.y,r*.44,r*.14,"#143a2a",2.8)},
    frente(e,n,r,a){for(let q=-3;q<=3;q++){const x=n.x+q*r*.135,y=n.y+r*(.1+(3-Math.abs(q))*.022);T.leaf(e,x,y+r*.08,r*.24,r*.085,q*.24+Math.sin(a.t*1.4+q+n.x)*.04,q%2?"#3f9a5a":"#58b368",1.8)}
      [[-.3,.14],[.26,.16],[.02,.2]].forEach(([q,w])=>{T.el(e,n.x+q*r,n.y+w*r,r*.035,r*.035,"#ff5a6e",1.2);T.hi(e,n.x+q*r+1.4,n.y+w*r-1.4,1.2,.8,0,.8)})},
    sale(e,n,r,c,s,a){if(s.k==="vela"){const k=r/100;T.hongo(e,n.x,c+24*k,1.45*k,"#e8384f");T.face(e,n.x,c+16*k,.8*k,2);return}
      const d=s.k==="oro",R=r*.2,b=d?"#ffe07a":"#dff7d4";d&&glow(e,n.x,c-8,r*.55,"rgba(255,220,90,.8)");glow(e,n.x,c-6,R*1.8,d?"rgba(255,240,170,.3)":"rgba(200,255,200,.3)");
      T.leaf(e,n.x-2,c-8-R*.86,R*.9,R*.32,-.5,"#62bd6a",1.8);T.leaf(e,n.x+2,c-8-R*.86,R*.66,R*.26,.6,"#8ad27a",1.6);
      e.beginPath();e.moveTo(n.x-R,c+R*.9);e.quadraticCurveTo(n.x-R*1.12,c-8-R,n.x,c-8-R);e.quadraticCurveTo(n.x+R*1.12,c-8-R,n.x+R,c+R*.9);e.closePath();T.f(e,b,2.8);
      T.hi(e,n.x+R*.46,c-8-R*.5,R*.2,R*.09,.6,.7);T.face(e,n.x,c-4,R/15,0);[-1,1].forEach(f=>T.el(e,n.x+f*R*.98,c+R*.2,R*.2,R*.14,b,2,f*.5))}},
  guardianes:{sky:null,
    techo(e,a){e.beginPath();e.moveTo(0,50);e.quadraticCurveTo(a.gw/2,78,a.gw,50);e.lineWidth=2.2;e.strokeStyle="#fff3df";e.stroke();for(let s=0;s<a.gw;s+=46){const x=s+23,y=50+28*(1-Math.pow((x-a.gw/2)/(a.gw/2),2));e.save();e.translate(x,y);e.rotate(Math.sin(a.t*2.4+s)*.1);T.rr(e,-15,1,30,30,2,["#3f8fd0","#fffaf0","#e8384f","#5fbe6a","#ffd23f"][s/46%5],1.8);T.el(e,0,16,5,5,null,1.2);T.ln(e,[-8,16,-5,16],OUT,1.2);T.ln(e,[5,16,8,16],OUT,1.2);e.restore()}},
    hoyo(e,n,r){T.el(e,n.x,n.y,r*.44,r*.13,"#2a1c12",2.8);e.beginPath();e.ellipse(n.x,n.y,r*.44,r*.13,0,Math.PI,TAU);e.lineWidth=5;e.strokeStyle="#e0b04a";e.stroke();e.lineWidth=1.4;e.strokeStyle=OUT;e.stroke()},
    frente(e,n,r,a){e.beginPath();e.moveTo(n.x-r*.46,n.y);e.quadraticCurveTo(n.x,n.y+r*.3,n.x+r*.46,n.y);e.lineTo(n.x+r*.46,n.y+r*.07);e.quadraticCurveTo(n.x,n.y+r*.4,n.x-r*.46,n.y+r*.07);e.closePath();T.f(e,"#e0b04a",2.6);
      for(let q=-3;q<=3;q++)T.el(e,n.x+q*r*.125,n.y+r*(.2-Math.abs(q)*.034),r*.022,r*.022,"#8a5a1a",0);T.el(e,n.x,n.y+r*.25,r*.05,r*.05,"#e8384f",1.6);
      [-1,1].forEach(f=>{const x=n.x+f*r*.3,y=n.y+r*.22+Math.sin(a.t*1.5+f+n.x)*2;e.fillStyle="rgba(255,255,255,.6)";e.beginPath();e.ellipse(x,y,r*.13,r*.045,0,0,TAU);e.ellipse(x+f*r*.08,y+3,r*.09,r*.035,0,0,TAU);e.fill()})},
    sale(e,n,r,c,s,a){if(s.k==="vela"){const k=r/100;glow(e,n.x,c-12*k,34*k,"rgba(255,120,60,.7)");e.beginPath();e.moveTo(n.x-17*k,c+2*k);e.lineTo(n.x+17*k,c+2*k);e.lineTo(n.x+11*k,c+22*k);e.lineTo(n.x-11*k,c+22*k);e.closePath();T.f(e,"#b9843e",2.4);T.rr(e,n.x-20*k,c-3*k,40*k,7*k,3*k,"#e0b04a",2);
        e.beginPath();e.moveTo(n.x,c-36*k);e.quadraticCurveTo(n.x+15*k,c-14*k,n.x+8*k,c-4*k);e.lineTo(n.x-8*k,c-4*k);e.quadraticCurveTo(n.x-15*k,c-14*k,n.x,c-36*k);T.f(e,"#ff6a2a",2.2);T.el(e,n.x,c-11*k,4.4*k,7*k,"#ffe066",0);T.face(e,n.x,c+10*k,.75*k,2);return}
      const d=s.k==="oro",R=r*.2,b=d?"#ffe07a":"#f2fbff";d&&glow(e,n.x,c-8,r*.55,"rgba(255,220,90,.8)");
      e.beginPath();e.moveTo(n.x-R,c+R*.9);e.quadraticCurveTo(n.x-R*1.2,c-8-R*.6,n.x-R*.3,c-8-R);e.quadraticCurveTo(n.x+R*.1,c-8-R*1.7,n.x+R*.7,c-8-R*1.5);e.quadraticCurveTo(n.x+R*.3,c-8-R*1.26,n.x+R*.6,c-8-R*.86);e.quadraticCurveTo(n.x+R*1.2,c-R*.4,n.x+R,c+R*.9);e.closePath();T.f(e,b,2.8);
      e.beginPath();e.arc(n.x+R*.34,c-8-R*1.2,R*.2,.6,4.4);e.lineWidth=1.4;e.strokeStyle=d?"#d79a1a":"#9ab4dc";e.stroke();T.hi(e,n.x+R*.5,c-8-R*.3,R*.16,R*.08,.6,.7);T.face(e,n.x,c-4,R/15,0)}}
};
ASOMA.fantasmas=ASOMA.calaveritas;
GAMES.calaveritas.draw=function(e,a){const t=this.th||{},K=ASOMA[a.id]||ASOMA.calaveritas;gsky(e,a,...(t.sky||K.sky||ASOMA.calaveritas.sky));K.techo(e,a);
  const o=this.lay(a);a.h.forEach((s,i)=>{const n=o[i],r=n.s;K.hoyo(e,n,r);
    if(s.up){e.save();e.beginPath();e.rect(n.x-r*.5,n.y-r,r,r+r*.02);e.clip();const l=Math.min(1,s.t*6,(s.life-s.t)*6),c=n.y-l*r*.42+(1-l)*r*.12;K.sale(e,n,r,c,s,a);e.restore()}
    K.frente(e,n,r,a)})};

/* ───────── 11 · Linterna valiente (pantano de los faroles) y Puente de bambú (Jade) ───────── */
if(GAMES.fantasmas&&GAMES.fantasmas.down&&GAMES.fantasmas!==GAMES.calaveritas&&!Object.prototype.hasOwnProperty.call(GAMES.fantasmas,"th"))GAMES.fantasmas.draw=function(e,a){gsky(e,a,"#0f1a24","#2a3a3a","#3a2a4a");
  const mx=a.gw*.8;glow(e,mx,100,130,"rgba(220,255,220,.4)");T.el(e,mx,100,38,38,"#e9fff0",2.4);T.el(e,mx-12,92,7,7,"#cfeedd",0);T.el(e,mx+10,112,5,5,"#cfeedd",0);T.el(e,mx+14,88,3,3,"#cfeedd",0);
  for(let s=0;s<3;s++){e.fillStyle="rgba(220,255,230,.08)";e.beginPath();e.ellipse(a.t*30*(s+1)%(a.gw+400)-200,a.gh*.4+s*90,260,26,0,0,TAU);e.fill()}
  const y=a.gh-50;[[.08,1],[.92,-1]].forEach(([f,d])=>{const x=a.gw*f;e.beginPath();e.moveTo(x-12,y);e.quadraticCurveTo(x-6,y-120,x+d*10,y-210);e.lineTo(x+d*24,y-206);e.quadraticCurveTo(x+12,y-110,x+14,y);e.closePath();T.f(e,"#1c2a26",2.4);
    [[60,150],[110,120],[30,190]].forEach(([l,h],k)=>{T.ln(e,[x+d*8,y-h,x+d*l,y-h-30+k*8],"#1c2a26",5)});const fx=x+d*60,fy=y-150-30;T.ln(e,[fx,fy,fx,fy+18],OUT,1.4);glow(e,fx,fy+30,34,"rgba(255,200,110,.5)");T.el(e,fx,fy+30,10,12,"#ffb86a",2);T.hi(e,fx+4,fy+25,2.4,4,.3,.6)});
  for(let i=0;i<5;i++){const x=(i+.5)*a.gw/5+hash(i)*30;T.po(e,[x-10,y,x-10,y-26,x-7,y-34,x+7,y-34,x+10,y-26,x+10,y],"#3c4a52",2.2);T.ln(e,[x,y-28,x,y-14],"#56666e",2);T.ln(e,[x-5,y-22,x+5,y-22],"#56666e",2)}
  const tx=a.gw/2,o=a.gh-110;glow(e,tx,o-40,130,"rgba(255,220,120,.35)");
  if(a.beam&&a.beam.t>0){const al=Math.min(1,a.beam.t*5),bx=tx+34,by=o-56,dx=a.beam.x-bx,dy=a.beam.y-by,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L;e.beginPath();e.moveTo(bx,by);e.lineTo(a.beam.x+nx*46,a.beam.y+ny*46);e.lineTo(a.beam.x-nx*46,a.beam.y-ny*46);e.closePath();e.fillStyle=`rgba(255,240,150,${al*.45})`;e.fill();glow(e,a.beam.x,a.beam.y,60,`rgba(255,245,180,${al*.7})`)}
  for(const s of a.ghosts){const i=s.y+Math.sin(s.ph*4)*6,c=s.gold?"#ffd86a":"#f2fbff";s.gold&&glow(e,s.x,i,52,"rgba(255,220,90,.7)");glow(e,s.x,i,40,"rgba(200,255,230,.18)");
    e.beginPath();e.moveTo(s.x-24,i+24);e.quadraticCurveTo(s.x-27,i-26,s.x,i-26);e.quadraticCurveTo(s.x+27,i-26,s.x+24,i+24);for(let n=0;n<4;n++)e.quadraticCurveTo(s.x+24-n*12-6,i+33+Math.sin(s.ph*6+n)*3,s.x+24-(n+1)*12,i+24);T.f(e,c,2.8);
    [-1,1].forEach(d=>T.el(e,s.x+d*25,i+4+Math.sin(s.ph*5+d)*3,7,5,c,2.2,d*.6));T.hi(e,s.x+10,i-15,6,3,.6,.7);T.face(e,s.x,i-3,1.25,0);T.el(e,s.x,i+7,3.4,2.6,"#ff9ec4",0)}
  tierra(e,a,y,"#2c4a36","#24362a");for(let i=0;i<10;i++){const x=hash(i+5)*a.gw;T.leaf(e,x,y+8,16+hash(i)*10,5,-.4+hash(i+2)*.8,"#3f6a4a",1.4)}
  pet(e,a,tx,a.gh-50,120,1);
  const lx=tx+34,ly=o-56;T.ln(e,[lx,ly-18,lx,ly-10],OUT,1.6);e.beginPath();e.arc(lx,ly-20,5,Math.PI,0);e.lineWidth=2;e.strokeStyle=OUT;e.stroke();T.rr(e,lx-9,ly-10,18,22,5,"#ffe066",2.2);T.rr(e,lx-11,ly-13,22,6,3,"#8a5a3c",2);T.rr(e,lx-11,ly+10,22,6,3,"#8a5a3c",2);T.hi(e,lx+3,ly-3,2,5,.2,.7)};
if(GAMES.ascenso&&GAMES.ascenso.next)GAMES.ascenso.draw=function(e,a){gsky(e,a,"#ffd98a","#fff0c8","#fff8e6");
  for(let s=0;s<7;s++){const i=((s*170-a.off*.2)%(a.gw+200)+a.gw+200)%(a.gw+200)-100,h=180+hash(s)*120;e.globalAlpha=.4;T.po(e,[i-70,a.gy+60,i-20,a.gy-h,i+10,a.gy-h-26,i+34,a.gy-h+10,i+80,a.gy+60],"#8fb89a",0);e.fillStyle="#fff";e.beginPath();e.ellipse(i+6,a.gy-h*.42,70,12,0,0,TAU);e.fill();e.globalAlpha=1}
  e.fillStyle="rgba(255,255,255,.55)";for(let s=0;s<4;s++){const x=((s*260-a.off*.5+a.t*8)%(a.gw+300)+a.gw+300)%(a.gw+300)-150;e.beginPath();e.ellipse(x,a.gy+70+s*26,150,18,0,0,TAU);e.fill()}
  e.save();e.translate(-a.off,0);
  a.p.forEach((s,k)=>{const n=Math.max(2,Math.round(s.w/20)),w=s.w/n;for(let q=0;q<n;q++){const x=s.x+q*w,c=q%2?"#6fae62":"#7fbe70";T.rr(e,x,a.gy,w,a.gh-a.gy+12,5,c,2.4);for(let y=a.gy+44;y<a.gh;y+=52){T.ln(e,[x+1,y,x+w-1,y],"#3f7a3a",2.2);T.ln(e,[x+2,y+3,x+w-2,y+3],"rgba(255,255,255,.35)",1.4)}T.ln(e,[x+w*.7,a.gy+8,x+w*.7,a.gy+36],"rgba(255,255,255,.4)",2)}
    T.rr(e,s.x-3,a.gy-4,s.w+6,10,4,"#a8d98a",2.4);T.rr(e,s.x+s.w/2-5,a.gy-5,10,8,3,"#e8384f",1.8);
    T.leaf(e,s.x+2,a.gy-2,26,7,-1,"#62bd6a",1.6);T.leaf(e,s.x+s.w-2,a.gy-2,22,6,1.1,"#8ad27a",1.6)});
  const t=a.p[a.p.length-2]||a.p[0],o=t.x+t.w;e.save();e.translate(o,a.gy);e.rotate(a.ang);
  if(a.len>0){T.rr(e,0,-6,a.len,12,5,"#8ad65a",2.6);for(let s=22;s<a.len-4;s+=24){T.ln(e,[s,-6,s,6],"#3f8a3a",2.2)}T.ln(e,[4,-2.5,a.len-4,-2.5],"rgba(255,255,255,.5)",1.6);T.leaf(e,a.len,0,16,5,1.57,"#62bd6a",1.4)}
  e.restore();T.sh(e,a.px,a.gy+1+(a.dy||0),24);petAt(e,a.px,a.gy+(a.dy||0),80,1,a.state==="drop"?"surprised":"happy");e.restore()};
/* los toques de estos juegos habían quedado fuera del motor reducido: se restauran */
window.__tab21=1;
})();
