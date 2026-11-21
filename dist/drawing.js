const imageCache = new Map();
function loadImage(src){
 if(!imageCache.has(src)) imageCache.set(src,new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>{imageCache.delete(src);reject(Error('图片读取失败'));};i.src=src}));
 return imageCache.get(src);
}
async function drawItem(c,it,x,y,w,h){
 if(!it.photo)return;
 const im=await loadImage(it.photo);
 const scale=Math.min(w/im.width,h/im.height);
 c.drawImage(im,x+(w-im.width*scale)/2,y+(h-im.height*scale)/2,im.width*scale,im.height*scale);
}
async function itemData(it){
 if(it.photo)return it.photo;
 const cv=document.createElement('canvas');cv.width=cv.height=400;return cv.toDataURL();
}
