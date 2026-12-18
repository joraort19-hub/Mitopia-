/*N25<*/
/* Mitopía v24.9 · atuendos bien puestos: cada pieza se coloca sobre la anatomía medida de cada especie
   (coronilla, ojos, cuello, espalda, mano y patas), con su tamaño y su giro. Datos: herramientas/atuendos. */
var N25=__N25__,N25I=__N25I__,N25NO=__N25NO__,N25P=__N25P__,N25K="",N25VB="",N25B={},N25BP={};
function N25bota(id){if(N25B[id]!==undefined)return Promise.resolve();return N25BP[id]||(N25BP[id]=fetch("../img/objetos/arte/"+id+"-1.webp").then(function(r){if(!r.ok)throw 0;return r.arrayBuffer()}).then(function(b){N25B[id]="data:image/webp;base64,"+N22b64(b)}).catch(function(){N25B[id]=""}))}
(function(){var t0=N22todo;N22todo=function(p){var a=t0(p);try{var z=p&&p.acc&&p.acc.pies;if(z&&N25I[z])return Promise.all([a,N25bota(z)])}catch(x){}return a}})();
function N25im(h,x,y,w,hh,rot,px,py,fl){var t="";if(rot)t+="rotate("+rot+" "+px.toFixed(1)+" "+py.toFixed(1)+")";if(fl)t+=" translate("+(2*x+w).toFixed(1)+" 0) scale(-1 1)";
 return'<image href="'+h+'" x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+hh.toFixed(1)+'" preserveAspectRatio="none"'+(t?' transform="'+t+'"':"")+"/>"}
function N25bb(c,x,y,w,h,rot,px,py){if(!rot){c.bb.push([x,y,x+w,y+h]);return}if(px==null){px=x+w/2;py=y+h/2}var t=rot*Math.PI/180,co=Math.cos(t),si=Math.sin(t),X=[],Y=[];[[x,y],[x+w,y],[x,y+h],[x+w,y+h]].forEach(function(p){var dx=p[0]-px,dy=p[1]-py;X.push(px+dx*co-dy*si);Y.push(py+dx*si+dy*co)});c.bb.push([Math.min.apply(0,X),Math.min.apply(0,Y),Math.max.apply(0,X),Math.max.apply(0,Y)])}
function N25vieja(x,y,d,kb){x=(x-100)*.82+100;y=(y-142)*.82+152;x=(x-100)*1.18+100;y=(y-191)*1.18+191;return[(x-100)*kb+d.b[0],(y-152)*kb+d.b[1]]}
function N25no(e,q){var no=N25K?N25NO[N25K]||N25NO["*|"+N25K.split("|")[1]]:N25NO[e.species];return!!(no&&no.indexOf(q)>=0)}
function N25pon(e,d,q,id,o,c,kh,kb){
 var sp=e.species,D=N25[sp],b=typeof N24A!="undefined"&&N24A[id],im=b&&N24AIMG[id],it=N25I[id];
 if(N25no(e,q))return"";
 if(!D||!b)return null;if(!im){N24Acarga(id);return null}
 if(N25K&&N25P[N25K])D=Object.assign({},D,N25P[N25K]);
 var a=b[3]/b[2],ti=e.tinte&&e.tinte[q]?' style="filter:hue-rotate('+((+e.tinte[q]|0)%360)+'deg)"':"",W,H,x,y,r=0,s="",P,cx,cy;
 var G=function(z){return'<g class="acc-'+q+'"'+ti+">"+z+"</g>"},msk=function(z){return'<g mask="url(#'+o+'m)">'+z+"</g>"};
 if(q==="cabeza"){P=D.c;it=it||[1,.2,0];W=P[2]*it[0];H=W*a;x=P[0]-W/2+(it[2]||0)*W;y=P[1]-H*(1-it[1]);N25bb(c,x,y,W,H,P[3],P[0],P[1]);return G(N25im(im,x,y,W,H,P[3],P[0],P[1]))}
 if(q==="cara"){var O=D.o;if(!O||!O.length)return null;var E1=O[0],E2=O[1],an,fl;
  if(it&&it[0]==="m"){var En=E2&&(D.f<0||(!D.f&&E2[2]>E1[2]))?E2:E1;W=2*Math.max(En[2],En[3])*1.15/it[3];H=W*a;x=En[0]-it[1]*W;y=En[1]-it[2]*H;N25bb(c,x,y,W,H);return G(N25im(im,x,y,W,H))}
  it=it||["g",1.7,.55,.34,.19];fl=it[0]==="g"&&D.f>0;var mx=D.c[2]*(it[0]==="g"?1.2:1.3);
  if(E2){cx=(E1[0]+E2[0])/2;cy=(E1[1]+E2[1])/2;an=Math.hypot(E2[0]-E1[0],E2[1]-E1[1])+E1[2]+E2[2];r=+(Math.atan2(E2[1]-E1[1],E2[0]-E1[0])*180/Math.PI).toFixed(1);W=Math.min(an*it[1],mx*1.25);x=cx-(fl?1-it[3]:it[3])*W}
  else{cx=E1[0];cy=E1[1];W=Math.min(2*Math.max(E1[2],E1[3])*1.2/(it[0]==="g"?.26:.22),mx);var li=it[0]==="g"?(fl?1-it[3]-it[4]:it[3]+it[4]):(D.f>0?it[3]-it[4]:it[3]+it[4]);x=cx-li*W}
  if(it[5])r=+(r+(fl?-it[5]:it[5])).toFixed(1);H=W*a;y=cy-H*it[2];s=N25im(im,x,y,W,H,r,cx,cy,fl);
  if(it[0]==="f"){var rx=x+W*.08,rw=W*.82,rh=H*.46;N25bb(c,rx,y,rw,rh,r,cx,cy);
   return G('<mask id="'+o+'f" style="mask-type:alpha" maskUnits="userSpaceOnUse" x="-90" y="-100" width="380" height="370"><use href="#'+o+'i"/><g'+(r?' transform="rotate('+r+" "+cx.toFixed(1)+" "+cy.toFixed(1)+')"':"")+'><rect x="'+rx.toFixed(1)+'" y="'+(y-2).toFixed(1)+'" width="'+rw.toFixed(1)+'" height="'+(rh+2).toFixed(1)+'"/><rect x="'+(x+W*.27).toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+(W*.46).toFixed(1)+'" height="'+(H*.72).toFixed(1)+'"/></g></mask><g mask="url(#'+o+'f)">'+s+"</g>")}
  var Q=D.q||(!D.f&&it[0]==="g"?[+(cx+W*.01).toFixed(1),+(W*.39).toFixed(1)]:0);
  if(Q)s='<clipPath id="'+o+'q"><ellipse cx="'+Q[0]+'" cy="'+cy.toFixed(1)+'" rx="'+Q[1]+'" ry="120"/></clipPath><g clip-path="url(#'+o+'q)">'+s+"</g>";
  if(Q&&!D.q)return G('<mask id="'+o+'f" style="mask-type:alpha" maskUnits="userSpaceOnUse" x="-90" y="-100" width="380" height="370"><use href="#'+o+'i"/><rect x="'+(x-2).toFixed(1)+'" y="'+(y-2).toFixed(1)+'" width="'+(W+4).toFixed(1)+'" height="'+(cy-y).toFixed(1)+'"'+(r?' transform="rotate('+r+" "+cx.toFixed(1)+" "+cy.toFixed(1)+')"':"")+'/></mask><g mask="url(#'+o+'f)">'+s+"</g>");
  return G(msk(s))}
 if(q==="cuello"){P=D.n;it=it||["p",.42];W=P[2]*it[1];H=W*a;x=P[0]-W/2;
  if(it[0]==="p"){y=P[1]+P[2]*.1;var x1=P[0]-P[2]*.4,x2=P[0]+P[2]*.4,y1=P[1]-P[2]*.18,yb=y+H*.1,cd="M"+x1.toFixed(1)+" "+y1.toFixed(1)+" Q"+P[0]+" "+(2*yb-y1).toFixed(1)+" "+x2.toFixed(1)+" "+y1.toFixed(1);
   s=msk('<path d="'+cd+'" fill="none" stroke="#6b4a1a" stroke-width="'+(P[2]*.06).toFixed(1)+'" stroke-linecap="round"/><path d="'+cd+'" fill="none" stroke="#e8c15a" stroke-width="'+(P[2]*.03).toFixed(1)+'" stroke-linecap="round"/>')}
  else y=P[1]-H*it[2];
  N25bb(c,x,y,W,H,P[3],P[0],P[1]);return G('<g'+(P[3]?' transform="rotate('+P[3]+" "+P[0]+" "+P[1]+')"':"")+">"+s+N25im(im,x,y,W,H)+"</g>")}
 if(q==="pies"){var F=D.p,B=N25B[id];if(!it)return null;if(!F||!F.length)return"";if(!B){N25bota(id);return null}
  F.forEach(function(f){W=f[2]*it[1];H=W*it[0];x=f[0]-W/2;y=f[1]+2-H;N25bb(c,x,y,W,H);s+=N25im(B,x,y,W,H,0,0,0,D.f>0)});return G(s)}
 if(q==="mano"){P=D.m;it=it||[.5,.86,1];var k=(kb+kh)/2,S=56*k*it[2];if(a>=1){H=S;W=S/a}else{W=S;H=S*a}x=P[0]-it[0]*W;y=P[1]-it[1]*H;N25bb(c,x,y,W,H);
  return G(N25im(im,x,y,W,H))+'<clipPath id="'+o+'pm"><circle cx="'+P[0]+'" cy="'+P[1]+'" r="'+D.r+'"/></clipPath><g clip-path="url(#'+o+'pm)">'+(c.cu||"")+"</g>"}
 if(q==="espalda"){if((it==="k"||(it&&it[0]==="c"))&&N25no(e,"bolsa"))return"";
  if(it==="k"&&D.k){P=D.k;W=P[2];H=W*a;if(H>W*1.25){H=W*1.25;W=H/a}x=P[0]-W/2;y=P[1]-H/2;N25bb(c,x,y,W,H,P[3]);s=G(N25im(im,x,y,W,H,P[3],P[0],P[1]));if(P[4]){c.fr=(c.fr||"")+s;return""}return s}
  if(it&&it[0]==="c"&&D.v){P=D.v;W=P[2];H=W*a;var mt=P[4],fc=mt?false:it[1]>.6?D.f<0:it[1]<.4?D.f>0:false,ax=fc?1-it[1]:it[1],rr=mt?P[3]:(P[3]||0)*(it[1]>.6||it[1]<.4?.35:1),lim=rr?1e9:198;
   if(mt)ax=.5;if(P[1]+H*.94>lim){var z=(lim-P[1])/(H*.94);W*=z;H*=z}x=P[0]-ax*W;y=P[1]-H*.06;
   var yb=y+H,A=H*.04,n=6,dw=W/n,pa="M"+(x+W).toFixed(1)+" "+(yb-A).toFixed(1),i;for(i=0;i<n;i++)pa+=" Q"+(x+W-dw*(i+.5)).toFixed(1)+" "+(yb+(i%2?A*.2:A)).toFixed(1)+" "+(x+W-dw*(i+1)).toFixed(1)+" "+(yb-A).toFixed(1);
   var ig=N25im(im,x,y,W,H,0,0,0,fc),ro=rr?' transform="rotate('+rr+" "+P[0]+" "+P[1]+')"':"";
   var cap='<g id="'+o+'cv"><clipPath id="'+o+'cw"><path d="'+pa+" V"+(y-2).toFixed(1)+" H"+(x+W).toFixed(1)+'Z"/></clipPath><mask id="'+o+'cm" style="mask-type:alpha" maskUnits="userSpaceOnUse" x="'+(x-2).toFixed(1)+'" y="'+(y-2).toFixed(1)+'" width="'+(W+4).toFixed(1)+'" height="'+(H+4).toFixed(1)+'">'+ig+'</mask><g clip-path="url(#'+o+'cw)">'+ig+'</g><path d="'+pa+'" fill="none" stroke="#2a1830" stroke-opacity=".7" stroke-width="'+(W*.016).toFixed(1)+'" stroke-linejoin="round" mask="url(#'+o+'cm)"/></g>';
   if(mt){var hx=rr<0?x:x+W/2;N25bb(c,hx,y,W/2,H*.8,rr,P[0],P[1]);
    c.fr=(c.fr||"")+G('<g mask="url(#'+o+'m)"><g'+ro+'><use href="#'+o+'cv"/></g></g>');
    return G("<g"+ro+'><clipPath id="'+o+'ch"><rect x="'+hx.toFixed(1)+'" y="'+(y-4).toFixed(1)+'" width="'+(W/2).toFixed(1)+'" height="'+(H+8).toFixed(1)+'"/></clipPath><g clip-path="url(#'+o+'ch)">'+cap+"</g></g>")}
   N25bb(c,x,y,W,H,rr,P[0],P[1]);return G("<g"+ro+">"+cap+"</g>")}
  var p0=N25vieja(b[0],b[1],d,kb),p1=N25vieja(b[0]+b[2],b[1]+b[3],d,kb);c.bb.push([p0[0],p0[1],p1[0],p1[1]]);return null}
 return null}
function N25fin(s,c){var v=N25VB?N25VB.split(" ").map(Number):[-30,-40,260,250],x0=v[0],y0=v[1],x1=v[0]+v[2],y1=v[1]+v[3],g=0;
 c.bb.forEach(function(b){if(b[0]-3<x0){x0=b[0]-3;g=1}if(b[1]-3<y0){y0=b[1]-3;g=1}if(b[2]+3>x1){x1=b[2]+3;g=1}if(b[3]+3>y1){y1=b[3]+3;g=1}});
 var vb;if(!g)vb=N25VB||"-30 -40 260 250";else{var w=x1-x0,h=y1-y0,R=v[2]/v[3];if(w/h<R){var w2=h*R;x0-=(w2-w)/2;w=w2}else{var h2=w/R;y0-=h2-h;h=h2}vb=x0.toFixed(1)+" "+y0.toFixed(1)+" "+w.toFixed(1)+" "+h.toFixed(1)}
 return'<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+vb+'">'+s}
/*N25>*/
