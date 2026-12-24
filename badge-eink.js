// Replace these values with the device SDK's palette and native resolution.
const badgeEinkConfig={width:300,height:420,palette:[[0,0,0],[255,255,255],[218,36,42],[244,210,45],[37,81,166],[44,133,76]]};
function renderBadgeImage(canvas,img,a,displayMode=null) {
  const {width:w,height:h,palette}=badgeEinkConfig;
  canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  const swap=a.rotation%180!==0,iw=swap?img.height:img.width,ih=swap?img.width:img.height;
  const base=(a.mode==='fill'?Math.max:Math.min)(w/iw,h/ih),scale=base*a.zoom;
  const mx=Math.max(0,(iw*scale-w)/(2*w)),my=Math.max(0,(ih*scale-h)/(2*h));
  a.offsetX=Math.max(-mx,Math.min(mx,a.offsetX));a.offsetY=Math.max(-my,Math.min(my,a.offsetY));
  ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);ctx.save();
  ctx.translate(w/2+a.offsetX*w,h/2+a.offsetY*h);ctx.rotate(a.rotation*Math.PI/180);
  ctx.scale(scale,scale);ctx.drawImage(img,-img.width/2,-img.height/2);ctx.restore();
  if(!displayMode)return;
  const image=ctx.getImageData(0,0,w,h),data=image.data;
  const diffuse=displayMode==='dither',work=diffuse?new Float32Array(w*h*3):null;
  if(work)for(let i=0;i<w*h;i++)for(let k=0;k<3;k++)work[i*3+k]=data[i*4+k];
  function spread(x,y,r,g,b,f){if(x<0||x>=w||y>=h)return;const n=(y*w+x)*3;work[n]+=r*f;work[n+1]+=g*f;work[n+2]+=b*f;}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=y*w+x,n=i*4,m=i*3;
    const r=diffuse?Math.max(0,Math.min(255,work[m])):data[n];
    const g=diffuse?Math.max(0,Math.min(255,work[m+1])):data[n+1];
    const b=diffuse?Math.max(0,Math.min(255,work[m+2])):data[n+2];
    let best=palette[0],distance=Infinity;
    for(const p of palette){const d=(r-p[0])**2+(g-p[1])**2+(b-p[2])**2;if(d<distance){distance=d;best=p;}}
    data[n]=best[0];data[n+1]=best[1];data[n+2]=best[2];
    if(diffuse){const er=r-best[0],eg=g-best[1],eb=b-best[2];
      spread(x+1,y,er,eg,eb,7/16);spread(x-1,y+1,er,eg,eb,3/16);spread(x,y+1,er,eg,eb,5/16);spread(x+1,y+1,er,eg,eb,1/16);
    }
  }
  ctx.putImageData(image,0,0);
}
