/* ================= DANH SÁCH GPLX TỪ EXCEL (biên bản bàn giao) =================
   Luồng: kéo thả file Excel kết quả đạt -> mỗi sheet là 1 đợt sát hạch
          -> mở danh sách, tích "Đã nhận GPLX" / "Chưa in GPLX" (bôi màu, đẩy lên đầu)
          -> số còn lại = số bàn giao, tự điền vào bảng biên bản (mẫu 1) hoặc ô số lượng (mẫu 2)
          -> xuất danh sách đã chốt ra Excel.
   Dữ liệu lưu trong giấy: d.ds = {dots:[ĐỢT], warn:[cảnh báo lần nạp gần nhất]}
     ĐỢT = {k, sheet, file, ngay:'yyyy-mm-dd', ma, hang, tongFile, cs, rows:[[stt,sbd,ten,ns,cccd,noi,hang,nd]], st:{chỉ số dòng:{s:'n'|'c', t:thời điểm}}}
   Muốn thêm trạng thái mới: thêm vào GX_ST (mã 1 chữ) và CSS .gx-<mã>. */

const GX_ST={n:{l:'Đã nhận GPLX',sh:'Đã nhận',xl:14},c:{l:'Chưa in GPLX',sh:'Chưa in',xl:13}};
const GX_COL={stt:0,sbd:1,ten:2,ns:3,cccd:4,noi:5,hang:6,nd:7};
const GX_COMPANY=['CÔNG TY CP ĐÀO TẠO VÀ DỊCH VỤ','GIAO THÔNG VẬN TẢI BÌNH ĐỊNH'];
/* hạng in vào bảng biên bản: “A1m” trong file sát hạch mô tô -> “A1” như các biên bản trước. Sửa ở đây nếu cần. */
const gxHangBB=h=>String(h||'').trim().replace(/^(A1|A)m$/i,'$1');

const gxHas=d=>!!(d&&d.ds&&(d.ds.dots||[]).length);
function gxCount(dot){let n=0,c=0;for(const i in dot.st||{}){const s=dot.st[i]&&dot.st[i].s;if(s==='n')n++;else if(s==='c')c++}const tong=dot.rows.length;return {tong,n,c,bg:tong-n-c}}
function gxTotal(d){const T={tong:0,n:0,c:0,bg:0};(d.ds&&d.ds.dots||[]).forEach(o=>{const x=gxCount(o);for(const k in T)T[k]+=x[k]});return T}
const gxNgay=o=>o.ngay?dmy(o.ngay):(o.sheet||'?');

/* ---------- đọc 1 sheet kết quả ---------- */
function gxCellText(v){if(v==null)return '';if(typeof v==='number')return String(v);return String(v).replace(/\s+/g,' ').trim()}
function gxDate(v){ // -> yyyy-mm-dd
  if(typeof v==='number'&&v>20000&&v<80000){const t=new Date(Date.UTC(1899,11,30)+v*864e5);return t.getUTCFullYear()+'-'+pad(t.getUTCMonth()+1)+'-'+pad(t.getUTCDate())}
  const m=String(v||'').match(/(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})/);return m?m[3]+'-'+pad(m[2])+'-'+pad(m[1]):''}
function gxParseSheet(sh,file){
  const R=sh.rows,K=v=>key(gxCellText(v));
  let hr=-1;for(let i=0;i<Math.min(R.length,40);i++){if((R[i]||[]).some(v=>/^ho (va )?ten/.test(K(v)))){hr=i;break}}
  if(hr<0)return {skip:`Sheet “${sh.name}”: không thấy cột “Họ và tên”, bỏ qua.`};
  const H=R[hr]||[],H2=R[hr+1]||[],col={};
  const pats={stt:/^stt$/,sbd:/^(sbd|so bao danh)/,ten:/^ho (va )?ten/,ns:/^ngay sinh/,cccd:/(so dinh danh|cccd|can cuoc|cmnd)/,noi:/(noi cu tru|dia chi|thuong tru)/,hang:/^hang/,nd:/^noi dung/,cs:/co so dao tao/,gc:/^ghi chu/};
  H.forEach((v,ci)=>{const k=K(v);for(const p in pats)if(col[p]==null&&pats[p].test(k))col[p]=ci;if(k==='ket qua')col.kq=ci});
  if(col.kq==null)H2.forEach((v,ci)=>{if(K(v)==='ket qua')col.kq=ci});
  // thông tin đợt ở phía trên tiêu đề bảng
  const meta={};const next=(row,ci)=>{for(let j=ci+1;j<row.length;j++){const t=gxCellText(row[j]);if(t)return row[j]}return ''};
  for(let i=0;i<hr;i++){const row=R[i]||[];row.forEach((v,ci)=>{const k=K(v);
    if(/^ngay (sh|sat hach)/.test(k)&&!meta.ngay){const inl=gxDate(v);meta.ngay=inl||gxDate(next(row,ci))}
    else if(/^ma ky/.test(k)&&!meta.ma){meta.ma=gxCellText(String(v).split(':').slice(1).join(':'))||gxCellText(next(row,ci))}
    else if(/^tong/.test(k)&&meta.tong==null){const n=parseInt(gxCellText(next(row,ci)).replace(/\D/g,''));if(!isNaN(n))meta.tong=n}})}
  const rows=[];let notDat=0;
  for(let i=hr+1;i<R.length;i++){const r=R[i]||[];const g=c=>col[c]==null?'':r[col[c]];const ten=gxCellText(g('ten'));
    if(!ten||/^ho (va )?ten/.test(key(ten)))continue;
    let sbd=gxCellText(g('sbd')),cccd=gxCellText(g('cccd')),stt=gxCellText(g('stt'));
    if(!(sbd||cccd||/^\d+$/.test(stt)))continue;
    if(col.kq!=null){const kq=K(g('kq'));if(kq&&kq!=='dat'){notDat++;continue}}
    if(/^\d{11}$/.test(cccd))cccd='0'+cccd;           // Excel làm mất số 0 đầu
    if(typeof g('sbd')==='number'&&sbd.length<3)sbd=sbd.padStart(3,'0');
    const nsRaw=g('ns');const ns=typeof nsRaw==='number'?dmy(gxDate(nsRaw)):gxCellText(nsRaw);
    rows.push([stt,sbd,ten,ns,cccd,gxCellText(g('noi')),gxCellText(g('hang')),gxCellText(g('nd'))])}
  if(!rows.length)return {skip:`Sheet “${sh.name}”: không có dòng thí sinh nào, bỏ qua.`};
  const cnt={};rows.forEach(r=>{const h=r[GX_COL.hang];if(h)cnt[h]=(cnt[h]||0)+1});const hang=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0]||'';
  const cs=col.cs!=null?gxCellText((R[hr+2]||[])[col.cs]):'';
  const dot={k:meta.ma||((meta.ngay||'')+'|'+sh.name),sheet:sh.name,file,ngay:meta.ngay||'',ma:meta.ma||'',hang,tongFile:meta.tong??null,cs,rows,st:{}};
  const warn=[];const L=`Đợt ${gxNgay(dot)}`;
  if(!meta.ngay)warn.push(`${L} (sheet “${sh.name}”): không đọc được ngày sát hạch.`);
  if(meta.tong!=null&&meta.tong!==rows.length+notDat)warn.push(`${L}: file ghi Tổng ${meta.tong} nhưng đọc được ${rows.length+notDat} dòng. Kiểm tra lại file.`);
  if(notDat)warn.push(`${L}: bỏ qua ${notDat} người có kết quả khác “Đạt”.`);
  return {dot,warn};
}

/* ---------- nạp file ---------- */
async function gxImport(files){
  if(!cur||cur.type!=='bg')return;
  files=[...files].filter(f=>/\.(xlsx|xlsm)$/i.test(f.name)||/\.xls$/i.test(f.name));
  if(!files.length){toast('Hãy chọn file Excel .xlsx','err');return}
  const d=cur.d;d.ds=d.ds||{dots:[]};d.ds.dots=d.ds.dots||[];
  const warn=[],added=[];
  for(const f of files){
    if(/\.xls$/i.test(f.name)){warn.push(`“${f.name}” là Excel đời cũ (.xls). Mở bằng Excel, chọn Lưu thành .xlsx rồi kéo thả lại.`);continue}
    let sheets;try{sheets=await xlsxRead(await f.arrayBuffer())}catch(e){warn.push(`“${f.name}”: ${e.message}`);continue}
    for(const sh of sheets){const o=gxParseSheet(sh,f.name);if(o.skip){warn.push(o.skip);continue}
      warn.push(...o.warn);const nd=o.dot;
      const old=d.ds.dots.findIndex(x=>x.k===nd.k);
      if(old>=0){ // nạp lại cùng đợt: giữ các dấu tích theo số định danh
        const prev=d.ds.dots[old],map={};prev.rows.forEach((r,i)=>{if(prev.st[i])map[r[GX_COL.cccd]||r[GX_COL.sbd]+r[GX_COL.ten]]=prev.st[i]});
        nd.rows.forEach((r,i)=>{const m=map[r[GX_COL.cccd]||r[GX_COL.sbd]+r[GX_COL.ten]];if(m)nd.st[i]=m});
        d.ds.dots[old]=nd;added.push(`${gxNgay(nd)} (nạp lại, giữ dấu tích)`)}
      else{d.ds.dots.push(nd);added.push(`${gxNgay(nd)}: ${nd.rows.length} người`)}}
  }
  d.ds.dots.sort((a,b)=>(a.ngay||'').localeCompare(b.ngay||''));
  // trùng người giữa các đợt
  const seen={};d.ds.dots.forEach(o=>o.rows.forEach(r=>{const c=r[GX_COL.cccd];if(!c)return;(seen[c]=seen[c]||[]).push(gxNgay(o)+' SBD '+r[GX_COL.sbd])}));
  Object.entries(seen).filter(([c,a])=>a.length>1).slice(0,5).forEach(([c,a])=>warn.push(`Số định danh ${c} có mặt ở nhiều đợt: ${a.join('; ')}.`));
  d.ds.warn=warn;gxSync(d);cur.dirty=true;
  const y=window.scrollY;vEditor($('#main'));window.scrollTo(0,y);
  if(added.length)toast(`Đã nạp ${added.length} đợt: ${added.join(', ')}. Tổng ${fnum(gxTotal(d).tong)} người đạt.`);
  else if(warn.length)toast(warn[0],'err');
}

/* ---------- đồng bộ số lượng vào biên bản ---------- */
function gxSync(d){
  const dots=gxHas(d)?d.ds.dots:[];
  d.rows=(d.rows||[]).filter(w=>!w.dsk||dots.some(o=>o.k===w.dsk));
  if(dots.length){
    const manual=d.rows.filter(w=>!w.dsk&&['ngay_thi','sl','gc'].some(k=>String(w[k]||'').trim()));
    const linked=dots.map(o=>{const w=d.rows.find(x=>x.dsk===o.k)||{dsk:o.k};w.hang=gxHangBB(o.hang)||w.hang||'A1';w.ngay_thi=o.ngay||w.ngay_thi||'';w.sl=String(gxCount(o).bg);return w});
    d.rows=[...linked,...manual];
    if(d.mau==='2')d.sl2=String(gxTotal(d).bg);
  }
}
function gxRules(d,add){
  if(!gxHas(d))return;const T=gxTotal(d);
  (d.ds.warn||[]).forEach((w,i)=>add('gx_warn_'+i,'warn',w));
  if(T.c)add('gx_chuain','info',`Còn ${T.c} GPLX chưa in, không đưa vào bàn giao lần này.`,{l:'Mở danh sách',f:()=>setTimeout(gxOpen,0)});
  if(T.bg<=0)add('gx_zero','err','Danh sách không còn ai để bàn giao (tất cả đã được tích).');
}

/* ---------- ô trong biểu mẫu ---------- */
function gxFieldHTML(d){
  const tip='Kéo thả file Excel kết quả đạt (.xlsx) vào đây, hoặc bấm để chọn file. Mỗi sheet là một đợt sát hạch.';
  if(!gxHas(d))return `<div class="full gxdrop" id="gxDrop" tabindex="0" role="button" aria-label="${tip}">${ico('up')}<div><b>Kéo thả file Excel kết quả đạt vào đây</b><span>hoặc bấm để chọn file (.xlsx). Mỗi sheet là một đợt sát hạch; tool tự đếm và điền số lượng bàn giao.</span></div><input type="file" id="gxFile" accept=".xlsx,.xlsm,.xls" multiple hidden></div>`;
  const T=gxTotal(d);
  return `<div class="full gxcard" id="gxDrop">
   <table class="gxsum"><thead><tr><th>Đợt sát hạch</th><th>Đạt</th><th class="n">Đã nhận</th><th class="c">Chưa in</th><th class="b">Bàn giao</th><th></th></tr></thead><tbody>
   ${d.ds.dots.map((o,i)=>{const x=gxCount(o);return `<tr><td title="${esc((o.ma?'Mã kỳ: '+o.ma+'\n':'')+'Sheet: '+o.sheet+'\nFile: '+o.file)}"><b>${esc(gxNgay(o))}</b><div class="muted small">${esc(((o.ma||'').match(/K\d+/)||[])[0]||o.sheet)}${o.hang?' · '+esc(o.hang):''}</div></td><td>${x.tong}</td><td class="n">${x.n||'–'}</td><td class="c">${x.c||'–'}</td><td class="b"><b>${x.bg}</b></td><td><button type="button" class="btn icon" data-gxdel="${i}" title="Gỡ đợt này" aria-label="Gỡ đợt ${esc(gxNgay(o))}">${ico('x')}</button></td></tr>`}).join('')}
   </tbody>${d.ds.dots.length>1?`<tfoot><tr><td>Tổng</td><td>${T.tong}</td><td class="n">${T.n||'–'}</td><td class="c">${T.c||'–'}</td><td class="b"><b>${T.bg}</b></td><td></td></tr></tfoot>`:''}</table>
   <div class="gxbtns"><button type="button" class="btn pri" id="gxOpen">${ico('check')}Mở danh sách để tích chọn</button><button type="button" class="btn" id="gxExp">${ico('down')}Xuất danh sách bàn giao</button><label class="btn ghost">${ico('plus')}Thêm file<input type="file" id="gxFile" accept=".xlsx,.xlsm,.xls" multiple hidden></label></div>
   <p class="muted small" style="margin:6px 0 0">Số <b>Bàn giao</b> tự điền vào ${d.mau==='2'?'ô “Số GPLX và hồ sơ bàn giao”':'bảng “Các đợt bàn giao” bên dưới'}. Kéo thả thêm file để nạp đợt khác; nạp lại cùng đợt thì giữ nguyên dấu tích.</p></div>`;
}
function gxBind(){
  const z=$('#gxDrop');if(!z)return;
  const f=$('#gxFile');if(f)f.onchange=e=>{gxImport(e.target.files);e.target.value=''};
  if(z.classList.contains('gxdrop')){z.onclick=()=>f.click();z.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();f.click()}}}
  ['dragenter','dragover'].forEach(ev=>z.addEventListener(ev,e=>{e.preventDefault();z.classList.add('over')}));
  ['dragleave','drop'].forEach(ev=>z.addEventListener(ev,()=>z.classList.remove('over')));
  const o=$('#gxOpen');if(o)o.onclick=gxOpen;const x=$('#gxExp');if(x)x.onclick=()=>gxExport(cur.d);
  $$('[data-gxdel]').forEach(b=>b.onclick=()=>{const i=+b.dataset.gxdel,o=cur.d.ds.dots[i];const x=gxCount(o);
    if(!confirm(`Gỡ đợt ${gxNgay(o)} (${o.rows.length} người${x.n+x.c?`, ${x.n+x.c} dấu tích`:''}) khỏi biên bản này?`))return;
    cur.d.ds.dots.splice(i,1);cur.d.ds.warn=[];gxSync(cur.d);cur.dirty=true;const y=window.scrollY;vEditor($('#main'));window.scrollTo(0,y)});
}
// thả file Excel ở bất kỳ đâu trong màn hình biên bản bàn giao
document.addEventListener('dragover',e=>{if(cur&&cur.type==='bg'&&view==='editor'&&[...(e.dataTransfer&&e.dataTransfer.types||[])].includes('Files'))e.preventDefault()});
document.addEventListener('drop',e=>{if(!(cur&&cur.type==='bg'&&view==='editor'))return;const fs=e.dataTransfer&&e.dataTransfer.files;if(fs&&fs.length){e.preventDefault();gxImport(fs)}});

/* ---------- cửa sổ danh sách: tích chọn ---------- */
function gxOpen(){
  const d=cur.d;if(!gxHas(d))return;
  const V={dot:'all',q:'',f:'all',quick:'n'},hist=[];
  const bg=document.createElement('div');bg.className='pdlg-bg';
  bg.innerHTML=`<div class="gxdlg" role="dialog" aria-modal="true" aria-label="Danh sách GPLX">
   <div class="gxhd"><div><h2>Danh sách GPLX bàn giao</h2><div class="muted small">Tích người <b>đã nhận GPLX</b> hoặc <b>chưa in GPLX</b> — dòng được tô màu và đẩy lên đầu. Ai không tích sẽ có trong danh sách bàn giao.</div></div><span class="spacer"></span><div class="gxstat" id="gxStat"></div><button class="btn icon" id="gxX" title="Đóng (Esc)" aria-label="Đóng">${ico('x')}</button></div>
   <div class="gxbar">
    <div class="seg" id="gxDots"></div>
    <div class="gxsearch">${ico('search')}<input id="gxQ" placeholder="Tìm tên, SBD, số định danh… (Enter: tích khi còn 1 người)" autocomplete="off" aria-label="Tìm"></div>
    <label class="gxq">Enter tích là <select id="gxQuick"><option value="n">Đã nhận GPLX</option><option value="c">Chưa in GPLX</option></select></label>
    <div class="seg" id="gxF"><button data-f="all">Tất cả</button><button data-f="bg">Bàn giao</button><button data-f="n">Đã nhận</button><button data-f="c">Chưa in</button></div>
   </div>
   <div class="gxmsg" id="gxMsg" aria-live="polite"></div>
   <div class="gxtbl" id="gxTbl"></div>
   <div class="gxft"><button class="btn" id="gxBulk">Tích hàng loạt (dán danh sách)</button><button class="btn ghost" id="gxUndo" disabled>Hoàn tác</button><button class="btn ghost" id="gxClear">Bỏ tích trong đợt đang xem</button><span class="spacer"></span><button class="btn" id="gxExp2">${ico('down')}Xuất danh sách bàn giao</button><button class="btn pri" id="gxDone">${ico('check')}Xong, điền vào biên bản</button></div>
  </div>`;
  document.body.appendChild(bg);
  const q=s=>bg.querySelector(s),dots=d.ds.dots;
  const msg=(t,cls)=>{const m=q('#gxMsg');m.textContent=t||'';m.className='gxmsg'+(cls?' '+cls:'')};
  const setSt=(di,i,s)=>{const o=dots[di];const prev=o.st[i]||null;hist.push({di,i,prev});if(hist.length>200)hist.shift();if(s)o.st[i]={s,t:Date.now()};else delete o.st[i];q('#gxUndo').disabled=false};
  const label=(o,r)=>`${r[GX_COL.ten]} (SBD ${r[GX_COL.sbd]||'?'}, đợt ${gxNgay(o)})`;
  function items(){
    const k=key(V.q),dg=V.q.replace(/\D/g,'');const out=[];
    dots.forEach((o,di)=>{if(V.dot!=='all'&&V.dot!==o.k)return;o.rows.forEach((r,i)=>{const st=o.st[i];const s=st&&st.s;
      if(V.f==='bg'&&s)return;if((V.f==='n'||V.f==='c')&&s!==V.f)return;
      if(k){const hit=key(r[GX_COL.ten]).includes(k)||(dg&&(String(r[GX_COL.cccd]).includes(dg)||String(r[GX_COL.sbd])===dg.padStart(3,'0')||String(r[GX_COL.sbd])===dg))||String(r[GX_COL.ns]).includes(V.q.trim());if(!hit)return}
      out.push({di,i,r,o,s,t:st?st.t:0})})});
    out.sort((a,b)=>(b.s?1:0)-(a.s?1:0)||(b.t-a.t)||(a.di-b.di)||(a.i-b.i));
    return out}
  function draw(){
    const T=gxTotal(d);
    q('#gxStat').innerHTML=`<span>Đạt <b>${T.tong}</b></span><span class="n">Đã nhận <b>${T.n}</b></span><span class="c">Chưa in <b>${T.c}</b></span><span class="b">Bàn giao <b>${T.bg}</b></span>`;
    q('#gxDots').innerHTML=[`<button data-dot="all" class="${V.dot==='all'?'on':''}">Tất cả đợt</button>`,...dots.map(o=>`<button data-dot="${esc(o.k)}" class="${V.dot===o.k?'on':''}">${esc(gxNgay(o))} <span class="muted">(${o.rows.length})</span></button>`)].join('');
    bg.querySelectorAll('#gxF button').forEach(b=>b.classList.toggle('on',b.dataset.f===V.f));
    const L=items(),multi=dots.length>1&&V.dot==='all';
    q('#gxTbl').innerHTML=L.length?`<table><thead><tr><th class="gxck">Đã nhận<br>GPLX</th><th class="gxck">Chưa in<br>GPLX</th><th>STT</th><th>SBD</th><th>Họ và tên</th><th>Ngày sinh</th><th>Số định danh</th><th>Nơi cư trú</th><th>Nội dung SH</th>${multi?'<th>Đợt</th>':''}</tr></thead><tbody>${L.map(x=>`<tr class="${x.s?'gx-'+x.s:''}" data-di="${x.di}" data-i="${x.i}"><td class="gxck"><input type="checkbox" data-s="n" ${x.s==='n'?'checked':''} aria-label="Đã nhận GPLX: ${esc(x.r[GX_COL.ten])}"></td><td class="gxck"><input type="checkbox" data-s="c" ${x.s==='c'?'checked':''} aria-label="Chưa in GPLX: ${esc(x.r[GX_COL.ten])}"></td><td class="num">${esc(x.r[GX_COL.stt])}</td><td class="num">${esc(x.r[GX_COL.sbd])}</td><td class="nm">${esc(x.r[GX_COL.ten])}${x.s?`<span class="tag">${GX_ST[x.s].sh}</span>`:''}</td><td>${esc(x.r[GX_COL.ns])}</td><td class="num">${esc(x.r[GX_COL.cccd])}</td><td class="addr">${esc(x.r[GX_COL.noi])}</td><td>${esc(x.r[GX_COL.nd])}</td>${multi?`<td>${esc(gxNgay(x.o))}</td>`:''}</tr>`).join('')}</tbody></table>`:`<p class="muted" style="padding:30px;text-align:center">Không có dòng nào khớp.</p>`;
  }
  const changed=()=>{gxSync(d);cur.dirty=true;debRefresh();draw()};
  q('#gxTbl').addEventListener('change',e=>{const c=e.target.closest('input[data-s]');if(!c)return;const tr=c.closest('tr');const di=+tr.dataset.di,i=+tr.dataset.i;
    setSt(di,i,c.checked?c.dataset.s:null);const o=dots[di];msg(c.checked?`Đã tích “${GX_ST[c.dataset.s].l}”: ${label(o,o.rows[i])}`:`Đã bỏ tích: ${label(o,o.rows[i])}`,c.checked?'ok':'');changed()});
  q('#gxDots').onclick=e=>{const b=e.target.closest('[data-dot]');if(b){V.dot=b.dataset.dot;draw()}};
  q('#gxF').onclick=e=>{const b=e.target.closest('[data-f]');if(b){V.f=b.dataset.f;draw()}};
  q('#gxQuick').onchange=e=>V.quick=e.target.value;
  let qT;q('#gxQ').oninput=e=>{V.q=e.target.value;clearTimeout(qT);qT=setTimeout(draw,120)};
  q('#gxQ').onkeydown=e=>{if(e.key!=='Enter')return;e.preventDefault();V.q=e.target.value;const L=items().filter(x=>x.s!==V.quick);
    if(!V.q.trim())return;
    if(L.length===1){const x=L[0];setSt(x.di,x.i,V.quick);msg(`Đã tích “${GX_ST[V.quick].l}”: ${label(x.o,x.r)}`,'ok');V.q='';e.target.value='';changed()}
    else if(!L.length)msg(items().length?'Người này đã được tích rồi.':'Không tìm thấy ai khớp.','err');
    else msg(`Có ${L.length} người khớp — gõ thêm hoặc dùng số định danh để chọn đúng 1 người.`,'err')};
  q('#gxUndo').onclick=()=>{const h=hist.pop();if(!h)return;const o=dots[h.di];if(h.prev)o.st[h.i]=h.prev;else delete o.st[h.i];q('#gxUndo').disabled=!hist.length;msg('Đã hoàn tác: '+label(o,o.rows[h.i]));changed()};
  q('#gxClear').onclick=()=>{const L=dots.map((o,di)=>({o,di})).filter(x=>V.dot==='all'||x.o.k===V.dot);const n=L.reduce((s,x)=>s+Object.keys(x.o.st).length,0);
    if(!n){msg('Không có dấu tích nào để bỏ.');return}if(!confirm(`Bỏ ${n} dấu tích ${V.dot==='all'?'ở tất cả các đợt':'trong đợt đang xem'}?`))return;
    L.forEach(x=>Object.keys(x.o.st).forEach(i=>setSt(x.di,+i,null)));msg(`Đã bỏ ${n} dấu tích. Bấm Hoàn tác nếu nhầm.`);changed()};
  q('#gxBulk').onclick=()=>gxBulk(d,V,setSt,msg,changed);
  q('#gxExp2').onclick=()=>gxExport(d);
  const close=()=>{document.removeEventListener('keydown',kd,true);bg.remove();const y=window.scrollY;vEditor($('#main'));window.scrollTo(0,y)};
  function kd(e){if(e.key==='Escape'&&!document.querySelector('.gxbulk')){e.preventDefault();close()}
    else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&e.target.tagName!=='TEXTAREA'){e.preventDefault();q('#gxUndo').click()}}
  document.addEventListener('keydown',kd,true);q('#gxX').onclick=close;q('#gxDone').onclick=close;
  draw();q('#gxQ').focus();
}
function gxBulk(d,V,setSt,msg,changed){
  const box=document.createElement('div');box.className='pdlg-bg gxbulk';
  box.innerHTML=`<div class="gxbk"><h2>Tích hàng loạt</h2><p class="muted small">Dán danh sách số định danh, SBD hoặc họ tên (mỗi người một dòng, hoặc cách nhau bằng dấu phẩy). Có thể chép thẳng một cột từ Excel.</p>
   <textarea id="bkT" rows="9" placeholder="052182010674&#10;052181013978&#10;…"></textarea>
   <div class="row" style="margin-top:10px;gap:10px"><label>Tích là <select id="bkS"><option value="n">Đã nhận GPLX</option><option value="c">Chưa in GPLX</option></select></label><span class="muted small">Phạm vi: ${V.dot==='all'?'tất cả các đợt':'đợt '+esc(gxNgay(d.ds.dots.find(o=>o.k===V.dot)))}</span><span class="spacer"></span><button class="btn" id="bkC">Hủy</button><button class="btn pri" id="bkG">Tích</button></div></div>`;
  document.body.appendChild(box);const t=box.querySelector('#bkT');t.focus();
  const close=()=>box.remove();box.querySelector('#bkC').onclick=close;box.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close()}});
  box.querySelector('#bkG').onclick=()=>{const s=box.querySelector('#bkS').value;const toks=t.value.split(/[\n,;\t]+/).map(x=>x.trim()).filter(Boolean);
    const dots=d.ds.dots.map((o,di)=>({o,di})).filter(x=>V.dot==='all'||x.o.k===V.dot);let ok=0;const miss=[],amb=[];
    for(const tk of toks){const dg=tk.replace(/\D/g,'');let hits=[];
      if(/^\d{9,12}$/.test(dg)&&dg.length===tk.replace(/\s/g,'').length){const c=dg.length===11?'0'+dg:dg;dots.forEach(x=>x.o.rows.forEach((r,i)=>{if(r[GX_COL.cccd]===c)hits.push([x.di,i])}))}
      else if(/^\d{1,4}$/.test(tk)){dots.forEach(x=>x.o.rows.forEach((r,i)=>{if(r[GX_COL.sbd]===tk||r[GX_COL.sbd]===tk.padStart(3,'0'))hits.push([x.di,i])}))}
      else{const k=key(tk);dots.forEach(x=>x.o.rows.forEach((r,i)=>{if(key(r[GX_COL.ten])===k)hits.push([x.di,i])}))}
      if(hits.length===1){setSt(hits[0][0],hits[0][1],s);ok++}else if(!hits.length)miss.push(tk);else amb.push(tk)}
    close();msg(`Đã tích ${ok} người là “${GX_ST[s].l}”.${miss.length?` Không tìm thấy ${miss.length}: ${miss.slice(0,6).join(', ')}${miss.length>6?'…':''}.`:''}${amb.length?` Trùng nhiều người (chưa tích) ${amb.length}: ${amb.slice(0,6).join(', ')} — dùng số định danh.`:''}`,miss.length||amb.length?'err':'ok');changed()};
}

/* ---------- đọc số thành chữ (cho dòng tổng cộng) ---------- */
function gxDocSo(n){
  n=Math.floor(+n);if(!isFinite(n)||n<0)return '';if(n===0)return 'Không';
  const cs=['không','một','hai','ba','bốn','năm','sáu','bảy','tám','chín'];
  const ba=(x,full)=>{const t=Math.floor(x/100),c=Math.floor(x%100/10),d=x%10;let s=[];
    if(full||t)s.push(cs[t]+' trăm');
    if(c>1){s.push(cs[c]+' mươi');if(d===1)s.push('mốt');else if(d===5)s.push('lăm');else if(d)s.push(cs[d])}
    else if(c===1){s.push('mười');if(d===5)s.push('lăm');else if(d)s.push(cs[d])}
    else if(d){if(full||t)s.push('lẻ');s.push(cs[d])}
    return s.join(' ')};
  const u=['',' nghìn',' triệu',' tỷ'];const parts=[];let i=0;
  while(n>0){parts.unshift({v:n%1000,u:u[i]});n=Math.floor(n/1000);i++}
  const s=parts.map((p,j)=>p.v?ba(p.v,j>0)+p.u:'').filter(Boolean).join(' ').replace(/\s+/g,' ').trim();
  return s.charAt(0).toUpperCase()+s.slice(1);
}

/* ---------- xuất danh sách đã chốt (Excel) ---------- */
async function gxExport(d){
  if(!gxHas(d)){toast('Chưa có danh sách để xuất.','err');return}
  const T=gxTotal(d);if(T.bg<=0){toast('Không còn ai để bàn giao.','err');return}
  const m2=d.mau==='2',ngayBB=dmy(d.ngay_lap)||dmy(todayISO());
  const kem=`(Kèm theo Biên bản bàn giao GPLX${m2?' và hồ sơ gốc':''} ngày ${ngayBB})`;
  const aTen=d.a_ten?titleCase(d.a_ten):'',bTen=m2?(d.b2_ten?titleCase(d.b2_ten):''):(d.b_ten?titleCase(d.b_ten):'');
  const bNhan=m2?(d.b2_dv||''):(d.b_dia_chi||'');
  /* 2 khối trái/phải (tên đơn vị | quốc hiệu, bên giao | bên nhận): trái = cột A..L, phải = cột R..cuối (chỉ số từ 0) */
  const pair=(L,R,a,b)=>{const r=[a];for(let i=1;i<R;i++)r.push(null);r.push(b);return r};
  const head=(ncol,title,sub,sub2,L=Math.floor(ncol/2)-1,R=Math.floor(ncol/2)+1)=>{const last=xlColName(ncol-1);
    const rows=[pair(L,R,{v:GX_COMPANY[0],s:2},{v:'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM',s:2}),pair(L,R,{v:GX_COMPANY[1],s:10},{v:'Độc lập - Tự do - Hạnh phúc',s:10}),[],[{v:title,s:1}],[{v:sub,s:9}],[{v:sub2,s:3}],[]];
    const merges=[1,2].flatMap(r=>[`A${r}:${xlColName(L)}${r}`,`${xlColName(R)}${r}:${last}${r}`]).concat([`A4:${last}4`,`A5:${last}5`,`A6:${last}6`]);
    return {rows,merges,heights:{3:24,5:30},L,R}};
  const sign=(S,ncol,L,R)=>{const last=xlColName(ncol-1),r0=S.rows.length+1;
    S.rows.push([],pair(L,R,{v:'ĐẠI DIỆN BÊN GIAO',s:2},{v:'ĐẠI DIỆN BÊN NHẬN',s:2}),pair(L,R,{v:'(Ký và ghi rõ họ tên)',s:3},{v:'(Ký và ghi rõ họ tên)',s:3}),[],[],[],[],pair(L,R,{v:aTen,s:2},{v:bTen,s:2}));
    [1,2,7].forEach(o=>S.merges.push(`A${r0+o}:${xlColName(L)}${r0+o}`,`${xlColName(R)}${r0+o}:${last}${r0+o}`))};
  const sheets=[];
  // 1) Tổng hợp
  {const H=head(8,'TỔNG HỢP BÀN GIAO GPLX',`Bên nhận: ${bNhan||'…'}`,kem,2,3);
    const S={name:'Tổng hợp',cols:[6,14,30,8,11,11,11,12],rows:H.rows,merges:H.merges,heights:H.heights};
    S.rows.push(['STT','Ngày sát hạch','Mã kỳ sát hạch','Hạng','Tổng số đạt','Đã nhận GPLX','Chưa in GPLX','Bàn giao'].map(v=>({v,s:4})));S.heights[S.rows.length-1]=33;
    d.ds.dots.forEach((o,i)=>{const x=gxCount(o);S.rows.push([{v:i+1,s:12},{v:gxNgay(o),s:6},{v:o.ma||o.sheet,s:5},{v:o.hang,s:6},{v:x.tong,s:12},{v:x.n,s:12},{v:x.c,s:12},{v:x.bg,s:8}])});
    S.rows.push([{v:'TỔNG CỘNG',s:8},{s:8},{s:8},{s:8},{v:T.tong,s:8},{v:T.n,s:8},{v:T.c,s:8},{v:T.bg,s:8}]);S.merges.push(`A${S.rows.length}:D${S.rows.length}`);
    S.rows.push([],[{v:`Tổng số GPLX bàn giao: ${T.bg} (${gxDocSo(T.bg)} GPLX).`,s:7}]);S.merges.push(`A${S.rows.length}:H${S.rows.length}`);
    sign(S,8,H.L,H.R);sheets.push(S)}
  // 2) Mỗi đợt một sheet: người bàn giao
  for(const o of d.ds.dots){const x=gxCount(o);if(!x.bg)continue;
    const H=head(8,'DANH SÁCH BÀN GIAO GPLX',`Kỳ sát hạch ngày ${gxNgay(o)}${o.hang?' - Hạng '+o.hang:''}${o.ma?' - Mã kỳ: '+o.ma:''}`,kem);
    const S={name:'Đợt '+gxNgay(o).replace(/\//g,'-'),cols:[6,7,26,12,15,36,7,14],rows:H.rows,merges:H.merges,heights:H.heights,freeze:8,repeat:[8,8],footer:'&CTrang &P/&N'};
    S.rows.push(['STT','SBD','Họ và tên','Ngày sinh','Số định danh','Nơi cư trú','Hạng','Ghi chú'].map(v=>({v,s:4})));S.heights[7]=30;
    let n=0;o.rows.forEach((r,i)=>{if(o.st[i])return;n++;S.rows.push([{v:n,s:12},{v:r[GX_COL.sbd],s:6},{v:r[GX_COL.ten],s:5},{v:r[GX_COL.ns],s:6},{v:r[GX_COL.cccd],s:6},{v:r[GX_COL.noi],s:5},{v:r[GX_COL.hang],s:6},{v:'',s:5}])});
    S.rows.push([{v:`Tổng cộng: ${n} GPLX (${gxDocSo(n)} GPLX)`,s:11},...Array(7).fill({s:11})]);S.merges.push(`A${S.rows.length}:H${S.rows.length}`);
    sign(S,8,H.L,H.R);sheets.push(S)}
  // 3) Người không bàn giao (đã nhận / chưa in)
  if(T.n+T.c){const H=head(8,'DANH SÁCH KHÔNG BÀN GIAO',`Đã nhận GPLX: ${T.n} - Chưa in GPLX: ${T.c}`,'(Để đối chiếu, không bàn giao lần này)');
    const S={name:'Không bàn giao',cols:[6,12,7,26,12,15,34,15],rows:H.rows,merges:H.merges,heights:H.heights,freeze:8,repeat:[8,8]};
    S.rows.push(['STT','Ngày sát hạch','SBD','Họ và tên','Ngày sinh','Số định danh','Nơi cư trú','Lý do'].map(v=>({v,s:4})));S.heights[7]=30;
    let n=0;for(const code of Object.keys(GX_ST))d.ds.dots.forEach(o=>o.rows.forEach((r,i)=>{if(!(o.st[i]&&o.st[i].s===code))return;n++;
      S.rows.push([{v:n,s:12},{v:gxNgay(o),s:6},{v:r[GX_COL.sbd],s:6},{v:r[GX_COL.ten],s:5},{v:r[GX_COL.ns],s:6},{v:r[GX_COL.cccd],s:6},{v:r[GX_COL.noi],s:5},{v:GX_ST[code].l,s:GX_ST[code].xl}])}));
    sheets.push(S)}
  try{download(await xlsxWrite(sheets),`DanhSachBanGiaoGPLX_${ngayBB.replace(/\//g,'-')}.xlsx`);toast(`Đã xuất danh sách bàn giao: ${T.bg} GPLX, ${sheets.length} sheet.`)}
  catch(e){console.error(e);toast('Lỗi xuất Excel: '+e.message,'err')}
}
