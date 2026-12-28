/* A shooting star runs through the firm's infinity mark. The mark itself is never redrawn or moved:
   this is a separate, transparent layer that follows the centre of its strokes. */
window.Sky=(()=>{
const C=[46.7,11.5,45.3,13.3,43.2,14.9,40.5,15.8,37.5,15.9,33,15.2,28,13.8,24.5,12.4,20.9,10.7,17,8.9,13,7.2,9,6.2,5.5,6.9,2.8,9.2,1.4,12.2,1.6,15.5,3.2,18.5,5.6,20.4,8.5,20.9,11.5,20.2,14.5,18.2,17.5,15,20.9,10.9,23.5,7.9,26.5,4.6,29.5,2.1,32.5,.95,35.5,1.3,38,3.2,39.8,6,40.1,9.2,39.3,12.5,37.7,15.7,34.9,18.7];
const REST=6500,STEP=2,V=.036; // V: units of the mark per millisecond
 let raf=0,io=null;
function route(k,ox,oy,bx,by){ // bx,by: where the light lands on the main button            // k: pixels per unit of the mark; ox,oy: its top left corner
  const m=[];for(let i=0;i<C.length;i+=2)m.push([ox+C[i]*k,oy+C[i+1]*k]);
  const s=m[0],e=m[m.length-1];     // appears just ahead of the tip, then runs on to the button
  const inn=[3,2,1].map(i=>[s[0]+i*k*.85,s[1]-i*k*1.1]);
  const d=Math.hypot(bx-e[0],by-e[1]),cx=e[0]-d*.34,cy=e[1]+d*.36,out=[];
  for(let i=1;i<=6;i++){const t=i/6,a=(1-t)*(1-t),b=2*t*(1-t),c=t*t;out.push([a*e[0]+b*cx+c*bx,a*e[1]+b*cy+c*by])}
  const p=[...inn,...m,...out],r=[];
  for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],d=p[i+2]||c;
    for(let j=0;j<24;j++){const t=j/24,q=t*t,w=q*t;r.push([0,1].map(n=>.5*(2*b[n]+(c[n]-a[n])*t+(2*a[n]-5*b[n]+4*c[n]-d[n])*q+(3*b[n]-a[n]-3*c[n]+d[n])*w)))}}
  const o=[r[0]];let l=0,t=0;       // even steps, so the speed is even
  for(let i=1;i<r.length;i++){const a=r[i-1],b=r[i],g=Math.hypot(b[0]-a[0],b[1]-a[1]);while(t+STEP<=l+g){t+=STEP;const f=(t-l)/g;o.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f])}l+=g}
  o.d=d;return o}
function start(hero){
  cancelAnimationFrame(raf);if(io)io.disconnect();
  const mark=hero&&hero.querySelector('.rb');if(!mark||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const cv=document.createElement('canvas');cv.className='sky';cv.setAttribute('aria-hidden','true');mark.after(cv);
  const x=cv.getContext('2d'),btn=hero.querySelector('.btn');let P=[],W=0,H=0,K=1,T1=1,T2=1,N1=1,B=[0,0],vis=()=>1,seen=true,clock=0,last=0,hit=false;
  const fit=()=>{const h=hero.getBoundingClientRect(),m=mark.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);W=h.width;H=h.height;cv.width=W*d;cv.height=H*d;x.setTransform(d,0,0,d,0,0);K=m.width/47.3;const q=btn.getBoundingClientRect();B=[q.left-h.left+q.width/2,q.top-h.top+1];P=route(K,m.left-h.left,m.top-h.top,...B);
    N1=Math.max(1,P.length-1-Math.round(P.d*1.04/STEP));T1=N1*STEP/K/V;T2=Math.min(760,Math.max(460,P.d/K/V/1.4));
    // like a star seen from the ground: it burns out just past the mark, and is next seen landing
    vis=j=>{const g=(j-N1)*STEP/K,r=(P.length-1-j)*STEP/K;return g<=0?1:Math.max(0,1-g/4.5,1-r/2.6)}};
  const glow=(px,py,r,a)=>{const g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,`rgba(243,238,229,${a})`);g.addColorStop(.22,`rgba(201,166,89,${a*.5})`);g.addColorStop(1,'rgba(188,121,54,0)');x.fillStyle=g;x.beginPath();x.arc(px,py,r,0,7);x.fill()};
  // sparks thrown up from the button when the light lands
  const S=Array.from({length:22},(_,i)=>{const a=-Math.PI*(.06+.88*((i*.618)%1)),v=.09+.17*((i*.37)%1);return [Math.cos(a)*v*1.5,Math.sin(a)*v,420+430*((i*.73)%1)]});
  const burst=t=>{if(t<0||t>900)return;x.globalCompositeOperation='lighter';x.lineCap='round';
    if(t<420)glow(B[0],B[1],70+t*.16,.9*(1-t/420));
    for(const [vx,vy,life] of S){if(t>life)continue;const q=1-t/life,at=z=>[B[0]+vx*z,B[1]+vy*z+.00026*z*z],[ax,ay]=at(t),[bx,by]=at(Math.max(0,t-55));x.strokeStyle=`rgba(243,238,229,${q})`;x.lineWidth=.6+1.3*q;x.beginPath();x.moveTo(bx,by);x.lineTo(ax,ay);x.stroke()}
    x.globalCompositeOperation='source-over'};
  const paint=ms=>{x.clearRect(0,0,W,H);if(ms<0||ms>T1+T2+1500)return;
    const n=P.length,L=Math.round(K*34/STEP),h=Math.round(ms<T1?ms/T1*N1:N1+(ms-T1)/T2*(n-1-N1)),fade=Math.min(1,ms/190)*vis(Math.min(h,n-1));
    burst(ms-T1-T2);
    x.globalCompositeOperation='lighter';x.lineCap='round';
    const cut=16,seg=Math.max(2,L/cut|0);           // tail: thin and bronze at the end, ivory at the head
    for(let i=cut-1;i>=0;i--){const a=h-(i+1)*seg,b=h-i*seg;if(b<1||a>=n-1)continue;const q=1-i/cut,A=Math.max(0,a),B=Math.min(n-1,b);if(B<=A)continue;
      const end=Math.min(1,(A+B)/2/(K*5/STEP))*vis((A+B)/2);
      for(const [w,al,c] of [[K*2.6*q+1,.12,'188,121,54'],[K*1.1*q+.8,.34,'201,166,89'],[K*.46*q+.6,1,'243,238,229']]){x.strokeStyle=`rgba(${c},${al*Math.pow(q,1.4)*end})`;x.lineWidth=w;x.lineCap='butt';x.beginPath();x.moveTo(P[A][0],P[A][1]);for(let j=A+1;j<=B;j++)x.lineTo(P[j][0],P[j][1]);x.stroke()}}
    if(h<n){const [px,py]=P[Math.min(h,n-1)],tw=1+.08*Math.sin(ms/46);glow(px,py,K*8*tw,.62*fade);glow(px,py,K*2.3*tw,fade);
      for(const [ax,ay] of [[1,0],[0,1]]){const R=K*4.2*tw,g=x.createLinearGradient(px-ax*R,py-ay*R,px+ax*R,py+ay*R);g.addColorStop(0,'rgba(243,238,229,0)');g.addColorStop(.5,`rgba(243,238,229,${.9*fade})`);g.addColorStop(1,'rgba(243,238,229,0)');x.strokeStyle=g;x.lineWidth=Math.max(1,K*.13);x.beginPath();x.moveTo(px-ax*R,py-ay*R);x.lineTo(px+ax*R,py+ay*R);x.stroke()}}
    x.globalCompositeOperation='source-over'};
  const tick=now=>{if(!cv.isConnected)return;raf=requestAnimationFrame(tick);const dt=Math.min(50,now-(last||now));last=now;if(!seen)return;clock+=dt;const c=clock-500,z=c<0?-1:c%(T1+T2+REST);paint(z);
    if(z>=T1+T2&&z<T1+T2+900){if(!hit){hit=true;btn.classList.add('lit')}}else if(hit){hit=false;btn.classList.remove('lit')}};
  fit();Sky.at=ms=>{cancelAnimationFrame(raf);fit();paint(ms);return [T1,T2]};
  io=new IntersectionObserver(e=>{seen=e[0].isIntersecting});io.observe(hero);
  new ResizeObserver(()=>cv.isConnected&&fit()).observe(hero);
  raf=requestAnimationFrame(tick)}
return {start}})();
