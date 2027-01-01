/* The earth without a graphics card. The same picture journal-21.js asks WebGL for, worked out here a dot at a time on a plain canvas, so that the globe can
   still be turned and brought nearer. Fetched only where WebGL is missing, refused or too slow. While the earth moves it is drawn small and stretched; when it
   stops it is drawn again, a few rows at a time, at the screen's own size. */
const AT='/travel/assets/globe-',PI=Math.PI,ss=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)},mix=(a,b,k)=>a+(b-a)*k;
const pic=async n=>{const im=new Image();im.src=AT+n+'.webp';await im.decode();return im};
const bytes=(im,w)=>{const c=document.createElement('canvas');c.width=w;c.height=w/2;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(im,0,0,w,w/2);return x.getImageData(0,0,w,w/2).data};
const LIN=Float32Array.from({length:256},(_,i)=>Math.pow(i/255,2.2)),SQ=2047/Math.sqrt(3.2),OUT=Uint8Array.from({length:2048},(_,i)=>{let c=(i/SQ)**2;c=c*(1+c*.12)/(1+c*.55);return Math.min(255,Math.round(Math.pow(c,1/2.2)*255))});
// what the height of the sun over a place does to it: daylight and its colour, how dark it is, and the air along the edge
const N=1024,TR=new Float32Array(N+1),TG=new Float32Array(N+1),TB=new Float32Array(N+1),DK=new Float32Array(N+1),AR=new Float32Array(N+1),AG=new Float32Array(N+1),AB=new Float32Array(N+1),AK=new Float32Array(N+1);
for(let i=0;i<=N;i++){const r=i/N*2-1,sun=ss(-.03,.34,r)*mix(.6,1,Math.max(0,r))*2.35,w=ss(-.02,.33,r),k=.12+.88*ss(-.12,.5,r),m=ss(-.15,.25,r);TR[i]=sun;TG[i]=sun*mix(.36,.97,w);TB[i]=sun*mix(.13,.92,w);DK[i]=1-ss(-.13,.05,r);AR[i]=.22*k*mix(1.5,1,m);AG[i]=.46*k*mix(.62,1,m);AB[i]=.95*k*mix(.3,1,m);AK[i]=ss(-.28,.16,r)}
const FR=Float32Array.from({length:N+1},(_,i)=>Math.min(1,Math.pow(1-i/N,2.6)*.82)),GR=new Float32Array(256),GG=new Float32Array(256),GB=new Float32Array(256);
for(let i=0;i<256;i++){const g=Math.min(1,i/255*1.12),a=Math.pow(g,1.45)*1.9,b=g*g*g*1.8;GR[i]=a+b;GG[i]=a*.5+b*.84;GB[i]=a*.17+b*.6}

export default async function(canvas,small){
  const [day,lights,water]=await Promise.all(['day-2-small','lights-2-small','water'].map(pic)),ctx=canvas.getContext('2d',{alpha:false}),levels={},top=small?2048:4096;
  const level=w=>{if(levels[w])return levels[w]; // colour, with the sea laid in, and the lights beside it
    const d=bytes(day,w),l=bytes(lights,w),s=bytes(water,w),o=new Uint8Array(w*w*2),enc=Uint8Array.from({length:1025},(_,i)=>Math.round(Math.pow(i/1024,1/2.2)*255));
    for(let i=0;i<o.length;i+=4){let r=LIN[d[i]],g=LIN[d[i+1]],b=LIN[d[i+2]];const y=(r*.3+g*.59+b*.11)*.14,q=s[i]/255;r=r*.86+y;g=g*.86+y;b=b*.86+y;
      o[i]=enc[Math.min(1024,mix(r,.007+r*.22,q)*1024+.5|0)];o[i+1]=enc[Math.min(1024,mix(g,.03+g*.34,q)*1024+.5|0)];o[i+2]=enc[Math.min(1024,mix(b,.062+b*.4,q)*1024+.5|0)];o[i+3]=l[i]}
    return levels[w]=o};
  function rows(buf,w,h,k,cam,y0,y1){ // k: dots drawn to a dot of the page
    const R=cam.R*k,cx=cam.x*k,cy=cam.y*k,E=cam.E,U=cam.N,F=cam.F,S=cam.sun,round=2*PI*R;let T=512;while(T<top&&T<round*.8)T*=2;const tex=level(T),TH=T/2,rim=1.5/R,out=1.13,put=(p,r,g,b)=>{buf[p]=0xff000000|OUT[Math.min(2047,Math.sqrt(b)*SQ)|0]<<16|OUT[Math.min(2047,Math.sqrt(g)*SQ)|0]<<8|OUT[Math.min(2047,Math.sqrt(r)*SQ)|0]};
    const E0=E[0],E1=E[1],E2=E[2],U0=U[0],U1=U[1],U2=U[2],F0=F[0],F1=F[1],F2=F[2],ES=E0*S[0]+E1*S[1]+E2*S[2],US=U0*S[0]+U1*S[1]+U2*S[2],FS=F0*S[0]+F1*S[1]+F2*S[2];
    for(let y=y0;y<y1;y++){const b=(cy-y-.5)/R,b2=b*b;let p=y*w;buf.fill(0xff000000,p,p+w);if(b2>out*out)continue;const half=Math.sqrt(out*out-b2)*R,x0=Math.max(0,Math.floor(cx-half)),x1=Math.min(w,Math.ceil(cx+half));
      for(let x=x0;x<x1;x++){const a=(x+.5-cx)/R,r2=a*a+b2;let r=0,g=0,bl=0;
        if(r2<1){const n=Math.sqrt(1-r2),vx=E0*a+U0*b+F0*n,vy=E1*a+U1*b+F1*n,vz=E2*a+U2*b+F2*n,m=(ES*a+US*b+FS*n+1)*N/2|0;
          let u=(Math.atan2(vy,vx)/(2*PI)+.5)*T-.5,t=(.5-Math.asin(vz>1?1:vz<-1?-1:vz)/PI)*TH-.5;if(u<0)u+=T;if(t<0)t=0;const ui=u|0,ti=t|0,fu=u-ui,ft=t-ti,un=ui+1>=T?0:ui+1,tn=ti+1>=TH?ti:ti+1,A=(ti*T+(ui>=T?0:ui))*4,B=(ti*T+un)*4,C=(tn*T+(ui>=T?0:ui))*4,D=(tn*T+un)*4,wa=(1-fu)*(1-ft),wb=fu*(1-ft),wc=(1-fu)*ft,wd=fu*ft;
          const dr=LIN[tex[A]*wa+tex[B]*wb+tex[C]*wc+tex[D]*wd+.5|0],dg=LIN[tex[A+1]*wa+tex[B+1]*wb+tex[C+1]*wc+tex[D+1]*wd+.5|0],db=LIN[tex[A+2]*wa+tex[B+2]*wb+tex[C+2]*wc+tex[D+2]*wd+.5|0],L=tex[A+3]*wa+tex[B+3]*wb+tex[C+3]*wc+tex[D+3]*wd+.5|0,dk=DK[m];
          r=dr*TR[m];g=dg*TG[m];bl=db*TB[m];if(dk){r+=(GR[L]+dr*.03+.0012)*dk;g+=(GG[L]+dg*.042+.0019)*dk;bl+=(GB[L]+db*.07+.0038)*dk}
          const f=FR[n*N|0]*AK[m];r+=(AR[m]-r)*f;g+=(AG[m]-g)*f;bl+=(AB[m]-bl)*f;const e=1-Math.sqrt(r2);if(e<rim){const q=ss(-rim,rim,e);r*=q;g*=q;bl*=q}}
        if(r2>(1-rim)*(1-rim)){const q=Math.sqrt(r2),h=q-1,lit=ss(-.32,.45,(ES*a+US*b)/q);if(lit){const s=ss(1-rim,1+rim,q)*lit,z=ss(.02,.5,lit),e1=Math.exp(-h*46)*.62,e2=Math.exp(-h*190)*.7;r+=(.17*e1+.35*e2)*mix(2.1,1,z)*s;g+=(.42*e1+.6*e2)*mix(.7,1,z)*s;bl+=(.98*e1+e2)*mix(.3,1,z)*s}}
        put(p+x,r,g,bl)}}}
  let img=null,buf=null,W=0,H=0,most=150000,job=null;const page=(w,h)=>{if(!img||W!==w||H!==h){img=new ImageData(W=w,H=h);buf=new Uint32Array(img.data.buffer)}},show=()=>{if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}ctx.putImageData(img,0,0)};
  level(1024);level(small?1024:2048);
  /* One frame. moving: draw all of it now, as large as can be done in time. Otherwise some more rows of the good one. True while there is more to do. */
  return function(cam,pw,ph,moving){
    const area=pw*ph,t0=performance.now();
    if(moving){job=null;const k=Math.min(1,Math.sqrt(most/area));page(Math.round(pw*k),Math.round(ph*k));rows(buf,W,H,W/pw,cam,0,H);show();const t=performance.now()-t0;most=Math.min(420000,Math.max(36000,most*(t>34?.75:t<14?1.12:1)));return true}
    if(!job){const k=Math.min(devicePixelRatio||1,2,Math.sqrt((small?9e5:1.8e6)/area));page(Math.round(pw*k),Math.round(ph*k));job={y:0,k:W/pw}}
    if(job.y>=H)return false;while(job.y<H&&performance.now()-t0<13){const to=Math.min(H,job.y+8);rows(buf,W,H,job.k,cam,job.y,to);job.y=to}
    if(job.y>=H){show();return false}return true}}
