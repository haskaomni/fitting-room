const imageCache = new Map();
function loadImage(src){
 if(!imageCache.has(src)) imageCache.set(src,new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>{imageCache.delete(src);reject(Error('图片读取失败'));};i.src=src}));
 return imageCache.get(src);
}
function shape(ctx,path,fill,line='#51463f',width=1.6){
 const p=new Path2D(path);ctx.lineJoin='round';ctx.lineCap='round';if(fill){ctx.fillStyle=fill;ctx.fill(p)}if(line){ctx.lineWidth=width;ctx.strokeStyle=line;ctx.stroke(p)}
}
function garment(c,it){
 const s=(p,fill,line,width)=>shape(c,p,fill,line,width), col=it.color,shade='#00000026';
 if(it.slot==='top'){
  const long=it.sleeve==='长袖';
  const sleeve=long?'L18 153 L33 159 L61 81':'L29 82 L51 94 L61 81';
  const right=long?'L167 159 L182 153 L149 48':'L149 94 L171 82 L149 48';
  s('M77 37 L53 46 Q46 48 42 62 '+sleeve+' L57 163 Q98 176 143 163 L139 81 '+right+' L123 37 Q100 47 77 37Z',col);
  if(it.kind==='shirt'){s('M78 36 L99 46 L87 62 L71 43Z',col);s('M122 36 L100 46 L111 62 L129 43Z',col);s('M100 48 L100 167',null,shade,2);for(let y=66;y<164;y+=18){c.beginPath();c.fillStyle='#685d52';c.arc(102,y,1.5,0,7);c.fill()}}
  else{s('M78 37 Q99 63 122 37',null,shade,4)}
  s('M64 155 Q98 165 137 156 M65 100 L63 125 M137 96 L133 120',null,shade);
 } else if(it.slot==='bottom'){
  if(it.kind==='skirt'){s('M61 43 Q98 48 139 43 L161 153 Q100 170 39 153Z',col);for(let x=66;x<139;x+=12)s('M'+x+' 54 L'+(x+(x-100)*.47)+' 154',null,shade,2);s('M60 52 Q100 58 140 52',null,shade,2)}
  else {s('M66 31 Q100 37 134 31 L149 178 L110 179 L98 91 L87 179 L49 178Z',col);s('M64 42 Q99 50 136 42 M99 44 L98 91 M73 48 Q70 62 62 65 M128 48 Q129 60 138 64',null,shade,2)}
 } else{
  for(const dx of [-38,32]){c.save();c.translate(dx,0);s('M70 89 L91 84 Q99 96 105 99 L123 104 Q139 107 139 119 L136 124 L65 124 Q57 119 63 110Z',col);s('M63 116 Q97 121 139 115 L138 124 L64 126Z','#e4ded6');s('M87 91 L99 98 M94 94 L105 100 M101 98 L111 103',null,'#8e847c',2);c.restore()}
 }
}
async function drawItem(c,it,x,y,w,h){
 if(it.photo){const im=await loadImage(it.photo);const scale=Math.min(w/im.width,h/im.height);c.drawImage(im,x+(w-im.width*scale)/2,y+(h-im.height*scale)/2,im.width*scale,im.height*scale)}
 else{c.save();c.translate(x,y);c.scale(w/200,h/200);garment(c,it);c.restore()}
}
async function itemData(it){
 if(it.photo)return it.photo;
 const cv=document.createElement('canvas');cv.width=cv.height=400;await drawItem(cv.getContext('2d'),it,0,0,400,400);return cv.toDataURL();
}


