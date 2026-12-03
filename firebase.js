/* ===== ตั้งค่า ===== */
const FIREBASE_CONFIG={
  apiKey: "AIzaSyDE598Kz0PJeBpVsfA5_NnCAijKa0SYXUQ",
  authDomain: "teamcardgenerator-9b6d7.firebaseapp.com",
  projectId: "teamcardgenerator-9b6d7",
  storageBucket: "teamcardgenerator-9b6d7.firebasestorage.app",
  messagingSenderId: "823759368372",
  appId: "1:823759368372:web:e36ed40ea048add03aa7e1",
  measurementId: "G-0QBEM7D1MW"
};
const ADMIN_EMAILS=["sunjidevx@gmail.com"]; // ต้องตรงกับใน firestore.rules
/* ================================= */
const $=id=>document.getElementById(id),V='10.12.2',U='https://www.gstatic.com/firebasejs/'+V+'/';
const up=s=>s.toUpperCase();
const DEFPHOTO=document.getElementById('photo').src;
const configured=FIREBASE_CONFIG.apiKey!=='YOUR_API_KEY';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let fb,db,auth,rows=[];
const say=(id,m)=>$(id).textContent=m;
async function init(){
  if(!configured){say('saveMsg','⚠ ยังไม่ได้ตั้งค่า Firebase');say('mMsg','⚠ ยังไม่ได้ตั้งค่า Firebase');return}
  try{
    const [app,fs,au]=await Promise.all([import(U+'firebase-app.js'),import(U+'firebase-firestore.js'),import(U+'firebase-auth.js')]);
    fb={...fs,...au};const a=app.initializeApp(FIREBASE_CONFIG);db=fb.getFirestore(a);auth=fb.getAuth(a);
    fb.onAuthStateChanged(auth,onUser);loadGallery().then(openFromHash);
  }catch(e){console.error(e);say('saveMsg','โหลด Firebase ไม่สำเร็จ');say('mMsg','โหลด Firebase ไม่สำเร็จ')}
}
/* ---------- Save ---------- */
$('save').onclick=async()=>{
  if(!db){say('saveMsg',configured?'ยังเชื่อมต่อไม่ได้ ลองใหม่อีกครั้ง':'⚠ ยังไม่ได้ตั้งค่า Firebase');return}
  const d=cardApp.getData();
  if(!d.name||!d.eid){say('saveMsg','กรุณากรอกชื่อและรหัสพนักงาน');return}
  if(JSON.stringify(d).length>900000){say('saveMsg','รูปใหญ่เกินไป กรุณาใช้รูปที่เล็กลง');return}
  $('save').disabled=true;say('saveMsg','กำลังบันทึก…');
  try{await fb.addDoc(fb.collection(db,'cards'),{...d,approved:false,createdAt:fb.serverTimestamp()});say('saveMsg','✓ บันทึกแล้ว รอ Manager อนุมัติก่อนขึ้น Gallery')}
  catch(e){console.error(e);say('saveMsg','บันทึกไม่สำเร็จ: '+(e.code||e.message))}
  finally{$('save').disabled=false}
};
/* ---------- Manager ---------- */
const isAdmin=u=>u&&u.email&&u.emailVerified&&ADMIN_EMAILS.map(x=>x.toLowerCase()).includes(u.email.toLowerCase());
function onUser(u){
  const ok=isAdmin(u);
  $('mLogin').classList.toggle('hidden',!!ok);$('mMain').classList.toggle('hidden',!ok);
  if(u&&!ok){say('mMsg','บัญชี '+u.email+' ไม่มีสิทธิ์เข้าถึง');$('gIn').textContent='เปลี่ยนบัญชี'}
  else{say('mMsg','');$('gIn').textContent='Sign in with Google'}
  if(ok){say('mUser',u.email);load()}
}
$('gIn').onclick=async()=>{if(!auth)return;try{if(auth.currentUser)await fb.signOut(auth);await fb.signInWithPopup(auth,new fb.GoogleAuthProvider())}catch(e){say('mMsg','เข้าสู่ระบบไม่สำเร็จ: '+(e.code||e.message))}};
$('gOut').onclick=()=>auth&&fb.signOut(auth);
window.addEventListener('mgr-open',()=>{if(isAdmin(auth&&auth.currentUser))load()});
async function load(){
  say('mProg','กำลังโหลด…');
  try{const s=await fb.getDocs(fb.query(fb.collection(db,'cards'),fb.orderBy('createdAt','desc')));
    rows=s.docs.map(x=>({id:x.id,...x.data()}));render();say('mProg','')}
  catch(e){console.error(e);say('mProg','โหลดไม่สำเร็จ: '+(e.code||e.message))}
}
const when=r=>r.createdAt&&r.createdAt.toDate?r.createdAt.toDate().toLocaleString('th-TH'):'';
function render(){
  $('mCount').textContent=rows.length;
  $('mBody').innerHTML=rows.map((r,i)=>`<tr><td>${i+1}</td><td>${r.photo?`<img src="${esc(r.photo)}" alt="">`:''}</td><td>${esc(r.name)}</td><td>${esc(r.pos)}</td><td>${esc(r.eid)}</td><td>${esc(when(r))}</td><td>${r.approved?'✅ แสดง':'⏳ รออนุมัติ'}</td><td>
    <button class="btn small" data-a="tog" data-i="${i}">${r.approved?'ซ่อน':'อนุมัติ'}</button><button class="btn small" data-a="open" data-i="${i}">เปิดแก้ไข</button><button class="btn small" data-a="f" data-i="${i}">PNG Front</button><button class="btn small" data-a="b" data-i="${i}">PNG Back</button><button class="btn small" data-a="del" data-i="${i}">ลบ</button></td></tr>`).join('')||'<tr><td colspan="8" style="color:var(--mut)">ยังไม่มีข้อมูล</td></tr>';
}
const safe=s=>String(s||'').replace(/[^\w฀-๿.-]+/g,'_').slice(0,40);
$('mBody').onclick=async e=>{
  const b=e.target.closest('button');if(!b)return;const r=rows[+b.dataset.i],a=b.dataset.a;
  try{
    if(a==='open'){await cardApp.applyData(r);location.hash='create'}
    else if(a==='tog'){await fb.updateDoc(fb.doc(db,'cards',r.id),{approved:!r.approved});galDirty=true;await load()}
    else if(a==='del'){if(confirm('ลบบัตรของ '+r.name+' ?')){await fb.deleteDoc(fb.doc(db,'cards',r.id));galDirty=true;await load()}}
    else await cardApp.withEditor(async()=>{await cardApp.applyData(r);const id=a==='f'?'front':'back';await cardApp.saveBlob(await cardApp.capture(id),`${safe(r.eid)}-${safe(r.name)}-${id}.png`)});
  }catch(err){console.error(err);alert('ไม่สำเร็จ: '+(err.code||err.message))}
};
$('mRef').onclick=load;
const dlText=(txt,name,type)=>cardApp.saveBlob(new Blob([txt],{type}),name);
$('mCsv').onclick=()=>{
  const cols=['id','eid','name','pos','l1','l2','l3','qrx','approved','createdAt'],q=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
  const csv=[cols.join(',')].concat(rows.map(r=>cols.map(c=>q(c==='createdAt'?when(r):r[c])).join(','))).join('\r\n');
  dlText('\ufeff'+csv,'team-cards.csv','text/csv;charset=utf-8');
};
$('mJson').onclick=()=>dlText(JSON.stringify(rows.map(r=>({...r,createdAt:r.createdAt&&r.createdAt.toDate?r.createdAt.toDate().toISOString():null})),null,1),'team-cards.json','application/json');
$('mZip').onclick=async()=>{
  if(!rows.length||typeof JSZip==='undefined'){say('mProg','ไม่มีข้อมูล หรือโหลด JSZip ไม่ได้');return}
  $('mZip').disabled=true;
  try{const zip=new JSZip();
    await cardApp.withEditor(async()=>{for(let i=0;i<rows.length;i++){
      say('mProg',`กำลังสร้างบัตร ${i+1}/${rows.length}…`);const r=rows[i];await cardApp.applyData(r);
      await new Promise(x=>setTimeout(x,60));
      const base=`${String(i+1).padStart(3,'0')}-${safe(r.eid)}-${safe(r.name)}`;
      zip.file(base+'-front.png',await cardApp.capture('front'));zip.file(base+'-back.png',await cardApp.capture('back'))}});
    await cardApp.saveBlob(await zip.generateAsync({type:'blob'}),'team-cards.zip');say('mProg','เสร็จแล้ว ✓')}
  catch(e){console.error(e);say('mProg','ไม่สำเร็จ: '+e.message)}
  finally{$('mZip').disabled=false}
};
// ---- Export PDF: หน้า-หลังแผ่นเดียวกัน 54x85.6 มม. A4 แนวนอน 4 คู่/แผ่น พิมพ์ที่ 100% ----
const blobToJpeg=blob=>new Promise((res,rej)=>{const u=URL.createObjectURL(blob),im=new Image();im.onerror=rej;
  im.onload=()=>{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');
    x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);
    const w=c.width,h=c.height,rr=w*30/540;x.save();x.beginPath();x.moveTo(rr,0);x.arcTo(w,0,w,h,rr);x.arcTo(w,h,0,h,rr);x.arcTo(0,h,0,0,rr);x.arcTo(0,0,w,0,rr);x.closePath();x.clip();
    x.drawImage(im,0,0);x.restore();URL.revokeObjectURL(u);res(c.toDataURL('image/jpeg',.93))};im.src=u});
$('mPdf').onclick=async()=>{
  if(!rows.length||!(window.jspdf&&window.jspdf.jsPDF)){say('mProg','ไม่มีข้อมูล หรือโหลด jsPDF ไม่ได้');return}
  $('mPdf').disabled=true;
  try{
    const {jsPDF}=window.jspdf,CW=54,CH=85.6,BL=0,GX=10,GY=10,PW=297,PH=210,COLS=2,ROWS=2,PER=COLS*ROWS;
    const mx=(PW-(COLS*CW*2+(COLS-1)*GX))/2,my=(PH-(ROWS*CH+(ROWS-1)*GY))/2;
    const pdf=new jsPDF({orientation:'landscape',unit:'mm',format:'a4',compress:true});
    await cardApp.withEditor(async()=>{for(let i=0;i<rows.length;i++){
      say('mProg',`กำลังสร้างบัตร ${i+1}/${rows.length}…`);const r=rows[i];await cardApp.applyData(r);
      await new Promise(x=>setTimeout(x,60));
      const fr=await blobToJpeg(await cardApp.capture('front')),bk=await blobToJpeg(await cardApp.capture('back'));
      const k=i%PER;if(i>0&&k===0)pdf.addPage();
      const x0=mx+(k%COLS)*(CW*2+GX),y0=my+Math.floor(k/COLS)*(CH+GY);
      pdf.addImage(fr,'JPEG',x0,y0,CW,CH);pdf.addImage(bk,'JPEG',x0+CW,y0,CW,CH);
      pdf.setDrawColor(0);pdf.setLineWidth(.25);pdf.setLineDashPattern([],0);
      const m=4,o=BL+1.5,xr=x0+CW*2,yb=y0+CH;
      [[x0,y0,-1,-1],[xr,y0,1,-1],[x0,yb,-1,1],[xr,yb,1,1]].forEach(([px,py,dx,dy])=>{
        pdf.line(px+dx*o,py,px+dx*(o+m),py);pdf.line(px,py+dy*o,px,py+dy*(o+m))});
      const xm=x0+CW;pdf.setLineDashPattern([1,1],0);
      pdf.line(xm,y0-o,xm,y0-o-m);pdf.line(xm,yb+o,xm,yb+o+m);pdf.setLineDashPattern([],0);
    }});
    await cardApp.saveBlob(pdf.output('blob'),'team-cards-print.pdf');say('mProg','เสร็จแล้ว ✓ พิมพ์ที่ 100% (Actual size) ตัดตามเครื่องหมายมุม พับตามเส้นประกลาง')}
  catch(e){console.error(e);say('mProg','ไม่สำเร็จ: '+e.message)}
  finally{$('mPdf').disabled=false}
};
/* ---------- Gallery + Pokemon-style viewer ---------- */
const gTpl=(()=>{const mk=id=>{const n=$(id).cloneNode(true);n.removeAttribute('style');n.removeAttribute('id');
  n.querySelectorAll('[id]').forEach(e=>{if(e.id==='m'||e.id==='s')return;e.setAttribute('data-k',e.id);e.removeAttribute('id')});
  n.querySelectorAll('[data-k=bar],[data-k=qr]').forEach(e=>e.innerHTML='');return n.outerHTML};
  return{f:mk('front'),b:mk('back')}})();
let rowsG=[],galDirty=true,galBusy=false,gN=0;
function gCard(html,r,side){
  const n=++gN,w=document.createElement('div');
  w.innerHTML=html.replace(/\bid="(m|s)"/g,'id="$1g'+n+'"').replace(/url\(#(m|s)\)/g,'url(#$1g'+n+')');
  const c=w.firstElementChild,k=q=>c.querySelector('[data-k='+q+']'),set=(q,t)=>{const e=k(q);if(e)e.textContent=t};
  const name=up((r.name||'').trim())||'NAME',pos=up((r.pos||'').trim())||'POSITION',id=(r.eid||'').trim()||'0000';
  const l1=up(r.l1||''),l2=up(r.l2||''),l3=up(r.l3||'');
  if(side==='f'){
    set('vName',name);set('vPos',pos);set('vNo','NO. '+id);set('t1',l1);set('t2',l2);set('t3',l3);
    k('photo').src=r.photo||DEFPHOTO;
    const bar=k('bar');try{JsBarcode(bar,id,{format:'CODE128',displayValue:false,margin:0,width:2,height:42,lineColor:'#d8dce0',background:'transparent'});
      bar.setAttribute('width',468);bar.setAttribute('height',42);bar.setAttribute('preserveAspectRatio','none');bar.removeAttribute('style');bar.style.cssText='position:absolute;left:36px;top:788px'}catch(e){}
  }else{
    set('b1',l1);set('b2',l2);set('bNo','NO. '+id);
    if(typeof QRCode!=='undefined'){const q=k('qr');q.innerHTML='';new QRCode(q,{text:(r.qrx||'').trim()||id,width:94,height:94,colorDark:'#000',colorLight:'#fff',correctLevel:QRCode.CorrectLevel.M})}
  }
  return c;
}
function gfit(el,max,boxW,s){el.style.fontSize=max+'px';const r=document.createRange();r.selectNodeContents(el);
  const nw=r.getBoundingClientRect().width/(s||1);if(nw>boxW)el.style.fontSize=Math.max(24,max*boxW/nw)+'px'}
function gFit(c,side){
  if(!c||!c.offsetWidth)return;const k=q=>c.querySelector('[data-k='+q+']'),s=parseFloat(c.style.getPropertyValue('--gs'))||1;
  if(side==='f'){gfit(k('vName'),70,468,s);gfit(k('t1'),44,350,s);k('t2').style.fontSize=k('t1').style.fontSize}
  else{gfit(k('b1'),50,340,s);k('b2').style.fontSize=k('b1').style.fontSize}
}
function renderGal(){
  const g=$('galGrid');g.innerHTML='';
  $('gal').classList.toggle('hidden',!rowsG.length);
  rowsG.forEach((r,i)=>{const b=document.createElement('button');b.type='button';b.className='gc';b.dataset.i=i;
    b.setAttribute('aria-label','ดูการ์ดของ '+(r.name||''));const box=document.createElement('div');box.className='gcw';
    box.appendChild(gCard(gTpl.f,r,'f'));b.appendChild(box);g.appendChild(b)});
  layoutGal();
}
function layoutGal(){
  const g=$('galGrid'),cell=g.querySelector('.gcw');if(!cell||!cell.clientWidth)return;
  const s=cell.clientWidth/540;
  g.querySelectorAll('.card').forEach(c=>{c.style.setProperty('--gs',s);gFit(c,'f')});
}
if(window.ResizeObserver){let t;new ResizeObserver(()=>{cancelAnimationFrame(t);t=requestAnimationFrame(layoutGal)}).observe($('galGrid'))}
(document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(layoutGal);
async function loadGallery(){
  if(!db||galBusy)return;galBusy=true;
  try{const s=await fb.getDocs(fb.query(fb.collection(db,'cards'),fb.where('approved','==',true),fb.orderBy('createdAt','desc'),fb.limit(48)));
    rowsG=s.docs.map(x=>({id:x.id,...x.data()})).filter(r=>r.photo);
    galDirty=false;renderGal()}
  catch(e){console.warn('gallery:',e.code||e.message);$('gal').classList.add('hidden')}
  finally{galBusy=false}
}
window.addEventListener('hashchange',()=>{if(location.hash==='#create'||location.hash==='#manager')return;
  if(galDirty)loadGallery();else requestAnimationFrame(layoutGal)});
/* viewer */
const pk={ov:$('pkOv'),st:$('pkStage'),fl:$('pkFlip'),gy:-1e9,i:0,flipped:false,hov:false,raf:0,t0:0,down:null};
const reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
function pkScale(){const mob=innerWidth<=600,hMax=innerHeight*(mob?.62:.72);return Math.min(Math.min(innerWidth*(mob?.86:.84),440),hMax*540/856)/540}
function pkFx(x,y){x=Math.max(-.1,Math.min(1.1,x));y=Math.max(-.1,Math.min(1.1,y));const st=pk.st.style;
  st.setProperty('--mx',(x*100)+'%');st.setProperty('--my',(y*100)+'%');
  st.setProperty('--rx',((.5-y)*26)+'deg');st.setProperty('--ry',((x-.5)*30)+'deg');
  st.setProperty('--o',Math.min(1,Math.hypot(x-.5,y-.5)*1.6))}
function pkFlip(to){pk.flipped=to===undefined?!pk.flipped:to;pk.st.style.setProperty('--fl',pk.flipped?'180deg':'0deg')}
function pkBuild(){
  const r=rowsG[pk.i],s=pkScale(),st=pk.st;
  try{history.replaceState(null,'',location.pathname+location.search+'#card-'+r.id)}catch(e){}
  st.style.width=540*s+'px';st.style.height=856*s+'px';st.style.setProperty('--s',s);
  [['pkF','f'],['pkB','b']].forEach(([id,side])=>{const f=$(id),old=f.querySelector('.card');if(old)old.remove();
    const c=gCard(side==='f'?gTpl.f:gTpl.b,r,side);c.style.setProperty('--gs',s);f.insertBefore(c,f.firstChild);gFit(c,side)});
  $('pkCap').innerHTML=esc(r.name||'')+'<small>'+esc(r.pos||'')+' · NO. '+esc(r.eid||'')+' &nbsp;·&nbsp; '+(pk.i+1)+' / '+rowsG.length+'</small>';
}
function pkLoop(t){
  if(pk.ov.classList.contains('hidden'))return;
  if(!pk.hov&&!reduce&&t-pk.gy>700){const k=(t-pk.t0)/1000;pkFx(.5+.3*Math.sin(k*1.2),.5+.24*Math.cos(k*.95))}
  pk.raf=requestAnimationFrame(pkLoop)}
function pkGyro(){
  try{const D=window.DeviceOrientationEvent;if(D&&typeof D.requestPermission==='function'&&!pk.gAsked){pk.gAsked=true;D.requestPermission().catch(()=>{})}}catch(e){}}
window.addEventListener('deviceorientation',e=>{
  if(pk.ov.classList.contains('hidden')||pk.down||e.gamma==null||e.beta==null)return;
  pk.gy=performance.now();pkFx(.5+Math.max(-30,Math.min(30,e.gamma))/60,.5+Math.max(-30,Math.min(30,e.beta-50))/60)});
function pkOpen(i){
  pkGyro();
  pk.i=(i+rowsG.length)%rowsG.length;pk.ov.classList.remove('hidden');document.body.style.overflow='hidden';
  pk.fl.style.transition='none';pkFlip(false);void pk.fl.offsetWidth;pk.fl.style.transition='';
  pkBuild();pk.st.classList.remove('pop');void pk.st.offsetWidth;pk.st.classList.add('pop');
  pk.t0=performance.now();cancelAnimationFrame(pk.raf);pk.raf=requestAnimationFrame(pkLoop);$('pkX').focus({preventScroll:true})}
function pkClose(){
  pk.ov.classList.add('hidden');document.body.style.overflow='';cancelAnimationFrame(pk.raf);
  try{if(/^#card-/.test(location.hash))history.replaceState(null,'',location.pathname+location.search)}catch(e){}}
function pkGo(d){pk.i=(pk.i+d+rowsG.length)%rowsG.length;pkFlip(false);pkBuild();pk.st.classList.remove('pop');void pk.st.offsetWidth;pk.st.classList.add('pop')}
$('galGrid').addEventListener('click',e=>{const b=e.target.closest('.gc');if(b)pkOpen(+b.dataset.i)});
$('pkX').onclick=pkClose;$('pkPrev').onclick=e=>{e.stopPropagation();pkGo(-1)};$('pkNext').onclick=e=>{e.stopPropagation();pkGo(1)};
pk.ov.addEventListener('pointerdown',e=>{if(e.target===pk.ov||e.target.closest('#pkStage')){pk.hov=true;pk.down={x:e.clientX,y:e.clientY,t:performance.now(),onCard:!!e.target.closest('#pkStage')};}});
pk.ov.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch'&&!pk.down)return;
  pk.hov=true;const r=pk.st.getBoundingClientRect();pkFx((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)});
pk.ov.addEventListener('pointerup',e=>{const d=pk.down;pk.down=null;
  if(d&&d.onCard&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<8&&performance.now()-d.t<500)pkFlip();
  else if(d&&!d.onCard&&e.target===pk.ov&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<8)pkClose();
  if(e.pointerType==='touch')pk.hov=false});
pk.ov.addEventListener('pointercancel',()=>{pk.down=null;pk.hov=false});
pk.ov.addEventListener('pointerleave',()=>{pk.hov=false});
document.addEventListener('keydown',e=>{if(pk.ov.classList.contains('hidden'))return;
  if(e.key==='Escape')pkClose();else if(e.key==='ArrowLeft')pkGo(-1);else if(e.key==='ArrowRight')pkGo(1);
  else if((e.key===' '||e.key==='Enter')&&document.activeElement===document.body)pkFlip()});
window.addEventListener('resize',()=>{if(!pk.ov.classList.contains('hidden'))pkBuild()});

/* ---------- เปิดการ์ดจากลิงก์ #card-<id> ---------- */
async function openFromHash(){
  const m=/^#card-(.+)$/.exec(location.hash);if(!m)return;
  let i=rowsG.findIndex(r=>r.id===m[1]);
  if(i<0){
    try{const s=await fb.getDoc(fb.doc(db,'cards',m[1]));
      if(s.exists()&&s.data().approved&&s.data().photo){rowsG.push({id:s.id,...s.data()});i=rowsG.length-1}}catch(e){}
  }
  if(i>=0)pkOpen(i);
}
/* ---------- ปุ่มใน viewer: โหลด / แชร์ / คัดลอกลิงก์ ---------- */
const pkRow=()=>rowsG[pk.i];
const pkFile=s=>`${(pkRow().eid||'card').replace(/[^\w-]+/g,'_')}-${s}.png`;
const pkBlob=side=>{const r=pkRow();return cardApp.withEditor(async()=>{await cardApp.applyData(r);return cardApp.capture(side)})};
$('pkDl').onclick=async()=>{
  const b=$('pkDl');b.disabled=true;
  try{await cardApp.saveBlob(await pkBlob('front'),pkFile('front'));await cardApp.saveBlob(await pkBlob('back'),pkFile('back'))}
  catch(e){console.error(e);alert('โหลดไม่สำเร็จ: '+(e.message||e))}
  finally{b.disabled=false}
};
$('pkShare').onclick=async()=>{
  const b=$('pkShare'),r=pkRow(),url=location.href;b.disabled=true;
  try{
    if(!navigator.share){await copyText(url);b.textContent='คัดลอกลิงก์แล้ว ✓';setTimeout(()=>b.textContent='↗ แชร์',1800);return}
    const data={title:r.name,text:`${r.name} · ${r.pos}`,url};
    try{const f=new File([await pkBlob('front')],pkFile('front'),{type:'image/png'});
      if(navigator.canShare&&navigator.canShare({files:[f]}))data.files=[f]}catch(_){}
    await navigator.share(data);
  }catch(e){if(e.name!=='AbortError')console.error(e)}
  finally{b.disabled=false}
};
$('pkLink').onclick=async()=>{
  const b=$('pkLink'),ok=await copyText(location.href);
  b.textContent=ok?'คัดลอกแล้ว ✓':'คัดลอกไม่สำเร็จ';setTimeout(()=>b.textContent='🔗 คัดลอกลิงก์',1800);
};
init();
