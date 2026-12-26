/* ================= TỰ KIỂM TRA & TỰ CẬP NHẬT PHIÊN BẢN =================
   Bản mới nhất nằm trên GitHub: version.json (số phiên bản + ghi chú) và TroLyGiayTo.html.
   - Mỗi lần mở tool (tối đa 1 lần / 6 giờ) tự hỏi GitHub; có bản mới thì hiện thanh báo.
   - "Cập nhật ngay": tải bản sao lưu dữ liệu -> tải bản mới -> ghi đè thẳng file tool
     (Chrome/Edge: chọn file tool 1 lần, lần sau tự ghi) hoặc tải file về để chép đè.
   Dữ liệu nằm trong trình duyệt (localStorage) nên thay file không mất dữ liệu.
   Đổi kho chứa: sửa UPD_REPO / UPD_BRANCH. */

const UPD_REPO='HP-wukoong/TRO_LY_GIAY_TO',UPD_BRANCH='main';
const UPD_RAW=`https://raw.githubusercontent.com/${UPD_REPO}/${UPD_BRANCH}/`;
const UPD_PAGE=`https://github.com/${UPD_REPO}`;
const UPD_EVERY=6*3600e3;
let UPD_NEW=null; // {version,date,notes,file} khi có bản mới

const verCmp=(a,b)=>{const x=String(a).split('.').map(Number),y=String(b).split('.').map(Number);for(let i=0;i<Math.max(x.length,y.length);i++){const d=(x[i]||0)-(y[i]||0);if(d)return d>0?1:-1}return 0};
const updSt=()=>{S.upd=S.upd||{auto:true};return S.upd};

async function updCheck(manual){
  const u=updSt();
  try{
    const r=await fetch(UPD_RAW+'version.json?t='+Date.now(),{cache:'no-store'});
    if(!r.ok)throw new Error('GitHub trả lỗi '+r.status);
    const v=await r.json();u.last=Date.now();u.lastErr='';
    if(v&&v.version&&verCmp(v.version,APP_VER)>0){UPD_NEW=v;u.latest=v.version}else{UPD_NEW=null;u.latest=APP_VER}
    persist();updBanner();
    if(manual)toast(UPD_NEW?`Có phiên bản mới ${UPD_NEW.version}.`:`Bạn đang dùng bản mới nhất (${APP_VER}).`);
  }catch(e){u.last=Date.now();u.lastErr=String(e.message||e);persist();if(manual)toast('Không kiểm tra được bản mới: '+(navigator.onLine?'không kết nối được GitHub.':'máy đang không có mạng.'),'err')}
  if(view==='settings'&&$('#updBox'))$('#updBox').outerHTML=updCardHTML(),updBindCard();
}
function updAuto(){const u=updSt();if(u.auto===false||!navigator.onLine)return;if(u.last&&Date.now()-u.last<UPD_EVERY){if(u.latest&&verCmp(u.latest,APP_VER)>0)updCheck(false);return}setTimeout(()=>updCheck(false),2500)}

function updBanner(){
  let b=$('#updBar');
  if(!UPD_NEW||updSt().hide===UPD_NEW.version){if(b)b.remove();return}
  if(!b){b=document.createElement('div');b.id='updBar';document.body.appendChild(b)}
  b.innerHTML=`<div><b>Có phiên bản mới ${esc(UPD_NEW.version)}</b> <span class="muted">(${esc(UPD_NEW.date||'')}; đang dùng ${APP_VER})</span><div class="small">${esc(UPD_NEW.notes||'')}</div></div><span class="spacer"></span><button class="btn pri sm" id="updGo">${ico('down')}Cập nhật ngay</button><button class="btn ghost sm" id="updLater">Để sau</button>`;
  b.querySelector('#updGo').onclick=updNow;b.querySelector('#updLater').onclick=()=>{updSt().hide=UPD_NEW.version;persist();b.remove()};
}

/* nhớ tay cầm file tool (File System Access) trong IndexedDB để lần sau ghi thẳng */
const updIDB=(mode,fn)=>new Promise((ok,no)=>{const o=indexedDB.open('trolygiayto_upd',1);o.onupgradeneeded=()=>o.result.createObjectStore('h');o.onerror=()=>no(o.error);o.onsuccess=()=>{try{const tx=o.result.transaction('h',mode);const r=fn(tx.objectStore('h'));tx.oncomplete=()=>ok(r&&r.result);tx.onerror=()=>no(tx.error)}catch(e){no(e)}}});
const updGetH=()=>updIDB('readonly',s=>s.get('tool')).catch(()=>null);
const updSetH=h=>updIDB('readwrite',s=>s.put(h,'tool')).catch(()=>null);
const curFile=()=>{try{return decodeURIComponent(location.pathname.split('/').pop()||'')}catch(e){return ''}};

async function updNow(){
  if(!UPD_NEW){await updCheck(true);if(!UPD_NEW)return}
  const v=UPD_NEW,canWrite=!!window.showSaveFilePicker;
  if(!confirm(`Cập nhật lên phiên bản ${v.version}?\n\n${v.notes||''}\n\n• Tool tải trước 1 file sao lưu dữ liệu cho chắc (dữ liệu vẫn nằm trong trình duyệt, không mất).\n• ${canWrite?`Khi hộp “Lưu” hiện ra: chọn đúng file tool đang dùng (${curFile()||'TroLyGiayTo.html'}) rồi bấm Lưu → Có/Thay thế.`:'Trình duyệt sẽ tải file mới về; chép đè lên file tool cũ.'}`))return;
  if(cur&&cur.dirty&&typeof saveCur==='function'){try{saveCur(true)}catch(e){}}
  backup();
  let html;
  try{const r=await fetch(UPD_RAW+(v.file||'TroLyGiayTo.html')+'?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw new Error('GitHub trả lỗi '+r.status);html=await r.text()}
  catch(e){toast('Không tải được bản mới: '+e.message+'. Thử lại sau hoặc tải ở '+UPD_PAGE,'err');return}
  if(!html.includes(`const APP_VER='${v.version}'`)||!html.includes('</html>')){toast('File tải về không đúng / chưa trọn vẹn. Đã hủy cập nhật, tool cũ vẫn giữ nguyên.','err');return}
  if(canWrite){
    try{
      let h=await updGetH();
      if(h&&h.requestPermission&&(await h.requestPermission({mode:'readwrite'}))!=='granted')h=null;
      if(!h)h=await window.showSaveFilePicker({suggestedName:curFile()||'TroLyGiayTo.html',types:[{description:'Trợ lý Giấy tờ (HTML)',accept:{'text/html':['.html','.htm']}}]});
      const w=await h.createWritable();await w.write(new Blob([html],{type:'text/html'}));await w.close();await updSetH(h);
      updSt().hide='';persist();
      const same=!curFile()||h.name===curFile();
      if(same){toast(`Đã cập nhật lên ${v.version}. Đang mở lại…`);setTimeout(()=>location.reload(),900)}
      else alert(`Đã lưu bản ${v.version} vào file “${h.name}”.\nFile đang mở là “${curFile()}”: hãy đóng tab này và mở file “${h.name}”.`);
      return;
    }catch(e){if(e&&e.name==='AbortError'){toast('Đã hủy cập nhật.');return}console.warn(e)}
  }
  download(new Blob([html],{type:'text/html'}),curFile()||'TroLyGiayTo.html');
  alert(`Đã tải bản ${v.version} về thư mục Tải xuống.\nChép file đó đè lên file tool cũ (${curFile()||'TroLyGiayTo.html'}), rồi mở lại. Dữ liệu vẫn giữ nguyên.`);
}

function updCardHTML(){const u=updSt();const t=u.last?new Date(u.last).toLocaleString('vi-VN'):'chưa kiểm tra';
  return `<section class="card" id="updBox"><div class="hd"><h2>Cập nhật phần mềm</h2><span class="spacer"></span>${UPD_NEW?`<span class="chip warn">Có bản ${esc(UPD_NEW.version)}</span>`:`<span class="muted small">Đang dùng ${APP_VER}</span>`}</div><div class="bd">
   <p class="small" style="margin:0 0 10px">Bản mới được đăng tại <a href="${UPD_PAGE}" target="_blank" rel="noopener">${UPD_PAGE.replace('https://','')}</a>. Kiểm tra lần cuối: ${esc(t)}${u.lastErr?` <span class="muted">(lỗi: ${esc(u.lastErr)})</span>`:''}.</p>
   ${UPD_NEW?`<div class="small" style="background:var(--amber-bg);border-radius:var(--r-sm);padding:8px 10px;margin-bottom:10px"><b>${esc(UPD_NEW.version)}</b> (${esc(UPD_NEW.date||'')}): ${esc(UPD_NEW.notes||'')}</div>`:''}
   <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn" id="updChk">${ico('search')}Kiểm tra bản mới</button>${UPD_NEW?`<button class="btn pri" id="updGo2">${ico('down')}Cập nhật lên ${esc(UPD_NEW.version)}</button>`:''}<label class="small" style="display:flex;gap:6px;align-items:center;margin-left:6px"><input type="checkbox" id="updAuto" ${u.auto!==false?'checked':''}> Tự kiểm tra khi mở tool</label></div></div></section>`}
function updBindCard(){const c=$('#updChk');if(c)c.onclick=()=>{c.disabled=true;c.textContent='Đang kiểm tra…';updCheck(true)};const g=$('#updGo2');if(g)g.onclick=updNow;const a=$('#updAuto');if(a)a.onchange=()=>{updSt().auto=a.checked;persist()}}
