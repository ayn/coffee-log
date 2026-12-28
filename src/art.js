// A tiny printmaking engine. Trace seeded ridges once, then animate the sky in CSS.
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const sky=document.querySelector('#sky');
function randomFor(seed){
  return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
}
function colorRamp(ctx,x,y,X,Y,stops){
  const g=ctx.createLinearGradient(x,y,X,Y);
  stops.forEach((c,i)=>g.addColorStop(i/(stops.length-1),c));
  return g;
}
function peaks(ctx,w,h,points,seed,amount,fill,glint){
  const rand=randomFor(seed);
  const ridge=[];
  for(let i=1;i<points.length;i++){
    const begin=points[i-1],end=points[i];
    function split(x,y,X,Y,a){
      if(X-x<1.6){ridge.push([x,y]);return}
      let b=.4+rand()*.2;
      let t=y+(Y-y)*b+(rand()-.5)*a;
      split(x,y,x+(X-x)*b,t,a*.65);
      split(x+(X-x)*b,t,X,Y,a*.65);
    }
    split(begin[0]*w,begin[1]*h,end[0]*w,end[1]*h,amount);
  }
  ridge.push([w,points.at(-1)[1]*h]);
  const path=new Path2D();
  for(const [x,y] of ridge)path.lineTo(x,y);
  path.lineTo(w,h+1);path.lineTo(0,h+1);path.closePath();
  ctx.fillStyle=fill;ctx.fill(path);
  if(!glint)return;
  ctx.save();ctx.clip(path);
  ctx.strokeStyle=glint;ctx.lineWidth=.75;ctx.stroke(path);
  // Broken contour lines fade into the valley.
  for(let i=1;i<48;i++){
    ctx.globalAlpha=(1-i/48)*.48;
    ctx.beginPath();
    for(const [x,y] of ridge){
      const depth=i*2.9;
      const yy=y+depth*(.78+.22*Math.sin(x*.021+i*.08)+.13*Math.cos(x*.049+i*.04));
      ctx.lineTo(x+Math.sin(x*.012)*depth*.3,yy);
    }
    ctx.stroke();
  }
  ctx.restore();
}
function pine(ctx,x,y,h,color,rand){
  ctx.fillStyle=color;
  ctx.beginPath();ctx.moveTo(x,y-h);
  for(let side of [1,-1]){
    for(let i=1;i<=12;i++){
      let k=(side===1?i:13-i)/12;
      ctx.lineTo(x+side*h*k*(.095+rand()*.09),y-h+k*h);
      ctx.lineTo(x+side*h*k*.067,y-h+k*h-h*.028);
    }
    if(side===1)ctx.lineTo(x,y+h*.14);
  }
  ctx.fill();
}
function landscape(){
  const w=sky.clientWidth,h=sky.clientHeight; if(!w||!h)return;
  const scale=Math.min(devicePixelRatio||1,2);
  sky.width=Math.round(w*scale);sky.height=Math.round(h*scale);
  const ctx=sky.getContext('2d'),rand=randomFor(42);
  ctx.scale(scale,scale);
  const x=w*.704,y=h*.414,r=Math.min(h*.252,w*.116);
  const glow=ctx.createRadialGradient(x,y,0,x,y,w*.52);
  ['#ea7b3a99','#c94f204d','#74311d22','#17151200'].forEach((c,i)=>glow.addColorStop(i/3,c));
  ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
  for(let i=0;i<170;i++){
    const xx=rand()*w,yy=rand()*h*.72;
    ctx.fillStyle='rgba(255,224,172,'+(.1+rand()*.65)+')';
    ctx.beginPath();ctx.arc(xx,yy,rand()*.95,0,7);ctx.fill();
  }
  ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.clip();
  ctx.fillStyle=colorRamp(ctx,0,y-r,0,y+r,['#ffe7ac','#ffb060','#ff672c','#d94016']);ctx.fillRect(x-r,y-r,2*r,2*r);
  for(let i=0;i<28;i++){
    ctx.fillStyle='#b2402026';ctx.fillRect(x-r,y+r*.02+i*3,2*r,.6+i*.046);
  }
  ctx.restore();
  // Fine high-altitude cloud streaks.
  for(let i=0;i<28;i++){
    const xx=rand()*w,yy=h*(.13+rand()*.45);
    const len=w*(.035+rand()*.19);
    ctx.fillStyle=colorRamp(ctx,xx,0,xx+len,0,['#ef996000','#ffac6444','#ef996000']);
    ctx.fillRect(xx,yy,len,rand()*1.45);
  }
  const layers=[
    [[0,.75],[.26,.6],[.37,.51],[.42,.54],[.49,.41],[.56,.54],[.62,.48],[.69,.55],[.79,.41],[.85,.49],[.97,.31],[1,.35]],
    [[0,.7],[.24,.56],[.34,.64],[.43,.48],[.5,.55],[.56,.4],[.61,.53],[.68,.64],[.76,.56],[.86,.38],[.94,.48],[1,.4]],
    [[0,.85],[.27,.63],[.37,.53],[.48,.64],[.53,.58],[.62,.68],[.72,.61],[.8,.49],[.86,.55],[.94,.4],[1,.34]],
    [[0,.75],[.26,.78],[.39,.61],[.46,.6],[.57,.73],[.68,.8],[.78,.64],[.85,.68],[.92,.55],[1,.49]],
    [[0,.89],[.29,.85],[.44,.75],[.52,.8],[.6,.85],[.68,.78],[.77,.72],[.84,.63],[.91,.6],[1,.45]],
    [[0,1],[.38,.92],[.5,.83],[.6,.81],[.7,.93],[.83,.8],[.9,.75],[1,.65]]
  ];
  const inks=['#ce7443','#ab5232','#74392b','#492921','#301e19','#1b1815'];
  layers.forEach((line,i)=>{
    peaks(ctx,w,h,line,180+i*127,30+i*3,colorRamp(ctx,0,h*(.3+i*.068),0,h*(.77+i*.06),[inks[i],inks[i],inks[Math.max(i-1,0)]]),['#ffd29875','#ffb977ad','#ff925ea1','#f7885099','#ed724585','#d960394f'][i]);
    if(i>=3){
      for(let k=1;k<line.length;k++){
        let [u,v]=line[k-1],[U,V]=line[k];
        for(let px=u*w;px<U*w;px+=1+rand()*3){
          let yy=h*(v+(V-v)*(px/w-u)/(U-u));
          const tall=(i-2)*(.5+rand()**3*9)*(px/w>.87?1.55:.8);
          pine(ctx,px,yy+5,tall,inks[i],rand);
        }
      }
    }
  });
  for(const [u,v,size] of [[.543,.25,10],[.566,.21,7],[.587,.257,6],[.849,.21,7],[.867,.168,5]]){
    let a=u*w,b=v*h;
    ctx.beginPath();ctx.moveTo(a-size,b-size*.4);ctx.quadraticCurveTo(a-size*.32,b-size*.37,a,b+size*.2);ctx.quadraticCurveTo(a+size*.25,b-size*.43,a+size,b-size*.55);ctx.quadraticCurveTo(a+size*.4,b-size*.15,a,b+size*.46);ctx.fillStyle='#150f0d';ctx.fill();
  }
  // Film grain is static, even while the sky drifts.
  const pic=ctx.getImageData(0,0,sky.width,sky.height);
  for(let i=0;i<pic.data.length;i+=4){
    const noise=(rand()-.5)*24;
    for(let c=0;c<3;c++)pic.data[i+c]+=noise;
  }
  ctx.putImageData(pic,0,0);
}
let frame;
new ResizeObserver(()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(landscape)}).observe(sky);
