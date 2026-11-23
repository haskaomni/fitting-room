const $=s=>document.querySelector(s), el=(tag,txt,cls)=>{const node=document.createElement(tag);if(txt!==undefined)node.textContent=txt;if(cls)node.className=cls;return node};
const escHtml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const slotNames={portrait:'人像',hair:'发型',dress:'连衣裙',outer:'外套',top:'上衣',bottom:'下装',socks:'袜子',shoes:'鞋子'};
const uploadKind={portrait:'portrait',hair:'hair',dress:'dress',outer:'outer',top:'shirt',bottom:'skirt',socks:'socks',shoes:'sneaker'};
const POSE_VIEWS=[
 {key:'front',zh:'正面',en:'front view, camera at eye level'},
 {key:'high',zh:'俯拍',en:'high angle, looking down from above'},
 {key:'low',zh:'仰拍',en:'low angle, looking up from below'},
 {key:'side',zh:'侧面',en:'side view, camera at 90 degrees'},
 {key:'diag',zh:'斜侧',en:'three-quarter view, camera at 45 degrees'}
];
const seedItems=[
 ['bob','黑色齐刘海短发','hair','hair'],['waves','栗棕波浪长发','hair','hair'],['pony','黑色高马尾','hair','hair'],
 ['noir','黑色无袖连衣裙','dress','dress','knee'],['floral','雾蓝碎花裙','dress','dress','midi'],['dots','红色波点吊带裙','dress','dress','midi'],
 ['camel','驼色短西装','outer','outer'],['jacket','靛蓝牛仔夹克','outer','outer'],['cream','奶油白针织开衫','outer','outer'],
 ['iv','象牙白长袖衬衫','top','shirt','highhip'],['bl','浅蓝短袖衬衫','top','shirt','highhip'],['pk','豆沙粉圆领衫','top','tee','hip'],
 ['sk','炭灰百褶裙','bottom','skirt'],['tr','墨绿直筒裤','bottom','trousers'],
 ['jeans','蓝色直筒牛仔裤','bottom','jeans'],
 ['rib','白色罗纹短袜','socks','socks'],['knee','炭灰过膝袜','socks','socks'],['ruffle','浅粉花边短袜','socks','socks'],
 ['mary','酒红玛丽珍鞋','shoes','mary'],
 ['wh','白色运动鞋','shoes','sneaker'],['gr','灰色休闲鞋','shoes','sneaker']
].map(([id,name,slot,kind,length])=>({id,name,slot,kind,length,photo:'catalog/'+id+'.webp',origin:'预设'}));
const defaultMap={top:'iv',bottom:'sk',shoes:'wh'};
const DEFAULT_POSE={id:'full_single_P017',ai:0};
const defaultPoseState={poses:[{...DEFAULT_POSE}],style:'keep',promptLang:'en',aspect:'2:3',neutral:false};
const defaultApi={...PoseLib.DEFAULT_API};
const KEY_STORE='fitting-room-api-key';
function getStoredKey(){try{return localStorage.getItem(KEY_STORE)||''}catch(e){return ''}}
function setStoredKey(v){try{if(v)localStorage.setItem(KEY_STORE,v);else localStorage.removeItem(KEY_STORE)}catch(e){}}
let state={items:[],myPoses:[],history:[],map:{...defaultMap},recent:{},name:'白衬衫日常',extra:'',...defaultPoseState,api:{...defaultApi}},db,tab='pose',slot='top',busy=false,key='',dialogNo=0;
let poseMeta=null,poseLoadError='',poseQuery='',poseLine='全部',lastRenderedTab=null,stageToken=0;
let itemQuery='',itemOrigin='all',itemSort='new',itemManage=false;
const itemChecked=new Set();
let tryQueue=[],tryRunning=false;
const seedPortraits=window.PORTRAIT_ITEMS||[];
const uid=()=>{
 try{
  if(typeof crypto!=='undefined'&&typeof crypto.randomUUID==='function')return crypto.randomUUID();
  if(typeof crypto!=='undefined'&&typeof crypto.getRandomValues==='function'){
   const b=new Uint8Array(16);crypto.getRandomValues(b);b[6]=(b[6]&15)|64;b[8]=(b[8]&63)|128;
   const h=[...b].map(x=>x.toString(16).padStart(2,'0')).join('');
   return h.slice(0,8)+'-'+h.slice(8,12)+'-'+h.slice(12,16)+'-'+h.slice(16,20)+'-'+h.slice(20);
  }
 }catch(e){}
 return 'id-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10);
};
const allItems=()=>[...seedItems,...seedPortraits,...state.items], itemRank=i=>i.origin==='预设'?0:(i.createdAt||1), byId=id=>allItems().find(i=>i.id===id), current=(map=state.map)=>Object.fromEntries(Object.entries(map).map(([k,id])=>[k,byId(id)]));
function autoLookName(map){
 const items=Object.keys(slotNames).filter(k=>k!=='portrait'&&k!=='hair').map(k=>byId(map[k])).filter(Boolean);
 if(!items.length)return '自由搭配';
 const names=items.map(i=>i.name);
 return names.slice(0,3).join(' · ')+(names.length>3?' 等':'');
}
function rememberSlot(s,k){const id=s.map[k];if(id){s.recent=s.recent||{};s.recent[k]=id}return id}
function conflictSlots(map,item){
 const out=[];
 if(item.slot==='dress'){if(map.top)out.push('top');if(map.bottom)out.push('bottom')}
 else if(item.slot==='top'||item.slot==='bottom'){if(map.dress)out.push('dress')}
 return out;
}
function normalizeMap(map){
 const m={...(map||{})};
 if(m.dress){delete m.top;delete m.bottom}
 return m;
}
function selectedForPrompt(map=state.map){
 const all=Object.values(current(map)).filter(Boolean);
 return {all,portrait:all.find(i=>i.slot==='portrait')||null,hair:all.find(i=>i.slot==='hair')||null,garments:all.filter(i=>i.slot!=='portrait'&&i.slot!=='hair')};
}
function chooseItem(s,item){
 if(item.status&&item.status!=='ready')return;
 if(s.map[item.slot]===item.id)return;
 if(item.slot==='dress'){rememberSlot(s,'top');rememberSlot(s,'bottom');delete s.map.top;delete s.map.bottom}
 else if(item.slot==='top'||item.slot==='bottom'){rememberSlot(s,'dress');delete s.map.dress}
 s.map[item.slot]=item.id;
 s.recent=s.recent||{};
 s.recent[item.slot]=item.id;
 s.name=autoLookName(s.map);
}
function chooseItemWithToast(item){
 const cleared=conflictSlots(state.map,item);
 return change(s=>{chooseItem(s,item)}).then(()=>{
  if(cleared.length)toast('已自动清空'+cleared.map(k=>slotNames[k]).join('、')+'，避免与'+slotNames[item.slot]+'冲突');
 });
}
function clearSlot(k){
 return change(s=>{
  const id=s.map[k];
  if(!id)return;
  s.recent=s.recent||{};
  s.recent[k]=id;
  delete s.map[k];
  s.name=autoLookName(s.map);
 });
}
function clearSlots(){
 if(!Object.values(current()).some(Boolean))return Promise.resolve();
 return change(s=>{s.recent=s.recent||{};Object.entries(s.map).forEach(([k,id])=>{if(id)s.recent[k]=id});s.map={};s.name='自由搭配'}).then(()=>toast('已清空所有槽位'));
}
function openDb(){return new Promise((res,rej)=>{const req=indexedDB.open('fitting-studio',1);req.onupgradeneeded=()=>req.result.createObjectStore('studio');req.onsuccess=()=>res(req.result);req.onerror=()=>rej(req.error)})}
function read(){return new Promise((res,rej)=>{const r=db.transaction('studio').objectStore('studio').get('wardrobe');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
let writes=Promise.resolve();
function change(fn){const task=writes.then(async()=>{const next=structuredClone(state);fn(next);await new Promise((res,rej)=>{const tx=db.transaction('studio','readwrite');tx.oncomplete=res;tx.onabort=()=>rej(Error('保存失败，请检查浏览器存储空间。'));tx.objectStore('studio').put(next,'wardrobe')});state=next;PoseLib.setCustom(state.myPoses||[]);render()});writes=task.catch(()=>{});return task}
let timer;function toast(t){$('#toast').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',3200)}
function pulseButton(btn){
 if(!btn)return;
 btn.classList.remove('pulse');void btn.offsetWidth;btn.classList.add('pulse');
 setTimeout(()=>btn.classList.remove('pulse'),720);
}
function showTip(anchor,text){
 const t=$('#tip');
 if(!t)return;
 t.textContent=text;t.hidden=false;
 const r=anchor.getBoundingClientRect(),tr=t.getBoundingClientRect();
 const left=Math.min(Math.max(8,r.left),innerWidth-tr.width-8);
 let top=r.bottom+8;
 if(top+tr.height>innerHeight-8)top=Math.max(8,r.top-tr.height-8);
 t.style.left=left+'px';t.style.top=top+'px';
}
function hideTip(){const t=$('#tip');if(t)t.hidden=true}
addEventListener('scroll',hideTip,true);
function button(txt,fn,cls){const b=el('button',txt,cls);b.onclick=e=>Promise.resolve().then(()=>fn(e)).catch(e=>toast(e.message));return b}
function card(title,sub,selected,fn){const b=button('',fn,'card'+(selected?' selected':''));b.append(el('b',title),el('small',sub));return b}
function pic(src,alt,cls){const im=el('img');im.src=src;im.alt=alt;if(cls)im.className=cls;return im}
function canv(w,h){const cv=el('canvas');cv.width=w;cv.height=h;return cv}

function poseById(id){return poseMeta?.poses.find(p=>p.id===id)||null}
function poseSelIndex(id){return state.poses.findIndex(p=>p.id===id)}
function selectPose(id,ai){
 const p=state.poses[0];
 if(p&&p.id===id&&Number(p.ai)===Number(ai))return Promise.resolve();
 return change(s=>{s.poses=[{id,ai:Number(ai)||0}]});
}
function setPoseAngle(id,ai){const i=poseSelIndex(id);if(i<0)return Promise.resolve();return change(s=>{s.poses[i].ai=Number(ai)||0})}
function poseCard(p,refresh){
 const pending=p.status&&p.status!=='ready';
 const i=poseSelIndex(p.id),selected=!pending&&i>=0,ai=selected?state.poses[i].ai:0,a=p.angles[ai]||p.angles[0];
 const card=el('div',undefined,'pose-card'+(selected?' selected':'')+(pending?' pending':''));
 const thumb=pic(a.thumb||a.src,p.zh,'pose-thumb');thumb.loading='lazy';card.append(thumb,el('b',p.zh),el('small',p.line+' · '+p.cat));
 if(p.custom)card.addEventListener('contextmenu',e=>{e.preventDefault();showMenu(e.clientX,e.clientY,p.zh,[{label:'重命名',fn:()=>renamePose(p)},{label:'删除姿势',fn:()=>deletePose(p.id),danger:true}])});
 if(pending){
  const failed=p.status==='error',reason=p.error||'未知原因';
  const badge=el('span',failed?'! 生成失败':'AI 生成中…'+(p.progress?` ${p.progress}/5`:''),'pose-status'+(failed?' bad':''));
  if(failed){
   badge.tabIndex=0;badge.setAttribute('role','button');badge.setAttribute('aria-label','生成失败：'+reason);badge.title='生成失败：'+reason;
   badge.onmouseenter=()=>showTip(badge,'生成失败：'+reason);
   badge.onfocus=()=>showTip(badge,'生成失败：'+reason);
   badge.onmouseleave=hideTip;badge.onblur=hideTip;
   badge.onclick=e=>{e.stopPropagation();toast('生成失败：'+reason)};
  }
  card.append(badge);
  if(failed){
   const retry=button('重试生成',e=>{e.stopPropagation();preprocessPose(p.id)},'retry-btn');
   retry.title='生成失败：'+reason;
   card.append(retry);
  }
  return card;
 }
 card.tabIndex=0;card.setAttribute('role','button');card.setAttribute('aria-pressed',String(selected));card.setAttribute('aria-label',p.zh+'，'+(selected?'已选':'未选'));
 if(p.angles.length>1){
  const sel=select(p.angles.map((x,j)=>[String(j),x.zh]),String(ai));sel.className='pose-angle';sel.setAttribute('aria-label',p.zh+' 角度');
  sel.onclick=e=>e.stopPropagation();
  sel.onchange=e=>{e.stopPropagation();(selected?setPoseAngle(p.id,+sel.value):selectPose(p.id,+sel.value)).then(refresh,e=>toast(e.message))};
  card.append(sel);
 }
 const act=()=>{selectPose(p.id,selected?state.poses[i].ai:0).then(refresh,e=>toast(e.message))};
 card.onclick=act;card.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();act()}};
 return card;
}
function poseLibraryView(container,opts={}){
 if(!poseMeta){container.append(el('p','姿势库加载中…','empty'));return()=>{}}
 const all=PoseLib.all();
 if(poseLoadError&&!all.length){container.append(el('p','姿势库无法读取：'+poseLoadError,'empty'));return()=>{}}
 const tools=el('div',undefined,'pose-tools');
 const q=input('search',poseQuery);q.placeholder='搜索姿势，例如：站姿、坐、可爱';q.className='pose-search';
 const lines=el('div',undefined,'chips pose-lines');
 const names=['全部',...new Set(all.map(p=>p.line))];
 if(!names.includes(poseLine))poseLine='全部';
 for(const name of names)lines.append(button(name,()=>{poseLine=name;refresh()},'chip'+(poseLine===name?' active':'')));
 const grid=el('div',undefined,'pose-grid');
 tools.append(q,lines);container.append(tools,grid);
 function refresh(){
  const query=poseQuery.trim().toLowerCase();
  const list=PoseLib.all().filter(p=>(poseLine==='全部'||p.line===poseLine)&&(!query||[p.id,p.no,p.zh,p.en,p.cat,p.line].join(' ').toLowerCase().includes(query)));
  grid.replaceChildren(...(list.length?list.map(p=>poseCard(p,refresh)):[el('p','没有匹配的姿势。','empty')]));
  [...lines.children].forEach(b=>b.classList.toggle('active',b.textContent===poseLine));
  if(opts.onChange)opts.onChange();
 }
 q.oninput=()=>{poseQuery=q.value;refresh()};
 refresh();return refresh;
}
function renderPoseTab(p){
 const cur=state.poses[0];
 const head=el('div',undefined,'pose-head');
 head.append(el('small',cur?'已选 1 个':'未选'),button('添加',()=>addPoseForm()));
 p.append(row(el('h3','姿势参考'),head));
 poseLibraryView(p,{onChange:()=>{}});
}
function preprocessPrompt(slot,length,extra){
 const notes=String(extra||'').trim();
 if(slot==='portrait'){
  const allow=notes?' unless the additional requirements explicitly ask for that change':'';
  const add=notes?` Additional requirements from the user (apply them): ${notes}.`:'';
  return `Edit this portrait photo into a clean model reference image. Remove the background and replace it with a clean neutral light-grey studio background. Center the person, natural lighting, no text, no watermark, no border, square 1:1 composition. Keep the person's face, identity, hairstyle, skin tone and expression${allow}.${add} Do not change the person's identity beyond the requested changes.`;
 }
 const kind=PoseLib.SLOT_EN[slot]||'product',len=slot==='dress'||slot==='top'?PoseLib.lenOf(slot,length):null,lengthLine=len?` This ${kind} is ${len[2]}; preserve its hemline and length${notes?' unless the additional requirements say otherwise':' and do not lengthen or shorten it'}.` : '';
 const base=`Edit this ${kind} product photo into a clean e-commerce catalog image. Remove any person, model, mannequin, background, props and shadows. Keep only the ${kind} itself, neatly laid flat or displayed on an invisible/ghost mannequin, straightened and centered. Pure white seamless background, even studio lighting, no shadows, no text, no watermark, no border. Full product visible, square 1:1 composition, consistent catalog style.${lengthLine}`;
 const keep=notes
  ? `Keep the product's design, length, hemline, proportions, silhouette, color, fabric, pattern, material and details as shown, except for the changes requested in the additional requirements. Additional requirements from the user (apply them): ${notes}.`
  : `Do not change the product's design, length, hemline, proportions, silhouette, color, fabric, pattern, material or details. Do not shorten or lengthen the garment.`;
 return `${base} ${keep} Do not add extra garments or accessories.`;
}
async function fitDataURL(src,w,h,quality=.9){
 const im=await loadImage(src);
 const cv=canv(w,h),c=cv.getContext('2d');
 c.fillStyle='#fff';c.fillRect(0,0,w,h);
 const s=Math.min(w/im.width,h/im.height),dw=im.width*s,dh=im.height*s;
 c.drawImage(im,(w-dw)/2,(h-dh)/2,dw,dh);
 return cv.toDataURL('image/jpeg',quality);
}
async function squareDataURL(src,size=1024){return fitDataURL(src,size,size,.92)}
async function preprocessItem(id){
 try{
  await change(s=>{const x=s.items.find(y=>y.id===id);if(x){x.status='processing';delete x.error}});
  const it=state.items.find(x=>x.id===id);
  if(!it)return;
  const source=it.original||it.photo;
  if(!source)throw Error('缺少原始图片');
  const r=await aiGenerate([source],preprocessPrompt(it.slot,it.length,it.extra),{aspect:'1:1'});
  const square=await squareDataURL(r.data,1024);
  await change(s=>{const x=s.items.find(y=>y.id===id);if(x){x.photo=square;x.status='ready';delete x.error}});
  toast('「'+it.name+'」预处理完成，可以选用');
 }catch(e){
  try{await change(s=>{const x=s.items.find(y=>y.id===id);if(x){x.status='error';x.error=e.message}})}catch(_){}
  const name=state.items.find(x=>x.id===id)?.name||'单品';
  toast('「'+name+'」预处理失败：'+e.message);
 }
}
function posePrompt(cat,extra,view){
 const frame=cat==='上半身'?'upper-body crop from head to waist':'full body from head to toe';
 const notes=String(extra||'').trim(),camera=view?.en||'front view, camera at eye level',label=view?.zh||'正面';
 return `Convert the person in this photo into a clean black-and-white line-art pose reference for fashion design and character drawing. Extract only the body pose, action and limb positions from the source photo; ignore the original clothing, hair details, background, props, lighting and colors. Draw exactly one adult female figure with Japanese anime proportions and a clearly defined chest, waist and hip silhouette, ${frame}, centered on a pure white background. Render the exact same pose and action from a ${camera} (${label}), keeping the limb positions consistent. If the source photo shows only the upper body and no legs, use this fixed lower-body pose in every view: stand with the weight on the left leg; the right leg is slightly bent and rests against the left leg, with both feet close together and toes turned naturally outward; do not cross the legs or ankles. Keep that lower-body pose identical across all camera angles. If the source photo shows the full body, preserve its original lower-body pose exactly and keep the legs and feet consistent across all angles. Use thin black contour lines only: outline the body, add a central body axis line, and mark the shoulders, elbows, wrists, hips, knees and ankles with small circular joint markers to show the three-dimensional body structure. No shading, no color, no gradients, no shadows, no highlights, no rendering, no text, no watermark, no border. Leave the face blank and featureless so facial features can be added later. Non-sexual anatomical mannequin only: no genitalia, no nipples, no explicit content, no realistic skin texture. Only one subject; no other people, props or objects.${notes?` Additional requirements from the user (apply them): ${notes}.`:''}`;
}
async function preprocessPose(id){
 try{
  await change(s=>{const x=s.myPoses.find(y=>y.id===id);if(x){x.status='processing';x.progress=0;delete x.error}if(s.poses.some(p=>p.id===id))s.poses=[{...DEFAULT_POSE}]});
  const pose=state.myPoses.find(x=>x.id===id);
  if(!pose)return;
  const source=pose.original||pose.angles?.[0]?.src;
  if(!source)throw Error('缺少原始图片');
  const results=[];
  for(let i=0;i<POSE_VIEWS.length;i++){
   if(!state.myPoses.some(x=>x.id===id))return;
   const view=POSE_VIEWS[i];
   const r=await aiGenerate([source],posePrompt(pose.cat,pose.extra,view),{aspect:'3:4'});
   const src=await fitDataURL(r.data,720,960,.9);
   results.push({zh:view.zh,en:view.en,thumb:src,src});
   await change(s=>{const x=s.myPoses.find(y=>y.id===id);if(x)x.progress=i+1});
  }
  await change(s=>{const x=s.myPoses.find(y=>y.id===id);if(x){x.angles=results;x.status='ready';delete x.progress;delete x.error}});
  toast('「'+pose.zh+'」5 个角度的姿势线稿已生成');
 }catch(e){
  try{await change(s=>{const x=s.myPoses.find(y=>y.id===id);if(x){x.status='error';x.error=e.message;delete x.progress}})}catch(_){}
  const name=state.myPoses.find(x=>x.id===id)?.zh||'自定义姿势';
  toast('「'+name+'」生成失败：'+e.message);
 }
}
function enqueueTry(job){
 const h={id:uid(),name:job.name,map:job.map,poses:job.poses,style:job.style,aspect:job.aspect,prompt:job.prompt,extra:job.extra||'',source:job.source||'mannequin.webp',result:'',status:'queued',mode:'AI 真人试穿',at:Date.now(),items:job.items};
 return change(s=>{s.history.unshift(h);if(job.style)s.style=job.style;if(job.promptLang)s.promptLang=job.promptLang;if(job.aspect)s.aspect=job.aspect;if(job.neutral!==undefined)s.neutral=job.neutral;if(job.extra!==undefined)s.extra=job.extra}).then(()=>{
  tryQueue.push({...job,id:h.id});
  toast('已加入试穿队列');
  runTryQueue();
 });
}
async function runTryQueue(){
 if(tryRunning)return;
 const job=tryQueue.shift();
 if(!job)return;
 tryRunning=true;
 try{
  await change(s=>{const h=s.history.find(x=>x.id===job.id);if(h)h.status='running'});
  const r=await aiGenerate(job.sources,job.prompt,{aspect:job.aspect});
  await change(s=>{const h=s.history.find(x=>x.id===job.id);if(h){h.result=r.data;h.status='done';h.error='';h.at=Date.now()}});
  toast('试穿生成完成');
 }catch(e){
  try{await change(s=>{const h=s.history.find(x=>x.id===job.id);if(h){h.status='error';h.error=e.message;h.at=Date.now()}})}catch(_){}
  toast('试穿生成失败：'+e.message);
 }finally{
  tryRunning=false;
  runTryQueue();
 }
}
async function zoomItem(it){
 const body=modal('放大浏览 · '+it.name);
 body.append(el('p','正在读取图片…','muted'));
 try{
  const src=await itemData(it);
  const a=el('div',undefined,'actions');
  if(!it.status||it.status==='ready'){
   const selected=state.map[it.slot]===it.id;
   a.append(button(selected?'取消选用':'选用此单品',async()=>{if(selected)await clearSlot(it.slot);else await chooseItemWithToast(it);finish(selected?'已取消选用':'已选用「'+it.name+'」')},'primary'));
  }else if(it.status==='error'){
   a.append(el('p','预处理失败，请重试后再选用。','muted'),button('重试预处理',()=>{preprocessItem(it.id);finish('已重新开始预处理')},'primary'));
  }else{
   a.append(el('p','AI 预处理完成后才能选用。','muted'));
  }
  const len=it.length&&PoseLib.lenOf(it.slot,it.length);
  body.replaceChildren(pic(src,it.name,'preview zoom-preview'),el('p',it.origin+' · '+slotNames[it.slot]+(len?' · '+len[1]:'')+(it.extra?' · 补充要求：'+it.extra:''),'muted'),a);
 }catch(e){
  body.replaceChildren(el('p',e.message,'notice'));
  throw e;
 }
}
function hideItemMenu(){
 const m=$('#item-menu');if(m)m.hidden=true;
 const a=$('#menu-actions');if(a)a.replaceChildren();
}
function showMenu(x,y,title,actions){
 const m=$('#item-menu'),t=$('#item-menu-title'),box=$('#menu-actions');
 t.textContent=title;
 box.replaceChildren(...actions.map(a=>{const b=button(a.label,async()=>{hideItemMenu();await a.fn()});if(a.danger)b.classList.add('danger');return b}));
 m.hidden=false;m.style.left='0px';m.style.top='0px';
 const r=m.getBoundingClientRect();
 m.style.left=Math.min(x,innerWidth-r.width-8)+'px';
 m.style.top=Math.min(y,innerHeight-r.height-8)+'px';
}
function showItemMenu(x,y,it){showMenu(x,y,it.name,[{label:'设置',fn:()=>editItem(it)},{label:'删除单品',fn:()=>deleteItem(it.id),danger:true}])}
function showHistoryMenu(x,y,h){showMenu(x,y,h.name,[{label:'删除记录',fn:()=>deleteHistory(h.id),danger:true}])}
function editItem(it){
 const body=modal('设置单品'),preview=el('div');body.append(preview);
 itemData(it).then(src=>preview.append(pic(src,it.name,'preview add-preview'))).catch(()=>{});
 const name=field(body,'单品名称',input('text',it.name));
 let lengthSel=null;
 const lenOpts=PoseLib.lengthsFor(it.slot);
 if(lenOpts)lengthSel=field(body,'长度',select([['','未指定'],...lenOpts.map(([k,zh])=>[k,zh])],it.length||''));
 const extra=field(body,'补充要求（可选）',textarea(it.extra||''));
 extra.maxLength=300;extra.placeholder=extraPlaceholder(it.slot);
 body.append(el('p','会写入 AI 预处理提示词，用来调整颜色、款式、背景等。','muted'));
 const reprocessLabel=el('label',undefined,'check-row'),reprocess=el('input');reprocess.type='checkbox';reprocessLabel.append(reprocess,el('span','保存后按新的补充要求重新进行 AI 预处理'));reprocessLabel.hidden=true;body.append(reprocessLabel);
 const origExtra=(it.extra||'').trim();let autoChecked=false;
 extra.oninput=()=>{
  const changed=extra.value.trim()!==origExtra;
  reprocessLabel.hidden=!changed;
  if(changed&&!autoChecked){reprocess.checked=true;autoChecked=true}
  if(!changed){reprocess.checked=false;autoChecked=false}
 };
 async function saveValues(){
  const n=name.value.trim();if(!n)throw Error('请填写单品名称。');
  const len=lengthSel?lengthSel.value:'',note=extra.value.trim();
  await change(s=>{const x=s.items.find(y=>y.id===it.id);if(!x)return;x.name=n;if(lenOpts){if(len)x.length=len;else delete x.length}if(note)x.extra=note;else delete x.extra});
 }
 submit(body,'保存',async()=>{
  const redo=!reprocessLabel.hidden&&reprocess.checked;
  if(redo&&!(key||state.apiKey||getStoredKey()))throw Error('请先在「生成设置」配置 API，再重新进行单品 AI 预处理。');
  await saveValues();
  finish(redo?'单品设置已保存，正在按补充要求重新预处理':'单品设置已保存');
  if(redo)preprocessItem(it.id);
 },{label:'重新生成',fn:async()=>{
  if(!(key||state.apiKey||getStoredKey()))throw Error('请先在「生成设置」配置 API，再重新生成单品图。');
  if(state.items.find(x=>x.id===it.id)?.status==='processing')throw Error('该单品正在预处理中，请稍候。');
  await saveValues();
  finish('设置已保存，正在重新生成单品图');
  preprocessItem(it.id);
 }});
}
async function deleteItem(id){
 const it=state.items.find(x=>x.id===id);
 if(!it)return;
 await change(s=>{
  s.items=s.items.filter(x=>x.id!==id);
  let changed=false;
  Object.keys(s.map).forEach(k=>{if(s.map[k]===id){delete s.map[k];changed=true}});
  if(s.recent)Object.keys(s.recent).forEach(k=>{if(s.recent[k]===id)delete s.recent[k]});
  if(changed)s.name=autoLookName(s.map);
  (s.history||[]).forEach(h=>{Object.keys(h.map||{}).forEach(k=>{if(h.map[k]===id)delete h.map[k]})});
 });
 itemChecked.delete(id);
 toast('已删除「'+it.name+'」');
}
function toggleItemCheck(id){
 if(itemChecked.has(id))itemChecked.delete(id);else itemChecked.add(id);
 render();
}
async function deleteCheckedItems(){
 const ids=[...itemChecked].filter(id=>state.items.some(i=>i.id===id));
 if(!ids.length)return toast('请先选择要删除的单品');
 if(!confirm('确定删除选中的 '+ids.length+' 件单品？'))return;
 await change(s=>{
  s.items=s.items.filter(x=>!ids.includes(x.id));
  let changed=false;
  Object.keys(s.map).forEach(k=>{if(ids.includes(s.map[k])){delete s.map[k];changed=true}});
  if(changed)s.name=autoLookName(s.map);
  Object.keys(s.recent||{}).forEach(k=>{if(ids.includes(s.recent[k]))delete s.recent[k]});
  (s.history||[]).forEach(h=>{Object.keys(h.map||{}).forEach(k=>{if(ids.includes(h.map[k]))delete h.map[k]})});
 });
 itemChecked.clear();itemManage=false;
 toast('已删除 '+ids.length+' 件单品');
}
async function deleteHistory(id){
 const h=state.history.find(x=>x.id===id);
 if(!h)return;
 await change(s=>{s.history=s.history.filter(x=>x.id!==id)});
 toast('已删除试穿记录');
}
function scrollPanelToItem(id){
 const panel=$('#panel');
 if(!panel)return;
 const node=[...panel.querySelectorAll('[data-item-id]')].find(n=>n.dataset.itemId===id);
 if(!node)return;
 const pr=panel.getBoundingClientRect(),nr=node.getBoundingClientRect();
 const top=panel.scrollTop+(nr.top-pr.top)-(panel.clientHeight-nr.height)/2;
 panel.scrollTo({top:Math.max(0,top),behavior:'smooth'});
}
function slotButton(k,item){
 const active=tab==='items'&&slot===k;
 const b=button('',e=>{
  if(e&&e.button!==0)return;
  itemManage=false;itemChecked.clear();
  if(active&&item)return clearSlot(k).then(()=>toast('已清空'+slotNames[k]+'槽位'));
  if(!item){
   const recentId=state.recent?.[k],recentItem=recentId?byId(recentId):null;
   if(recentItem&&(!recentItem.status||recentItem.status==='ready')){
    const cleared=conflictSlots(state.map,recentItem);
    slot=k;tab='items';
    return change(s=>{chooseItem(s,recentItem)}).then(()=>{
     toast('已恢复'+slotNames[k]+'「'+recentItem.name+'」'+(cleared.length?'，并自动清空'+cleared.map(k=>slotNames[k]).join('、'):''));
     scrollPanelToItem(recentItem.id);
     if(innerWidth<=820)$('#panel').scrollIntoView({behavior:'smooth',block:'start'});
    });
   }
  }
  slot=k;
  tab='items';
  render();
  if(item)scrollPanelToItem(item.id);
  if(innerWidth<=820)$('#panel').scrollIntoView({behavior:'smooth',block:'start'});
 },'slot slot-'+k+(active?' sel':''));
 b.title='左键选择，中键清空';
 b.addEventListener('mousedown',e=>{if(e.button===1)e.preventDefault()});
 b.addEventListener('auxclick',e=>{
  if(e.button!==1)return;
  e.preventDefault();e.stopPropagation();
  if(!item)return;
  clearSlot(k).then(()=>toast('已清空'+slotNames[k]+'槽位')).catch(err=>toast(err.message));
 });
 b.setAttribute('aria-pressed',String(active));
 b.setAttribute('aria-label',active&&item?'清空'+slotNames[k]+'槽位，当前'+item.name:'选择'+slotNames[k]+'，当前'+(item?.name||'无'));
 const thumb=el('span',item?'':'—','slot-thumb'+(item?'':' placeholder')),label=el('span',undefined,'slot-copy');
 label.append(el('small',slotNames[k]));
 b.append(thumb,label);
 if(item)itemData(item).then(src=>thumb.append(pic(src,''))).catch(e=>toast(e.message));
 return b;
}
function row(a,b,cls='panel-title'){const r=el('div',undefined,cls);r.append(a,b);return r}
async function render(){
 hideTip();
 const items=current(),portrait=items.portrait,cur=state.poses[0],pa=cur?PoseLib.angle(cur.id,cur.ai):null,pn=cur?PoseLib.get(cur.id):null,hasItems=Object.values(items).some(i=>i&&i.slot!=='portrait'&&i.slot!=='hair');
 const im=$('.mannequin'),token=++stageToken;
 im.classList.toggle('portrait',!!portrait);
 if(portrait){itemData(portrait).then(src=>{if(token===stageToken)im.src=src}).catch(e=>toast(e.message))}
 else im.src=pa?.src||'mannequin.webp';
 $('.model-caption').textContent=pn?(pa?pn.zh+' · '+pa.zh:pn.zh):'选择姿势';
 $('#model-picker').setAttribute('aria-label','选择姿势'+(pn?'，当前'+pn.zh+(pa?'，'+pa.zh:''):'')+(portrait?'，当前人像'+portrait.name:''));
 $('#look-name').textContent=state.name;
 $('#tryon').disabled=$('#clear-slots').disabled=!hasItems;
 $('#enqueue-try').disabled=!hasItems;
 $('#slots').replaceChildren(...Object.keys(slotNames).map(k=>slotButton(k,items[k])));
 document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===tab));
 const p=$('#panel'),keepPoseScroll=tab==='pose'&&lastRenderedTab==='pose',panelScroll=keepPoseScroll?p.scrollTop:0;p.replaceChildren();const grid=el('div',undefined,'grid');
 if(tab==='items'){
 const chips=el('div',undefined,'chips');for(const [k,n] of Object.entries(slotNames))chips.append(button(n,()=>{slot=k;itemChecked.clear();render()},'chip'+(slot===k?' active':'')));
 const tools=el('div',undefined,'item-tools');
 const q=input('search',itemQuery);q.id='item-search';q.placeholder='搜索单品名称';q.className='item-search';
 q.oninput=()=>{itemQuery=q.value;itemChecked.clear();render();const nq=$('#item-search');if(nq){nq.focus();nq.setSelectionRange(nq.value.length,nq.value.length)}};
 const origin=select([['all','全部来源'],['mine','我的单品'],['preset','预设单品']],itemOrigin);origin.className='item-filter';origin.onchange=()=>{itemOrigin=origin.value;itemChecked.clear();render()};
 const sort=select([['new','最新添加'],['old','最早添加'],['name','按名称']],itemSort);sort.className='item-sort';sort.onchange=()=>{itemSort=sort.value;render()};
 const manage=button(itemManage?'退出批量':'批量管理',()=>{itemManage=!itemManage;if(!itemManage)itemChecked.clear();render()},'item-manage'+(itemManage?' active':''));
 tools.append(q,origin,sort,manage);
 p.append(chips,row(el('h3',slotNames[slot]+'单品'),button('添加',()=>addForm())),tools);
 let list=allItems().filter(i=>i.slot===slot);
 if(itemOrigin==='mine')list=list.filter(i=>i.origin!=='预设');else if(itemOrigin==='preset')list=list.filter(i=>i.origin==='预设');
 const query=itemQuery.trim().toLowerCase();
 if(query)list=list.filter(i=>[i.name,i.origin].join(' ').toLowerCase().includes(query));
 list.sort(itemSort==='name'?(a,b)=>a.name.localeCompare(b.name,'zh'):itemSort==='old'?(a,b)=>itemRank(a)-itemRank(b):(a,b)=>itemRank(b)-itemRank(a));
 if(itemManage){
  const mine=list.filter(i=>i.origin!=='预设'),allOn=mine.length&&mine.every(i=>itemChecked.has(i.id));
  const bar=el('div',undefined,'item-manage-bar');
  bar.append(button(allOn?'取消全选':'全选我的',()=>{mine.forEach(i=>{if(allOn)itemChecked.delete(i.id);else itemChecked.add(i.id)});render()}),button('删除选中 ('+itemChecked.size+')',()=>deleteCheckedItems(),'danger'),el('span','仅可删除我的单品','muted'));
  p.append(bar);
 }
 p.append(grid);
 for(const i of list){
  const pending=i.status&&i.status!=='ready',len=i.length&&PoseLib.lenOf(i.slot,i.length),cell=el('div',undefined,'item-cell'),box=el('div',undefined,'item-card-box'),b=card(i.name,i.origin+(len?' · '+len[1]:''),state.map[slot]===i.id,()=>{if(itemManage&&i.origin!=='预设'){toggleItemCheck(i.id);return}if(state.map[i.slot]===i.id)return clearSlot(i.slot);return chooseItemWithToast(i)});
  cell.dataset.itemId=i.id;
  if(pending){
   b.disabled=true;b.classList.add('item-pending');b.title=i.status==='error'?'预处理失败，请重试':'AI 预处理中，完成后可选用';
   if(i.status!=='error')b.append(el('span','AI 预处理中…','item-status'));
  }
  const z=button('',()=>zoomItem(i),'zoom-btn');z.innerHTML='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6"/><path d="m16 16 4 4"/></svg>';z.title='放大浏览';z.setAttribute('aria-label','放大浏览 '+i.name);
  box.append(b,z);
  if(itemManage&&i.origin!=='预设'){const cb=el('input');cb.type='checkbox';cb.className='item-check';cb.checked=itemChecked.has(i.id);cb.setAttribute('aria-label','选择 '+i.name);cb.onclick=e=>{e.stopPropagation();toggleItemCheck(i.id)};box.append(cb)}
  cell.append(box);
  cell.addEventListener('contextmenu',e=>{if(i.origin==='预设'){e.preventDefault();toast('预设单品不可编辑');return}e.preventDefault();showItemMenu(e.clientX,e.clientY,i)});
  if(i.status==='error')box.append(button('重试预处理',()=>preprocessItem(i.id),'retry-btn'));
  grid.append(cell);
  itemData(i).then(src=>b.prepend(pic(src,i.name))).catch(e=>toast(e.message));
 }
 }else if(tab==='pose'){renderPoseTab(p)
 }else{p.append(row(el('h3','试穿记录'),el('small',state.history.length+' 次')));if(!state.history.length)p.append(el('p','试穿后，你可以在这里找回效果图和当时的单品。','empty'));else{p.append(grid);for(const h of state.history){const done=!h.status||h.status==='done',failed=h.status==='error',sub=done?h.mode:(h.status==='running'?'生成中…':failed?'生成失败':'排队中…');const cell=el('div',undefined,'item-cell'),box=el('div',undefined,'item-card-box'),b=card(h.name,h.mode,false,()=>{if(done)openHistoryGallery(h.id)});b.title=done?'点击查看大图':sub;if(done)b.prepend(pic(h.result,h.name));else{b.disabled=true;b.prepend(el('div',sub,'card-placeholder'+(failed?' bad':'')))}box.append(b);if(failed){const reason=h.error||'未知原因';const badge=button('!',e=>{e.stopPropagation();toast('生成失败：'+reason)},'fail-badge');badge.title='生成失败：'+reason;badge.setAttribute('aria-label','生成失败：'+reason);badge.onmouseenter=()=>showTip(badge,'生成失败：'+reason);badge.onfocus=()=>showTip(badge,'生成失败：'+reason);badge.onmouseleave=hideTip;badge.onblur=hideTip;box.append(badge,button('重新加载',()=>loadHistoryLook(h),'retry-btn'));const del=button('',()=>deleteHistory(h.id),'delete-btn');del.innerHTML='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M9 7V5h6v2M7 7l1 13h8l1-13M10 11v5M14 11v5"/></svg>';del.title='删除记录';del.setAttribute('aria-label','删除试穿记录 '+h.name);box.append(del)}cell.classList.add('history-cell');cell.append(box);cell.addEventListener('contextmenu',e=>{e.preventDefault();showHistoryMenu(e.clientX,e.clientY,h)});grid.append(cell)}}}
 if(tab==='pose')p.scrollTop=panelScroll;lastRenderedTab=tab;
}
function modal(title){dialogNo++;const d=$('#modal');$('#dialog-title').textContent=title;const body=$('#dialog-body');d.onpaste=null;body.replaceChildren();if(!d.open)d.showModal();return body}
function closeModal(){if(!busy){dialogNo++;$('#modal').close()}}
$('#close').onclick=closeModal;$('#modal').oncancel=e=>{if(busy)e.preventDefault();else dialogNo++};
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom){if(d.id==='modal')closeModal();else d.close()}}));
function field(body,label,node){const l=el('label',label);node.id=uid();l.htmlFor=node.id;body.append(l,node);return node}
function input(type='text',value=''){const i=el('input');i.type=type;i.value=value;return i}
function textarea(value=''){const t=el('textarea');t.value=value;t.rows=2;return t}
function select(opts,value){const s=el('select');for(const [v,label] of opts){const o=el('option',label);o.value=v;s.append(o)}s.value=value;return s}
function submit(body,label,fn,extra){
 const msg=el('div','','notice');msg.setAttribute('role','status');
 const a=el('div',undefined,'actions submit-actions');
 const primary=el('button',label,'primary');a.append(primary);
 const secondary=extra?el('button',extra.label):null;if(secondary)a.append(secondary);
 body.append(msg,a);
 const run=async(fn,b)=>{
  if(busy)return;busy=true;
  const buttons=[primary,secondary].filter(Boolean),texts=buttons.map(x=>x.textContent);
  buttons.forEach(x=>x.disabled=true);b.textContent='处理中…';$('#close').disabled=true;msg.textContent='';const id=dialogNo;
  try{await fn(msg)}catch(e){if(dialogNo===id)msg.textContent=e.message}
  finally{busy=false;buttons.forEach((x,i)=>{x.disabled=false;x.textContent=texts[i]});$('#close').disabled=false}
 };
 primary.onclick=e=>Promise.resolve().then(()=>run(fn,primary)).catch(e=>toast(e.message));
 if(secondary)secondary.onclick=e=>Promise.resolve().then(()=>run(extra.fn,secondary)).catch(e=>toast(e.message));
 return primary;
}
function finish(t){$('#modal').close();dialogNo++;toast(t)}
async function readPhoto(file){if(!file)throw Error('请先选择一张照片。');if(file.size>25*1024*1024)throw Error('请选择小于 25 MB 的图片。');const url=URL.createObjectURL(file);try{const im=await loadImage(url);const scale=Math.min(1,1400/Math.max(im.width,im.height));const cv=canv(Math.max(1,Math.round(im.width*scale)),Math.max(1,Math.round(im.height*scale)));const c=cv.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,cv.width,cv.height);c.drawImage(im,0,0,cv.width,cv.height);return cv.toDataURL('image/jpeg',.9)}finally{imageCache.delete(url);URL.revokeObjectURL(url)}}
function filePicker(body,title){const f=input('file');f.accept='image/*';return field(body,title,f)}
function pastedImage(data){
 return Array.from(data?.items||[]).find(i=>i.kind==='file'&&i.type.startsWith('image/'))?.getAsFile();
}
function extraPlaceholder(slot){
 if(slot==='portrait')return '例如：换成微笑、改成短发、去掉眼镜、背景换成浅灰色。';
 if(slot==='hair')return '例如：换成棕色、剪短一点、增加层次。';
 return '例如：把颜色改成雾霾蓝、改成短袖、去掉腰带。';
}
function addForm(initial){
 const target=slot,body=modal('添加单品 · '+slotNames[target]);
 const file=filePicker(body,'从文件选择图片');
 const paste=button('从剪贴板粘贴',async()=>{
  if(!navigator.clipboard?.read){status.textContent='请在此窗口按 ⌘V 或 Ctrl+V 粘贴图片。';return}
  try{
   const entries=await navigator.clipboard.read();
   for(const entry of entries){
    const type=entry.types.find(t=>t.startsWith('image/'));
    if(type){receive(await entry.getType(type));return}
   }
   status.textContent='剪贴板里没有图片，请先复制图片或截图。';
  }catch{status.textContent='请在此窗口按 ⌘V 或 Ctrl+V 粘贴图片，或选择图片文件。'}
 },'paste-button');
 const status=el('p','也可以直接按 ⌘V 或 Ctrl+V 粘贴图片。','muted');status.setAttribute('role','status');
 const preview=el('div'),name=field(body,'单品名称',input());
 const lengthSel=PoseLib.lengthsFor(target)?field(body,'长度',select([['','未指定'],...PoseLib.lengthsFor(target).map(([k,zh])=>[k,zh])],'')):null;
 const extra=field(body,'补充要求（可选）',textarea());
 extra.maxLength=300;extra.placeholder=extraPlaceholder(target);
 body.append(el('p','补充要求会写入 AI 预处理提示词，用来调整颜色、款式、背景等；留空则按标准流程处理。','muted'));
 body.append(el('p','保存后会进行 AI 预处理：去除人物与背景、平整衣物、统一为 1024×1024 正方形；处理完成前不能选用。','muted'));
 body.insertBefore(paste,name.previousElementSibling);
 body.insertBefore(status,name.previousElementSibling);
 body.insertBefore(preview,name.previousElementSibling);
 let photo='',seq=0,autoName='';
 function receive(blob){
  const batch=++seq;photo='';preview.replaceChildren();save.disabled=true;
  if(!blob)return;
  status.textContent='正在读取图片…';
  readPhoto(blob).then(src=>{
   if(batch!==seq)return;
   photo=src;preview.append(pic(src,'待添加的单品','preview add-preview'));
   if(!name.value.trim()||name.value===autoName){
    autoName=slotNames[target];name.value=autoName;
   }
   save.disabled=false;status.textContent='已载入图片，保存后会进行 AI 预处理。';
  }).catch(e=>{if(batch===seq)status.textContent=e.message});
 }
 $('#modal').onpaste=e=>{
  const blob=pastedImage(e.clipboardData);
  if(blob){e.preventDefault();e.stopPropagation();file.value='';receive(blob)}
 };
 file.onchange=()=>{if(file.files[0])receive(file.files[0])};
 const save=submit(body,'保存并预处理',async()=>{
  const n=name.value.trim();if(!photo||!n)throw Error('请添加图片并填写单品名称。');
  if(!(key||state.apiKey||getStoredKey()))throw Error('请先在「生成设置」配置 API，再进行单品 AI 预处理。');
  const it={id:uid(),slot:target,name:n,photo,original:photo,origin:'我的',kind:uploadKind[target],status:'processing',createdAt:Date.now()};
  if(lengthSel&&lengthSel.value)it.length=lengthSel.value;
  if(extra.value.trim())it.extra=extra.value.trim();
  await change(s=>{s.items.push(it)});
  finish('已加入衣橱，正在后台预处理');
  preprocessItem(it.id);
 });
 save.disabled=true;
 if(initial)receive(initial);
}
function addPoseForm(initial){
 const body=modal('添加自定义姿势');
 const file=filePicker(body,'从文件选择图片');
 const paste=button('从剪贴板粘贴',async()=>{
  if(!navigator.clipboard?.read){status.textContent='请在此窗口按 ⌘V 或 Ctrl+V 粘贴图片。';return}
  try{
   const entries=await navigator.clipboard.read();
   for(const entry of entries){
    const type=entry.types.find(t=>t.startsWith('image/'));
    if(type){receive(await entry.getType(type));return}
   }
   status.textContent='剪贴板里没有图片，请先复制图片或截图。';
  }catch{status.textContent='请在此窗口按 ⌘V 或 Ctrl+V 粘贴图片，或选择图片文件。'}
 },'paste-button');
 const status=el('p','也可以直接按 ⌘V 或 Ctrl+V 粘贴图片。','muted');status.setAttribute('role','status');
 const preview=el('div'),name=field(body,'姿势名称',input());
 const cat=field(body,'构图',select([['全身','全身'],['上半身','上半身']],'全身'));
 const extra=field(body,'补充要求（可选）',textarea());
 extra.maxLength=300;extra.placeholder='例如：侧身站立、双手插腰、一条腿向前。';
 body.append(el('p','请上传单人、姿势清晰的照片。保存后会生成 5 个角度（正面、俯拍、仰拍、侧面、斜侧）的黑白人体结构线稿：关节圆圈、中轴线、轮廓线，面部留白。半身照会自动补齐统一的站姿，避免各角度下肢不一致。处理完成前不能选用。','muted'));
 body.insertBefore(paste,name.previousElementSibling);
 body.insertBefore(status,name.previousElementSibling);
 body.insertBefore(preview,name.previousElementSibling);
 let photo='',seq=0,autoName='';
 function receive(blob){
  const batch=++seq;photo='';preview.replaceChildren();save.disabled=true;
  if(!blob)return;
  status.textContent='正在读取图片…';
  readPhoto(blob).then(src=>{
   if(batch!==seq)return;
   photo=src;preview.append(pic(src,'待添加的姿势','preview add-preview'));
   if(!name.value.trim()||name.value===autoName){autoName='我的姿势';name.value=autoName}
   save.disabled=false;status.textContent='已载入图片，保存后会生成姿势线稿。';
  }).catch(e=>{if(batch===seq)status.textContent=e.message});
 }
 $('#modal').onpaste=e=>{
  const blob=pastedImage(e.clipboardData);
  if(blob){e.preventDefault();e.stopPropagation();file.value='';receive(blob)}
 };
 file.onchange=()=>{if(file.files[0])receive(file.files[0])};
 const save=submit(body,'保存并生成',async()=>{
  const n=name.value.trim();if(!photo||!n)throw Error('请添加图片并填写姿势名称。');
  if(!(key||state.apiKey||getStoredKey()))throw Error('请先在「生成设置」配置 API，再生成自定义姿势。');
  const pose={id:'my_'+uid(),zh:n,en:'custom pose reference',line:'我的姿势',lineEn:'Custom',cat:cat.value,angles:[{zh:'正面',en:'front view',thumb:photo,src:photo}],original:photo,status:'processing',custom:true,createdAt:Date.now()};
  if(extra.value.trim())pose.extra=extra.value.trim();
  poseLine='我的姿势';
  await change(s=>{s.myPoses.push(pose)});
  finish('已加入我的姿势，正在后台生成线稿');
  preprocessPose(pose.id);
 });
 save.disabled=true;
 if(initial)receive(initial);
}
function renamePose(p){
 const body=modal('重命名姿势');
 const name=field(body,'姿势名称',input('text',p.zh));name.select();
 submit(body,'保存',async()=>{const n=name.value.trim();if(!n)throw Error('请填写姿势名称。');await change(s=>{const x=s.myPoses.find(y=>y.id===p.id);if(x)x.zh=n});finish('姿势名称已更新')});
}
async function deletePose(id){
 const p=state.myPoses.find(x=>x.id===id);if(!p)return;
 await change(s=>{
  s.myPoses=s.myPoses.filter(x=>x.id!==id);
  if(s.poses.some(x=>x.id===id))s.poses=[{...DEFAULT_POSE}];
  (s.history||[]).forEach(h=>{if(Array.isArray(h.poses))h.poses=h.poses.filter(x=>x.id!==id)});
 });
 toast('已删除自定义姿势「'+p.zh+'」');
}
document.addEventListener('paste',e=>{
 if($('#modal').open||e.target.closest?.('input,textarea,[contenteditable=true]'))return;
 const blob=pastedImage(e.clipboardData);
 if(!blob)return;
 if(tab==='items'){e.preventDefault();addForm(blob)}
 else if(tab==='pose'){e.preventDefault();addPoseForm(blob)}
});
function exportBackup(){
 const {apiKey,...wardrobe}=state;
 const data={version:1,exportedAt:Date.now(),wardrobe};
 const blob=new Blob([JSON.stringify(data)],{type:'application/json'});
 const url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download='wardrobe-backup-'+new Date().toISOString().slice(0,10)+'.json';
 document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
 toast('衣橱备份已导出');
}
async function importBackup(file){
 if(!file)return;
 try{
  const data=JSON.parse(await file.text());
  const w=data&&data.wardrobe?data.wardrobe:data;
  if(!w||typeof w!=='object'||!Array.isArray(w.items)||!Array.isArray(w.history))throw Error('备份文件格式不正确。');
  if(!confirm('导入会覆盖当前衣橱，确定继续？'))return;
  const next={items:w.items,myPoses:Array.isArray(w.myPoses)?w.myPoses:[],history:w.history,map:w.map&&typeof w.map==='object'?w.map:{...defaultMap},recent:w.recent&&typeof w.recent==='object'?w.recent:{},name:typeof w.name==='string'?w.name:'自由搭配',extra:typeof w.extra==='string'?w.extra:'',poses:Array.isArray(w.poses)&&w.poses.length?w.poses:[{...DEFAULT_POSE}],style:w.style||'keep',promptLang:w.promptLang==='zh'?'zh':'en',aspect:w.aspect||'2:3',neutral:!!w.neutral,api:{...defaultApi,...(w.api||{})}};
  await change(s=>{Object.keys(s).forEach(k=>delete s[k]);Object.assign(s,next)});
  toast('备份已导入，正在刷新');
  setTimeout(()=>location.reload(),400);
 }catch(e){toast('导入失败：'+e.message)}
}
function settings(){
 const body=modal('生成设置');
 body.append(el('p','使用自己的图像生成服务。密钥默认保存在本机浏览器（localStorage），可随时清除；取消勾选「在本机保存密钥」则只在本次页面会话中使用。','muted'));
 const api={...defaultApi,...(state.api||{})};
 const prov=field(body,'服务商',select(Object.entries(PoseLib.PROV).map(([k,v])=>[k,v.name]),api.prov));
 const base=field(body,'Base URL（留空使用官方地址）',input('text',api.base));
 const keyLabel=el('label','API Key');const k=input('password',key||state.apiKey||getStoredKey());k.autocomplete='off';k.id=uid();keyLabel.htmlFor=k.id;
 const show=button('显示',()=>{k.type=k.type==='password'?'text':'password';show.textContent=k.type==='password'?'显示':'隐藏'},'key-show');
 const keyRow=el('div',undefined,'key-row');keyRow.append(k,show);body.append(keyLabel,keyRow);
 const model=field(body,'模型',input('text',api.model));
 const dl=el('datalist');dl.id=uid();model.setAttribute('list',dl.id);body.append(dl);
 const proto=field(body,'接口协议（自定义中转）',select([['edits','images/edits（multipart）'],['json','images/generations（JSON 多图）']],api.proto));
 const fieldName=field(body,'图片字段名（自定义 edits）',select([['image[]','image[]'],['image','image']],api.field));
 const proxyLabel=el('label',undefined,'check-row');const proxy=el('input');proxy.type='checkbox';proxy.checked=!!api.proxy;proxyLabel.append(proxy,el('span','通过本站 /api/proxy 转发（解决 CORS）'));body.append(proxyLabel,el('p','代理需要服务端支持：本地用 server.py，Cloudflare Pages 用 functions/api/proxy.js。','muted'));
 const remLabel=el('label',undefined,'check-row');const rem=el('input');rem.type='checkbox';rem.checked=true;remLabel.append(rem,el('span','在本机保存密钥（localStorage）'));body.append(remLabel);
 const msg=el('div','','notice');msg.setAttribute('role','status');body.append(msg);
 const row=el('div',undefined,'actions');
 function sync(){const P=PoseLib.PROV[prov.value]||PoseLib.PROV.openai;base.placeholder=P.base||'https://你的中转地址/v1';model.placeholder=P.model;dl.replaceChildren(...P.models.map(m=>{const o=el('option');o.value=m;return o}));proto.disabled=prov.value!=='custom';fieldName.disabled=!(prov.value==='custom'&&proto.value==='edits');if(prov.value==='seedream')proxy.checked=true}
 prov.onchange=()=>{base.value='';model.value='';sync()};proto.onchange=sync;sync();
 row.append(button('测试连接',async()=>{msg.className='notice';msg.textContent='正在连接…';try{msg.textContent=await PoseLib.testConnection({prov:prov.value,base:base.value.trim(),model:model.value.trim(),proto:proto.value,field:fieldName.value,proxy:proxy.checked},k.value.trim());msg.className='notice good'}catch(e){msg.textContent=PoseLib.nice(e);msg.className='notice'}}));
 row.append(button('清除密钥',async()=>{k.value='';setStoredKey('');await change(s=>{delete s.apiKey});key='';msg.className='notice good';msg.textContent='已清除密钥'}));
 body.append(row);
 const backup=el('div',undefined,'backup-box');
 backup.append(el('b','衣橱备份'),el('p','导出包含单品图片、自定义姿势、试穿记录和当前搭配；不包含 API Key。','muted'));
 const backupRow=el('div',undefined,'actions');backupRow.append(button('导出备份',()=>exportBackup()));backup.append(backupRow);
 const imp=input('file');imp.accept='application/json,.json';imp.onchange=()=>{const f=imp.files[0];imp.value='';if(f)importBackup(f)};
 field(backup,'导入备份',imp);body.append(backup);
 submit(body,'应用设置',async()=>{
  const nextApi={prov:prov.value,base:base.value.trim(),model:model.value.trim(),proto:proto.value,field:fieldName.value,proxy:proxy.checked};
  if(nextApi.prov==='custom'&&!nextApi.base)throw Error('自定义中转需要填写 Base URL。');
  const kk=k.value.trim();
  if(rem.checked&&kk)setStoredKey(kk);else setStoredKey('');
  await change(s=>{s.api=nextApi;delete s.apiKey});
  key=kk;
  finish(kk?'API 设置已保存':'已保存设置（未填写密钥）');
 });
}
async function aiGenerate(sources,prompt,opts={}){
 const k=key||state.apiKey||getStoredKey();
 if(!k)throw Error('请先在「生成设置」填写 API Key。');
 const images=[];
 try{for(const src of sources){if(!src)continue;const blob=src instanceof Blob?src:await(await fetch(src)).blob();images.push(blob)}}
 catch(e){throw Error('参考图读取失败：'+(e.message||'请检查图片是否可用'))}
 let r;
 try{r=await PoseLib.genOnce({cfg:state.api,key:k,images,prompt,aspect:opts.aspect||'2:3',signal:opts.signal||(typeof AbortSignal.timeout==='function'?AbortSignal.timeout(300000):undefined)})}
 catch(e){throw Error(PoseLib.nice(e))}
 return {data:await PoseLib.blobToDataURL(r.blob),warn:r.warn};
}
function currentTryConfig(){
 const {all,portrait,hair,garments}=selectedForPrompt();
 const style=state.style&&state.style!=='keep'?state.style:'studio';
 const raw=PoseLib.compose({poses:state.poses,garments:garments.map(i=>({name:i.name,slot:i.slot,slotName:slotNames[i.slot],length:i.length})),hair:hair?{name:hair.name,slotName:slotNames.hair}:null,person:portrait?'portrait':'mannequin',style,keepBg:false,lang:state.promptLang,extra:state.extra||''});
 return {all,portrait,hair,garments,style,prompt:state.neutral!==false?PoseLib.neutralize(raw,state.promptLang):raw};
}
async function enqueueCurrentTry(){
 if(!(key||state.apiKey||getStoredKey())){toast('请先在「生成设置」填写 API Key。');return}
 const {all,portrait,hair,garments,style,prompt}=currentTryConfig();
 if(!garments.length){toast('请先选择至少一件服装单品');return}
 pulseButton($('#enqueue-try'));
 const imgs=await Promise.all(garments.map(itemData));
 const hairImg=hair?await itemData(hair):null;
 const source=portrait?await itemData(portrait):'mannequin.webp';
 const poseImgs=state.poses.map(p=>PoseLib.angle(p.id,p.ai)?.src).filter(Boolean);
 await enqueueTry({name:state.name,map:{...state.map},poses:state.poses.map(p=>({...p})),style,aspect:state.aspect,prompt,extra:state.extra||'',sources:[source,...(hairImg?[hairImg]:[]),...imgs,...poseImgs],source,items:all.map(i=>({id:i.id,name:i.name,slot:i.slot,length:i.length})),promptLang:state.promptLang,neutral:state.neutral});
}
function tryForm(){
 if(!Object.values(current()).some(i=>i&&i.slot!=='portrait'&&i.slot!=='hair')){toast('请先选择至少一件服装单品');return}
 const body=modal('试穿这套搭配'),map={...state.map},name=state.name,portrait=byId(map.portrait),hair=byId(map.hair);
 const area=el('div');body.append(area);
 let promptText=null,styleSel=null,langSel=null,extra=null,aspectSel=null,neutral=null,promptDirty=false,currentPrompt='';
 function opt(label,node){const w=el('div',undefined,'opt');const l=el('label',label);node.id=uid();l.htmlFor=node.id;w.append(l,node);return w}
 function buildPrompt(){
  const selected=Object.values(current(map)).filter(i=>i&&i.slot!=='portrait'&&i.slot!=='hair').map(i=>({name:i.name,slot:i.slot,slotName:slotNames[i.slot],length:i.length}));
  const raw=PoseLib.compose({poses:state.poses,garments:selected,hair:hair?{name:hair.name,slotName:slotNames.hair}:null,person:portrait?'portrait':'mannequin',style:styleSel.value,keepBg:false,lang:langSel.value,extra:extra.value});
  return {raw,final:neutral.checked?PoseLib.neutralize(raw,langSel.value):raw};
 }
 function refreshPrompt(force=false){
  if(!promptText||!styleSel)return;
  const r=buildPrompt();currentPrompt=r.final;
  if(force||!promptDirty)promptText.value=r.final;
 }
 const act=submit(body,'加入试穿队列',async()=>{
  const all=Object.values(current(map)).filter(Boolean),garments=all.filter(i=>i.slot!=='portrait'&&i.slot!=='hair');
  const imgs=await Promise.all(garments.map(itemData));
  const hairImg=hair?await itemData(hair):null;
  const source=portrait?await itemData(portrait):'mannequin.webp';
  const poseImgs=state.poses.map(p=>PoseLib.angle(p.id,p.ai)?.src).filter(Boolean);
  if(!promptDirty)refreshPrompt(true);
  const prompt=promptText.value.trim();if(!prompt)throw Error('请填写试穿提示词，或点击「重新生成提示词」。');
  await enqueueTry({name,map,poses:state.poses.map(p=>({...p})),style:styleSel.value,aspect:aspectSel.value,prompt,extra:extra.value.trim(),sources:[source,...(hairImg?[hairImg]:[]),...imgs,...poseImgs],source,items:all.map(i=>({id:i.id,name:i.name,slot:i.slot,length:i.length})),promptLang:langSel.value,neutral:neutral.checked});
  finish('已加入试穿队列，完成后会保存到试穿记录');
 });
 const cur=state.poses[0],pa=cur?PoseLib.angle(cur.id,cur.ai):null,pn=cur?PoseLib.get(cur.id):null;
 if(pn)area.append(el('p','当前姿势：'+pn.zh+(pa?' · '+pa.zh:''),'muted'));
 area.append(el('p',portrait?'将使用所选人像、姿势和单品生成真人试穿图。':'将使用当前白模、所选姿势和单品生成真人试穿图。','muted'));
 const opts=el('div',undefined,'opt-grid');
 styleSel=select(PoseLib.STYLES.map(s=>[s[0],s[1]]),(state.style&&state.style!=='keep')?state.style:'studio');
 langSel=select([['en','英文（推荐）'],['zh','中文']],state.promptLang||'en');
 aspectSel=select(PoseLib.ASPECTS,state.aspect||'2:3');
 opts.append(opt('画面风格',styleSel),opt('画幅',aspectSel),opt('提示词语言',langSel));area.append(opts);
 const checks=el('div',undefined,'checks');
 const nLabel=el('label',undefined,'check-row');neutral=el('input');neutral.type='checkbox';neutral.checked=state.neutral===true;nLabel.append(neutral,el('span','减少误拦截（会弱化描述，可能改变风格）'));
 checks.append(nLabel,el('p','开启后会把「性感 / 紧身 / 露肩」等描述改写为中性电商用语，并添加 non-suggestive pose；只改提示词，不改参考图。想保留原始风格请关闭。','muted'));
 area.append(checks);
 extra=el('textarea');extra.value=state.extra||'';extra.placeholder='补充要求，例如：保留原来的发型和妆容；不要改变背景。';field(area,'补充要求（可选，随记录保存）',extra);
 promptText=el('textarea');promptText.className='prompt-box';promptText.rows=8;promptText.oninput=()=>{promptDirty=true};
 const promptActions=el('div',undefined,'actions');
 promptActions.append(button('重新生成提示词',()=>{promptDirty=false;refreshPrompt(true);toast('已按当前选择重新生成')}),button('复制',()=>{navigator.clipboard?.writeText(promptText.value).then(()=>toast('提示词已复制')).catch(()=>toast('复制失败，请手动选择文本'))}));
 styleSel.onchange=()=>refreshPrompt();[langSel,aspectSel,neutral].forEach(n=>n.onchange=()=>refreshPrompt());extra.oninput=()=>refreshPrompt();
 const promptDetails=el('details',undefined,'prompt-details');
 promptDetails.append(el('summary','试穿提示词（自动合成，可编辑）'),promptText,promptActions);
 area.append(promptDetails);refreshPrompt(true);
}
let historyGallery=null;
async function historyInfoHtml(h){
 const rows=await Promise.all((h.items||[]).map(async it=>{
  const l=it.length&&PoseLib.lenOf(it.slot,it.length);
  const label=`${slotNames[it.slot]||it.slot} · ${it.name}${l?' · '+l[1]:''}`;
  const item=byId(it.id);
  let thumb='';
  if(item){try{thumb=`<img src="${escHtml(await itemData(item))}" alt="${escHtml(it.name)}" loading="lazy">`}catch(e){}}
  return `<div class="lg-item-row"><span class="lg-item-name">${escHtml(label)}</span>${thumb||'<span class="lg-item-noimg" aria-hidden="true"></span>'}</div>`;
 }));
 const poses=(h.poses||[]).map(p=>`<p>${escHtml(PoseLib.desc(p.id,p.ai,'zh')||p.id)}</p>`).join('');
 const extra=h.extra?`<div class="lg-info-block"><b>补充要求</b><p>${escHtml(h.extra)}</p></div>`:'';
 const prompt=h.prompt?`<details><summary>查看当时的提示词</summary><pre>${escHtml(h.prompt)}</pre></details>`:'';
 return `<h4>${escHtml(h.name)}</h4><p class="lg-meta">${escHtml(h.mode)} · ${escHtml(new Date(h.at).toLocaleString('zh-CN'))}</p><div class="lg-info-block"><b>当时的搭配</b><div class="lg-items">${rows.join('')||'<p>无</p>'}</div></div>${poses?`<div class="lg-info-block"><b>姿势参考</b>${poses}</div>`:''}${extra}${prompt}<button type="button" class="lg-load-look" data-load-history="${escHtml(h.id)}">加载穿搭</button>`;
}
async function loadHistoryLook(h){
 await change(s=>{s.map=normalizeMap(h.map);s.name=h.name;s.extra=h.extra||'';s.recent=s.recent||{};Object.entries(h.map||{}).forEach(([k,id])=>{if(id)s.recent[k]=id});const poses=(h.poses||[]).filter(p=>PoseLib.get(p.id));s.poses=poses.length?poses.map(p=>({...p})):[{...DEFAULT_POSE}];if(h.style)s.style=h.style;if(h.aspect)s.aspect=h.aspect});
 if(historyGallery){try{historyGallery.closeGallery()}catch(e){historyGallery.destroy(true)}}
 tab='items';render();toast('已载入记录中的搭配');
}
async function openHistoryGallery(id){
 if(typeof lightGallery==='undefined'){toast('图片浏览插件加载失败');return}
 const records=state.history.filter(h=>(!h.status||h.status==='done')&&h.result);
 const index=records.findIndex(x=>x.id===id);
 if(index<0)return;
 const items=await Promise.all(records.map(async h=>({src:h.result,subHtml:await historyInfoHtml(h)})));
 if(historyGallery){historyGallery.destroy(true);historyGallery=null}
 historyGallery=lightGallery($('#history-gallery'),{
  plugins:window.lgZoom?[window.lgZoom]:[],
  dynamic:true,
  dynamicEl:items,
  speed:300,
  download:true,
  counter:false,
  share:false,
  fullscreen:false,
  autoplay:false,
  progressBar:false,
  thumbnail:false,
  rotate:false,
  flip:false,
  actualSize:false,
  showZoomInOutIcons:true,
  pager:false,
  closable:true,
  controls:true,
  closeOnTap:false,
  mousewheel:false,
  loop:true
 });
 historyGallery.openGallery(index);
}
$('#model-picker').onclick=()=>{tab='pose';itemManage=false;itemChecked.clear();render();if(innerWidth<=820)$('#panel').scrollIntoView({behavior:'smooth',block:'start'})};$('#settings').onclick=settings;$('#clear-slots').onclick=clearSlots;$('#tryon').onclick=tryForm;$('#enqueue-try').onclick=enqueueCurrentTry;document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;if(tab!=='items'){itemManage=false;itemChecked.clear()}render()});
document.addEventListener('click',e=>{if(!e.target.closest?.('#item-menu'))hideItemMenu()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')hideItemMenu()});
document.addEventListener('scroll',hideItemMenu,true);
window.addEventListener('blur',hideItemMenu);
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-load-history]');if(!b)return;const h=state.history.find(x=>x.id===b.dataset.loadHistory);if(h)loadHistoryLook(h)});
let lgWheelLock=0;
document.addEventListener('wheel',e=>{const outer=document.querySelector('.lg-outer');if(!outer||!outer.contains(e.target))return;if(e.target.closest?.('.lg-sub-html'))return;if(Date.now()-lgWheelLock<120)return;lgWheelLock=Date.now();e.preventDefault();const btn=document.querySelector(e.deltaY<0?'.lg-zoom-in':'.lg-zoom-out');if(btn)btn.click()},{passive:false});
window.addEventListener('beforeunload',e=>{const busy=state.items.some(i=>i.status==='processing')||(state.myPoses||[]).some(p=>p.status==='processing')||state.history.some(h=>h.status==='queued'||h.status==='running')||tryRunning||tryQueue.length>0;if(busy){e.preventDefault();e.returnValue='';return ''}});
(async()=>{
 try{poseMeta=await PoseLib.load()}catch(e){poseMeta={poses:[]};poseLoadError=e.message}
 try{
  db=await openDb();
  const saved=await read();
  if(saved)state={...state,...saved,map:normalizeMap(saved.map&&typeof saved.map==='object'?saved.map:defaultMap),api:{...defaultApi,...(saved.api||{})},poses:Array.isArray(saved.poses)?saved.poses:[]};
  if(!Array.isArray(state.myPoses))state.myPoses=[];
  if(!state.recent||typeof state.recent!=='object')state.recent={};
  PoseLib.setCustom(state.myPoses);
  if(!PoseLib.PROV[state.api.prov])state.api.prov='openai';
  if(!Array.isArray(state.poses)||!state.poses.length||!PoseLib.get(state.poses[0].id))state.poses=[{...DEFAULT_POSE}];else state.poses=[state.poses[0]];
  state.items.forEach(x=>{if(x.status==='processing'){x.status='error';x.error='上次预处理未完成，请重试'}if(x.origin==='我的单品')x.origin='我的'});
  state.myPoses.forEach(p=>{if(p.status==='processing'){p.status='error';p.error='上次生成未完成，请重试'}});
  if(state.name==='自由搭配'&&Object.keys(state.map).length)state.name=autoLookName(state.map);
  state.history.forEach(h=>{if(h.status==='queued'||h.status==='running'){h.status='error';h.error='上次生成未完成，请重试'}});
  Object.keys(state.map).forEach(k=>{const it=state.items.find(x=>x.id===state.map[k]);if(it&&it.status&&it.status!=='ready')delete state.map[k]});
  delete state.model;delete state.looks;
  const storedKey=getStoredKey();
  if(!storedKey&&state.apiKey){setStoredKey(state.apiKey);key=state.apiKey}else{key=storedKey||state.apiKey||''}
  delete state.apiKey;
  await render();
 }catch(e){$('#panel').textContent='衣橱无法读取。请允许浏览器存储后刷新。'}
})();
