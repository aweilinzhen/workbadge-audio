// Deterministic landscape illustrations for the prototype's built-in gallery.
function makeBadgeLandscape(scene, width, height) {
  const c=document.createElement('canvas');c.width=600;c.height=840;
  const g=c.getContext('2d');g.scale(2,2);
  let seed=781+scene*1237;
  const rand=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};
  function poly(points,color){g.fillStyle=color;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();}
  function ellipse(x,y,rx,ry,color){g.fillStyle=color;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill();}
  function sky(top,bottom){const grad=g.createLinearGradient(0,0,0,280);grad.addColorStop(0,top);grad.addColorStop(1,bottom);g.fillStyle=grad;g.fillRect(0,0,300,420);}
  function clouds(){for(let k=0;k<15;k++){const x=rand()*320-10,y=rand()*125+12;for(let j=0;j<14;j++)ellipse(x+(rand()-.5)*45,y+(rand()-.5)*9,5+rand()*15,1+rand()*4,'rgba(255,255,255,.24)');}}
  function ridge(y,amp,color,phase){
    const pts=[];for(let x=-10;x<=310;x+=5)pts.push([x,y+Math.sin(x*.021+phase)*amp+Math.sin(x*.061+phase)*amp*.35+(rand()-.5)*amp*.12]);
    poly([...pts,[310,420],[-10,420]],color);return pts;
  }
  function pine(x,y,h,light,dark){
    g.fillStyle=dark;g.fillRect(x-1,y-h*.7,2,h*.7);
    for(let i=0;i<6;i++){const yy=y-h+i*h*.125,span=(i+1)*h*.057;
      poly([[x,yy],[x-span,yy+h*.32],[x+span,yy+h*.32]],i%2?dark:light);}
  }
  if(scene===0){
    sky('#80b8da','#f4d8a4');clouds();ellipse(237,67,22,22,'#ec7146');
    ridge(141,34,'#83a9ad',1.7);ridge(170,39,'#5f9395',2.8);ridge(200,42,'#467e70',.7);ridge(238,35,'#6d9c65',2.3);
    g.fillStyle='#91bfc0';g.beginPath();g.moveTo(188,222);g.bezierCurveTo(60,259,263,274,137,309);g.bezierCurveTo(57,334,171,359,73,420);g.lineTo(158,420);g.bezierCurveTo(233,355,101,332,190,307);g.bezierCurveTo(296,272,100,255,188,222);g.fill();
    ridge(315,25,'#365e4e',1.4);
    for(let i=0;i<120;i++){const x=rand()*310-5,y=335+rand()*90;if(x>80&&x<174&&y>370)continue;pine(x,y,12+rand()*37,'#527c52','#254a3d');}
  } else if(scene===1){
    sky('#197bc8','#b7dcee');clouds();g.fillStyle='#2d81ae';g.fillRect(0,210,300,210);
    for(let i=0;i<800;i++){const x=rand()*300,y=212+rand()*208;g.fillStyle=['#6fb2cb','#3e94bc','#d0e7e6','#1c6796'][Math.floor(rand()*4)];g.fillRect(x,y,3+rand()*19,1+rand()*2);}
    poly([[300,234],[262,239],[242,258],[198,271],[175,290],[229,302],[186,328],[300,352]],'#af9672');
    poly([[300,269],[262,273],[235,290],[195,293],[240,310],[207,328],[300,337]],'#716f62');
    poly([[233,221],[245,221],[250,148],[228,148]],'#f4e5ce');poly([[228,148],[250,148],[246,140],[232,140]],'#ad3934');
    g.fillStyle='#b43732';g.fillRect(231,133,16,8);g.fillStyle='#f0d694';g.fillRect(233,123,12,10);poly([[230,123],[248,123],[239,116]],'#9d3632');
    for(let i=0;i<110;i++){const x=rand()*115+185,y=305+rand()*110;poly([[x,y],[x+8+rand()*18,y-5],[x+18,y+4]],['#8e8069','#b7a187','#6b716b'][i%3]);}
  } else {
    sky('#5598d0','#d4e4ee');clouds();ridge(139,52,'#759ac0',1.3);
    poly([[0,177],[68,84],[95,123],[165,57],[237,140],[277,90],[300,143],[300,270],[0,270]],'#6688ad');
    poly([[68,84],[42,142],[68,129],[82,152],[95,123]],'#f7f5ef');poly([[165,57],[119,129],[149,112],[162,133],[178,102],[203,131]],'#f7f4ef');
    poly([[277,90],[250,139],[273,124],[287,145],[300,143]],'#f3f4f1');
    ridge(203,30,'#a2bad0',2);ridge(250,30,'#dfe8ef',.6);ridge(320,25,'#b3c9df',1.8);
    for(let i=0;i<85;i++){const x=rand()*310-5,y=275+rand()*150;pine(x,y,12+rand()*39,'#e2eaf0','#597f9e');}
  }
  // Fine translucent brush marks give the illustrations a paper-like finish.
  for(let i=0;i<18000;i++){
    const x=rand()*300,y=rand()*420;
    g.fillStyle=rand()>.5?'rgba(255,255,255,.10)':'rgba(20,35,40,.07)';
    g.fillRect(x,y,1+rand()*3,.5+rand()*1.2);
  }
  return c.toDataURL('image/jpeg',.9);
}
