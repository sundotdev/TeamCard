const $=id=>document.getElementById(id);
const up=s=>s.toUpperCase();
function fit(el,max,boxW){el.style.fontSize=max+'px';
  const r=document.createRange();r.selectNodeContents(el);const nw=r.getBoundingClientRect().width/ (parseFloat(getComputedStyle(el.closest('.card')).getPropertyValue('--s'))||1);
  if(nw>boxW)el.style.fontSize=Math.max(24,max*boxW/nw)+'px'}
function update(){
  const name=up($('name').value.trim())||'NAME', pos=up($('pos').value.trim())||'POSITION', id=$('eid').value.trim()||'0000';
  $('vName').textContent=name; fit($('vName'),70,468);
  $('vPos').textContent=pos; $('vNo').textContent='NO. '+id; $('bNo').textContent='NO. '+id;
  $('t1').textContent=up($('l1').value); $('t2').textContent=up($('l2').value); $('t3').textContent=up($('l3').value);
  fit($('t1'),44,350);$('b1').textContent=$('t1').textContent;$('b2').textContent=$('t2').textContent;fit($('b1'),50,340);$('b2').style.fontSize=$('b1').style.fontSize; $('t2').style.fontSize=$('t1').style.fontSize;
  try{JsBarcode('#bar',id,{format:'CODE128',displayValue:false,margin:0,width:2,height:42,lineColor:'#d8dce0',background:'transparent'});
    const b=$('bar');b.setAttribute('width',468);b.setAttribute('height',42);b.setAttribute('preserveAspectRatio','none');b.removeAttribute('style');b.style.cssText='position:absolute;left:36px;top:788px'}catch(e){}
  const q=$('qr');q.innerHTML='';if(typeof QRCode==='undefined')return;
  new QRCode(q,{text:$('qrx').value.trim()||id,width:94,height:94,colorDark:'#000',colorLight:'#fff',correctLevel:QRCode.CorrectLevel.M});
}
['name','pos','eid','qrx','l1','l2','l3'].forEach(i=>$(i).addEventListener('input',update));
const S={photo:null},DEFPHOTO=$('photo').src;

const render=()=>{$('photo').src=S.photo||DEFPHOTO};

// ครอปรูปให้ตรงกรอบ (จัดชิดบน เหมือน object-fit:cover) ตั้งแต่ตอนอัพโหลด เพื่อให้ PNG ตรงกับหน้าเว็บ
function readCover(file,W,H,q){return new Promise((res,rej)=>{const r=new FileReader();r.onerror=rej;r.onload=()=>{const im=new Image();im.onerror=rej;im.onload=()=>{
  const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.fillStyle='#0a0c0d';x.fillRect(0,0,W,H);
  const k=Math.max(W/im.width,H/im.height),dw=im.width*k,dh=im.height*k;
  x.imageSmoothingQuality='high';x.drawImage(im,(W-dw)/2,0,dw,dh);res(c.toDataURL('image/jpeg',q))};im.src=r.result};r.readAsDataURL(file)})}
async function setPhotoFromFile(f){S.photo=await readCover(f,420,552,.92);render()}

function setPhoto(d){S.photo=d||null;return render()}
function getData(){return{name:$('name').value.trim(),pos:$('pos').value.trim(),eid:$('eid').value.trim(),qrx:$('qrx').value.trim(),l1:$('l1').value,l2:$('l2').value,l3:$('l3').value,photo:S.photo}}
async function applyData(d){['name','pos','eid','qrx','l1','l2','l3'].forEach(k=>$(k).value=d[k]||'');update();await setPhoto(d.photo)}
// ---- ChatGPT prompt helper ----
const AI_PROMPT="MASTER PROMPT: MERCEDES-AMG PETRONAS F1 DRIVER PORTRAIT\nLOCKED OUTFIT & BACKGROUND DESIGN — STRICT VISUAL CONSISTENCY\n\nTASK:\nEdit the user's uploaded original photograph (attached to this message) into a premium, photorealistic Mercedes-AMG PETRONAS Formula One driver promotional portrait.\nThis is an IMAGE EDITING task, NOT a new-person generation task.\nThe final result must follow the exact visual direction, racing suit design, composition, lighting, and background specifications described below.\n\n1. STRICT ORIGINAL FACE IDENTITY PRESERVATION\nUse the uploaded photograph as the absolute identity reference.\nPreserve the original person's:\n- Exact facial geometry and proportions.\n- Eye shape, eye spacing, eyebrows, and eyelids.\n- Nose shape and proportions.\n- Lips, mouth, and smile.\n- Jawline, chin, and cheekbones.\n- Original skin tone and natural skin texture.\n- Hairstyle, hairline, and hair color.\n- Distinctive facial characteristics.\nDo NOT beautify, reshape, regenerate, stylize, or replace the face.\nThe final portrait must clearly depict the same person from the uploaded photograph.\n\n2. LOCKED MERCEDES-AMG PETRONAS RACING SUIT\nThe racing suit MUST follow one consistent design.\nMain design specifications:\n- Main fabric: Deep matte black.\n- Secondary color: PETRONAS turquoise (#00A19B).\n- Supporting colors: White and subtle metallic silver.\n- Material: Premium fire-resistant Formula One racing fabric.\n- Realistic stitching, seams, padded construction, and fabric texture.\n- Professional fitted motorsport racing suit.\nShoulder design:\n- Symmetrical turquoise shoulder stripes.\n- White PETRONAS lettering positioned along both shoulders.\n- Identical left and right shoulder design.\nCollar design:\n- High black racing collar.\n- Turquoise trim along the collar edges.\n- Small green Monster Energy-style claw emblem centered on the front collar.\nChest design:\n- Silver Mercedes three-pointed star emblem on the wearer's right chest.\n- PETRONAS turquoise emblem with white PETRONAS lettering on the wearer's left chest.\n- Large white PETRONAS wordmark across the center chest.\n- Consistent chest panel construction.\nSleeves:\n- Deep black sleeves.\n- Turquoise detailing.\n- Small white team branding.\n- Consistent sponsor placement.\nFront construction:\n- Central black zipper.\n- Structured racing suit panels.\n- Realistic professional motorsport tailoring.\nDo not redesign the racing suit. Do not change its color distribution. Do not randomly move, resize, remove, or replace its primary branding. Do not add unrelated sponsor logos.\n\n3. LOCKED BACKGROUND — MERCEDES F1 TEAM STUDIO\nThe background MUST reproduce the following visual identity:\n- Dark charcoal-black studio background.\n- Deep black and dark teal gradient.\n- Large diagonal PETRONAS turquoise graphic stripes on the LEFT side.\n- Large metallic silver Mercedes three-pointed star in the UPPER RIGHT area.\n- Below the Mercedes emblem, display: AMG in metallic silver; PETRONAS in turquoise; FORMULA ONE TEAM in white/light silver.\n- Clean professional motorsport promotional studio atmosphere.\n- Premium corporate racing-team visual identity.\nThe Mercedes emblem and team branding must remain on the right side of the composition.\nDo not use: race tracks, pit lanes, garages, city backgrounds, bright blue backgrounds, random gradients, unrelated racing teams, generic photography studio backgrounds.\n\n4. LOCKED CAMERA COMPOSITION\n- Vertical portrait orientation, 4:5 aspect ratio.\n- Front-facing camera.\n- Person positioned exactly in the center.\n- Straight-on upper-body portrait.\n- Head, shoulders, chest, and upper torso visible.\n- Face looking directly into the camera.\n- Natural neutral expression with a subtle confident smile.\n- Both shoulders visible.\n- Racing suit clearly visible.\n- Mercedes branding visible on the right side behind the person.\n- Professional symmetrical composition.\nCamera perspective: professional 85mm portrait photography, natural facial proportions, no wide-angle distortion, sharp facial details.\n\n5. LOCKED LIGHTING AND IMAGE QUALITY\n- Premium professional studio lighting.\n- Soft frontal key light illuminating the face.\n- Subtle side lighting defining the racing suit.\n- Natural skin highlights.\n- Controlled shadows.\n- Rich black fabric details.\n- Accurate PETRONAS turquoise color.\n- High dynamic range.\n- Photorealistic skin texture.\n- Ultra-detailed racing fabric.\n- Premium motorsport advertising photography.\n- Sharp focus.\n- 4K-quality visual appearance.\n\n6. STRICT VISUAL CONSISTENCY RULES\nEvery generated portrait must maintain the same visual identity:\n1. Same black Mercedes-AMG PETRONAS racing suit design.\n2. Same turquoise shoulder stripes.\n3. Same collar design and trim.\n4. Same Mercedes and PETRONAS chest branding.\n5. Same large PETRONAS chest wordmark.\n6. Same dark charcoal and teal background.\n7. Same diagonal turquoise graphics on the left.\n8. Same Mercedes emblem and AMG PETRONAS branding on the right.\n9. Same frontal studio lighting.\n10. Same centered professional driver portrait composition.\nONLY the original person's identity may differ according to the uploaded photograph.\nDo not interpret these specifications creatively. Do not introduce alternative designs. Do not substitute another F1 team. Do not change the background concept.\n\n7. NEGATIVE PROMPT\nAvoid: different facial identity; AI-generated replacement face; altered facial proportions; different hairstyle; cartoon or anime appearance; illustration or painting; plastic-looking skin; incorrect racing suit colors; red, blue, or other team-colored suits; asymmetric shoulder accents; missing Mercedes emblem; missing PETRONAS branding; random sponsor logos; incorrect background layout; racing helmet covering the face; full-body composition; side-facing portrait; excessive cinematic effects; blurry facial details; distorted hands or anatomy.\n\n8. FINAL OUTPUT REQUIREMENT\nGenerate ONE premium, photorealistic Mercedes-AMG PETRONAS Formula One driver portrait.\nThe output should look like an official Mercedes F1 driver promotional photograph, captured in the same studio, wearing the same racing suit, against the same branded background.\nFINAL PRIORITY: FACE IDENTITY PRESERVATION > LOCKED RACING SUIT DESIGN > LOCKED BACKGROUND > CAMERA COMPOSITION > LIGHTING.\nThe uploaded photograph determines WHO the person is. This master prompt determines HOW the final photograph must look.";
async function copyText(t){try{await navigator.clipboard.writeText(t);return true}catch(e){const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch(_){}a.remove();return ok}}
$('aiCopy').onclick=async()=>{$('aiMsg').textContent=(await copyText(AI_PROMPT))?'คัดลอก Prompt แล้ว ✓ ไปวางใน ChatGPT ได้เลย':'คัดลอกไม่สำเร็จ ลองใหม่อีกครั้ง'};
$('aiOpen').onclick=async()=>{await copyText(AI_PROMPT);window.open('https://chatgpt.com/','_blank','noopener');$('aiMsg').textContent='คัดลอก Prompt และเปิด ChatGPT แล้ว — แนบรูป แล้ววางข้อความ'};
$('pick').onclick=()=>$('file').click();
$('file').onchange=async e=>{const f=e.target.files[0];if(f)await setPhotoFromFile(f)};

function scale(){
  const st=$('stage'),W=(st&&st.clientWidth)||(window.innerWidth-32),gap=24;
  const s2=(W-gap)/2/540;
  const s=Math.max(.3,Math.min(1,s2>=.55?s2:W/540));
  document.documentElement.style.setProperty('--s',s);
  document.querySelectorAll('.card').forEach(c=>c.style.setProperty('--s',s));
  document.querySelectorAll('.wrap').forEach(w=>w.style.setProperty('--s',s));update()}
window.addEventListener('resize',scale);window.addEventListener('orientationchange',()=>setTimeout(scale,250));

async function capture(id){
  const el=$(id),old=el.style.transform;
  document.body.classList.add('exporting');el.classList.add('exporting');el.style.transform='none';el.style.boxShadow='none';
  try{const c=await html2canvas(el,{scale:2,backgroundColor:null,useCORS:true});
    return await new Promise(r=>c.toBlob(r,'image/png'))}
  finally{el.style.transform=old;el.style.boxShadow='';el.classList.remove('exporting');document.body.classList.remove('exporting')}}
async function saveBlob(blob,filename){
  const d=window.claude&&await window.claude.use('downloads');
  if(d)await d.save({filename,data:blob});
  else{const a=document.createElement('a');a.download=filename;a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}}
async function dl(id,name){try{await saveBlob(await capture(id),name+'.png')}catch(e){console.error(e);alert('บันทึกไม่สำเร็จ: '+(e&&e.message||e))}}
// render the editor off-screen so cards can be captured from Manager / viewer
async function withEditor(fn){
  const a=$('appv'),was=a.classList.contains('hidden'),snap=getData();
  if(was){a.classList.remove('hidden');a.classList.add('exp');scale()}
  try{await (document.fonts&&document.fonts.ready);return await fn()}
  finally{await applyData(snap);if(was){a.classList.add('hidden');a.classList.remove('exp')}}}
window.cardApp={getData,applyData,capture,saveBlob,withEditor,scale,update};
window.copyText=copyText;
$('dlF').onclick=()=>dl('front','card-front-'+($('eid').value||'id'));
$('dlB').onclick=()=>dl('back','card-back-'+($('eid').value||'id'));
function route(){const g=location.hash==='#create',m=location.hash==='#manager';
  $('land').classList.toggle('hidden',g||m);$('appv').classList.toggle('hidden',!g);$('mgr').classList.toggle('hidden',!m);
  window.scrollTo(0,0);if(g)scale();if(m)window.dispatchEvent(new Event('mgr-open'))}
$('cta').onclick=()=>{location.hash='create'};$('home').onclick=$('mhome').onclick=e=>{e.preventDefault();location.hash=''};
window.addEventListener('hashchange',route);route();
(document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(scale);
scale();
