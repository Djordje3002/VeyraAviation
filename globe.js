'use strict';

// Sample simplified coastlines on a sphere. Coordinates are longitude, latitude.
// This is a stylised illustration, not a navigation instrument.
function createGlobe(canvas, reduced){
  const ctx=canvas.getContext('2d');
  const routes=[['London','New York'],['Paris','Dubai'],['Geneva','Malé'],['Tokyo','Singapore'],['Los Angeles','Mexico City']];
  const airports={
    London:[-.1,51.5],'New York':[-74,40.7],Paris:[2.35,48.9],Dubai:[55.3,25.2],
    Geneva:[6.1,46.2],'Malé':[73.5,4.2],Tokyo:[139.7,35.7],Singapore:[103.8,1.35],
    'Los Angeles':[-118.2,34],'Mexico City':[-99.1,19.4]
  };
  const land=[
    '-168 65 -158 72 -139 69 -126 71 -102 67 -90 73 -80 69 -93 58 -80 52 -77 63 -60 55 -55 47 -68 45 -75 39 -81 32 -80 25 -85 30 -96 28 -97 21 -91 18 -86 22 -85 14 -79 9 -76 8 -82 8 -92 15 -105 20 -111 27 -115 27 -117 33 -124 40 -124 50 -132 54 -140 60 -155 58 -163 55 -157 61 -166 60',
    '-81 9 -73 12 -63 10 -51 4 -49 -1 -35 -6 -38 -15 -41 -22 -52 -29 -58 -38 -65 -42 -68 -51 -64 -55 -73 -53 -75 -43 -71 -31 -70 -19 -77 -12 -81 -4 -77 3',
    '-73 79 -44 84 -16 80 -24 70 -42 60 -52 64 -58 75',
    '-18 15 -16 22 -9 29 -5 36 11 37 23 32 33 31 43 12 52 12 48 3 43 -2 39 -13 35 -23 28 -33 18 -35 11 -18 13 -11 8 3 5 5 -7 4 -16 11',
    '-10 36 -9 44 -2 44 -5 49 8 54 20 54 29 60 16 57 11 54 5 59 14 68 27 71 42 66 55 69 70 73 89 71 103 76 120 72 135 73 151 71 172 69 179 65 171 60 162 60 157 51 155 59 146 60 138 54 135 44 129 41 129 35 125 38 122 31 119 24 108 18 106 9 100 14 103 2 96 8 92 22 87 22 78 7 74 13 69 23 57 26 50 30 54 22 60 22 53 15 44 12 36 30 30 37 39 41 37 46 29 44 26 39 24 34 20 40 16 44 18 39 15 38 9 44 0 41',
    '112 -22 121 -18 130 -12 137 -16 142 -11 153 -27 147 -39 135 -34 131 -31 115 -35',
    '130 -3 143 -3 152 -10 136 -8','95 6 107 -6 104 -7 99 -2','106 -6 115 -7 114 -9 106 -8',
    '109 1 116 7 119 1 115 -4 110 -3','130 32 139 38 144 45 141 36 135 33',
    '-7 50 -4 59 0 57 1 51','-10 51 -10 55 -6 55 -6 51','-24 64 -17 67 -13 64',
    '44 -25 44 -17 50 -13 47 -24','166 -46 178 -37 174 -43','-82 23 -74 20 -78 20'
  ].map(s=>new Path2D('M'+s+'Z'));
  const rad=Math.PI/180, dots=[];
  for(let lat=-56;lat<84;lat+=1.52){
    const c=Math.cos(lat*rad);
    for(let lon=-180;lon<180;lon+=1.52/c){
      if(land.some(path=>ctx.isPointInPath(path,lon,lat))) dots.push([lon,c,Math.sin(lat*rad)]);
    }
  }
  let index=0,center=-37,goal=-37,tilt=30,active=false,dragX=null,raf=0,last=0;
  function draw(now){
    raf=0;
    if(!active) return;
    const dt=Math.min(50,now-last||16);
    last=now;
    center+=(goal-center)*(reduced.matches?1:1-Math.exp(-dt/290));
    const radius=canvas.width*.403, mid=canvas.width/2;
    const ct=Math.cos(tilt*rad),st=Math.sin(tilt*rad);
    const project=(lon,c,s)=>{
      const a=(lon-center)*rad,z=c*Math.cos(a);
      return [c*Math.sin(a),st*z-ct*s,st*s+ct*z];
    };
    ctx.setTransform(radius,0,0,radius,mid,mid);
    ctx.clearRect(-1.3,-1.3,2.6,2.6);
    const light=ctx.createRadialGradient(-.3,-.35,0,0,0,1);
    light.addColorStop(0,'#241e19');light.addColorStop(.83,'#090807');
    light.addColorStop(.98,'#110e0c');light.addColorStop(1,'#30261d');
    ctx.fillStyle=light;ctx.beginPath();ctx.arc(0,0,1,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#eac997';
    for(const dot of dots){
      const [x,y,z]=project(...dot);
      if(z<=0) continue;
      ctx.globalAlpha=.13+.72*z;
      ctx.beginPath();ctx.arc(x,y,.003+.002*z,0,Math.PI*2);ctx.fill();
    }
    ctx.globalAlpha=1;
    const points=routes[index].map(name=>{
      const [lon,lat]=airports[name];
      return project(lon,Math.cos(lat*rad),Math.sin(lat*rad));
    });
    if(points.every(p=>p[2]>0)){
      const [[x,y],[u,v]]=points;
      ctx.strokeStyle='#e1ae69';ctx.lineWidth=.003;
      ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo((x+u)/2,Math.min(y,v)-.45,u,v);ctx.stroke();
      for(const [a,b] of points){
        ctx.beginPath();ctx.arc(a,b,.018,0,Math.PI*2);ctx.fill();
        ctx.beginPath();ctx.arc(a,b,.032+(reduced.matches?0:.012*Math.sin(now/540)),0,Math.PI*2);ctx.stroke();
      }
    }
    if(!reduced.matches) schedule();
  }
  function schedule(){if(active&&!raf) raf=requestAnimationFrame(draw)}
  function resize(){canvas.width=canvas.height=Math.min(1900,canvas.offsetWidth*devicePixelRatio);schedule()}
  new ResizeObserver(resize).observe(canvas);
  reduced.addEventListener('change',schedule);
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);dragX=e.clientX};
  canvas.onpointermove=e=>{
    if(dragX===null)return;
    goal-=(e.clientX-dragX)*150/canvas.clientWidth;
    dragX=e.clientX;
    schedule();
  };
  canvas.onlostpointercapture=()=>{dragX=null};
  return {
    routes, show(value){active=value;if(value) resize()},
    select(i){
      index=i;
      const [a,b]=routes[i].map(name=>airports[name]);
      const lon=(a[0]+b[0])/2;
      goal=lon+360*Math.round((center-lon)/360);
      tilt=(a[1]+b[1])/2-12;
      schedule();
    }
  };
}
