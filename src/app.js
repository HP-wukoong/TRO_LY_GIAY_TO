
const TPL=/*@TEMPLATES@*/;
"use strict";
/* ================= TIỆN ÍCH ================= */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const pad=n=>String(n).padStart(2,'0');
const todayISO=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const pd=s=>{if(!s)return null;const m=String(s).match(/^(\d{4})-(\d{2})-(\d{2})/);return m?new Date(+m[1],m[2]-1,+m[3]):null};
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const dmy=s=>{const d=pd(s);return d?pad(d.getDate())+'/'+pad(d.getMonth()+1)+'/'+d.getFullYear():''};
const dm=s=>{const d=pd(s);return d?pad(d.getDate())+'/'+pad(d.getMonth()+1):''};
const dayDiff=(a,b)=>Math.round((pd(b)-pd(a))/864e5);
const num=v=>{if(v===''||v==null)return NaN;return Number(String(v).replace(/\./g,'').replace(',','.'))};
const fnum=n=>isFinite(n)?n.toLocaleString('vi-VN',{maximumFractionDigits:2}):'';
const fday=n=>{n=Number(n);if(!isFinite(n))return '';return Number.isInteger(n)&&n<10?pad(n):String(n).replace('.',',')};
const noAcc=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D');
const key=s=>noAcc(s).toLowerCase().replace(/\s+/g,' ').trim();
const titleCase=s=>String(s||'').trim().replace(/\s+/g,' ').split(' ').map(w=>w?w[0].toLocaleUpperCase('vi')+w.slice(1).toLocaleLowerCase('vi'):w).join(' ');
const median=a=>{if(!a.length)return NaN;a=[...a].sort((x,y)=>x-y);const m=a.length>>1;return a.length%2?a[m]:(a[m-1]+a[m])/2};
const kmAuto=w=>{const a=num(w.a),b=num(w.b);return isFinite(a)&&isFinite(b)&&b>a?fnum(b-a):''};
const kmVal=w=>w.cm?String(w.c||'').trim():kmAuto(w);
const DOW=['CN','T2','T3','T4','T5','T6','T7'];
function toast(t,cls){let c=document.getElementById('toasts');if(!c){c=document.createElement('div');c.id='toasts';document.body.appendChild(c)}const e=document.createElement('div');e.className='toast '+(cls||'');e.textContent=t;c.appendChild(e);while(c.children.length>3)c.firstChild.remove();setTimeout(()=>e.remove(),3200)}
function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
function hm(dt){const d=new Date(dt);return pad(d.getHours())+':'+pad(d.getMinutes())}
function minutesOf(t){const m=String(t||'').match(/(\d{1,2}):(\d{2})/);return m?+m[1]*60+ +m[2]:NaN}
function durText(min){const h=Math.floor(min/60),m=min%60;return (h?h+' giờ':'')+(h&&m?' ':'')+(m?m+' phút':'')||'0 phút'}

/* ================= DỮ LIỆU ================= */
const LS='trolygiayto_v1';
function defState(){return{v:1,
  settings:{congTy:'Công ty CP Đào tạo và Dịch vụ GTVT Bình Định',diaDanh:'Gia Lai',phepNam:12,lamT7:true,gioVao:'07:00',gioTrua:'11:30',gioChieu:'13:30',gioRa:'17:00',nopTruoc:3,rnMaxThang:4,rnMaxGio:4,nlSaiSo:25,ngayLe:'01/01, 30/04, 01/05, 01/09, 02/09',soNext:1},
  records:[],people:{},vehicles:{},learn:{f:{},dismiss:{},muted:{},keep:{},use:{},acc:0},flags:{},lastBackup:0,draft:null}}
function merge(a,b){for(const k in b){if(b[k]&&typeof b[k]==='object'&&!Array.isArray(b[k])&&a[k]&&typeof a[k]==='object'&&!Array.isArray(a[k]))merge(a[k],b[k]);else a[k]=b[k]}return a}
let S=(()=>{try{const s=JSON.parse(localStorage.getItem(LS)||'null');if(s)return merge(defState(),s)}catch(e){}return defState()})();
let saveFail=false;
function persist(){try{localStorage.setItem(LS,JSON.stringify(S));saveFail=false}catch(e){if(!saveFail)toast('Không ghi được vào bộ nhớ trình duyệt — hãy dùng "Sao lưu ra file" để giữ dữ liệu.','err');saveFail=true}}

/* ================= ĐỊNH NGHĨA MẪU ================= */
const TYPES={
 np:{name:'Nghỉ phép',full:'Đơn xin nghỉ phép + Giấy nghỉ phép',ic:'🏖️',paper:'A4 ngang · 2 trong 1',page:'A4 landscape',
  fields:[
   {k:'ho_ten',l:'Họ và tên',t:'person',req:1,full:1},
   {k:'chuc_vu',l:'Chức vụ',t:'text',learn:1},
   {k:'bo_phan',l:'Bộ phận',t:'text',learn:1},
   {k:'tu_ngay',l:'Từ ngày',t:'date',req:1},
   {k:'den_ngay',l:'Đến (hết) ngày',t:'date',req:1},
   {k:'so_ngay',l:'Số ngày phép',t:'number',step:'0.5'},
   {k:'nam_phep',l:'Tính vào phép năm',t:'number'},
   {k:'ly_do',l:'Lý do nghỉ phép',t:'textarea',learn:1,full:1},
   {k:'noi_nghi',l:'Nơi nghỉ phép',t:'text',learn:1,full:1},
   {k:'ngay_don',l:'Ngày làm đơn',t:'date'},
   {k:'so',l:'Số giấy …/GP-CTGTVT',t:'text'},
   {k:'chung_nhan',l:'Chứng nhận của',t:'text',learn:1,ph:'VD: Trưởng phòng HCNS'},
   {k:'ngay_cap',l:'Ngày cấp giấy (trống = GĐ ghi tay)',t:'date'}]},
 xe:{name:'Sử dụng xe & nhiên liệu',full:'Giấy xin / đề nghị sử dụng xe và cấp nhiên liệu',ic:'🚗',paper:'A4 dọc',page:'A4 portrait',
  fields:[
   {k:'loai',l:'Loại giấy',t:'select',full:1,opts:[['km','Giấy XIN sử dụng xe (theo Km)'],['sh','Giấy ĐỀ NGHỊ sử dụng xe (đi sát hạch)']]},
   {k:'ho_ten',l:'Họ và tên',t:'person',req:1},
   {k:'chuc_vu',l:'Chức vụ',t:'text',learn:1},
   {k:'xe',l:'Xe (biển số)',t:'text',learn:1,req:1,ph:'VD: 77A-123.45'},
   {k:'ngay_don',l:'Ngày làm giấy (chỉ lưu, mẫu không in)',t:'date'},
   {k:'ly_do',l:'Lý do',t:'textarea',learn:1,full:1},
   {k:'tu_ngay',l:'Từ ngày',t:'date',req:1},
   {k:'den_ngay',l:'Đến ngày',t:'date',req:1},
   {k:'rows',l:'Bảng',t:'rows',full:1}]},
 rn:{name:'Ra ngoài giờ làm việc',full:'Giấy xin phép ra ngoài trong giờ làm việc',ic:'🚶',paper:'A4 dọc',page:'A4 portrait',
  fields:[
   {k:'ho_ten',l:'Họ và tên',t:'person',req:1},
   {k:'bo_phan',l:'Bộ phận',t:'text',learn:1},
   {k:'ly_do',l:'Lý do',t:'textarea',learn:1,full:1},
   {k:'ra',l:'Ra ngoài lúc',t:'datetime',req:1,full:1},
   {k:'ve',l:'Trở lại làm việc lúc',t:'datetime',req:1,full:1},
   {k:'tong',l:'Tổng thời gian (tự tính, sửa được)',t:'text',ph:'Xóa trống để tự tính lại'},
   {k:'ngay_don',l:'Ngày làm giấy',t:'date'}]}
};
TYPES.bg={name:'Bàn giao GPLX',full:'Biên bản bàn giao GPLX',ic:'bg',paper:'A4 dọc',page:'A4 portrait',
  fields:[
   {k:'mau',l:'Mẫu biên bản',t:'select',full:1,opts:[['1','Mẫu 1: Bàn giao GPLX (bảng số lượng, có dòng tổng)'],['2','Mẫu 2: Bàn giao GPLX và hồ sơ gốc']]},
   {k:'ngay_lap',l:'Ngày lập biên bản',t:'date',req:1},
   {k:'gio',l:'Giờ bàn giao',t:'time',m:'2'},
   {k:'ky',l:'Kỳ sát hạch (tháng / năm)',t:'month',req:1,m:'2'},
   {k:'tai',l:'Tại (địa điểm bàn giao)',t:'text',learn:1,full:1,m:'2'},
   {k:'a_dv',l:'Đơn vị bàn giao',t:'text',learn:1,full:1,m:'2',sec:'Bên bàn giao'},
   {k:'a_dia_chi',l:'Địa chỉ',t:'text',learn:1,full:1,m:'1'},
   {k:'a_xh',l:'Xưng hô',t:'select',opts:[['Ông','Ông'],['Bà','Bà']],m:'1'},
   {k:'a_ten',l:'Người đại diện',t:'text',learn:1,req:1,reqm:'1'},
   {k:'a_cv',l:'Chức vụ',t:'text',learn:1},
   {k:'a_dt',l:'Điện thoại',t:'text',learn:1,m:'1'},
   {k:'b2_dv',l:'Đơn vị nhận',t:'text',learn:1,full:1,m:'2',sec:'Bên nhận bàn giao'},
   {k:'b2_ten',l:'Người đại diện',t:'text',learn:1,m:'2'},
   {k:'b2_cv',l:'Chức vụ',t:'text',learn:1,m:'2'},
   {k:'b_dia_chi',l:'Địa chỉ',t:'text',learn:1,full:1,m:'1'},
   {k:'b_xh',l:'Xưng hô',t:'select',opts:[['Ông','Ông'],['Bà','Bà']],m:'1'},
   {k:'b_ten',l:'Người đại diện',t:'text',learn:1,req:1,m:'1'},
   {k:'b_cv',l:'Chức vụ',t:'text',learn:1,m:'1'},
   {k:'b_dt',l:'Điện thoại',t:'text',learn:1,m:'1'},
   {k:'ten_chung',l:'Tên',t:'text',learn:1,m:'1'},
   {k:'qc_chung',l:'Quy cách / chủng loại',t:'text',learn:1,m:'1'},
   {k:'dvt_chung',l:'Đơn vị tính',t:'text',learn:1,m:'1'},
   {k:'ds',l:'Danh sách GPLX',t:'bgds',full:1,sec:'Danh sách GPLX (file Excel kết quả đạt)'},
   {k:'rows',l:'Các đợt bàn giao',t:'bgrows',full:1,m:'1'},
   {k:'sl2',l:'Số GPLX và hồ sơ bàn giao',t:'number',req:1,m:'2',sec:'Nội dung bàn giao',ph:'VD: 928'},
   {k:'khong_du',l:'Số hồ sơ không đủ thành phần',t:'number',m:'2',ph:'Để trống: in chấm để ghi tay'}]};
const SAMPLE_BG2={mau:'2',tai:'Số 361 đường Tây Sơn, Phường Quy Nhơn Nam, tỉnh Gia Lai',a_dv:'CÔNG TY CP ĐÀO TẠO VÀ DỊCH VỤ GTVT BÌNH ĐỊNH',a_cv:'nhân viên',b2_dv:'BƯU ĐIỆN TRUNG TÂM TP.QUY NHƠN',b2_ten:'',b2_cv:'Giao dịch viên'};
const fShow=(f,d)=>!f.m||f.m===((d&&d.mau)==='2'?'2':'1');
TYPES.kt={name:'Kiểm tra hồ sơ sát hạch',full:'Biên bản kiểm tra hồ sơ và điều kiện dự thi',ic:'kt',paper:'A4 dọc, kèm danh sách A4 ngang',page:'A4 portrait',
  fields:[
   {k:'gio',l:'Giờ kiểm tra',t:'number'},
   {k:'ngay_kt',l:'Ngày kiểm tra',t:'date',req:1},
   {k:'ngay_sh',l:'Ngày sát hạch',t:'date',req:1},
   {k:'tong_hs',l:'Tổng số hồ sơ đề nghị',t:'number',req:1,ph:'VD: 600'},
   {k:'cb',l:'Cán bộ kiểm tra',t:'ktcb',full:1},
   {k:'nop',l:'Người nộp hồ sơ',t:'ktnop',full:1},
   {k:'khoa',l:'Bảng phân loại',t:'ktkhoa',full:1},
   {k:'hs',l:'Hồ sơ không hợp lệ',t:'kths',full:1}]};
const SAMPLE_KT={gio:'08',cb:[{cap:'Thượng úy',ten:'',cv:'Cán bộ, Phòng PC08'},{cap:'Thiếu tá',ten:'',cv:'Cán bộ, Phòng PC08'}],nop:[{xh:'Ông',ten:'Nguyễn Hồ Hoài Phúc'}],khoa:[{khoa:'A1m-44',hang:'A1'},{khoa:'A1m-44-TL',hang:'A1',tl:true}]};
const HANG10=['A1','A','B1','B','C1','C','D1','D2','D'];
const LYDO=['Không có trong danh sách báo cáo','Chưa đủ thời gian đào tạo','Chưa đủ thâm niên nâng hạng','Chưa đủ hoặc hết hạn tuổi','Sai lệch với CCCD/ căn cước','Giấy chứng nhận sức khỏe không đúng','Giấy phép lái xe hết hạn, không có hồ sơ','Chưa chấp hành xong việc xử lý VPHC về TTATGT'];
const TUOI_MIN={A1:18,A:18,B1:18,B:18,C1:18,C:21,D1:24,D2:24,D:27};
const normH=h=>String(h||'').trim().toUpperCase();
const ktK=d=>(d.khoa||[]).filter(w=>['khoa','sl'].some(k=>String(w[k]||'').trim()));
const ktH=d=>(d.hs||[]).filter(w=>['ten','ns','cccd','ly','khoa'].some(k=>String(w[k]??'').trim()));
const ktHang=(d,w)=>normH(w.hang)||normH((ktK(d).find(k=>key(k.khoa)===key(w.khoa))||{}).hang);
/* Cán bộ / người nộp: hỗ trợ cả dữ liệu cũ (cb1, cb2, nop dạng chữ) */
/* ===== PHIÊN BẢN: tăng mỗi lần thay đổi ===== */
const APP_VER='2.4',APP_DATE='27/12/2026';
const CHANGELOG=[
 ['2.4','27/12/2026','Sửa mẫu giấy: thêm in đậm, in nghiêng, gạch chân, IN HOA cho cả dòng, từng đoạn chữ (Ctrl+B/I/U) và từng ô điền (tên riêng, địa chỉ…). Danh sách bàn giao GPLX xuất Excel theo mẫu DANH SÁCH BÀN GIAO GPLX + HỒ SƠ: TỔNG SỐ là số chốt giao, đã loại người đã nhận và chưa in GPLX.'],
 ['2.3','26/12/2026','Sửa mẫu giấy: bấm ô xanh (chỗ tool tự điền) để đổi chữ in khi để trống, đổi thành chữ cố định hoặc xóa; rê chuột vào dòng để thêm dòng mới hoặc xóa hẳn dòng, số thứ tự mục (1. 2. … / a) b) …) tự đánh lại; có Hoàn tác và Hiện lại dòng đã xóa.'],
 ['2.2','26/12/2026','Bàn giao GPLX: kéo thả file Excel kết quả đạt (mỗi sheet một đợt), tích Đã nhận GPLX / Chưa in GPLX (tô màu, đẩy lên đầu, tìm nhanh, tích hàng loạt, hoàn tác), tự điền số bàn giao vào biên bản, xuất danh sách bàn giao ra Excel. Tự kiểm tra và tự cập nhật phiên bản mới từ GitHub. Mã nguồn tách thành src/ để dễ sửa.'],
 ['2.1','26/12/2026','Biên bản bàn giao GPLX: mẫu 1 thêm dòng TỔNG SỐ tự cộng số lượng; thêm mẫu 2 “Bàn giao GPLX và hồ sơ gốc” (chọn ở ô Mẫu biên bản).'],
 ['2.0','24/12/2026','In nhanh có hộp thiết lập trước khi in: chọn khổ giấy (theo mẫu, A4, A5, A3), hướng dọc hoặc ngang, chỉnh tỉ lệ bằng kéo tay (kéo góc, thanh trượt, lăn chuột) và kéo để dời vị trí; tự nhớ thiết lập riêng cho từng mẫu.'],
 ['1.9','24/12/2026','Giấy xin / đề nghị sử dụng xe và cấp nhiên liệu chuyển sang mẫu mới khổ A4 dọc (theo file mẫu mới của người dùng).'],
 ['1.8','28/11/2026','Thành phần cán bộ: chọn cấp bậc (cấp úy, cấp tá), ô họ tên riêng, chức vụ/đơn vị mặc định “Cán bộ, Phòng PC08”. Sửa lỗi không thêm được người nộp với giấy soạn dở từ bản cũ.'],
 ['1.7','19/10/2026','Kiểm tra hồ sơ: nhập tay tổng đề nghị; hồ sơ không hợp lệ chọn theo khóa và tự trừ; thêm/bớt cán bộ và người nộp, đánh số liền.'],
 ['1.6','19/10/2026','Thêm mẫu Biên bản kiểm tra hồ sơ (A4 dọc + danh sách A4 ngang); tự ngắt trang, in lẫn khổ dọc/ngang.'],
 ['1.5','19/10/2026','Thêm mẫu Biên bản bàn giao GPLX (bảng thêm/bớt dòng, nhắc đợt đã bàn giao).'],
 ['1.4','13/10/2026','In nhanh đọc thẳng file Word mẫu nên khớp bản Word; thêm trang Sửa mẫu giấy.'],
 ['1.3','13/10/2026','Xuất Word giữ nguyên mẫu gốc, chỉ thay các chỗ chấm.'],
 ['1.2','13/10/2026','Mở khóa ô Tổng thời gian và Tổng Km (tự tính, sửa tay được).'],
 ['1.1','08/10/2026','Giao diện mới.'],
 ['1.0','08/10/2026','Bản đầu: nghỉ phép, sử dụng xe, ra ngoài; tự học thói quen, nhắc nhở.']];
const CAP_BAC=['Thiếu úy','Trung úy','Thượng úy','Đại úy','Thiếu tá','Trung tá','Thượng tá','Đại tá'];
const CB_CV_MAC_DINH='Cán bộ, Phòng PC08';
/* tách “Thiếu tá Nguyễn Văn A, Cán bộ, Phòng PC08” thành cấp bậc / họ tên / chức vụ-đơn vị */
function cbParse(v){v=String(v||'').trim().replace(/\s+/g,' ');const m=v.match(/^(thiếu|trung|thượng|đại)\s+(úy|uý|tá)\s+(.*)$/i);let cap='',rest=v;
  if(m){const c=(m[1]+' '+m[2]).toLocaleLowerCase('vi').replace('uý','úy');cap=CAP_BAC.find(x=>x.toLocaleLowerCase('vi')===c)||'';rest=m[3]}
  const k=rest.indexOf(',');return{cap,ten:(k<0?rest:rest.slice(0,k)).trim(),cv:k<0?'':rest.slice(k+1).trim()}}
const cbText=x=>{if(typeof x==='string')return x;if(!x)return '';if(x.cap||x.ten||x.cv!=null&&!x.v){const ten=String(x.ten||'').trim();if(!ten)return '';return `${x.cap?x.cap+' ':''}${titleCase(ten)}${String(x.cv||'').trim()?', '+String(x.cv).trim():''}`}return x.v||''};
const cbObj=x=>{if(x&&typeof x==='object'&&('ten' in x||'cap' in x))return{cap:x.cap||'',ten:x.ten||'',cv:x.cv??CB_CV_MAC_DINH};const o=cbParse(typeof x==='string'?x:(x&&x.v)||'');return{cap:o.cap,ten:o.ten,cv:o.ten?o.cv:CB_CV_MAC_DINH}};
const ktCB=d=>Array.isArray(d.cb)?d.cb.map(cbText):[d.cb1,d.cb2].filter(x=>String(x||'').trim());
const ktNOP=d=>Array.isArray(d.nop)?d.nop.map(x=>typeof x==='string'?{xh:'Ông',ten:x}:x||{}):(d.nop?[{xh:d.nop_xh||'Ông',ten:d.nop}]:[]);
function ktNorm(d){d.cb=(Array.isArray(d.cb)?d.cb:ktCB(d)).map(cbObj);if(!Array.isArray(d.nop))d.nop=ktNOP(d);delete d.cb1;delete d.cb2;delete d.nop_xh;d.khoa=d.khoa||[];d.hs=d.hs||[];return d}
/* Khóa: số nhập = hồ sơ mang đi; hợp lệ của khóa = mang đi − số không hợp lệ thuộc khóa đó */
const ktSum=d=>{const K=ktK(d),HS=ktH(d),n=x=>parseInt(String(x.sl).replace(/\D/g,''))||0;
  const rows=K.map(w=>{const inv=HS.filter(h=>h.khoa&&key(h.khoa)===key(w.khoa)).length;return{w,nop:n(w),inv,ok:Math.max(0,n(w)-inv)}});
  const tm=rows.filter(r=>!r.w.tl).reduce((s,r)=>s+r.ok,0),tl=rows.filter(r=>r.w.tl).reduce((s,r)=>s+r.ok,0);
  const tg=String(d.tong_hs??'').trim();return{rows,tm,tl,hl:tm+tl,khl:HS.length,nopTot:rows.reduce((s,r)=>s+r.nop,0),tong:tg===''?null:(parseInt(tg)||0)}};
const incKhoa=x=>String(x||'').replace(/(\d+)(?!.*\d)/,m=>String(+m+1).padStart(m.length,'0'));
const SAMPLE_BG={a_dia_chi:'Trung tâm Sát hạch lái xe Hoài Nhơn',a_dt:'',a_xh:'Ông',a_ten:'Nguyễn Hồ Hoài Phúc',a_cv:'Nhân viên',b_dia_chi:'Bưu điện Bồng Sơn',b_dt:'',b_xh:'Bà',b_ten:'',b_cv:'Trưởng Bưu cục',ten_chung:'Thẻ GPLX',qc_chung:'Thẻ PET',dvt_chung:'Thẻ'};
const gcAuto=w=>{if(!w.ngay_thi&&!String(w.hang||'').trim())return '';const h=String(w.hang||'').trim();const x=pd(w.ngay_thi);return `${h}${h?' ':''}đợt thi ${/^A/i.test(h)?'Moto':'ô tô'}${x?' ngày '+pad(x.getDate())+'-'+pad(x.getMonth()+1)+'-'+x.getFullYear():''}`};
const gcVal=w=>w.gm?String(w.gc||'').trim():gcAuto(w);
const bgUsed=d=>d.mau==='2'?[]:(d.rows||[]).filter(w=>['hang','ngay_thi','sl','gc'].some(k=>String(w[k]||'').trim()));
const bgTotal=d=>bgUsed(d).reduce((s,w)=>s+(parseInt(String(w.sl).replace(/\D/g,''))||0),0);
const whoOf=r=>r.type==='kt'?('Sát hạch ngày '+(dmy(r.d.ngay_sh)||'?')):r.type==='bg'?(r.d.mau==='2'?[r.d.b2_dv,r.d.b2_ten&&titleCase(r.d.b2_ten)]:[r.d.b_dia_chi,r.d.b_ten&&titleCase(r.d.b_ten)]).filter(Boolean).join(', '):r.d.ho_ten;
const ROWH={km:['Km đầu','Km cuối','Tổng Km (tự tính, sửa được)','Nhiên liệu cấp (lít)'],sh:['Hạng/Khóa','Ngày sát hạch','Số học viên','Nhiên liệu (lít)']};
const TPL_ISSUES={
 kt:['Phần thành phần: 2 cán bộ được Word tự đánh số 1., 2. nhưng dòng người nộp gõ tay “2.” nên bị trùng số (đúng là “3.”). Tool đã tự đánh số liền theo số người.','Gạch nối không thống nhất: “A1m-44” dùng gạch ngắn, “A1m–44-TL” dùng gạch dài.','Chỗ cần điền đang tô màu đỏ. Muốn in màu đen thì chọn trong Cài đặt.','Phần ký tên bị đẩy sang trang 2 vì có nhiều dòng trống phía trên.'],
 bg:['Ghi “ĐẠI DIÊN BÊN A” (thiếu dấu, đúng là “ĐẠI DIỆN”).','Tiêu ngữ “Độc lập –Tự do –Hạnh Phúc”: chữ “Phúc” viết hoa và gạch nối chưa đúng thể thức.','Không có tên cơ quan ở góc trái và không có số biên bản.','Tên người ký căn bằng dấu cách, nên lệch khi tên dài ngắn khác nhau (tool tự bù khoảng cách).','File gốc là .doc đời cũ; tool đã chuyển sang .docx để điền.'],
 np:['Phần ĐƠN có dòng “Số: …/GP-CTGTVT” — số hiệu thuộc về GIẤY do công ty cấp, đơn cá nhân thường không đánh số (tool để trống dòng này).','Tiêu ngữ ghi “Độc lập –Tự do-Hạnh phúc”, gạch nối không thống nhất (chuẩn: “Độc lập - Tự do - Hạnh phúc”).','Ghi “Kính gởi” trong khi 2 mẫu kia ghi “Kính gửi”.','Mục “CHỨNG NHẬN – Của …” không rõ người/chức danh chứng nhận.'],
 xe:['Mẫu không có dòng ngày tháng làm giấy → khó tra cứu về sau (tool vẫn lưu ngày làm giấy trong hồ sơ).','Tiêu đề bảng ghi “KM đầu” / “Km cuối” không thống nhất.','Chỉ ghi “xe:” — nên ghi đủ biển số để đối chiếu nhiên liệu.'],
 rn:['Mẫu gốc ghi cứng “năm 2026” ở 3 chỗ → sang năm 2027 phải sửa tay (tool tự điền năm theo ngày thực tế).','“Ý kiến CSHN” viết tắt; dòng “Phòng Hành Chính Nhân sự” thụt lề nhưng không có gạch đầu dòng như nơi nhận thứ hai.']
};

/* ================= HỌC THÓI QUEN ================= */
function learnVal(k,v){v=String(v||'').trim();if(!v||v.length>160)return;const F=S.learn.f[k]=S.learn.f[k]||{};const o=F[v]=F[v]||{n:0,t:0};o.n++;o.t=Date.now()}
function sugg(k,lim=12){const F=S.learn.f[k]||{};const now=Date.now();return Object.entries(F).map(([v,o])=>[v,o.n/(1+(now-o.t)/(30*864e5))]).sort((a,b)=>b[1]-a[1]).slice(0,lim).map(x=>x[0])}
function person(name){return S.people[key(name)]}
function learnRecord(r){
  const d=r.d,T=TYPES[r.type];
  T.fields.forEach(f=>{if(f.learn)learnVal(f.k,d[f.k])});
  if(r.type==='kt'){ktCB(d).forEach(v=>learnVal('cb',v));(d.cb||[]).forEach(x=>{if(x&&x.ten){learnVal('cb_ten',titleCase(x.ten));learnVal('cb_cv',x.cv)}});ktNOP(d).forEach(x=>learnVal('nop',x.ten))}
  if(d.ho_ten){const k=key(d.ho_ten);const p=S.people[k]=S.people[k]||{name:titleCase(d.ho_ten),n:0,xe:{},types:{}};
    p.name=titleCase(d.ho_ten);if(d.chuc_vu)p.chuc_vu=d.chuc_vu.trim();if(d.bo_phan)p.bo_phan=d.bo_phan.trim();
    p.n++;p.t=Date.now();p.types[r.type]=(p.types[r.type]||0)+1;
    if(d.xe){const x=d.xe.trim().toUpperCase();p.xe[x]=(p.xe[x]||0)+1}}
  if(d.xe){const x=d.xe.trim().toUpperCase();S.vehicles[x]=S.vehicles[x]||{dinhMuc:''}}
  const now=new Date();const u=S.learn.use[r.type]=S.learn.use[r.type]||{n:0,dow:[0,0,0,0,0,0,0],hr:Array(24).fill(0)};
  u.n++;u.dow[now.getDay()]++;u.hr[now.getHours()]++;
}
function typeOrder(){const now=new Date();return Object.keys(TYPES).map(t=>{const u=S.learn.use[t];const s=u?u.n*0.2+u.dow[now.getDay()]*1.5+u.hr[now.getHours()]*1:0;return[t,s,u]}).sort((a,b)=>b[1]-a[1])}
function lastOf(type,name,exceptId){return S.records.filter(r=>r.type===type&&r.id!==exceptId&&key(r.d.ho_ten)===key(name)).sort((a,b)=>b.updated-a.updated)[0]}
function vehRows(plate,exceptId){const out=[];S.records.forEach(r=>{if(r.type!=='xe'||r.id===exceptId||(r.d.loai||'km')!=='km'||String(r.d.xe||'').trim().toUpperCase()!==plate)return;(r.d.rows||[]).forEach(w=>{const a=num(w.a),b=num(w.b),l=num(w.d);if(isFinite(a)&&isFinite(b)&&b>a)out.push({a,b,l,t:r.d.tu_ngay||'',u:r.updated})})});return out}
function vehLastKm(plate,exceptId){const rs=vehRows(plate,exceptId);return rs.length?Math.max(...rs.map(x=>x.b)):NaN}
function vehNorm(plate,exceptId){const v=S.vehicles[plate];const man=num(v&&v.dinhMuc);if(isFinite(man)&&man>0)return{val:man,src:'định mức đã nhập'};
  const rates=vehRows(plate,exceptId).filter(x=>isFinite(x.l)&&x.l>0).map(x=>x.l/(x.b-x.a)*100);return rates.length>=2?{val:median(rates),src:'học từ '+rates.length+' lần trước'}:null}
function shNorm(exceptId){const r=[];S.records.forEach(x=>{if(x.type==='xe'&&x.id!==exceptId&&x.d.loai==='sh')(x.d.rows||[]).forEach(w=>{const c=num(w.c),l=num(w.d);if(c>0&&l>0)r.push(l/c)})});return r.length>=2?median(r):NaN}

/* ================= NGÀY LÀM VIỆC ================= */
function holidays(){return String(S.settings.ngayLe||'').split(/[,;\n]+/).map(s=>s.trim()).filter(Boolean)}
function isOff(d){const w=d.getDay();if(w===0)return 'Chủ nhật';if(w===6&&!S.settings.lamT7)return 'Thứ bảy';const a=pad(d.getDate())+'/'+pad(d.getMonth()+1),b=a+'/'+d.getFullYear();return holidays().some(h=>h===a||h===b)?'ngày lễ':''}
function workdays(a,b){const x=pd(a),y=pd(b);if(!x||!y||y<x)return NaN;let n=0;for(let d=new Date(x);d<=y;d.setDate(d.getDate()+1))if(!isOff(d))n++;return n}

/* ================= KIỂM TRA & ĐỀ XUẤT ================= */
const VAGUE=/^(việc riêng|viec rieng|có việc|co viec|việc cá nhân|việc gia đình|cá nhân|bận việc|có việc riêng|giải quyết việc riêng|việc nhà)\.?$/i;
function rules(type,d,id){
  const R=[],st=S.settings;const add=(rid,lv,msg,fix)=>R.push({rid,lv,msg,fix});
  const nm=(d.ho_ten||'').trim();
  if(type==='bg'){(d.mau==='2'?rulesBG2:rulesBG)(d,id,add);return R}
  if(type==='kt'){rulesKT(d,id,add);return R}
  if(!nm)add('req_ten','err','Chưa nhập họ tên.');
  else{const t=titleCase(nm);if(t!==d.ho_ten)add('ten_hoa','info',`Họ tên nên viết hoa chữ cái đầu, bỏ khoảng trắng thừa: “${t}”.`,{l:'Chuẩn hóa',f:d=>d.ho_ten=t});
    const p=person(nm);
    if(p&&type!=='rn'&&d.chuc_vu&&p.chuc_vu&&key(d.chuc_vu)!==key(p.chuc_vu))add('cv_khac','info',`Chức vụ khác lần trước (“${p.chuc_vu}”). Nếu đã thay đổi chức vụ thì bỏ qua.`,{l:'Dùng “'+p.chuc_vu+'”',f:d=>d.chuc_vu=p.chuc_vu});
    if(p&&type!=='xe'&&d.bo_phan&&p.bo_phan&&key(d.bo_phan)!==key(p.bo_phan))add('bp_khac','info',`Bộ phận khác lần trước (“${p.bo_phan}”).`,{l:'Dùng “'+p.bo_phan+'”',f:d=>d.bo_phan=p.bo_phan});}
  if(type!=='rn'&&!(d.chuc_vu||'').trim())add('thieu_cv','warn','Chưa ghi chức vụ.',person(nm)&&person(nm).chuc_vu?{l:'Điền “'+person(nm).chuc_vu+'”',f:d=>d.chuc_vu=person(nm).chuc_vu}:null);
  if(type!=='xe'&&!(d.bo_phan||'').trim())add('thieu_bp','warn','Chưa ghi bộ phận.',person(nm)&&person(nm).bo_phan?{l:'Điền “'+person(nm).bo_phan+'”',f:d=>d.bo_phan=person(nm).bo_phan}:null);
  const ld=(d.ly_do||'').trim();
  if(!ld){const s=sugg('ly_do',1)[0];add('thieu_lydo','warn','Chưa ghi lý do — giấy không có lý do dễ bị trả lại.',s?{l:'Dùng lý do hay dùng: “'+s.slice(0,40)+'”',f:d=>d.ly_do=s}:null)}
  else if(VAGUE.test(ld)){const long=type==='np'&&num(d.so_ngay)>=3;add('lydo_chung',long?'warn':'info',`Lý do “${ld}” khá chung chung${long?' cho đơn nghỉ từ 3 ngày trở lên':''}. Nên ghi cụ thể hơn, VD: “Về quê giải quyết việc gia đình”, “Đưa con đi khám bệnh”.`)}
  if(type!=='rn'){
    if(!d.tu_ngay||!d.den_ngay)add('thieu_ngay','err','Chưa nhập đủ Từ ngày / Đến ngày.');
    else if(pd(d.den_ngay)<pd(d.tu_ngay))add('ngay_nguoc','err','“Đến ngày” đang trước “Từ ngày”.',{l:'Đảo lại 2 ngày',f:d=>{const t=d.tu_ngay;d.tu_ngay=d.den_ngay;d.den_ngay=t}});
  }
  const year=d.tu_ngay?pd(d.tu_ngay).getFullYear():new Date().getFullYear();

  if(type==='np'&&d.tu_ngay&&d.den_ngay&&pd(d.den_ngay)>=pd(d.tu_ngay)){
    const wd=workdays(d.tu_ngay,d.den_ngay),sn=num(d.so_ngay),offTxt=st.lamT7?'Chủ nhật':'T7, CN';
    if(wd===0)add('toan_ngay_nghi','warn',`Khoảng ngày này toàn ${offTxt}/ngày lễ — không cần xin phép.`);
    else if(!isFinite(sn))add('thieu_songay','warn',`Chưa ghi số ngày phép. Khoảng này có ${wd} ngày làm việc (đã trừ ${offTxt}, ngày lễ).`,{l:'Điền '+fday(wd)+' ngày',f:d=>d.so_ngay=wd});
    else if(sn!==wd&&!(sn===wd-0.5))add('lech_songay','warn',`Ghi ${fday(sn)} ngày nhưng khoảng ${dm(d.tu_ngay)}–${dm(d.den_ngay)} có ${wd} ngày làm việc (đã trừ ${offTxt}, ngày lễ).`,{l:'Sửa thành '+fday(wd)+' ngày',f:d=>d.so_ngay=wd});
    const o1=isOff(pd(d.tu_ngay));if(o1)add('bd_ngay_nghi','info',`Ngày bắt đầu (${dmy(d.tu_ngay)}) là ${o1}.`);
    if(!d.nam_phep)add('thieu_namphep','warn','Chưa ghi “tiêu chuẩn phép năm”.',{l:'Điền '+year,f:d=>d.nam_phep=year});
    else if(+d.nam_phep!==year)add('namphep_khac','info',`Đang tính vào phép năm ${d.nam_phep} trong khi nghỉ vào năm ${year} — chỉ đúng nếu dùng phép tồn năm trước.`,{l:'Đổi thành '+year,f:d=>d.nam_phep=year});
    if(nm){
      const p=person(nm),std=num(p&&p.phep)>0?num(p.phep):st.phepNam,ny=+d.nam_phep||year;
      const used=S.records.filter(r=>r.type==='np'&&r.id!==id&&key(r.d.ho_ten)===key(nm)&&(+r.d.nam_phep||(pd(r.d.tu_ngay)||new Date()).getFullYear())===ny).reduce((s,r)=>s+(num(r.d.so_ngay)||0),0);
      const me=isFinite(sn)?sn:wd,left=std-used-me;
      if(left<0)add('vuot_phep','warn',`Vượt tiêu chuẩn phép năm ${ny}: đã nghỉ ${fnum(used)} + đơn này ${fnum(me)} > ${std} ngày (vượt ${fnum(-left)}). Hướng xử lý: tách phần vượt sang nghỉ không lương, hoặc xin ý kiến Giám đốc theo quy chế.`);
      else if(left<=2)add('sap_het_phep','info',`Sau đơn này ${titleCase(nm)} còn ${fnum(left)}/${std} ngày phép năm ${ny}.`);
      S.records.filter(r=>r.type==='np'&&r.id!==id&&key(r.d.ho_ten)===key(nm)&&r.d.tu_ngay&&r.d.den_ngay).forEach(r=>{
        if(pd(r.d.tu_ngay)<=pd(d.den_ngay)&&pd(r.d.den_ngay)>=pd(d.tu_ngay))add('trung_don','warn',`Trùng thời gian với đơn nghỉ phép đã lưu (${dm(r.d.tu_ngay)}–${dmy(r.d.den_ngay)}). Kiểm tra có làm trùng đơn không.`,{l:'Mở đơn cũ',go:()=>openRecord(r.id)})});
    }
    if(!d.ngay_don)add('thieu_ngaydon','warn','Chưa ghi ngày làm đơn.',{l:'Điền hôm nay',f:d=>d.ngay_don=todayISO()});
    else{const g=dayDiff(d.ngay_don,d.tu_ngay);
      if(g<0)add('don_tre','warn',`Đơn làm SAU ngày bắt đầu nghỉ ${-g} ngày (đơn hợp thức hóa) — nên báo trước với quản lý.`);
      else if(g<st.nopTruoc)add('nop_sat','info',`Đơn nộp trước ${g} ngày, quy định nội bộ đặt ≥ ${st.nopTruoc} ngày.`);}
    if(!(d.noi_nghi||'').trim())add('thieu_noinghi','warn','Chưa ghi nơi nghỉ phép — mẫu có mục xác nhận của địa phương nơi nghỉ.',sugg('noi_nghi',1)[0]?{l:'Dùng “'+sugg('noi_nghi',1)[0]+'”',f:d=>d.noi_nghi=sugg('noi_nghi',1)[0]}:null);
    if(!(d.so||'').trim())add('thieu_so','info','Giấy nghỉ phép chưa có số.',{l:'Cấp số tiếp theo: '+pad(st.soNext),f:d=>d.so=pad(st.soNext)});
    else{const dup=S.records.find(r=>r.type==='np'&&r.id!==id&&String(r.d.so).trim()===String(d.so).trim()&&(+r.d.nam_phep||0)===(+d.nam_phep||0));if(dup)add('trung_so','warn',`Số giấy “${d.so}” đã dùng cho ${dup.d.ho_ten}.`,{l:'Cấp số mới: '+pad(st.soNext),f:d=>d.so=pad(st.soNext)})}
    if(!(d.chung_nhan||'').trim())add('thieu_cn','info','Chưa ghi người/chức danh chứng nhận (mục “Chứng nhận của …”).',sugg('chung_nhan',1)[0]?{l:'Dùng “'+sugg('chung_nhan',1)[0]+'”',f:d=>d.chung_nhan=sugg('chung_nhan',1)[0]}:null);
    if(d.ngay_cap&&d.ngay_don&&pd(d.ngay_cap)<pd(d.ngay_don))add('cap_truoc_don','warn','Ngày cấp giấy đang trước ngày làm đơn.');
  }

  if(type==='xe'){
    const plate=String(d.xe||'').trim().toUpperCase();
    if(!plate)add('thieu_xe','err','Chưa ghi xe (biển số).');
    const rows=(d.rows||[]).map((w,i)=>({...w,i}));const used=rows.filter(w=>['a','b','c','d'].some(k=>String(w[k]||'').trim()));
    if(!used.length)add('bang_trong','warn','Bảng chưa có dòng nào.');
    if(!d.ngay_don)add('thieu_ngaydon','info','Mẫu xe không có dòng ngày làm giấy — tool vẫn nên lưu để tra cứu.',{l:'Điền hôm nay',f:d=>d.ngay_don=todayISO()});
    if((d.loai||'km')==='km'){
      const norm=plate?vehNorm(plate,id):null,tol=st.nlSaiSo/100;let prevB=NaN;
      used.forEach(w=>{const a=num(w.a),b=num(w.b),l=num(w.d),n=w.i+1;
        if(!isFinite(a)||!isFinite(b)){add('km_thieu','err',`Dòng ${n}: thiếu Km đầu hoặc Km cuối.`);return}
        if(b<=a){add('km_nguoc','err',`Dòng ${n}: Km cuối (${fnum(b)}) không lớn hơn Km đầu (${fnum(a)}).`,b<a?{l:'Đảo lại',f:d=>{const x=d.rows[w.i];[x.a,x.b]=[x.b,x.a]}}:null);return}
        const dist=b-a;
        if(w.cm&&String(w.c||'').trim()&&num(w.c)!==dist)add('km_tong_lech','warn',`Dòng ${n}: Tổng Km ghi tay (${String(w.c).trim()}) khác Km cuối − Km đầu (${fnum(dist)}).`,{l:'Tính lại '+fnum(dist),f:d=>{d.rows[w.i].cm=false;d.rows[w.i].c=''}});
        if(isFinite(prevB)&&a!==prevB)add('km_dut','warn',`Dòng ${n}: Km đầu (${fnum(a)}) không nối tiếp Km cuối dòng trên (${fnum(prevB)}).`,{l:'Sửa thành '+fnum(prevB),f:d=>d.rows[w.i].a=String(prevB)});
        prevB=b;
        if(!isFinite(l))add('nl_thieu','warn',`Dòng ${n}: chưa ghi nhiên liệu cấp.`,norm?{l:`Điền theo ${norm.src}: ${fnum(Math.round(dist*norm.val/100*10)/10)} lít`,f:d=>d.rows[w.i].d=String(Math.round(dist*norm.val/100*10)/10).replace('.',',')}:null);
        else if(norm){const rate=l/dist*100;if(Math.abs(rate-norm.val)/norm.val>tol)add('nl_lech','warn',`Dòng ${n}: ${fnum(l)} lít cho ${fnum(dist)} km = ${fnum(Math.round(rate*10)/10)} L/100km, lệch ${Math.round((rate/norm.val-1)*100)}% so với ${fnum(Math.round(norm.val*10)/10)} L/100km (${norm.src}).`,{l:'Điền theo định mức: '+fnum(Math.round(dist*norm.val/100*10)/10)+' lít',f:d=>d.rows[w.i].d=String(Math.round(dist*norm.val/100*10)/10).replace('.',',')})}
        else if(plate&&!S.flags['nm_'+plate])add('chua_dinhmuc','info',`Xe ${plate} chưa có định mức nhiên liệu. Nhập ở mục “Nhân viên & Xe”, hoặc tool sẽ tự học sau 2 lần ghi.`);
      });
      if(plate&&used.length){const last=vehLastKm(plate,id),a=num(used[0].a);
        if(isFinite(last)&&isFinite(a)){if(a<last)add('km_lui','warn',`Km đầu (${fnum(a)}) nhỏ hơn Km cuối lần trước của xe ${plate} (${fnum(last)}) — đồng hồ không thể lùi.`,{l:'Sửa thành '+fnum(last),f:d=>d.rows[used[0].i].a=String(last)});
          else if(a>last)add('km_hong','info',`Có ${fnum(a-last)} km giữa lần trước (${fnum(last)}) và lần này chưa có giấy.`,{l:'Sửa Km đầu = '+fnum(last),f:d=>d.rows[used[0].i].a=String(last)})}}
    }else{
      const nr=shNorm(id),tol=st.nlSaiSo/100;
      used.forEach(w=>{const n=w.i+1,c=num(w.c),l=num(w.d);
        if(!String(w.a||'').trim())add('sh_hang','warn',`Dòng ${n}: chưa ghi Hạng/Khóa.`);
        if(w.b&&d.tu_ngay&&d.den_ngay&&(pd(w.b)<pd(d.tu_ngay)||pd(w.b)>pd(d.den_ngay)))add('sh_ngoai','warn',`Dòng ${n}: ngày sát hạch ${dmy(w.b)} nằm ngoài thời gian sử dụng xe (${dm(d.tu_ngay)}–${dmy(d.den_ngay)}).`);
        if(!w.b)add('sh_ngay','warn',`Dòng ${n}: chưa ghi ngày sát hạch.`);
        if(!(c>0))add('sh_hv','warn',`Dòng ${n}: số học viên chưa hợp lệ.`);
        if(c>0&&l>0&&isFinite(nr)&&Math.abs(l/c-nr)/nr>tol)add('sh_lech','warn',`Dòng ${n}: ${fnum(Math.round(l/c*100)/100)} lít/học viên, lệch so với mức thường lệ ${fnum(Math.round(nr*100)/100)} lít/học viên.`,{l:'Điền '+fnum(Math.round(c*nr*10)/10)+' lít',f:d=>d.rows[w.i].d=String(Math.round(c*nr*10)/10).replace('.',',')});
        if(c>0&&!(l>0))add('sh_nl','warn',`Dòng ${n}: chưa ghi nhiên liệu.`,isFinite(nr)?{l:'Điền theo mức thường lệ: '+fnum(Math.round(c*nr*10)/10)+' lít',f:d=>d.rows[w.i].d=String(Math.round(c*nr*10)/10).replace('.',',')}:null);
      });
    }
  }

  if(type==='rn'){
    if(!d.ra||!d.ve)add('thieu_gio','err','Chưa nhập đủ giờ ra ngoài / giờ trở lại.');
    else{const a=new Date(d.ra),b=new Date(d.ve),min=Math.round((b-a)/6e4);
      if(min<=0)add('gio_nguoc','err','Giờ trở lại đang trước (hoặc bằng) giờ ra ngoài.',{l:'Đặt giờ về = giờ ra + 1 giờ',f:d=>{const x=new Date(new Date(d.ra).getTime()+36e5);d.ve=iso(x)+'T'+pad(x.getHours())+':'+pad(x.getMinutes())}});
      else{
        if(d.tong_m&&String(d.tong||'').trim()&&String(d.tong).trim()!==durText(min))add('rn_tong_lech','info',`Tổng thời gian ghi tay (“${String(d.tong).trim()}”) khác giờ ra–về (${durText(min)}).`,{l:'Tính lại: '+durText(min),f:d=>{d.tong_m=false;d.tong=durText(min)}});
        if(min>st.rnMaxGio*60)add('rn_qua_lau','warn',`Ra ngoài ${durText(min)} — quá ${st.rnMaxGio} giờ. Nên làm Đơn nghỉ phép (nửa ngày) thay vì giấy ra ngoài.`,{l:'Chuyển sang đơn nghỉ phép ½ ngày',go:()=>newRecord('np',{ho_ten:d.ho_ten,bo_phan:d.bo_phan,chuc_vu:person(d.ho_ten||'')?.chuc_vu||'',tu_ngay:d.ra.slice(0,10),den_ngay:d.ra.slice(0,10),so_ngay:0.5,nam_phep:new Date(d.ra).getFullYear(),ly_do:d.ly_do,ngay_don:todayISO()})});
        if(d.ra.slice(0,10)!==d.ve.slice(0,10))add('rn_qua_ngay','warn','Giờ ra và giờ về khác ngày — giấy ra ngoài chỉ nên dùng trong một ngày.');
        const t=minutesOf(hm(d.ra));
        if(t<minutesOf(st.gioVao)||t>=minutesOf(st.gioRa)||(t>=minutesOf(st.gioTrua)&&t<minutesOf(st.gioChieu)))add('rn_ngoai_gio','info',`Giờ ra (${hm(d.ra)}) nằm ngoài giờ làm việc (${st.gioVao}–${st.gioTrua}, ${st.gioChieu}–${st.gioRa}) — có thể không cần giấy này.`);
        const off=isOff(a);if(off)add('rn_ngay_nghi','info',`Ngày ${dmy(d.ra.slice(0,10))} là ${off}.`);
      }
      if(nm){const m=d.ra.slice(0,7);const c=S.records.filter(r=>r.type==='rn'&&r.id!==id&&key(r.d.ho_ten)===key(nm)&&String(r.d.ra||'').slice(0,7)===m).length;
        if(c+1>st.rnMaxThang)add('rn_nhieu','warn',`Đây là lần ra ngoài thứ ${c+1} trong tháng ${m.slice(5)}/${m.slice(0,4)} của ${titleCase(nm)} (mức nhắc: ${st.rnMaxThang} lần/tháng).`)}
      if(!d.ngay_don)add('thieu_ngaydon','warn','Chưa ghi ngày làm giấy.',{l:'Điền ngày ra ngoài',f:d=>d.ngay_don=d.ra.slice(0,10)});
      else if(d.ngay_don!==d.ra.slice(0,10))add('rn_ngay_khac','info','Ngày làm giấy khác ngày ra ngoài.',{l:'Đồng bộ theo ngày ra ngoài',f:d=>d.ngay_don=d.ra.slice(0,10)});
    }
  }
  return R;
}

function rulesKT(d,id,add){
  if(!d.ngay_kt)add('kt_ngaykt','err','Chưa ghi ngày kiểm tra.',{l:'Điền hôm nay',f:d=>d.ngay_kt=todayISO()});
  if(!d.ngay_sh)add('kt_ngaysh','err','Chưa ghi ngày sát hạch.');
  if(d.ngay_kt&&d.ngay_sh&&pd(d.ngay_sh)<=pd(d.ngay_kt))add('kt_sh_truoc','warn',`Ngày sát hạch (${dmy(d.ngay_sh)}) phải sau ngày kiểm tra hồ sơ (${dmy(d.ngay_kt)}).`);
  if(String(d.gio??'').trim()==='')add('kt_gio','warn','Chưa ghi giờ kiểm tra.',{l:'Điền 08 giờ',f:d=>d.gio='08'});
  else if(+d.gio<7||+d.gio>17)add('kt_gio_la','info',`Giờ kiểm tra ${d.gio} nằm ngoài giờ hành chính.`);
  const CB=ktCB(d).filter(x=>String(x).trim()),NP=ktNOP(d).filter(x=>String(x.ten||'').trim());
  if(!CB.length)add('kt_cb','err','Chưa có cán bộ kiểm tra nào. Bấm “Thêm cán bộ”.');
  if(!NP.length)add('kt_nop','err','Chưa có người nộp hồ sơ. Bấm “Thêm người nộp”.');
  ktNOP(d).forEach((x,i)=>{const t=titleCase(x.ten||'');if(x.ten&&t!==x.ten)add('ten_hoa','info',`Tên người nộp nên viết “${t}”.`,{l:'Chuẩn hóa',f:d=>{ktNorm(d);d.nop[i].ten=t}})});
  const SM=ktSum(d);
  if(SM.tong==null)add('kt_tong','err','Chưa nhập tổng số hồ sơ đề nghị dự sát hạch (số hồ sơ mang đi kiểm tra, VD 600).',SM.nopTot?{l:'Điền theo tổng các khóa: '+SM.nopTot,f:d=>d.tong_hs=String(SM.nopTot)}:null);
  else{if(SM.nopTot&&SM.tong!==SM.nopTot)add('kt_tong_lech','warn',`Tổng đề nghị ${fnum(SM.tong)} khác tổng số hồ sơ các khóa đã nhập (${fnum(SM.nopTot)}).`,{l:'Sửa tổng thành '+SM.nopTot,f:d=>d.tong_hs=String(SM.nopTot)});
    if(SM.tong!==SM.hl+SM.khl)add('kt_tong_kl','warn',`Tổng đề nghị ${fnum(SM.tong)} chưa bằng hợp lệ ${fnum(SM.hl)} + không hợp lệ ${fnum(SM.khl)} = ${fnum(SM.hl+SM.khl)}.`)}
  SM.rows.forEach(r=>{if(r.inv>r.nop&&r.nop)add('kt_inv_qua','err',`Khóa “${r.w.khoa}” có ${r.inv} hồ sơ không hợp lệ, nhiều hơn số hồ sơ mang đi (${r.nop}).`)});
  const K=ktK(d);if(!K.length)add('kt_khoa_trong','err','Chưa có khóa học nào trong bảng phân loại.');
  const seenK={};
  K.forEach(w=>{const n=d.khoa.indexOf(w)+1,sl=String(w.sl||'').trim();
    if(!String(w.khoa||'').trim())add('kt_khoa_ten','warn',`Khóa dòng ${n}: chưa ghi tên khóa.`);
    if(!normH(w.hang))add('kt_khoa_hang','err',`Khóa dòng ${n}: chưa chọn hạng.`);
    else if(!HANG10.includes(normH(w.hang)))add('kt_hang_khac','info',`Khóa dòng ${n}: hạng “${w.hang}” không có cột riêng, sẽ ghi vào cột “….”.`);
    if(!/^\d+$/.test(sl)||+sl<=0)add('kt_khoa_sl','err',`Khóa dòng ${n}: số hồ sơ chưa hợp lệ.`);
    const isTL=/TL|thi\s*l[aạ]i/i.test(w.khoa||'');
    if(isTL&&!w.tl)add('kt_tl','info',`Khóa “${w.khoa}” có chữ TL nhưng chưa đánh dấu là thi lại.`,{l:'Đánh dấu thi lại',f:d=>d.khoa[n-1].tl=true});
    if(!isTL&&w.tl&&w.khoa)add('kt_tl2','info',`Khóa “${w.khoa}” được đánh dấu thi lại nhưng tên không có chữ TL.`);
    const kk=key(w.khoa||'').replace(/[–—]/g,'-');if(kk){if(seenK[kk])add('kt_khoa_trung','warn',`Khóa “${w.khoa}” bị ghi 2 lần.`);seenK[kk]=1}});
  const seenC={};
  ktH(d).forEach(w=>{const n=d.hs.indexOf(w)+1,nm=String(w.ten||'').trim();
    if(!nm)add('kt_hs_ten','err',`Hồ sơ không hợp lệ dòng ${n}: chưa ghi họ tên.`);
    else{const t=titleCase(nm);if(t!==nm)add('ten_hoa','info',`Dòng ${n}: họ tên nên viết “${t}”.`,{l:'Chuẩn hóa',f:d=>d.hs[n-1].ten=t})}
    if(String(w.ly??'')==='')add('kt_hs_ly','err',`Dòng ${n}${nm?' ('+nm+')':''}: chưa chọn lý do không hợp lệ.`);
    if(!String(w.khoa||'').trim())add('kt_hs_khoa','err',`Dòng ${n}${nm?' ('+nm+')':''}: chưa chọn hồ sơ này thuộc khóa nào, nên chưa trừ được vào khóa.`);
    else if(!ktK(d).some(k=>key(k.khoa)===key(w.khoa)))add('kt_hs_khoa2','err',`Dòng ${n}: khóa “${w.khoa}” không còn trong bảng phân loại. Chọn lại khóa.`);
    if(!ktHang(d,w))add('kt_hs_hang','warn',`Dòng ${n}: chưa có hạng đề nghị sát hạch.`);
    const c=String(w.cccd||'').replace(/\s/g,'');
    if(c&&!/^\d{12}$/.test(c))add('kt_cccd','warn',`Dòng ${n}: số CCCD “${w.cccd}” không đủ 12 chữ số.`);
    if(c){if(seenC[c])add('kt_cccd_trung','warn',`Dòng ${n}: số CCCD trùng với dòng ${seenC[c]}.`);seenC[c]=n}
    const ns=pd(w.ns),sh=pd(d.ngay_sh),mn=TUOI_MIN[ktHang(d,w)];
    if(ns&&sh&&mn){let age=sh.getFullYear()-ns.getFullYear();if(sh<new Date(sh.getFullYear(),ns.getMonth(),ns.getDate()))age--;
      if(age<mn&&String(w.ly)!=='3')add('kt_tuoi','info',`Dòng ${n}: tính đến ngày sát hạch thí sinh mới ${age} tuổi, hạng ${ktHang(d,w)} cần đủ ${mn} tuổi. Lý do có thể là “${LYDO[3]}”.`,{l:'Đổi lý do',f:d=>d.hs[n-1].ly='3'})}
  });
  if(d.ngay_sh){const old=S.records.find(r=>r.type==='kt'&&r.id!==id&&r.d.ngay_sh===d.ngay_sh);if(old)add('kt_trung','warn',`Đã có biên bản kiểm tra cho kỳ sát hạch ngày ${dmy(d.ngay_sh)}.`,{l:'Mở biên bản đó',go:()=>openRecord(old.id)})}
}
function rulesBG2(d,id,add){
  if(!d.ngay_lap)add('bg_ngay','warn','Chưa ghi ngày lập biên bản.',{l:'Điền hôm nay',f:d=>d.ngay_lap=todayISO()});
  if(!d.gio)add('bg2_gio','info','Chưa ghi giờ bàn giao, biên bản sẽ để chấm để ghi tay.',{l:'Giờ hiện tại',f:d=>{const n=new Date();d.gio=String(n.getHours()).padStart(2,'0')+':'+String(n.getMinutes()).padStart(2,'0')}});
  if(!d.ky){const b=d.ngay_lap?pd(d.ngay_lap):new Date();const t=new Date(b.getFullYear(),b.getMonth()-1,1);const v=t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0');
    add('bg2_ky','err','Chưa chọn kỳ sát hạch (tháng / năm).',{l:`Kỳ tháng ${v.slice(5)}/${v.slice(0,4)}`,f:d=>d.ky=v})}
  if(!String(d.tai||'').trim())add('bg2_tai','warn','Chưa ghi nơi bàn giao (Tại: …).');
  if(!String(d.a_dv||'').trim())add('bg2_adv','warn','Chưa ghi đơn vị bàn giao.');
  if(!String(d.b2_dv||'').trim())add('bg2_bdv','warn','Chưa ghi đơn vị nhận bàn giao.');
  if(!String(d.a_ten||'').trim())add('bg2_aten','info','Bên bàn giao chưa có người đại diện, biên bản sẽ để chấm để ghi tay.');
  if(!String(d.b2_ten||'').trim())add('bg2_bten','warn','Bên nhận chưa có người đại diện, biên bản sẽ để chấm để ghi tay.');
  for(const [k,L] of [['a_ten','bên giao'],['b2_ten','bên nhận']]){if(d[k]){const t=titleCase(d[k]);if(t!==d[k])add('ten_hoa','info',`Tên đại diện ${L} nên viết “${t}”.`,{l:'Chuẩn hóa',f:d=>d[k]=t})}}
  if(d.a_ten&&d.b2_ten&&key(d.a_ten)===key(d.b2_ten))add('bg_trung_nguoi','warn','Bên giao và bên nhận đang là cùng một người.');
  const sl=parseInt(d.sl2),kd=parseInt(d.khong_du);
  if(!String(d.sl2??'').trim())add('bg2_sl','err','Chưa ghi số GPLX và hồ sơ bàn giao.');
  else if(!(sl>0))add('bg2_sl_sai','err',`Số lượng bàn giao “${d.sl2}” không hợp lệ.`);
  if(String(d.khong_du??'').trim()===''){add('bg2_kd','info','Chưa ghi số hồ sơ không đủ thành phần, biên bản sẽ để chấm để ghi tay.',{l:'Không có (ghi 0)',f:d=>d.khong_du='0'})}
  else if(kd<0||isNaN(kd))add('bg2_kd_sai','err',`Số hồ sơ không đủ thành phần “${d.khong_du}” không hợp lệ.`);
  else if(sl>0&&kd>sl)add('bg2_kd_qua','err',`Số hồ sơ không đủ thành phần (${kd}) lớn hơn số bàn giao (${sl}).`);
  gxRules(d,add);
}
function rulesBG(d,id,add){
  if(!d.ngay_lap)add('bg_ngay','warn','Chưa ghi ngày lập biên bản.',{l:'Điền hôm nay',f:d=>d.ngay_lap=todayISO()});
  for(const [s,L] of [['a','Bên A'],['b','Bên B']]){
    if(!String(d[s+'_ten']||'').trim())add('bg_ten_'+s,'err',`Chưa ghi người đại diện ${L}.`);
    else{const t=titleCase(d[s+'_ten']);if(t!==d[s+'_ten'])add('ten_hoa','info',`Tên đại diện ${L} nên viết “${t}” (trên biên bản tool tự in hoa đúng như mẫu).`,{l:'Chuẩn hóa',f:d=>d[s+'_ten']=t})}
    if(!String(d[s+'_dia_chi']||'').trim())add('bg_dc','warn',`Chưa ghi địa chỉ ${L}.`);
    if(!String(d[s+'_cv']||'').trim())add('bg_cv','warn',`Chưa ghi chức vụ người đại diện ${L}.`);
    const dt=String(d[s+'_dt']||'').trim(),dn=dt.replace(/[\s.\-]/g,'');
    if(!dt)add('bg_dt','info',`Chưa ghi số điện thoại ${L}.`);
    else if(!/^0\d{9}$/.test(dn))add('bg_dt_sai','warn',`Số điện thoại ${L} “${dt}” không đúng dạng 10 số bắt đầu bằng 0.`);
    else if(dn!==dt)add('bg_dt_lien','info',`Số điện thoại ${L} nên viết liền như mẫu: ${dn}.`,{l:'Viết liền',f:d=>d[s+'_dt']=dn});
  }
  if(d.a_ten&&d.b_ten&&key(d.a_ten)===key(d.b_ten))add('bg_trung_nguoi','warn','Bên giao và bên nhận đang là cùng một người.');
  const U=bgUsed(d);
  if(!U.length)add('bg_trong','err','Bảng chưa có dòng GPLX nào. Bấm “Thêm dòng” hoặc kéo thả file Excel kết quả đạt.');
  gxRules(d,add);
  const seen={};
  U.forEach(w=>{const n=d.rows.indexOf(w)+1,sl=String(w.sl||'').trim();
    if(!/^\d+$/.test(sl)||+sl<=0)add('bg_sl','err',`Dòng ${n}: số lượng thẻ chưa hợp lệ.`);
    if(!w.ngay_thi&&!w.gm)add('bg_ngaythi','warn',`Dòng ${n}: chưa ghi ngày thi, ghi chú sẽ thiếu ngày.`);
    if(w.ngay_thi&&d.ngay_lap&&pd(w.ngay_thi)>pd(d.ngay_lap))add('bg_thi_sau','warn',`Dòng ${n}: ngày thi ${dmy(w.ngay_thi)} sau ngày lập biên bản, chưa thể có thẻ để bàn giao.`);
    const g=key(gcVal(w));if(g){if(seen[g])add('bg_trung_dong','warn',`Dòng ${n} trùng đợt với dòng ${seen[g]} (“${gcVal(w)}”).`);else seen[g]=n;
      const old=S.records.find(r=>r.type==='bg'&&r.id!==id&&bgUsed(r.d).some(x=>key(gcVal(x))===g));
      if(old)add('bg_da_giao','warn',`Đợt “${gcVal(w)}” đã có trong biên bản ngày ${dmy(old.d.ngay_lap)}. Kiểm tra có bàn giao trùng không.`,{l:'Mở biên bản cũ',go:()=>openRecord(old.id)})}
    if(!String(w.ten||d.ten_chung||'').trim())add('bg_ten_the','warn',`Dòng ${n}: chưa có tên loại thẻ (mục Loại thẻ).`);
  });
  if(U.length>10)add('bg_dai','info',`Bảng có ${U.length} dòng, biên bản có thể sang trang 2.`);
}
function habits(type,d,id){
  if(type==='kt'){const H=[],t=ktSum(d);if(ktK(d).length||t.khl)H.push({msg:`Hợp lệ ${fnum(t.hl)} = thi mới ${fnum(t.tm)} + thi lại ${fnum(t.tl)}; không hợp lệ ${fnum(t.khl)}${t.tong!=null?`; tổng đề nghị ${fnum(t.tong)}`:''}. Các số này tự điền vào biên bản.`});return H}
  if(type==='bg'&&d.mau==='2'){const H=[];const last=S.records.filter(r=>r.type==='bg'&&r.d.mau==='2'&&r.id!==id).sort((a,b)=>b.updated-a.updated)[0];
    if(last){const ks=['b2_dv','b2_ten','b2_cv','tai'];const diff=ks.filter(k=>last.d[k]&&last.d[k]!==d[k]);
      if(diff.length)H.push({msg:`Lần trước bên nhận là ${titleCase(last.d.b2_ten||'')}, ${last.d.b2_dv||''}.`,l:'Dùng lại thông tin lần trước',f:d=>diff.forEach(k=>d[k]=last.d[k])})}
    return H}
  if(type==='bg'){const H=[];const U=bgUsed(d);if(U.length)H.push({msg:`Tổng cộng ${fnum(bgTotal(d))} thẻ trong ${U.length} đợt. Số này tự in vào dòng TỔNG SỐ.`});
    const last=S.records.filter(r=>r.type==='bg'&&r.d.mau!=='2'&&r.id!==id).sort((a,b)=>b.updated-a.updated)[0];
    if(last){const ks=['b_dia_chi','b_dt','b_xh','b_ten','b_cv'];const diff=ks.filter(k=>last.d[k]&&last.d[k]!==d[k]);
      if(diff.length)H.push({msg:`Lần trước bên nhận là ${titleCase(last.d.b_ten||'')}, ${last.d.b_dia_chi||''}.`,l:'Dùng lại thông tin bên nhận',f:d=>diff.forEach(k=>d[k]=last.d[k])})}
    return H}
  const H=[];const nm=(d.ho_ten||'').trim();const p=nm&&person(nm);
  if(p){const last=lastOf(type,nm,id);
    if(last){const cp=type==='np'?['ly_do','noi_nghi','chung_nhan']:type==='xe'?['xe','ly_do','loai']:['ly_do'];
      const diff=cp.filter(k=>last.d[k]&&last.d[k]!==d[k]);
      if(diff.length)H.push({msg:`Lần trước (${dmy(last.d.ngay_don||iso(new Date(last.updated)))}) ${p.name}: ${diff.map(k=>'“'+String(last.d[k]).slice(0,40)+'”').join(', ')}.`,l:'Dùng lại nội dung lần trước',f:d=>diff.forEach(k=>d[k]=last.d[k])})}
    if(type==='xe'&&!d.xe){const top=Object.entries(p.xe||{}).sort((a,b)=>b[1]-a[1])[0];if(top)H.push({msg:`${p.name} thường dùng xe ${top[0]} (${top[1]} lần).`,l:'Chọn xe '+top[0],f:d=>d.xe=top[0]})}
  }
  if(type==='xe'&&(d.loai||'km')==='km'&&d.xe){const plate=d.xe.trim().toUpperCase(),last=vehLastKm(plate,id);
    if(isFinite(last)&&d.rows&&!String(d.rows[0].a||'').trim())H.push({msg:`Km cuối lần trước của xe ${plate}: ${fnum(last)}.`,l:'Điền làm Km đầu',f:d=>d.rows[0].a=String(last)})}
  if(type==='rn'){const rs=S.records.filter(r=>r.type==='rn'&&r.id!==id&&(!nm||key(r.d.ho_ten)===key(nm))&&r.d.ra&&r.d.ve);
    if(rs.length>=2){const st=median(rs.map(r=>minutesOf(hm(r.d.ra)))),du=median(rs.map(r=>Math.round((new Date(r.d.ve)-new Date(r.d.ra))/6e4)));
      const sh=pad(Math.floor(st/60))+':'+pad(Math.round(st%60));
      if(!d.ra)H.push({msg:`${nm?titleCase(nm)+' thường':'Thường'} ra ngoài khoảng ${sh}, đi ~${durText(Math.round(du))}.`,l:'Điền hôm nay '+sh,f:d=>{d.ra=todayISO()+'T'+sh;const x=new Date(new Date(d.ra).getTime()+du*6e4);d.ve=iso(x)+'T'+pad(x.getHours())+':'+pad(x.getMinutes())}});
      else if(!d.ve)H.push({msg:`Thời gian ra ngoài thường khoảng ${durText(Math.round(du))}.`,l:'Điền giờ về',f:d=>{const x=new Date(new Date(d.ra).getTime()+du*6e4);d.ve=iso(x)+'T'+pad(x.getHours())+':'+pad(x.getMinutes())}})}}
  if(type==='np'&&nm&&!d.tu_ngay){const rs=S.records.filter(r=>r.type==='np'&&key(r.d.ho_ten)===key(nm));if(rs.length>=2){const m=median(rs.map(r=>num(r.d.so_ngay)||0));H.push({msg:`${titleCase(nm)} thường nghỉ khoảng ${fnum(m)} ngày mỗi lần.`})}}
  return H;
}

/* ================= DỮ LIỆU IN ================= */
function vals(type,d){
  const st=S.settings,V={dia_danh:st.diaDanh};
  const one=s=>String(s||'').replace(/\s*\n+\s*/g,' ').trim();
  V.ho_ten=d.ho_ten?titleCase(d.ho_ten):'';V.chuc_vu=one(d.chuc_vu);V.bo_phan=one(d.bo_phan);V.ly_do=one(d.ly_do);V.ly_do2=V.ly_do?' ':'';
  if(type==='np'){Object.assign(V,{so_ngay:d.so_ngay!==''&&d.so_ngay!=null?fday(d.so_ngay):'',nam_phep:d.nam_phep?String(d.nam_phep):'',tu_ngay:dmy(d.tu_ngay),den_ngay:dmy(d.den_ngay),noi_nghi:one(d.noi_nghi),ngay_don:dmy(d.ngay_don),chung_nhan:one(d.chung_nhan),so:one(d.so),ngay_cap:dmy(d.ngay_cap)})}
  const sp=x=>{x=pd(x);return x?[pad(x.getDate()),pad(x.getMonth()+1),String(x.getFullYear())]:['','','']};
  if(type==='kt'){const t=ktSum(d),K=ktK(d),HS=ktH(d),has=K.length||HS.length;
    V.gio=String(d.gio??'').trim()!==''?pad(+d.gio):'';V.ngay_kt=dmy(d.ngay_kt);V.ngay_sh=dmy(d.ngay_sh);
    if(t.tong!=null)V.tong_hs=String(t.tong);
    if(has)Object.assign(V,{hop_le:String(t.hl),thi_moi:String(t.tm),thi_lai:String(t.tl),khong_hl:pad(t.khl),h_tong:String(t.hl)});
    const CB=ktCB(d).filter(x=>String(x).trim()),NP=ktNOP(d).filter(x=>String(x.ten||'').trim());
    V.__paras={c:CB.length?CB.map(x=>({cb:one(x).replace(/\.\s*$/,'')})):[{}],p:(NP.length?NP:[{}]).map((x,i)=>({stt:String(Math.max(CB.length,1)+i+1),xh:x.ten?(x.xh||'Ông'):'',ten:x.ten?titleCase(x.ten):''}))};
    const hk=h=>HANG10.includes(normH(h))?normH(h):'x';
    const kr=t.rows.map(r=>{const o={khoa:one(r.w.khoa),tong:r.nop?String(r.ok):''};o[hk(r.w.hang)]=o.tong;return o});
    LYDO.forEach((l,i)=>HANG10.forEach(h=>{const c=HS.filter(w=>String(w.ly)===String(i)&&ktHang(d,w)===h).length;if(c)V[`lr${i+1}_${h}`]=pad(c)}));
    V.__rows={k:kr,d:HS.map((w,i)=>({stt:String(i+1),ten:w.ten?titleCase(w.ten):'',ns:dmy(w.ns),cccd:one(w.cccd),hang:ktHang(d,w),ly:LYDO[+w.ly]||''}))}}
  if(type==='bg'&&d.mau==='2'){[V.ng_d,V.ng_m,V.ng_y]=sp(d.ngay_lap);const [hh,mi]=String(d.gio||'').split(':');V.gio=hh||'';V.phut=mi||'';
    const [ky,km]=String(d.ky||'').split('-');V.ky_th=km||'';V.ky_nam=ky||'';V.tai=one(d.tai).replace(/[.\s]+$/,'');
    V.a_dv=one(d.a_dv).toLocaleUpperCase('vi');V.b_dv=one(d.b2_dv).toLocaleUpperCase('vi');V.a_ten=d.a_ten?titleCase(one(d.a_ten)):'';V.b_ten=d.b2_ten?titleCase(one(d.b2_ten)):'';
    V.a_cv=one(d.a_cv);V.b_cv=one(d.b2_cv);V.sl=String(d.sl2??'').trim();V.khong_du=String(d.khong_du??'').trim();V.ky_a=V.a_ten;V.ky_b=V.b_ten}
  else if(type==='bg'){[V.ng_d,V.ng_m,V.ng_y]=sp(d.ngay_lap);V.tong_sl=bgUsed(d).length?String(bgTotal(d)):'';
    for(const x of ['a','b']){V[x+'_dia_chi']=one(d[x+'_dia_chi']);V[x+'_dt']=one(d[x+'_dt']);V[x+'_ten']=one(d[x+'_ten']).toLocaleUpperCase('vi');V[x+'_xh']=V[x+'_ten']?(d[x+'_xh']||'Ông'):'';V[x+'_cv']=one(d[x+'_cv'])}
    V.ky_a=d.a_ten?titleCase(d.a_ten):'';V.ky_b=d.b_ten?titleCase(d.b_ten):'';
    V.ky_gap=' '.repeat(Math.max(4,39+Math.round((19-(V.ky_a||'Nguyễn Hồ Hoài Phúc').length)*1.8)));
    V.__rows=bgUsed(d).map((w,i)=>({stt:String(i+1),ten:one(w.ten||d.ten_chung),qc:one(w.qc||d.qc_chung),dvt:one(w.dvt||d.dvt_chung),sl:String(w.sl||'').trim(),gc:gcVal(w)}))}
  if(type==='np'){[V.tu_d,V.tu_m,V.tu_y]=sp(d.tu_ngay);[V.den_d,V.den_m,V.den_y]=sp(d.den_ngay);[V.nd_d,V.nd_m,V.nd_y]=sp(d.ngay_don);[V.cap_d,V.cap_m,V.cap_y]=sp(d.ngay_cap);V.ly_do2=V.ly_do?'\0':''}
  if(type==='xe')V.ly_do2=V.ly_do?'\0':'';
  if(type==='xe'){Object.assign(V,{xe:one(d.xe),tu_ngay:dmy(d.tu_ngay),den_ngay:dmy(d.den_ngay)});
    (d.rows||[]).forEach((w,i)=>{const n=i+1,has=['a','b','c','d'].some(k=>String(w[k]||'').trim());V[`r${n}_stt`]=has?String(n):'';
      if((d.loai||'km')==='km'){const a=num(w.a),b=num(w.b);V[`r${n}_a`]=isFinite(a)?fnum(a):'';V[`r${n}_b`]=isFinite(b)?fnum(b):'';V[`r${n}_c`]=kmVal(w);V[`r${n}_d`]=String(w.d||'').trim()}
      else{V[`r${n}_a`]=one(w.a);V[`r${n}_b`]=dmy(w.b)||one(w.b);V[`r${n}_c`]=String(w.c||'').trim();V[`r${n}_d`]=String(w.d||'').trim()}})}
  if(type==='rn'){const a=d.ra?new Date(d.ra):null,b=d.ve?new Date(d.ve):null,n=d.ngay_don?pd(d.ngay_don):a;
    if(a)Object.assign(V,{ra_gio:pad(a.getHours()),ra_phut:pad(a.getMinutes()),ra_ngay:pad(a.getDate()),ra_thang:pad(a.getMonth()+1),ra_nam:String(a.getFullYear())});
    V.ly_do2=V.ly_do?'\0':'';if(b)V.ve_x='\0';
    if(b)Object.assign(V,{ve_gio:pad(b.getHours()),ve_phut:pad(b.getMinutes()),ve_ngay:pad(b.getDate()),ve_thang:pad(b.getMonth()+1),ve_nam:String(b.getFullYear())});
    if(d.tong_m&&String(d.tong||'').trim())V.tong_tg=String(d.tong).trim();else if(a&&b&&b>a)V.tong_tg=durText(Math.round((b-a)/6e4));
    if(n)Object.assign(V,{don_d:pad(n.getDate()),don_m:pad(n.getMonth()+1),don_y:String(n.getFullYear())})}
  return V;
}
/* Mẫu in HTML — mô phỏng bố cục file Word gốc */
function sheetHTML(type,d){
  if(type==='bg'||type==='kt')return `<div class="sheet rn"><p class="c" style="margin-top:40mm">Không hiển thị được bản xem trước. Hãy dùng “In đúng mẫu (Word)”.</p></div>`;
  const V=vals(type,d);
  const L=(lb,k,after='')=>`<div class="ln"><span class="lb">${lb}</span>${V[k]?`<span class="v">${esc(V[k])}</span>${after?'<span class="lb">'+after+'</span>':''}<span style="flex:1"></span>`:`<span class="dt"></span>${after}`}</div>`;
  const I=(k,w=18,def='')=>V[k]?`<span class="v">${esc(V[k])}</span>`:(def?def:`<span class="ds" style="min-width:${w}mm"></span>`);
  if(type==='np'){
    const left=`<div>
      <p class="c">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</p><p class="c b"><span class="u">Độc lập –Tự do-Hạnh phúc</span></p>
      <p class="c">Số :………./GP-CTGTVT</p><p class="c b" style="margin-top:4pt">ĐƠN XIN NGHỈ PHÉP</p>
      <p class="c">Kính gởi:  - Công ty cổ phần Đào tạo và Dịch vụ GTVT Bình Định</p>
      ${L('Tôi tên:','ho_ten')}${L('Chức vụ:','chuc_vu')}${L('Bộ phận:','bo_phan')}
      <p>Xin được nghỉ: ${I('so_ngay',14)} ngày phép, tiêu chuẩn phép năm: ${I('nam_phep',14,'20<span class="ds" style="min-width:12mm"></span>')}</p>
      <p>Từ ngày: ${I('tu_ngay',26)} đến ngày: ${I('den_ngay',26)}</p>
      ${L('Lý do nghỉ phép:','ly_do')}${V.ly_do?'<p>&nbsp;</p>':'<div class="ln"><span class="dt"></span></div>'}
      ${L('Nơi nghỉ phép:','noi_nghi')}
      <p>Rất mong sự đồng ý của Giám đốc./.</p>
      <p class="r" style="margin-right:6mm">${esc(V.dia_danh)}, ngày ${I('ngay_don',26)}</p>
      <div style="display:grid;grid-template-columns:1fr 1fr"><span>CHỨNG NHẬN</span><span class="c">Người làm đơn</span></div>
      <p>Của ${I('chung_nhan',32)}</p>
    </div>`;
    const right=`<div>
      <div class="hd"><div>CÔNG TY CP ĐÀO TẠO<br>&amp; DỊCH VỤ GTVT<br><span class="ul">BÌNH ĐỊNH</span></div><div style="font-weight:400">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM<br><b class="ul">Độc lập –Tự do-Hạnh phúc</b></div></div>
      <p style="margin:10pt 0 2pt 8mm">Số :${I('so',14)}/GP-CTGTVT</p>
      <p class="c b" style="font-size:1.1em">GIẤY NGHỈ PHÉP</p>
      ${L('Xét Đơn đề nghị nghỉ phép ngày:','ngay_don')}
      <p>Công ty cổ phần Đào tạo và Dịch vụ GTVT Bình Định cấp cho:</p>
      ${L('Ông/bà:','ho_ten')}${L('Chức vụ:','chuc_vu')}${L('Bộ phận:','bo_phan')}
      <p>Được nghỉ phép trong thời gian: ${I('so_ngay',14)} ngày.  Từ ngày: ${I('tu_ngay',24)} đến hết ngày: ${I('den_ngay',24)}</p>
      <p>Số ngày nghỉ phép nêu trên được tính vào thời gian tiêu chuẩn phép năm: ${I('nam_phep',14,'20<span class="ds" style="min-width:12mm"></span>')}</p>
      <p class="r" style="margin-right:6mm">${esc(V.dia_danh)}, ngày ${I('ngay_cap',26)}</p>
      <p class="b" style="margin-left:52%">GIÁM ĐỐC</p>
      <p class="b i" style="margin:0">Xác nhận của cơ quan hoặc chính<br>quyền địa phương nơi nghỉ phép</p><p style="margin-left:8mm;font-size:.85em">(Ký tên và đóng dấu)</p>
    </div>`;
    return `<div class="sheet np">${left}${right}</div>`;
  }
  if(type==='xe'){
    const sh=d.loai==='sh',H=ROWH[sh?'sh':'km'];
    const head=sh?['STT','Hạng/Khóa','Ngày Sát hạch','Số lượng học viên','Nhiên liệu (Lít)']:['STT','KM đầu','Km cuối','Tổng KM sử dụng','Nhiên liệu cấp'];
    let tb='<table class="ft"><tr>'+head.map(h=>`<th>${h}</th>`).join('')+'</tr>';
    for(let n=1;n<=3;n++)tb+='<tr>'+['stt','a','b','c','d'].map(c=>`<td>${esc(V[`r${n}_${c}`]||'')}</td>`).join('')+'</tr>';tb+='</table>';
    const sig=sh?`<div class="sig" style="grid-template-columns:1fr 1fr 1.3fr 1fr"><span>GIÁM ĐỐC</span><span>PHÒNG KH-ĐT</span><span>CƠ SỞ HOÀI NHƠN</span><span>GV ĐỀ NGHỊ</span></div>`:`<div class="sig" style="grid-template-columns:1fr 1fr 1fr"><span>GIÁM ĐỐC</span><span>CƠ SỞ HOÀI NHƠN</span><span>NGƯỜI ĐỀ NGHỊ</span></div>`;
    return `<div class="sheet xe">
      <div class="hd" style="grid-template-columns:1fr 1fr"><div><span class="ul">CÔNG TY CP ĐÀO TẠO VÀ DỊCH VỤ<br>GIAO THÔNG VẬN TẢI BÌNH ĐỊNH</span></div><div>CỘNG HOÀ XÃ HỘI CHỦ NGHĨA VIỆT NAM<br><span class="ul">Độc lập -Tự do- Hạnh phúc</span></div></div>
      <p class="tt">${sh?'GIẤY ĐỀ NGHỊ':'GIẤY XIN'} SỬ DỤNG XE VÀ CẤP NHIÊN LIỆU</p>
      <p class="c">Kính gửi: Giám đốc Công ty Cổ phần đào tạo và dịch vụ GTVT Bình Định</p>
      <div class="ln"><span class="lb">Tôi tên:</span>${V.ho_ten?`<span class="v">${esc(V.ho_ten)}</span><span style="flex:1"></span>`:'<span class="dt"></span>'}<span class="lb">Chức vụ:</span>${V.chuc_vu?`<span class="v">${esc(V.chuc_vu)}</span><span style="flex:.6"></span>`:'<span class="dt" style="flex:.6"></span>'}</div>
      ${L('Đề nghị cho tôi sử dụng xe:','xe')}${L('Lý do:','ly_do')}${V.ly_do?'':'<div class="ln"><span class="dt"></span></div>'}
      <div class="ln"><span class="lb">Thời gian từ ngày:</span>${V.tu_ngay?`<span class="v">${V.tu_ngay}</span><span style="flex:1"></span>`:'<span class="dt"></span>'}<span class="lb">đến ngày:</span>${V.den_ngay?`<span class="v">${V.den_ngay}</span><span style="flex:1"></span>`:'<span class="dt"></span>'}</div>
      <div style="margin-top:3pt">${tb}</div>${sig}</div>`;
  }
  if(type==='rn'){
    const g=(k)=>V[k]?esc(V[k]):'.......';
    return `<div class="sheet rn">
      <div class="hd" style="grid-template-columns:1fr 1.1fr"><div><span class="ul">CÔNG TY CP ĐÀO TẠO VÀ DỊCH VỤ<br>GIAO THÔNG VẬN TẢI BÌNH ĐỊNH</span></div><div>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM<br><span class="ul">Độc lập – Tự do – Hạnh phúc</span><br><span class="i" style="font-weight:400">${esc(V.dia_danh)}, ngày ${V.don_d||'……'} tháng ${V.don_m||'……..'} năm ${V.don_y||'20…..'}</span></div></div>
      <p class="tt" style="margin-top:14mm">GIẤY XIN PHÉP RA NGOÀI TRONG GIỜ LÀM VIỆC</p>
      <p><b>Kính gửi:</b> Ban Giám đốc Công ty Cổ phần Đào tạo và Dịch vụ GTVT Bình Định</p><p style="margin-left:22mm">Phòng  Hành Chính Nhân sự</p>
      ${L('Tôi tên là','ho_ten')}${L('Bộ phận:','bo_phan')}
      <p style="margin-bottom:0">Nay tôi làm đơn này kính xin phép được ra ngoài trong giờ làm việc với lý do:</p>
      ${V.ly_do?`<p class="v">${esc(V.ly_do)}</p>`:'<div class="ln"><span class="dt"></span></div><div class="ln"><span class="dt"></span></div>'}
      <p style="margin-bottom:0;text-align:justify">Thời gian ra ngoài: từ ${g('ra_gio')} giờ ${g('ra_phut')} phút, ngày ${g('ra_ngay')} tháng ${g('ra_thang')} năm ${V.ra_nam||'20.....'}</p>
      <p>Thời gian trở lại làm việc: ${g('ve_gio')} giờ ${g('ve_phut')} phút, ngày ${g('ve_ngay')} tháng ${g('ve_thang')} năm ${V.ve_nam||'20.....'}</p>
      <p>Tổng thời gian xin ra ngoài: ${V.tong_tg?esc(V.tong_tg):'....................'}</p>
      <p>Tôi xin cam kết:</p><p style="margin-left:9mm">•  Hoàn thành đầy đủ công việc được giao trong ngày.</p><p style="margin-left:9mm">•  Chịu trách nhiệm nếu việc ra ngoài làm ảnh hưởng đến tiến độ công việc.</p>
      <p>Kính mong Ban Giám đốc và Cơ sở Hoài Nhơn xem xét, chấp thuận.</p><p>Xin chân thành cảm ơn!</p>
      <div class="sig" style="grid-template-columns:1fr 1fr 1fr"><span>Giám đốc</span><span>Ý kiến CSHN</span><span>Người làm đơn</span></div>
    </div>`;
  }
}
function fname(r){const t=r.type==='bg'&&r.d.mau==='2'?'BanGiaoGPLX_HoSoGoc':{np:'NghiPhep',xe:'SuDungXe',rn:'RaNgoai',bg:'BanGiaoGPLX',kt:'BBKiemTraHoSo'}[r.type];const n=noAcc(titleCase(r.type==='bg'?((r.d.mau==='2'?r.d.b2_ten:r.d.b_ten)||''):(r.d.ho_ten||''))).replace(/[^A-Za-z0-9]/g,'')||'Mau';const dd=(r.d.tu_ngay||r.d.ra||r.d.ngay_sh||r.d.ngay_lap||r.d.ngay_don||todayISO()).slice(0,10).split('-').reverse().join('-');return `${t}_${n}_${dd}`}

/* ================= BỘ HIỂN THỊ MẪU WORD =================
   Đọc trực tiếp document.xml / styles.xml / numbering.xml / settings.xml của file mẫu,
   vẽ ra HTML theo đúng khổ giấy, lề, tab, bảng, đường kẻ. Dùng cho xem trước, In nhanh và Sửa mẫu. */
const WNS='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const SERIF="'Times New Roman','Liberation Serif','Tinos',serif";
const TPLC={};let TPL_READY=null;
const FIELD_LABEL={c_cb:'Cán bộ kiểm tra',p_stt:'STT',p_xh:'Ông/Bà',p_ten:'Người nộp',gio:'giờ',ngay_kt:'ngày kiểm tra',ngay_sh:'ngày sát hạch',cb1:'Cán bộ 1',cb2:'Cán bộ 2',nop_xh:'Ông/Bà',nop:'Người nộp',tong_hs:'Tổng HS',hop_le:'Hợp lệ',thi_moi:'Thi mới',thi_lai:'Thi lại',khong_hl:'Không hợp lệ',k_khoa:'Khóa',k_tong:'Tổng',h_tong:'Tổng hợp lệ',d_stt:'STT',d_ten:'Họ tên',d_ns:'Ngày sinh',d_cccd:'CCCD',d_hang:'Hạng',d_ly:'Lý do',ng_d:'ngày',ng_m:'tháng',ng_y:'năm',a_dia_chi:'Địa chỉ bên A',a_dt:'Điện thoại bên A',a_xh:'Ông/Bà',a_ten:'Đại diện bên A',a_cv:'Chức vụ bên A',b_dia_chi:'Địa chỉ bên B',b_dt:'Điện thoại bên B',b_xh:'Ông/Bà',b_ten:'Đại diện bên B',b_cv:'Chức vụ bên B',ky_a:'Tên ký bên A',ky_gap:'khoảng cách',ky_b:'Tên ký bên B',g_stt:'STT',g_ten:'Tên',g_qc:'Quy cách',g_dvt:'ĐVT',g_sl:'Số lượng',g_gc:'Ghi chú',ho_ten:'Họ tên',chuc_vu:'Chức vụ',bo_phan:'Bộ phận',so_ngay:'Số ngày',nam_phep:'Năm phép',tu_d:'ngày',tu_m:'tháng',tu_y:'năm',den_d:'ngày',den_m:'tháng',den_y:'năm',ly_do:'Lý do',ly_do2:'Lý do (dòng 2)',noi_nghi:'Nơi nghỉ',nd_d:'ngày',nd_m:'tháng',nd_y:'năm',chung_nhan:'Chứng nhận của',so:'Số',ngay_don:'Ngày làm đơn',cap_d:'ngày',cap_m:'tháng',cap_y:'năm',xe:'Biển số xe',tu_ngay:'Từ ngày',den_ngay:'Đến ngày',ra_gio:'giờ',ra_phut:'phút',ra_ngay:'ngày',ra_thang:'tháng',ra_nam:'năm',ve_gio:'giờ',ve_phut:'phút',ve_ngay:'ngày',ve_thang:'tháng',ve_x:'…',ve_nam:'năm',tong_tg:'Tổng thời gian',don_d:'ngày',don_m:'tháng',don_y:'năm'};
Object.entries({ky_th:'tháng kỳ SH',ky_nam:'năm kỳ SH',gio:'giờ',phut:'phút',tai:'địa điểm',a_dv:'đơn vị giao',b_dv:'đơn vị nhận',sl:'số lượng',khong_du:'số HS thiếu',ky_a:'tên bên giao',ky_b:'tên bên nhận',tong_sl:'tổng số lượng',a_ten:'đại diện bên giao',a_cv:'chức vụ bên giao',b_ten:'đại diện bên nhận',b_cv:'chức vụ bên nhận'}).forEach(([k,v])=>{if(!FIELD_LABEL[k])FIELD_LABEL[k]=v});
const fieldLabel=k=>FIELD_LABEL[k]||(/^(k|h)_/.test(k)?k.slice(2):/^lr\d_/.test(k)?'số':null)||(k.match(/^r(\d)_(\w+)$/)?{stt:'STT',a:'cột 1',b:'cột 2',c:'cột 3',d:'cột 4'}[k.split('_')[1]]:k);
function loadTemplates(){
  if(TPL_READY)return TPL_READY;
  TPL_READY=Promise.all(Object.keys(TPL).map(async k=>{
    const z=await JSZip.loadAsync(TPL[k],{base64:true});const g=async n=>z.file(n)?await z.file(n).async('string'):'';
    TPLC[k]={doc:await g('word/document.xml'),styles:await g('word/styles.xml'),numbering:await g('word/numbering.xml'),settings:await g('word/settings.xml'),theme:await g('word/theme/theme1.xml')};
  }));return TPL_READY;
}
/* sửa mẫu — các khóa trong S.tplEdits[mẫu]:
   "<số>"  : nội dung mới của chữ (w:t) thứ <số> trong mẫu gốc (có thể chứa chỗ điền {{...}})
   "d<số>" : xóa dòng (đoạn w:p) thứ <số> của mẫu gốc
   "a<số>" : [các dòng thêm mới] ngay dưới dòng thứ <số>
   "f<số>" : kiểu chữ cho đoạn chữ thứ <số> (hoặc "fi<số>.<j>" cho dòng thêm mới):
             B/b đậm bật/tắt, I/i nghiêng, U/u gạch chân, C/c IN HOA
   Chỗ điền cũng mang kiểu chữ riêng trong cờ: {{khóa~B C|…}} -> tách thành đoạn riêng khi dựng
   Có xóa/thêm dòng thì số thứ tự mục (1. 2. … / a) b) …) trong cùng danh sách được đánh lại.
   mark=true (màn hình sửa mẫu): gắn chỉ số gốc vào XML để biết người dùng đang sửa chỗ nào. */
const XMLNS_XML='http://www.w3.org/XML/1998/namespace';
const NUMRE=/^(\s*)(\d{1,3}|[a-zđ])([.)])(\s)/;
function applyEdits(xml,ed,mark){ed=ed||{};const keys=Object.keys(ed);const struct=keys.some(k=>/^[adf]/.test(k))||Object.values(ed).some(v=>typeof v==='string'&&PHSTY.test(v));
  if(!mark&&!struct){if(!keys.length)return xml;let i=-1;
    return xml.replace(/<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>|<w:t(?:\s[^>]*)?\/>/g,m=>{i++;return (i in ed)?`<w:t xml:space="preserve">${xesc(ed[i])}</w:t>`:m})}
  const doc=new DOMParser().parseFromString(xml,'application/xml');
  [...doc.getElementsByTagNameNS(WNS,'t')].forEach((t,i)=>{if(i in ed){t.textContent=ed[i];t.setAttributeNS(XMLNS_XML,'xml:space','preserve')}if(mark)t.setAttribute('ti',i)});
  const ps=[...doc.getElementsByTagNameNS(WNS,'p')];if(mark)ps.forEach((p,i)=>p.setAttribute('pi',i));
  const tsAll=[...doc.getElementsByTagNameNS(WNS,'t')];
  keys.forEach(k=>{const m=k.match(/^f(\d+)$/);if(m&&tsAll[+m[1]]&&tsAll[+m[1]].parentNode.localName==='r')setFmt(doc,tsAll[+m[1]].parentNode,ed[k])});
  const touched=new Set();keys.forEach(k=>{const m=k.match(/^[ad](\d+)$/);if(m&&ps[+m[1]])touched.add(ps[+m[1]].parentNode)});
  touched.forEach(par=>numRuns(par).forEach(run=>run.forEach(x=>x.p._start=run[0].n)));
  for(const k of keys){const m=k.match(/^a(\d+)$/);if(!m||!ps[+m[1]])continue;let after=ps[+m[1]];
    (ed[k]||[]).forEach((txt,j)=>{const c=cloneLine(doc,ps[+m[1]],txt);const fk=ed['fi'+m[1]+'.'+j];if(fk)setFmt(doc,c.getElementsByTagNameNS(WNS,'r')[0],fk);if(mark){c.setAttribute('ins',m[1]+'.'+j);c.getElementsByTagNameNS(WNS,'t')[0].setAttribute('ins',m[1]+'.'+j)}after.after(c);after=c})}
  for(const k of keys){const m=k.match(/^d(\d+)$/);if(!m||!ps[+m[1]])continue;const p=ps[+m[1]],par=p.parentNode;
    const only=par.localName==='tc'&&[...par.children].filter(x=>x.localName==='p').length===1;
    if(only||kid(kid(p,'pPr'),'sectPr'))[...p.children].forEach(c=>{if(c.localName!=='pPr')c.remove()});else p.remove()}
  touched.forEach(par=>numRuns(par).forEach(run=>{const st=(run.find(x=>x.p._start!=null)||{p:{_start:run[0].n}}).p._start;
    run.forEach((x,i)=>{const v=typeof st==='number'?String(st+i):String.fromCharCode(st.charCodeAt(0)+i);if(v!==String(x.n))setLineNum(x.p,v)})}));
  splitStyled(doc);
  let out=new XMLSerializer().serializeToString(doc);
  if(!out.startsWith('<?xml')&&xml.startsWith('<?xml'))out=xml.slice(0,xml.indexOf('?>')+2)+out;
  return out}
/* kiểu chữ: thêm/tắt thuộc tính trong w:rPr, đúng thứ tự Word yêu cầu */
const PHSTY=/\{\{\w+~[A-Za-z]*[BIUCbiuc][A-Za-z]*\|/;
const RPR_ORDER=['rStyle','rFonts','b','bCs','i','iCs','caps','smallCaps','strike','dstrike','outline','shadow','emboss','imprint','noProof','snapToGrid','vanish','webHidden','color','spacing','w','kern','position','sz','szCs','highlight','u','effect','bdr','shd','fitText','vertAlign','rtl','cs','em','lang','eastAsianLayout','specVanish','oMath'];
function rprPut(doc,rPr,name,val){let e=kid(rPr,name);if(!e){e=doc.createElementNS(WNS,'w:'+name);const oi=RPR_ORDER.indexOf(name);const nx=[...rPr.children].find(c=>RPR_ORDER.indexOf(c.localName)>oi);rPr.insertBefore(e,nx||null)}
  if(val==null)e.removeAttributeNS(WNS,'val');else e.setAttributeNS(WNS,'w:val',val)}
function setFmt(doc,r,fl){if(!r||!fl)return;let rPr=kid(r,'rPr');if(!rPr){rPr=doc.createElementNS(WNS,'w:rPr');r.insertBefore(rPr,r.firstChild)}
  for(const ch of fl){if(ch==='B'){rprPut(doc,rPr,'b');rprPut(doc,rPr,'bCs')}else if(ch==='b'){rprPut(doc,rPr,'b','0');rprPut(doc,rPr,'bCs','0')}
    else if(ch==='I'){rprPut(doc,rPr,'i');rprPut(doc,rPr,'iCs')}else if(ch==='i'){rprPut(doc,rPr,'i','0');rprPut(doc,rPr,'iCs','0')}
    else if(ch==='U')rprPut(doc,rPr,'u','single');else if(ch==='u')rprPut(doc,rPr,'u','none');
    else if(ch==='C')rprPut(doc,rPr,'caps');else if(ch==='c')rprPut(doc,rPr,'caps','0')}}
/* chỗ điền có kiểu chữ riêng -> tách thành đoạn chữ (run) riêng mang kiểu đó */
function splitStyled(doc){
  for(const t of [...doc.getElementsByTagNameNS(WNS,'t')]){const s=t.textContent;if(!PHSTY.test(s))continue;const r=t.parentNode;
    if(r.localName!=='r'||[...r.children].some(c=>c.localName!=='rPr'&&c!==t))continue;
    const segs=[];let last=0,m;const re=/\{\{(\w+)(?:~(\w+))?\|([^}]*)\}\}/g;
    while((m=re.exec(s))){const st=(m[2]||'').replace(/[lrs]/g,'');if(!st)continue;if(m.index>last)segs.push([s.slice(last,m.index),'']);segs.push([m[0],st]);last=m.index+m[0].length}
    if(last<s.length)segs.push([s.slice(last),'']);
    for(const [tx,st] of segs){const c=r.cloneNode(true);const tt=c.getElementsByTagNameNS(WNS,'t')[0];tt.textContent=tx;tt.setAttributeNS(XMLNS_XML,'xml:space','preserve');if(st)setFmt(doc,c,st);r.parentNode.insertBefore(c,r)}
    r.remove()}}
const lineText=p=>[...p.getElementsByTagNameNS(WNS,'t')].map(t=>t.textContent).join('');
/* các nhóm đoạn liền nhau bắt đầu bằng “1.” “2)” “a.” … (cùng kiểu số, cùng dấu) */
function numRuns(par){const runs=[];let run=null;
  for(const el of par.children){if(el.localName!=='p'){run=null;continue}const tx=lineText(el);const m=tx.startsWith('{{')?null:tx.match(NUMRE);
    if(!m){if(tx.trim())run=null;continue}const dig=/\d/.test(m[2]);const n=dig?+m[2]:m[2];
    if(run&&run.kind===(dig?'d':'l')+m[3])run.push({p:el,n});else{run=[{p:el,n}];run.kind=(dig?'d':'l')+m[3];runs.push(run)}}
  return runs}
function setLineNum(p,v){for(const t of p.getElementsByTagNameNS(WNS,'t')){const s=t.textContent;if(!s.trim())continue;
  if(/^\s*(\d{1,3}|[a-zđ])$/.test(s)){t.textContent=s.replace(/(\d{1,3}|[a-zđ])/,v);return}
  const m=s.match(/^(\s*)(\d{1,3}|[a-zđ])([.)])/);if(m)t.textContent=m[1]+v+s.slice(m[1].length+m[2].length);return}}
/* dòng mới: giữ định dạng của dòng phía trên, chỉ 1 đoạn chữ */
function cloneLine(doc,p,txt){const c=p.cloneNode(true);c.removeAttribute('pi');c.removeAttribute('ins');
  const r0=[...c.children].find(x=>x.localName==='r'&&x.getElementsByTagNameNS(WNS,'t').length);
  [...c.children].forEach(x=>{if(x.localName!=='pPr'&&x!==r0)x.remove()});const sp=kid(kid(c,'pPr'),'sectPr');if(sp)sp.remove();
  let r=r0;if(!r){r=doc.createElementNS(WNS,'w:r');const mrp=kid(kid(c,'pPr'),'rPr');if(mrp)r.appendChild(mrp.cloneNode(true));c.appendChild(r)}
  [...r.children].forEach(x=>{if(x.localName!=='rPr')x.remove()});
  const t=doc.createElementNS(WNS,'w:t');t.setAttributeNS(XMLNS_XML,'xml:space','preserve');t.textContent=txt;r.appendChild(t);return c}
const TPL_GEN={xe_km:'A4',xe_sh:'A4'};
const TPL_SHIFT={bg:{gen:'tong',at:31,by:2}};
const tplEdits=k=>{const T=S.tplEdits||{};const sh=TPL_SHIFT[k];if(sh&&T[k]&&(S.tplGen||{})[k]!==sh.gen){const o=T[k],n={};for(const i in o){if(/^\d+$/.test(i))n[+i>=sh.at?+i+sh.by:i]=o[i];else n[i]=o[i]}T[k]=n;S.tplGen=S.tplGen||{};S.tplGen[k]=sh.gen}if(TPL_GEN[k]&&T[k]&&(S.tplGen||{})[k]!==TPL_GEN[k])delete T[k];return T[k]||{}};

/* ---------- tiện ích XML ---------- */
const kid=(el,n)=>{if(!el)return null;for(const c of el.children)if(c.localName===n)return c;return null};
const kids=(el,n)=>el?[...el.children].filter(c=>c.localName===n):[];
const av=(el,n='val')=>el?(el.getAttributeNS(WNS,n)??el.getAttribute('w:'+n)):null;
const tw=v=>v==null||v===''?null:+v/20;   // twip -> pt
const onoff=el=>el?!(['0','false','off'].includes(av(el))):undefined;

function wctx(parts){
  const P=new DOMParser();const doc=P.parseFromString(parts.doc,'application/xml');
  const st=parts.styles?P.parseFromString(parts.styles,'application/xml'):null;
  const nu=parts.numbering?P.parseFromString(parts.numbering,'application/xml'):null;
  const se=parts.settings?P.parseFromString(parts.settings,'application/xml'):null;
  let minorFont='Calibri',majorFont='Cambria';
  if(parts.theme){const th=P.parseFromString(parts.theme,'application/xml');const mn=th.getElementsByTagNameNS('*','minorFont')[0],mj=th.getElementsByTagNameNS('*','majorFont')[0];
    if(mn){const l=kid(mn,'latin');if(l)minorFont=l.getAttribute('typeface')}if(mj){const l=kid(mj,'latin');if(l)majorFont=l.getAttribute('typeface')}}
  const styles={};let defP=null,defT=null;
  if(st){for(const s of st.getElementsByTagNameNS(WNS,'style')){const id=av(s,'styleId');styles[id]=s;if(av(s,'default')==='1'){if(av(s,'type')==='paragraph')defP=id;if(av(s,'type')==='table')defT=id}}}
  const dd=st&&st.getElementsByTagNameNS(WNS,'docDefaults')[0];
  const ctx={doc,styles,defP,defT,minorFont,majorFont,
    ddP:dd?kid(kid(dd,'pPrDefault'),'pPr'):null,ddR:dd?kid(kid(dd,'rPrDefault'),'rPr'):null,
    tabDef:tw(av(se&&se.getElementsByTagNameNS(WNS,'defaultTabStop')[0]))||36,num:{},abs:{},compat:15};
  if(se){for(const c of se.getElementsByTagNameNS(WNS,'compatSetting'))if(av(c,'name')==='compatibilityMode')ctx.compat=+av(c,'val')||15;if(!se.getElementsByTagNameNS(WNS,'compatSetting').length)ctx.compat=12}
  if(nu){for(const a of nu.getElementsByTagNameNS(WNS,'abstractNum'))ctx.abs[av(a,'abstractNumId')]=a;
    for(const n of nu.getElementsByTagNameNS(WNS,'num'))ctx.num[av(n,'numId')]=av(kid(n,'abstractNumId'));}
  return ctx;
}
function styleChain(ctx,id){const out=[];let g=0;while(id&&ctx.styles[id]&&g++<10){out.unshift(ctx.styles[id]);id=av(kid(ctx.styles[id],'basedOn'))}return out}
/* gộp thuộc tính đoạn */
function mergeP(o,pPr){if(!pPr)return o;
  const sp=kid(pPr,'spacing');if(sp){if(av(sp,'before')!=null)o.before=tw(av(sp,'before'));if(av(sp,'after')!=null)o.after=tw(av(sp,'after'));o.aa=onoff(kid(pPr,'spacing'))&&['1','true','on'].includes(av(sp,'afterAutospacing'))?1:(av(sp,'afterAutospacing')!=null?0:o.aa);o.ba=['1','true','on'].includes(av(sp,'beforeAutospacing'))?1:(av(sp,'beforeAutospacing')!=null?0:o.ba);if(av(sp,'line')!=null){o.line=+av(sp,'line');o.rule=av(sp,'lineRule')||'auto'}}
  const jc=kid(pPr,'jc');if(jc)o.jc=av(jc);
  const ind=kid(pPr,'ind');if(ind){const L=av(ind,'left')??av(ind,'start'),R=av(ind,'right')??av(ind,'end');if(L!=null)o.indL=tw(L);if(R!=null)o.indR=tw(R);
    if(av(ind,'firstLine')!=null){o.first=tw(av(ind,'firstLine'));o.hang=0}if(av(ind,'hanging')!=null){o.hang=tw(av(ind,'hanging'));o.first=0}}
  const tabs=kid(pPr,'tabs');if(tabs){o.tabs=[...(o.tabs||[])];for(const t of kids(tabs,'tab')){const pos=tw(av(t,'pos')),v=av(t,'val');o.tabs=o.tabs.filter(x=>Math.abs(x.pos-pos)>.01);if(v!=='clear')o.tabs.push({pos,val:v})}}
  const np=kid(pPr,'numPr');if(np){o.numId=av(kid(np,'numId'));o.ilvl=av(kid(np,'ilvl'))||'0'}
  return o}
function mergeR(o,rPr,ctx){if(!rPr)return o;
  for(const [n,k] of [['b','b'],['i','i'],['caps','caps'],['strike','strike'],['vanish','hide']]){const e=kid(rPr,n);if(e)o[k]=onoff(e)}
  const u=kid(rPr,'u');if(u)o.u=av(u)&&av(u)!=='none';
  const sz=kid(rPr,'sz');if(sz)o.sz=+av(sz)/2;
  const f=kid(rPr,'rFonts');if(f){const a=av(f,'ascii')||av(f,'hAnsi');const at=av(f,'asciiTheme')||av(f,'hAnsiTheme');if(a)o.font=a;else if(at)o.font=/major/.test(at)?ctx.majorFont:ctx.minorFont}
  const c=kid(rPr,'color');if(c&&av(c)&&av(c)!=='auto')o.color='#'+av(c);
  const va=kid(rPr,'vertAlign');if(va)o.va=av(va);
  const ls=kid(rPr,'spacing');if(ls&&av(ls)!=null)o.ls=+av(ls)/20;
  const wsc=kid(rPr,'w');if(wsc&&av(wsc))o.scale=+av(wsc)/100;
  return o}
function pProps(ctx,p,tblStyle){
  let o={before:0,after:0,line:240,rule:'auto',jc:'left',indL:0,indR:0,first:0,hang:0,tabs:[]};
  mergeP(o,ctx.ddP);if(tblStyle)for(const s of styleChain(ctx,tblStyle))mergeP(o,kid(s,'pPr'));
  const pPr=kid(p,'pPr');const sid=av(kid(pPr,'pStyle'))||ctx.defP;for(const s of styleChain(ctx,sid))mergeP(o,kid(s,'pPr'));
  mergeP(o,pPr);
  if(o.numId&&ctx.num[o.numId]!=null){const a=ctx.abs[ctx.num[o.numId]];const lv=a&&kids(a,'lvl').find(l=>av(l,'ilvl')===o.ilvl);
    if(lv){o.bullet={text:av(kid(lv,'lvlText')),fmt:av(kid(lv,'numFmt')),start:+(av(kid(lv,'start'))||1),abs:ctx.num[o.numId],rp:mergeR({},kid(lv,'rPr'),ctx)};const lo=mergeP({},kid(lv,'pPr'));
      const own=mergeP({},pPr);if(own.indL==null&&lo.indL!=null)o.indL=lo.indL;if(own.hang==null&&own.first==null){if(lo.hang!=null){o.hang=lo.hang;o.first=0}}
      if(lo.tabs&&!(own.tabs&&own.tabs.length))o.tabs=[...o.tabs,...lo.tabs]}}
  o.sid=sid;return o}
function rProps(ctx,r,pp,tblStyle){
  let o={sz:10,font:'Times New Roman'};mergeR(o,ctx.ddR,ctx);
  if(tblStyle)for(const s of styleChain(ctx,tblStyle))mergeR(o,kid(s,'rPr'),ctx);
  for(const s of styleChain(ctx,pp.sid))mergeR(o,kid(s,'rPr'),ctx);
  const rPr=r?kid(r,'rPr'):null;const rs=av(kid(rPr,'rStyle'));if(rs)for(const s of styleChain(ctx,rs))mergeR(o,kid(s,'rPr'),ctx);
  mergeR(o,rPr,ctx);return o}
const fam=f=>/times/i.test(f||'')?SERIF:`'${String(f).replace(/'/g,'')}',${SERIF}`;
function rCss(rp){return `font-family:${fam(rp.font)};font-size:${rp.sz}pt;${rp.b?'font-weight:700;':''}${rp.i?'font-style:italic;':''}${rp.u?'text-decoration:underline;':''}${rp.strike?'text-decoration:line-through;':''}${rp.caps?'text-transform:uppercase;':''}${rp.color?'color:'+rp.color+';':''}${rp.ls?'letter-spacing:'+rp.ls+'pt;':''}${rp.va==='superscript'?'vertical-align:super;font-size:'+rp.sz*.65+'pt;':''}${rp.va==='subscript'?'vertical-align:sub;font-size:'+rp.sz*.65+'pt;':''}`}
const BULLET={'':'•','':'▪','':'➢','':'❖','':'✓','':'□'};
let _cv;function measure(text,rp){_cv=_cv||document.createElement('canvas').getContext('2d');_cv.font=`${rp.i?'italic ':''}${rp.b?'bold ':''}${rp.sz}pt ${fam(rp.font)}`;let w=_cv.measureText(text).width*0.75;if(rp.caps)w*=1.12;if(rp.ls)w+=rp.ls*text.length;return w}/* px->pt */

/* gom các phần tử trong đoạn theo thứ tự */
function pItems(ctx,p,pp,tblStyle){
  const items=[];
  const walk=el=>{for(const c of el.children){const n=c.localName;
    if(n==='r'){const rp=rProps(ctx,c,pp,tblStyle);if(rp.hide)continue;
      for(const x of c.children){const m=x.localName;
        if(m==='t'){items.push({k:'t',text:x.textContent,rp,el:x})}
        else if(m==='tab')items.push({k:'tab',rp});
        else if(m==='br'||m==='cr'){const ty=av(x,'type');items.push({k:ty==='column'?'col':ty==='page'?'page':'br',rp})}
        else if(m==='noBreakHyphen')items.push({k:'t',text:'-',rp});
        else if(m==='sym'){const ch=String.fromCharCode(parseInt(av(x,'char'),16));items.push({k:'t',text:BULLET[ch]||ch,rp})}
        else if(m==='drawing'||m==='AlternateContent'){const an=x.getElementsByTagNameNS('*','anchor')[0];if(an&&!(m==='AlternateContent'&&!kid(x,'Choice')))items.push({k:'shape',an,rp})}
      }}
    else if(n==='AlternateContent'){const ch=kid(c,'Choice');if(ch)walk(ch)}
    else if(['hyperlink','smartTag','ins','sdt','sdtContent','fldSimple','customXml'].includes(n))walk(c);
  }};
  walk(p);return items;
}
/* đường kẻ / hình neo (anchor) → div tuyệt đối */
function shapeHTML(an,pp,ctx2){
  const E=v=>(+v||0)/12700;
  const ph=an.getElementsByTagNameNS('*','positionH')[0],pv=an.getElementsByTagNameNS('*','positionV')[0];
  const ex=an.getElementsByTagNameNS('*','extent')[0];
  const off=e=>{const o=e&&e.getElementsByTagNameNS('*','posOffset')[0];return o?E(o.textContent):0};
  const al=e=>{const o=e&&e.getElementsByTagNameNS('*','align')[0];return o?o.textContent:null};
  const rH=ph&&ph.getAttribute('relativeFrom'),rV=pv&&pv.getAttribute('relativeFrom');
  const w=E(ex&&ex.getAttribute('cx')),h=E(ex&&ex.getAttribute('cy'));
  const ln=an.getElementsByTagNameNS('*','ln')[0];const lw=ln&&ln.getAttribute('w')?E(ln.getAttribute('w')):.75;
  const geom=an.getElementsByTagNameNS('*','prstGeom')[0];const isLine=geom&&/line|connector/i.test(geom.getAttribute('prst'))||h===0;
  let left=off(ph);const a=al(ph);if(a==='center')left=(ctx2.colW-w)/2;else if(a==='right')left=ctx2.colW-w;
  if(rH==='page')left-=ctx2.mL;if(rH==='character')left+=pp.indL||0;
  left-=(pp.indL||0);   // div nằm trong vùng đã thụt lề
  const top=off(pv);
  if(rV==='page'||rV==='margin')return `<div class="wshape" data-abs="1" data-top="${rV==='page'?top:top+ctx2.mT}" data-left="${left+(pp.indL||0)+ctx2.mL}" style="position:absolute;width:${w}pt;${isLine?`border-top:${Math.max(lw,.5)}pt solid #000;height:0`:`height:${h}pt;border:${Math.max(lw,.5)}pt solid #000`}"></div>`;
  return `<div class="wshape" style="position:absolute;left:${left}pt;top:${top}pt;width:${w}pt;${isLine?`border-top:${Math.max(lw,.5)}pt solid #000;height:0`:`height:${h}pt;border:${Math.max(lw,.5)}pt solid #000`};pointer-events:none"></div>`;
}
/* đoạn văn bản: text → HTML (chế độ sửa: tách chỗ điền thành ô khóa) */
const PHRE=/\{\{(\w+)(?:~(\w+))?\|([^}]*)\}\}/g;
function textHTML(it,mode){
  const css=rCss(it.rp);
  if(mode!=='edit'||!it.el)return `<span style="${css}">${esc(it.text)}</span>`;
  const ti=it.el._ti;let out='',last=0,m;PHRE.lastIndex=0;const s=it.text;
  while((m=PHRE.exec(s))){if(m.index>last)out+=`<span class="wed" contenteditable="plaintext-only" spellcheck="false" data-ti="${ti}" style="${css}">${esc(s.slice(last,m.index))}</span>`;
    out+=`<span class="wph" contenteditable="false" data-ti="${ti}" data-raw="${esc(m[0])}" title="Chỗ điền: ${esc(fieldLabel(m[1]))}" style="${css}">${esc(fieldLabel(m[1]))}</span>`;last=m.index+m[0].length}
  if(last<s.length)out+=`<span class="wed" contenteditable="plaintext-only" spellcheck="false" data-ti="${ti}" style="${css}">${esc(s.slice(last))}</span>`;
  return out;
}
function numFmtVal(n,f){if(f==='lowerLetter')return String.fromCharCode(96+((n-1)%26)+1);if(f==='upperLetter')return String.fromCharCode(64+((n-1)%26)+1);
  if(f==='lowerRoman'||f==='upperRoman'){const r=[[1000,'m'],[900,'cm'],[500,'d'],[400,'cd'],[100,'c'],[90,'xc'],[50,'l'],[40,'xl'],[10,'x'],[9,'ix'],[5,'v'],[4,'iv'],[1,'i']];let x='',v=n;for(const [a,b] of r)while(v>=a){x+=b;v-=a}return f==='upperRoman'?x.toUpperCase():x}return String(n)}
function numText(ctx,pp){const b=pp.bullet;if(b.fmt==='bullet')return BULLET[b.text]||b.text||'•';
  const key=b.abs+':';const lvl=+pp.ilvl;ctx.cnt=ctx.cnt||{};const arr=ctx.cnt[key]=ctx.cnt[key]||[];
  arr[lvl]=(arr[lvl]==null?b.start-1:arr[lvl])+1;arr.length=lvl+1;
  return String(b.text||'').replace(/%(\d)/g,(m,d)=>numFmtVal(arr[+d-1]||1,+d-1===lvl?b.fmt:'decimal'))}
function renderPara(ctx,p,o){
  const pp=pProps(ctx,p,o.tblStyle);if(pp.aa)pp.after=14;if(pp.ba)pp.before=14;o.lastAA=pp.aa?pp.after:0;const items=pItems(ctx,p,pp,o.tblStyle);
  const markRp=rProps(ctx,null,pp,o.tblStyle);const mrp=kid(kid(p,'pPr'),'rPr');if(mrp)mergeR(markRp,mrp,ctx);
  const sizes=items.filter(x=>x.k==='t'&&x.text.length).map(x=>x.rp.sz);const maxSz=Math.max(markRp.sz,...(sizes.length?sizes:[markRp.sz]));
  const lhMult=pp.rule==='auto'?pp.line/240*1.15:null,lhPt=pp.rule==='auto'?lhMult*maxSz:pp.line/20;
  const lhCss=pp.rule==='auto'?`line-height:${lhMult.toFixed(4)};`:pp.rule==='exact'?`line-height:${lhPt}pt;`:`line-height:max(${lhPt}pt,1.15em);`;
  const align={both:'justify',distribute:'justify',center:'center',right:'right',end:'right',left:'left',start:'left'}[pp.jc]||'left';
  const shapes=items.filter(x=>x.k==='shape').map(x=>shapeHTML(x.an,pp,o)).join('');
  const bullet=pp.bullet&&pp.bullet.fmt!=='none'?{k:'t',text:numText(ctx,pp),rp:{...markRp,color:undefined,u:false,...pp.bullet.rp,font:pp.bullet.rp.font&&!/symbol|wingdings/i.test(pp.bullet.rp.font)?pp.bullet.rp.font:markRp.font},bul:1}:null;
  const all=bullet?[bullet,{k:'tab',rp:markRp,bul:1},...items.filter(x=>x.k!=='shape')]:items.filter(x=>x.k!=='shape');
  const hasTab=all.some(x=>x.k==='tab');
  const base=`position:relative;margin:${pp.before}pt 0 ${pp.after}pt 0;padding-top:0;padding-bottom:0;text-align:${align};${align==='justify'&&ctx.compat>=15?'word-spacing:-0.05em;':''}${lhCss}font-size:${markRp.sz}pt;font-family:${fam(markRp.font)};`;
  const pageBrk=all.some(x=>x.k==='col')?'break-after:column;':'';
  const da=o.mode!=='edit'?'':p.hasAttribute('ins')?` data-ins="${p.getAttribute('ins')}"`:p.hasAttribute('pi')?` data-pi="${p.getAttribute('pi')}"`:'';
  if(!hasTab){
    let inner='';for(const it of all){if(it.k==='t')inner+=textHTML(it,o.mode);else if(it.k==='br')inner+='<br>'}
    if(!all.some(x=>x.k==='t'&&x.text.length))inner+=`<span style="${rCss(markRp)}">​</span>`;
    const ti=pp.first?`text-indent:${pp.first}pt;`:pp.hang?`text-indent:${-pp.hang}pt;`:'';
    return `<div class="wp"${da} style="${base}padding-left:${pp.indL}pt;padding-right:${pp.indR}pt;${ti}white-space:pre-wrap;${pageBrk}">${shapes?`<div style="position:absolute;left:${pp.indL}pt;top:0;width:0;height:0">${shapes}</div>`:''}${inner}</div>`;
  }
  /* có tab: dàn từng dòng theo điểm dừng tab */
  const lines=[[]];for(const it of all){if(it.k==='br')lines.push([]);else lines[lines.length-1].push(it)}
  const W=o.colW;let html='';let fallback=false;
  const stops=[...pp.tabs].sort((a,b)=>a.pos-b.pos);
  const lineHtml=lines.map((ln,li)=>{
    let x=li===0?pp.indL+(pp.first||0)-(pp.hang||0):pp.indL;const segs=[];let cur={x,stop:null,items:[]};
    const flush=()=>{const w=cur.items.reduce((s,it)=>s+measure(it.text,it.rp),0);let L=cur.x;
      if(cur.stop){if(cur.stop.val==='center')L=cur.stop.pos-w/2;else if(cur.stop.val==='right'||cur.stop.val==='end')L=cur.stop.pos-w;else L=cur.stop.pos}
      segs.push({L,items:cur.items});return L+w};
    for(const it of ln){
      if(it.k==='tab'){x=flush();let st=stops.find(s=>s.pos>x+.5&&s.val!=='bar');
        if(!st&&pp.hang&&pp.indL>x+.5)st={pos:pp.indL,val:'left'};
        if(!st){const d=ctx.tabDef;st={pos:Math.floor(x/d+1)*d,val:'left'}}
        cur={x:st.pos,stop:st,items:[]};x=st.pos}
      else if(it.k==='t')cur.items.push(it)}
    x=flush();if(x>W+2)fallback=true;
    const h=lhPt;
    return `<div style="position:relative;height:${h}pt;white-space:pre">${segs.map(s=>`<span style="position:absolute;left:${s.L}pt;top:0">${s.items.map(it=>textHTML(it,o.mode)).join('')||''}</span>`).join('')}</div>`;
  });
  if(fallback){/* quá dài: hiển thị thường, tab = khoảng trắng */
    let inner='';for(const it of all){if(it.k==='t')inner+=textHTML(it,o.mode);else if(it.k==='tab')inner+='<span style="display:inline-block;width:36pt"></span>';else if(it.k==='br')inner+='<br>'}
    return `<div class="wp"${da} style="${base}padding-left:${pp.indL}pt;padding-right:${pp.indR}pt;white-space:pre-wrap">${shapes?`<div style="position:absolute;left:${pp.indL}pt;top:0">${shapes}</div>`:''}${inner}</div>`;
  }
  return `<div class="wp"${da} style="${base}text-align:left;${pageBrk}">${shapes?`<div style="position:absolute;left:${pp.indL}pt;top:0">${shapes}</div>`:''}${lineHtml.join('')}</div>`;
}
function bCss(e){if(!e)return null;const v=av(e);if(!v||v==='nil'||v==='none')return 'none';const sz=Math.max((+av(e,'sz')||4)/8,.5);const c=av(e,'color');return `${sz}pt ${v==='double'?'double':v==='dotted'?'dotted':v==='dashed'?'dashed':'solid'} ${c&&c!=='auto'?'#'+c:'#000'}`}
const bwOf=b=>{const m=/^([\d.]+)pt/.exec(b||'');return m?+m[1]:0};
function renderTable(ctx,tbl,o){
  const tp=kid(tbl,'tblPr');const tsid=av(kid(tp,'tblStyle'))||ctx.defT;const chain=styleChain(ctx,tsid);
  const B={top:null,left:null,bottom:null,right:null,insideH:null,insideV:null};let cm={l:5.4,r:5.4,t:0,b:0};let ind=0;
  const rdB=(el)=>{if(!el)return;for(const k of Object.keys(B)){const e=kid(el,k)||(k==='left'?kid(el,'start'):k==='right'?kid(el,'end'):null);if(e)B[k]=bCss(e)}};
  const rdM=(el)=>{if(!el)return;const g=n=>{const e=kid(el,n);return e?tw(av(e,'w')):null};const L=g('left')??g('start'),R=g('right')??g('end'),T=g('top'),Bo=g('bottom');if(L!=null)cm.l=L;if(R!=null)cm.r=R;if(T!=null)cm.t=T;if(Bo!=null)cm.b=Bo};
  for(const s of chain){const x=kid(s,'tblPr');if(x){rdB(kid(x,'tblBorders'));rdM(kid(x,'tblCellMar'));const ti=kid(x,'tblInd');if(ti)ind=tw(av(ti,'w'))}}
  if(tp){rdB(kid(tp,'tblBorders'));rdM(kid(tp,'tblCellMar'));const ti=kid(tp,'tblInd');if(ti)ind=tw(av(ti,'w'))}
  const grid=kids(kid(tbl,'tblGrid'),'gridCol').map(g=>tw(av(g,'w')));
  const rows=kids(tbl,'tr');
  // lưới ô: vị trí cột bắt đầu, gộp dọc
  const M=rows.map(tr=>{let c=0;return kids(tr,'tc').map(tc=>{const pr=kid(tc,'tcPr');const span=+av(kid(pr,'gridSpan'))||1;const vm=kid(pr,'vMerge');const cell={tc,pr,col:c,span,vm:vm?(av(vm)==='restart'?'start':'cont'):null};c+=span;return cell})});
  M.forEach((r,ri)=>r.forEach(cell=>{if(cell.vm==='start'){let n=1;for(let k=ri+1;k<M.length;k++){const x=M[k].find(z=>z.col===cell.col);if(x&&x.vm==='cont')n++;else break}cell.rows=n}}));
  const totW=grid.reduce((a,b)=>a+b,0);
  let h=`<table style="border-collapse:collapse;table-layout:fixed;width:${totW}pt;margin-left:${ctx.compat>=15?ind:ind-cm.l}pt;position:relative"><colgroup>${grid.map(w=>`<col style="width:${w}pt">`).join('')}</colgroup>`;
  rows.forEach((tr,ri)=>{const trp=kid(tr,'trPr');const th=kid(trp,'trHeight');const hh=th?tw(av(th)):null;const hr=th&&av(th,'hRule');
    h+=`<tr style="${hh?(hr==='exact'?`height:${hh}pt`:`height:${hh}pt`):''}">`;
    M[ri].forEach(cell=>{if(cell.vm==='cont')return;
      const pr=cell.pr;const w=grid.slice(cell.col,cell.col+cell.span).reduce((a,b)=>a+b,0);
      const last=ri+(cell.rows||1)-1;
      const bd={top:ri===0?B.top:B.insideH,bottom:last===rows.length-1?B.bottom:B.insideH,left:cell.col===0?B.left:B.insideV,right:cell.col+cell.span>=grid.length?B.right:B.insideV};
      const tb=kid(pr,'tcBorders');if(tb)for(const k of ['top','bottom','left','right']){const e=kid(tb,k)||(k==='left'?kid(tb,'start'):k==='right'?kid(tb,'end'):null);if(e)bd[k]=bCss(e)}
      const va=av(kid(pr,'vAlign'));const shd=kid(pr,'shd');const fill=shd&&av(shd,'fill')&&av(shd,'fill')!=='auto'?'#'+av(shd,'fill'):'';
      let mm={...cm};const tcm=kid(pr,'tcMar');if(tcm){const g=n=>{const e=kid(tcm,n);return e?tw(av(e,'w')):null};mm.l=g('left')??g('start')??mm.l;mm.r=g('right')??g('end')??mm.r;mm.t=g('top')??mm.t;mm.b=g('bottom')??mm.b}
      const inner=renderBlocks(ctx,[...cell.tc.children],{...o,colW:w-mm.l-mm.r,tblStyle:tsid,inCell:true});
      h+=`<td ${cell.span>1?`colspan="${cell.span}"`:''} ${cell.rows>1?`rowspan="${cell.rows}"`:''} style="vertical-align:${va==='center'?'middle':va==='bottom'?'bottom':'top'};padding:${mm.t}pt ${Math.max(0,mm.r-bwOf(bd.right)/2)}pt ${mm.b}pt ${Math.max(0,mm.l-bwOf(bd.left)/2)}pt;${['top','bottom','left','right'].map(k=>`border-${k}:${bd[k]||'none'};`).join('')}${fill&&!/^#?f{6}$/i.test(fill)?'background:'+fill+';':''}overflow:visible">${inner}</td>`});
    h+='</tr>'});
  return h+'</table>';
}
function renderBlocks(ctx,els,o){let h='';let prevAA=0;for(const el of els){const n=el.localName;
  if(n==='p'){const oo={...o,prevAA};h+=renderPara(ctx,el,oo);prevAA=oo.lastAA||0;continue}prevAA=0;if(n==='tbl')h+=renderTable(ctx,el,o);
  else if(n==='sdt'){const c=kid(el,'sdtContent');if(c)h+=renderBlocks(ctx,[...c.children],o)}}return h}
/* toàn bộ tài liệu → <section class="wsheet"> */
function renderWord(parts,mode){
  const ctx=wctx(parts);ctx.cnt={};const body=ctx.doc.getElementsByTagNameNS(WNS,'body')[0];
  if(mode==='edit'){let i=0;for(const t of ctx.doc.getElementsByTagNameNS(WNS,'t')){t._ti=t.hasAttribute('ins')?'i'+t.getAttribute('ins'):t.hasAttribute('ti')?t.getAttribute('ti'):i;i++}}
  // tách các phần theo dấu ngắt phần (sectPr nằm trong đoạn cuối mỗi phần)
  const secs=[];let curEls=[];
  for(const el of body.children){if(el.localName==='sectPr')continue;curEls.push(el);
    const sp=el.localName==='p'?kid(kid(el,'pPr'),'sectPr'):null;if(sp){secs.push({els:curEls,sp});curEls=[]}}
  secs.push({els:curEls,sp:kid(body,'sectPr')});
  let html='',W0=0,H0=0;
  for(const sc of secs){if(!sc.els.length&&secs.length>1)continue;
    const sp=sc.sp,pg=kid(sp,'pgSz'),mg=kid(sp,'pgMar'),co=kid(sp,'cols');
    const W=tw(av(pg,'w'))||595,H=tw(av(pg,'h'))||842;const m={t:tw(av(mg,'top'))||72,r:tw(av(mg,'right'))||72,b:tw(av(mg,'bottom'))||72,l:tw(av(mg,'left'))||72};
    const ncol=+av(co,'num')||1,gap=tw(av(co,'space'))||36;const textW=W-m.l-m.r;const colW=(textW-(ncol-1)*gap)/ncol;
    if(!W0){W0=W;H0=H}
    const inner=renderBlocks(ctx,sc.els,{colW,mL:m.l,mT:m.t,mode});
    html+=`<section class="wsheet" data-pg="${W}x${H}" style="width:${W}pt;height:${H}pt;padding:${m.t}pt ${m.r}pt ${m.b}pt ${m.l}pt;box-sizing:border-box;position:relative;overflow:hidden;background:#fff;color:#000;font-family:${SERIF};text-rendering:geometricPrecision;font-kerning:normal">
    <div class="wbody" data-cols="${ncol}" data-colw="${colW}" data-gap="${gap}" style="height:100%;position:relative;${ncol>1?'display:flex;align-items:flex-start;':''}">${inner}</div></section>`;
  }
  return {W:W0,H:H0,html};
}
/* Ngắt trang như Word: khối nào không vừa trang thì sang trang mới (cùng khổ, cùng lề) */
function paginate(root){
  for(const sh of [...root.querySelectorAll('.wsheet')]){if(sh.dataset.pdone)continue;sh.dataset.pdone=1;
    const wb=sh.querySelector('.wbody');if(!wb||+wb.dataset.cols>1)continue;
    const H=wb.clientHeight;const items=[...wb.children];if(!items.length)continue;
    let li=items.length-1;while(li>0&&!items[li].querySelector('.wshape,table')&&!items[li].textContent.replace(/[\s\u200b\u00a0]/g,''))li--;const last=items[li];if(last.offsetTop+last.offsetHeight<=H+0.5)continue;
    wb.innerHTML='';let page=sh,body=wb;
    const blank=x=>!x.querySelector('.wshape,table')&&!x.textContent.replace(/[\s\u200b\u00a0]/g,'');
    for(let k=0;k<items.length;k++){const it=items[k];body.appendChild(it);
      if(body.children.length>1&&it.offsetTop+it.offsetHeight>H+0.5&&items.slice(k).every(blank)){for(const r of items.slice(k+1))body.appendChild(r);break}
      if(body.children.length>1&&it.offsetTop+it.offsetHeight>H+0.5){body.removeChild(it);const np=sh.cloneNode(false);np.dataset.pdone=1;const nb=wb.cloneNode(false);np.appendChild(nb);page.after(np);page=np;body=nb;body.appendChild(it)}}
  }
}
function layoutDoc(root){layoutColumns(root);paginate(root)}
/* Chia cột như Word: đoạn nào không vừa thì sang cột sau; khoảng cách dưới của đoạn cuối cột được phép tràn lề */
function layoutColumns(root){
  for(const wb of root.querySelectorAll('.wbody[data-cols]')){const n=+wb.dataset.cols;if(n<2||wb.dataset.done)continue;wb.dataset.done=1;
    const H=wb.clientHeight,cw=+wb.dataset.colw,gap=+wb.dataset.gap;const items=[...wb.children];wb.innerHTML='';
    const cols=[];for(let i=0;i<n;i++){const c=document.createElement('div');c.className='wcol';c.style.cssText=`width:${cw}pt;flex:none;${i?`margin-left:${gap}pt;`:''}position:relative`;wb.appendChild(c);cols.push(c)}
    let ci=0;for(const it of items){cols[ci].appendChild(it);
      if(ci<n-1&&cols[ci].children.length>1){if(it.offsetTop+it.offsetHeight>H+0.5){cols[ci].removeChild(it);ci++;cols[ci].appendChild(it)}}}
  }
}
/* mẫu (đã áp sửa) + dữ liệu → HTML */
function sheetFromTpl(r,mode){
  const k=tplKey(r);const parts=TPLC[k];if(!parts)throw new Error('Mẫu chưa sẵn sàng');
  let doc=applyEdits(parts.doc,tplEdits(k),mode==='edit');if(mode!=='edit')doc=tplFill(doc,vals(r.type,r.d));
  return renderWord({...parts,doc},mode);
}

/* ================= IN & XUẤT WORD ================= */
const xesc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
/* Điền vào mẫu gốc: chỉ thay {{key~cờ|chấm gốc}}; trống thì giữ nguyên chấm gốc */
/* bảng nhiều dòng: nhân bản dòng mẫu (giữ nguyên định dạng) theo số dòng dữ liệu */
function expandRows(xml,rows,pre='g'){const i=xml.indexOf('{{'+pre+'_');if(i<0)return xml;const s=Math.max(xml.lastIndexOf('<w:tr>',i),xml.lastIndexOf('<w:tr ',i));const e=xml.indexOf('</w:tr>',i)+7;if(s<0||e<7)return xml;
  const row=xml.slice(s,e);const list=rows&&rows.length?rows:[{}];
  return xml.slice(0,s)+list.map(r=>row.replace(new RegExp('\\{\\{'+pre+'_(\\w+)(?:~(\\w+))?\\|([^}]*)\\}\\}','g'),(m,k,fl,def)=>{const v=r[k];return v==null||v===''?def:xesc(v)})).join('')+xml.slice(e)}
function expandParas(xml,rows,pre){const i=xml.indexOf('{{'+pre+'_');if(i<0)return xml;const s=Math.max(xml.lastIndexOf('<w:p>',i),xml.lastIndexOf('<w:p ',i));const e=xml.indexOf('</w:p>',i)+6;if(s<0||e<6)return xml;
  const para=xml.slice(s,e);const list=rows&&rows.length?rows:[{}];
  return xml.slice(0,s)+list.map(r=>para.replace(new RegExp('\\{\\{'+pre+'_(\\w+)(?:~(\\w+))?\\|([^}]*)\\}\\}','g'),(m,k,fl,def)=>{const v=r[k];return v==null||v===''?def:xesc(v)})).join('')+xml.slice(e)}
function tplFill(xml,V){if(V.__paras)for(const k in V.__paras)xml=expandParas(xml,V.__paras[k],k);if(V.__rows){const G=Array.isArray(V.__rows)?{g:V.__rows}:V.__rows;for(const k in G)xml=expandRows(xml,G[k],k)}if(S.settings.denDo)xml=xml.replace(/<w:color w:val="FF0000"\/>/gi,'<w:color w:val="000000"/>');return xml.replace(/\{\{(\w+)(?:~(\w+))?\|([^}]*)\}\}/g,(m,k,fl,def)=>{const v=V[k];if(v==null||v==='')return def;if(v==='\0')return '';const t=xesc(v);fl=(fl||'').replace(/[^lrs]/g,'');return fl==='s'?' '+t+' ':fl==='l'?' '+t:fl==='r'?t+' ':t})}
const tplKey=r=>r.type==='xe'?(r.d.loai==='sh'?'xe_sh':'xe_km'):r.type==='bg'&&r.d.mau==='2'?'bg2':r.type;
async function buildDocx(r){
  const zip=await JSZip.loadAsync(TPL[tplKey(r)],{base64:true});
  const xml=applyEdits(await zip.file('word/document.xml').async('string'),tplEdits(tplKey(r)));
  zip.file('word/document.xml',tplFill(xml,vals(r.type,r.d)));
  return zip.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',compression:'DEFLATE'});
}
/* In nhanh trên trình duyệt: bản mô phỏng (gần giống mẫu) */
async function doPrint(list){
  const types=[...new Set(list.map(r=>tplKey(r).slice(0,2)))];
  if(types.length>1){toast('Mỗi lần in nhanh chỉ chọn một loại giấy (khổ giấy khác nhau).','err');return}
  let pages=[];
  try{await loadTemplates();for(const r of list){const o=sheetFromTpl(r);pages.push(o.html)}}
  catch(e){console.error(e);pages=list.map(r=>sheetHTML(r.type,r.d))}
  const P=$('#print');P.innerHTML=pages.join('');P.style.display='block';layoutDoc(P);
  if(document.fonts&&document.fonts.ready)await document.fonts.ready;
  const sh=$$('#print .wsheet, #print .sheet');const dims=sh.map(x=>[x.offsetWidth*.75,x.offsetHeight*.75]);
  P.style.display='';
  if(!sh.length){toast('Không tạo được trang in.','err');return}
  const key=tplKey(list[0]);
  const cfg=await printSetup(key,sh,dims);
  if(!cfg){P.innerHTML='';return}
  const sizes=[];
  sh.forEach((x,i)=>{const [w,h]=dims[i];const [W,H]=paperOf(cfg,w,h);const L=(W-w*cfg.s)/2+cfg.dx,T=(H-h*cfg.s)/2+cfg.dy;
    const z=W.toFixed(1)+'x'+H.toFixed(1);if(!sizes.includes(z))sizes.push(z);
    const wr=document.createElement('div');wr.className='psheet';wr.dataset.pg=z;wr.style.cssText=`width:${W}pt;height:${H}pt;position:relative;overflow:hidden;background:#fff`;
    const inn=document.createElement('div');inn.style.cssText=`position:absolute;left:0;top:0;transform-origin:0 0;transform:translate(${L}pt,${T}pt) scale(${cfg.s})`;
    x.replaceWith(wr);x.style.page='';x.style.margin='0';inn.appendChild(x);wr.appendChild(inn)});
  const [w0,h0]=sizes[0].split('x');
  $('#pageStyle').textContent=`@page{size:${w0}pt ${h0}pt;margin:0}`+sizes.map((z,i)=>{const [w,h]=z.split('x');return `@page pg${i}{size:${w}pt ${h}pt;margin:0}`}).join('');
  $$('#print .psheet').forEach(x=>{const i=sizes.indexOf(x.dataset.pg);x.style.page=i>0?'pg'+i:''});
  setTimeout(()=>{window.print();},60);
}
/* ---- thiết lập in nhanh: khổ giấy, hướng, tỉ lệ (kéo tay) ---- */
const PAPER={A4:[595.3,841.9],A5:[419.5,595.3],A3:[841.9,1190.6]};
function paperOf(c,w,h){if(c.paper==='tpl')return [w,h];const [a,b]=PAPER[c.paper];return c.or==='ngang'?[b,a]:[a,b]}
function printSetup(key,sh,dims){return new Promise(done=>{
  const saved=(S.printPref||{})[key];
  const def=()=>({paper:'tpl',or:dims[0][0]>dims[0][1]?'ngang':'doc',s:1,dx:0,dy:0});
  let c=saved?{...def(),...saved}:def(),idx=0;const clones={};
  const bg=document.createElement('div');bg.className='pdlg-bg';
  bg.innerHTML=`<div class="pdlg" role="dialog" aria-modal="true" aria-label="Thiết lập in nhanh">
   <div class="pstage" id="psStage"><div class="ppaper" id="psPaper"><div class="pzoom" id="psZoom"><div class="pcont" id="psCont"></div></div></div>
    <div class="pov" id="psOv"><div class="pguide" id="psGv"></div><div class="pguide" id="psGh"></div><div class="pbox" id="psBox"></div><div class="phandle" id="psHandle" title="Kéo để phóng to / thu nhỏ"></div></div>
    <div class="pinfo" id="psInfo"></div>
    ${sh.length>1?`<div class="ppg"><button class="btn sm" id="psPrev">‹</button><span id="psPg"></span><button class="btn sm" id="psNext">›</button></div>`:''}</div>
   <div class="pside"><div class="pbody">
    <div><h2>Thiết lập in nhanh</h2><div style="font-size:12.5px;color:var(--muted);margin-top:3px">${saved?'Đang dùng thiết lập đã nhớ cho mẫu này.':'Kéo tờ giấy để dời, kéo chấm xanh ở góc để phóng to / thu nhỏ.'}</div></div>
    <div><div class="lab">Khổ giấy</div><div class="seg" id="psPaperSeg"><button data-p="tpl">Theo mẫu</button><button data-p="A4">A4</button><button data-p="A5">A5</button><button data-p="A3">A3</button></div></div>
    <div><div class="lab">Hướng giấy</div><div class="seg" id="psOrSeg"><button data-o="doc"><i class="ori v"></i>Dọc</button><button data-o="ngang"><i class="ori h"></i>Ngang</button></div></div>
    <div><div class="lab">Tỉ lệ</div><div class="prow"><input type="range" id="psRange" min="30" max="200" step="1"><input class="pnum" id="psNum" type="number" min="20" max="300" step="1"><span>%</span></div>
     <div class="pbtns" style="margin-top:8px"><button class="btn sm" id="psFit">Vừa khổ giấy</button><button class="btn sm" id="ps100">100%</button><button class="btn sm" id="psCenter">Căn giữa</button><button class="btn sm ghost" id="psReset">Đặt lại</button></div></div>
    <div class="pwarn" id="psWarn">Nội dung đang tràn ra ngoài tờ giấy, phần viền đỏ sẽ bị cắt khi in.</div>
    <label style="display:flex;gap:8px;align-items:center;font-size:13.5px"><input type="checkbox" id="psRemember" checked> Nhớ thiết lập này cho mẫu giấy này</label>
    <div class="phint">Trong hộp in của Chrome: chọn <b>Khổ giấy</b> giống ở đây, <b>Tỷ lệ: Mặc định</b>, <b>Lề: Không có</b> và bỏ tick <b>Đầu trang và chân trang</b>.</div>
   </div><div class="pfoot"><button class="btn" id="psCancel">Hủy</button><button class="btn pri" id="psGo">${ico('print')}In</button></div></div></div>`;
  document.body.appendChild(bg);
  const q=s=>bg.querySelector(s),stage=q('#psStage'),paper=q('#psPaper'),zoom=q('#psZoom'),cont=q('#psCont'),ov=q('#psOv'),box=q('#psBox'),hd=q('#psHandle');
  let u=1;const r3=v=>Math.round(v*1000)/1000;
  const geo=()=>{const [w,h]=dims[idx];const [W,H]=paperOf(c,w,h);return {w,h,W,H,L:(W-w*c.s)/2+c.dx,T:(H-h*c.s)/2+c.dy}};
  const fit=()=>{const {w,h,W,H}=geo();c.s=Math.floor(Math.min(W/w,H/h)*1000)/1000;c.dx=0;c.dy=0};
  function draw(){
    if(!clones[idx]){const n=sh[idx].cloneNode(true);n.style.page='';clones[idx]=n}
    if(cont.firstChild!==clones[idx]){cont.innerHTML='';cont.appendChild(clones[idx])}
    const g=geo(),sw=stage.clientWidth,shh=stage.clientHeight;const k=Math.min((sw-56)/(g.W*4/3),(shh-70)/(g.H*4/3));u=k*4/3;
    const pw=g.W*u,ph=g.H*u,pl=(sw-pw)/2,pt=(shh-ph)/2-8;
    Object.assign(paper.style,{width:pw+'px',height:ph+'px',left:pl+'px',top:pt+'px'});Object.assign(ov.style,{width:pw+'px',height:ph+'px',left:pl+'px',top:pt+'px'});
    zoom.style.cssText=`width:${g.W}pt;height:${g.H}pt;transform:scale(${k})`;
    cont.style.transform=`translate(${g.L}pt,${g.T}pt) scale(${c.s})`;
    Object.assign(box.style,{left:g.L*u+'px',top:g.T*u+'px',width:g.w*c.s*u+'px',height:g.h*c.s*u+'px'});
    Object.assign(hd.style,{left:(g.L+g.w*c.s)*u+'px',top:(g.T+g.h*c.s)*u+'px'});
    const over=g.L<-1||g.T<-1||g.L+g.w*c.s>g.W+1||g.T+g.h*c.s>g.H+1;box.classList.toggle('over',over);q('#psWarn').style.display=over?'block':'none';
    q('#psGv').style.cssText=`display:${Math.abs(c.dx)<.01?'block':'none'};left:${pw/2}px;top:0;width:1px;height:${ph}px`;
    q('#psGh').style.cssText=`display:${Math.abs(c.dy)<.01?'block':'none'};top:${ph/2}px;left:0;height:1px;width:${pw}px`;
    const pct=Math.round(c.s*100);q('#psRange').value=Math.max(30,Math.min(200,pct));if(document.activeElement!==q('#psNum'))q('#psNum').value=pct;
    const mm=v=>(v/72*25.4).toFixed(0);
    q('#psInfo').textContent=`${c.paper==='tpl'?'Theo mẫu':c.paper} · ${g.W>g.H?'ngang':'dọc'} · ${pct}% · lệch ngang ${mm(c.dx)} mm, dọc ${mm(c.dy)} mm`;
    bg.querySelectorAll('#psPaperSeg button').forEach(b=>b.classList.toggle('on',b.dataset.p===c.paper));
    bg.querySelectorAll('#psOrSeg button').forEach(b=>{b.disabled=c.paper==='tpl';b.classList.toggle('on',(c.paper==='tpl'?(g.W>g.H?'ngang':'doc'):c.or)===b.dataset.o)});
    if(q('#psPg'))q('#psPg').textContent=`Trang ${idx+1}/${sh.length}`;
  }
  const snap=()=>{if(Math.abs(c.dx)<4)c.dx=0;if(Math.abs(c.dy)<4)c.dy=0};
  // kéo dời
  paper.addEventListener('pointerdown',e=>{e.preventDefault();paper.setPointerCapture(e.pointerId);paper.classList.add('drag');const x0=e.clientX,y0=e.clientY,dx0=c.dx,dy0=c.dy;
    const mv=ev=>{c.dx=dx0+(ev.clientX-x0)/u;c.dy=dy0+(ev.clientY-y0)/u;if(!ev.altKey)snap();draw()};
    const up=()=>{paper.classList.remove('drag');paper.removeEventListener('pointermove',mv);paper.removeEventListener('pointerup',up)};
    paper.addEventListener('pointermove',mv);paper.addEventListener('pointerup',up)});
  // kéo góc: phóng to / thu nhỏ, giữ góc trên trái
  hd.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();hd.setPointerCapture(e.pointerId);const g=geo(),x0=e.clientX,y0=e.clientY,s0=c.s,bw=g.w*s0*u,bh=g.h*s0*u;
    const mv=ev=>{const f=1+((ev.clientX-x0)/bw+(ev.clientY-y0)/bh)/2;c.s=r3(Math.max(.2,Math.min(3,s0*f)));const G=geo();c.dx=g.L-(G.W-G.w*c.s)/2;c.dy=g.T-(G.H-G.h*c.s)/2;draw()};
    const up=()=>{hd.removeEventListener('pointermove',mv);hd.removeEventListener('pointerup',up)};
    hd.addEventListener('pointermove',mv);hd.addEventListener('pointerup',up)});
  stage.addEventListener('wheel',e=>{e.preventDefault();c.s=r3(Math.max(.2,Math.min(3,c.s*(e.deltaY<0?1.02:1/1.02))));draw()},{passive:false});
  q('#psRange').oninput=e=>{c.s=+e.target.value/100;draw()};
  q('#psNum').oninput=e=>{const v=+e.target.value;if(v>=20&&v<=300){c.s=v/100;draw()}};
  q('#psFit').onclick=()=>{fit();draw()};q('#ps100').onclick=()=>{c.s=1;draw()};q('#psCenter').onclick=()=>{c.dx=0;c.dy=0;draw()};
  q('#psReset').onclick=()=>{c=def();draw()};
  bg.querySelectorAll('#psPaperSeg button').forEach(b=>b.onclick=()=>{c.paper=b.dataset.p;if(c.paper==='tpl'){c.s=1;c.dx=0;c.dy=0}else fit();draw()});
  bg.querySelectorAll('#psOrSeg button').forEach(b=>b.onclick=()=>{if(c.paper==='tpl')return;c.or=b.dataset.o;fit();draw()});
  if(q('#psPrev')){q('#psPrev').onclick=()=>{idx=(idx+sh.length-1)%sh.length;draw()};q('#psNext').onclick=()=>{idx=(idx+1)%sh.length;draw()}}
  const close=v=>{document.removeEventListener('keydown',kd,true);window.removeEventListener('resize',draw);bg.remove();done(v)};
  const go=()=>{c.s=r3(c.s);c.dx=Math.round(c.dx*10)/10;c.dy=Math.round(c.dy*10)/10;if(q('#psRemember').checked){S.printPref=S.printPref||{};S.printPref[key]={...c};persist()}close(c)};
  function kd(e){if(e.target.tagName==='INPUT'&&e.target.type==='number'&&e.key!=='Escape'&&e.key!=='Enter')return;
    const st=(e.shiftKey?5:1)*72/25.4;let hit=1;
    if(e.key==='Escape')close(null);else if(e.key==='Enter')go();
    else if(e.key==='ArrowLeft')c.dx-=st;else if(e.key==='ArrowRight')c.dx+=st;else if(e.key==='ArrowUp')c.dy-=st;else if(e.key==='ArrowDown')c.dy+=st;
    else if(e.key==='+'||e.key==='=')c.s=r3(Math.min(3,c.s+.01));else if(e.key==='-')c.s=r3(Math.max(.2,c.s-.01));else hit=0;
    if(hit){e.preventDefault();e.stopPropagation();if(bg.isConnected)draw()}}
  document.addEventListener('keydown',kd,true);window.addEventListener('resize',draw);
  q('#psCancel').onclick=()=>close(null);q('#psGo').onclick=go;bg.addEventListener('pointerdown',e=>{if(e.target===bg)close(null)});
  requestAnimationFrame(draw);q('#psGo').focus();
})}
/* mode 'word' (mặc định): tạo file Word đúng mẫu gốc để in bằng Word. mode 'quick': in nhanh trên trình duyệt */
async function printRecs(recs,mode='word'){
  const errs=recs.flatMap(r=>rules(r.type,r.d,r.id).filter(x=>x.lv==='err').map(x=>x.msg));
  if(errs.length&&!confirm('Còn '+errs.length+' lỗi đỏ:\n- '+errs.slice(0,5).join('\n- ')+'\n\nVẫn in?'))return;
  recs.forEach(r=>{if(r.id){const x=S.records.find(y=>y.id===r.id);if(x){x.printed=(x.printed||0)+1}}});persist();
  if(mode==='quick'){doPrint(recs);return}
  for(const r of recs){await exportDocx(r,true);if(recs.length>1)await new Promise(z=>setTimeout(z,400))}
  toast(recs.length>1?`Đã tạo ${recs.length} file Word đúng mẫu gốc. Mở từng file và bấm Ctrl+P để in.`:'Đã tạo file Word đúng mẫu gốc. Mở file vừa tải và bấm Ctrl+P để in.');
}
async function exportDocx(r,quiet){
  try{
    download(await buildDocx(r),fname(r)+'.docx');
    if(r.id){const y=S.records.find(z=>z.id===r.id);if(y){y.exported=(y.exported||0)+1;persist()}}
    if(!quiet)toast('Đã xuất file Word: giữ nguyên mẫu gốc, chỉ điền vào chỗ chấm.');
  }catch(e){console.error(e);toast('Lỗi xuất Word: '+e.message,'err')}
}

const RULE_NAMES={kt_tong_lech:'Tổng đề nghị khác tổng các khóa',kt_tong_kl:'Tổng đề nghị khác hợp lệ + không hợp lệ',kt_sh_truoc:'Ngày sát hạch trước ngày kiểm tra',kt_gio:'Thiếu giờ kiểm tra',kt_gio_la:'Giờ ngoài hành chính',kt_cb:'Thiếu cán bộ kiểm tra',kt_khoa_ten:'Thiếu tên khóa',kt_hang_khac:'Hạng không có cột riêng',kt_tl:'Khóa TL chưa đánh dấu',kt_tl2:'Đánh dấu thi lại nhưng tên không có TL',kt_khoa_trung:'Trùng khóa',kt_hs_hang:'Thiếu hạng hồ sơ',kt_cccd:'CCCD không đủ 12 số',kt_cccd_trung:'Trùng CCCD',kt_tuoi:'Chưa đủ tuổi theo hạng',kt_trung:'Trùng kỳ sát hạch',bg_ngay:'Thiếu ngày lập biên bản',bg_dc:'Thiếu địa chỉ',bg_cv:'Thiếu chức vụ đại diện',bg_dt:'Thiếu điện thoại',bg_dt_sai:'Điện thoại sai dạng',bg_dt_lien:'Điện thoại có dấu cách',bg_trung_nguoi:'Bên giao trùng bên nhận',bg_ngaythi:'Thiếu ngày thi',bg_thi_sau:'Ngày thi sau ngày lập',bg_trung_dong:'Trùng đợt trong bảng',bg_da_giao:'Đợt đã bàn giao trước đó',bg_ten_the:'Thiếu tên loại thẻ',bg_dai:'Bảng nhiều dòng',km_tong_lech:'Tổng Km sửa tay',rn_tong_lech:'Tổng thời gian sửa tay',thieu_cv:'Thiếu chức vụ',thieu_bp:'Thiếu bộ phận',thieu_lydo:'Thiếu lý do',toan_ngay_nghi:'Khoảng ngày toàn ngày nghỉ',thieu_songay:'Thiếu số ngày phép',thieu_namphep:'Thiếu năm phép',trung_don:'Trùng đơn nghỉ',trung_so:'Trùng số giấy',cap_truoc_don:'Ngày cấp trước ngày đơn',km_dut:'Km không nối tiếp',nl_thieu:'Thiếu nhiên liệu',km_lui:'Km đầu lùi',sh_hang:'Thiếu hạng/khóa',sh_ngoai:'Ngày sát hạch ngoài khoảng',sh_ngay:'Thiếu ngày sát hạch',sh_hv:'Số học viên',sh_lech:'Nhiên liệu/học viên lệch',sh_nl:'Thiếu nhiên liệu sát hạch',rn_qua_lau:'Ra ngoài quá lâu',rn_qua_ngay:'Ra ngoài qua ngày',ten_hoa:'Viết hoa họ tên',cv_khac:'Chức vụ khác lần trước',bp_khac:'Bộ phận khác lần trước',lydo_chung:'Lý do chung chung',nop_sat:'Nộp đơn sát ngày',bd_ngay_nghi:'Bắt đầu nghỉ vào ngày nghỉ',namphep_khac:'Phép năm khác năm nghỉ',sap_het_phep:'Sắp hết phép',thieu_so:'Giấy chưa có số',thieu_cn:'Thiếu người chứng nhận',km_hong:'Km chưa có giấy',chua_dinhmuc:'Xe chưa có định mức',rn_ngoai_gio:'Ra ngoài ngoài giờ làm',rn_ngay_khac:'Ngày làm giấy khác ngày ra',rn_ngay_nghi:'Ra ngoài vào ngày nghỉ',thieu_noinghi:'Thiếu nơi nghỉ phép',thieu_ngaydon:'Thiếu ngày làm giấy',bang_trong:'Bảng xe trống',rn_nhieu:'Ra ngoài nhiều lần/tháng',vuot_phep:'Vượt phép năm',don_tre:'Đơn làm sau ngày nghỉ',lech_songay:'Số ngày lệch khoảng ngày',nl_lech:'Nhiên liệu lệch định mức'};
/* ================= ICON ================= */
const ICP={
 home:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 folder:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
 users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/>',
 learn:'<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/>',
 np:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/><path d="m9 15 2 2 4-4"/>',
 xe:'<path d="M3 16v-4l2-5h14l2 5v4z"/><path d="M3 12h18"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
 kt:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="m9 13 2 2 4-4"/>',
 bg:'<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/>',
 rn:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
 print:'<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>',
 word:'<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13l1.5 5 2.5-4 2.5 4 1.5-5"/>',
 save:'<path d="M5 3h11l3 3v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M7 3v5h8V3M7 21v-7h10v7"/>',
 copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
 x:'<path d="M6 6l12 12M18 6 6 18"/>',
 trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
 check:'<path d="m5 12 5 5 9-10"/>',
 chev:'<path d="m9 6 6 6-6 6"/>',
 down:'<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
 up:'<path d="M12 15V3M7 8l5-5 5 5M4 21h16"/>',
 brand:'<path d="M8 3h8l4 4v11a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M4 7v12a3 3 0 0 0 3 3h9"/><path d="M10 10h6M10 14h4"/>',
 go:'<path d="M7 17 17 7M8 7h9v9"/>',
 alert:'<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
 edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>'
};
const ico=(k,c='')=>`<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${ICP[k]||''}</svg>`;
TYPES.np.ic='np';TYPES.xe.ic='xe';TYPES.rn.ic='rn';
const SECS={np:{ho_ten:'Người làm đơn',tu_ngay:'Thời gian nghỉ',ly_do:'Nội dung',ngay_don:'Số giấy và xác nhận'},
  xe:{ho_ten:'Người đề nghị',ly_do:'Nội dung và thời gian',rows:'Bảng chi tiết'},
  rn:{ho_ten:'Người làm giấy',ly_do:'Lý do',ra:'Thời gian'}};
SECS.kt={gio:'Thời gian và tổng số',cb:'Thành phần',khoa:'Hồ sơ hợp lệ, phân loại theo khóa',hs:'Hồ sơ không hợp lệ'};
SECS.bg={ngay_lap:'Thời gian',a_dia_chi:'Bên A (bên giao)',b_dia_chi:'Bên B (bên nhận)',ten_chung:'Loại thẻ (dùng chung cho mọi dòng)',rows:'Các đợt bàn giao'};
const LVNAME={err:'Lỗi cần sửa',warn:'Cảnh báo',info:'Lưu ý',tip:'Gợi ý từ thói quen'};

/* ================= KHUNG ================= */
let view='home',cur=null,listFilter={t:'',q:'',st:''},lastStamp='';
function sideHTML(){
  const nb=(v,ic,t,cnt='')=>`<button class="nav" data-v="${v}">${ico(ic)}<span>${t}</span>${cnt}</button>`;
  const days=S.lastBackup?Math.floor((Date.now()-S.lastBackup)/864e5):null;
  const late=days===null||days>7;
  return `<div class="brand"><div class="mark">${ico('brand')}</div><div><b>Trợ lý Giấy tờ</b><small>CSHN, phiên bản ${APP_VER}</small></div></div>
  ${nb('home','home','Tổng quan','<span class="cnt" id="cRem"></span>')}
  ${nb('new','plus','Tạo giấy mới')}
  ${nb('list','folder','Hồ sơ đã lưu','<span class="cnt" id="cRec"></span>')}
  <div class="navlabel">Danh mục</div>
  ${nb('tpl','edit','Sửa mẫu giấy')}
  ${nb('people','users','Nhân viên và xe')}
  ${nb('learn','learn','Tool đã học')}
  ${nb('settings','gear','Cài đặt và sao lưu')}
  <div class="foot"><div class="bk"><span class="dot ${late?'late':''}"></span><span>${days===null?'Chưa sao lưu lần nào':days===0?'Đã sao lưu hôm nay':'Sao lưu '+days+' ngày trước'}</span></div>
  <button class="btn link" id="sideBk">Sao lưu ngay</button>
  <div style="margin-top:10px">Dữ liệu chỉ nằm trên máy này. Ctrl+S để lưu, Ctrl+P để in.</div></div>`;
}
function go(v){if(v!=='editor')cur=null;view=v;render()}
function render(){
  const a=$('aside');a.innerHTML=sideHTML();
  $$('.nav',a).forEach(b=>{b.onclick=()=>go(b.dataset.v);b.classList.toggle('on',b.dataset.v===view||(view==='editor'&&b.dataset.v==='new'))});
  $('#sideBk').onclick=backup;
  const m=$('#main');({home:vHome,new:vNew,list:vList,tpl:vTpl,people:vPeople,learn:vLearn,settings:vSettings,editor:vEditor})[view](m);badges();window.scrollTo(0,0)}
function badges(){const r=$('#cRec');if(r)r.textContent=S.records.length||'';const R=reminders();const n=R.filter(x=>x.lv!=='info').length;const c=$('#cRem');if(c){c.textContent=n||'';c.classList.toggle('alert',R.some(x=>x.lv==='err'))}}

/* ================= SỬA MẪU GIẤY ================= */
const TPL_LIST=[['kt','Kiểm tra hồ sơ'],['bg','Bàn giao GPLX'],['bg2','Bàn giao GPLX + hồ sơ gốc'],['np','Nghỉ phép'],['xe_km','Xe: giấy xin'],['xe_sh','Xe: giấy đề nghị'],['rn','Ra ngoài']];
const TPL_REC={kt:{type:'kt',d:{khoa:[],hs:[],cb:[],nop:[]}},bg:{type:'bg',d:{rows:[]}},bg2:{type:'bg',d:{mau:'2',rows:[]}},np:{type:'np',d:{}},xe_km:{type:'xe',d:{loai:'km',rows:[{},{},{}]}},xe_sh:{type:'xe',d:{loai:'sh',rows:[{},{},{}]}},rn:{type:'rn',d:{}}};
let tplSel='np';const ORIGT={};
function origTexts(k){if(!ORIGT[k]){const d=new DOMParser().parseFromString(TPLC[k].doc,'application/xml');ORIGT[k]=[...d.getElementsByTagNameNS(WNS,'t')].map(t=>t.textContent)}return ORIGT[k]}
function vTpl(m){
  m.innerHTML=`<div class="pagehead"><div><h1>Sửa mẫu giấy</h1><p>Bấm thẳng vào chữ trên tờ giấy để sửa. <b>Ô xanh</b> là chỗ tool tự điền: bấm vào để đổi chữ in khi để trống, đổi thành chữ cố định hoặc xóa. Rê chuột vào một dòng để <b>thêm dòng</b> hoặc <b>xóa dòng</b>, số thứ tự mục (1. 2. … / a) b) …) tự đánh lại. Thay đổi lưu ngay, áp dụng cho cả In nhanh lẫn file Word.</p></div></div>
  <section class="card" style="margin-bottom:16px"><div class="toolbar" style="border-bottom:0">
   <div class="seg" role="group" aria-label="Chọn mẫu">${TPL_LIST.map(([k,l])=>`<button data-tk="${k}" class="${tplSel===k?'on':''}">${l}${Object.keys(tplEdits(k)).length?' •':''}</button>`).join('')}</div>
   <span class="spacer"></span><span class="muted small" id="tpCount"></span>
   <button class="btn sm ghost" id="tpUndo" disabled title="Hoàn tác (Ctrl+Z)">Hoàn tác</button><button class="btn sm ghost" id="tpUndel" hidden></button>
   <button class="btn sm" id="tpDl">${ico('word')}Tải mẫu trắng (Word)</button><button class="btn sm dang" id="tpReset">Khôi phục mẫu gốc</button></div></section>
  <div class="desk" id="tpDesk"><div id="tpBox" style="transform-origin:top left"></div></div>
  <p class="muted small" style="margin-top:8px">Dòng thêm mới lấy định dạng của dòng phía trên. Muốn đổi cỡ chữ, kẻ bảng hay thêm ô điền mới thì sửa file Word mẫu rồi gửi lại để cập nhật tool.</p>`;
  $$('[data-tk]',m).forEach(b=>b.onclick=()=>{tplSel=b.dataset.tk;TPU.length=0;vTpl(m)});
  $('#tpDl').onclick=()=>exportDocx(TPL_REC[tplSel],true).then(()=>toast('Đã tải mẫu trắng (đã gồm các chỗ bạn sửa).'));
  $('#tpReset').onclick=()=>{if(!Object.keys(tplEdits(tplSel)).length){toast('Mẫu này chưa có chỗ nào được sửa.');return}
    if(confirm('Bỏ hết các chỗ đã sửa, quay về đúng mẫu gốc?')){tpSnap();delete S.tplEdits[tplSel];persist();vTpl(m);toast('Đã khôi phục mẫu gốc. Bấm Hoàn tác nếu nhầm.')}};
  loadTemplates().then(()=>drawTpl());
}
/* ---- màn hình sửa mẫu ---- */
const TPU=[];  // lịch sử để hoàn tác (ảnh chụp các chỗ sửa của mẫu đang mở)
const tpE=()=>{S.tplEdits=S.tplEdits||{};const k=tplSel;if(TPL_GEN[k]||TPL_SHIFT[k]){S.tplGen=S.tplGen||{};S.tplGen[k]=(TPL_GEN[k]||TPL_SHIFT[k].gen)}return S.tplEdits[k]=S.tplEdits[k]||{}};
const tpClean=()=>{const E=S.tplEdits&&S.tplEdits[tplSel];if(E&&!Object.keys(E).length)delete S.tplEdits[tplSel]};
function tpSnap(){TPU.push(JSON.stringify(tplEdits(tplSel)));if(TPU.length>80)TPU.shift();const u=$('#tpUndo');if(u)u.disabled=false}
const FMT_BTNS=`<button type="button" class="fb" data-f="B" title="In đậm (Ctrl+B)"><b>B</b></button><button type="button" class="fb" data-f="I" title="In nghiêng (Ctrl+I)"><i>I</i></button><button type="button" class="fb" data-f="U" title="Gạch chân (Ctrl+U)"><u>U</u></button><button type="button" class="fb" data-f="C" title="IN HOA">AA</button>`;
const fmtOn=(el,f)=>{const cs=getComputedStyle(el);return f==='B'?(+cs.fontWeight||400)>=600:f==='I'?cs.fontStyle==='italic':f==='U'?/underline/.test(cs.textDecorationLine||cs.textDecoration):cs.textTransform==='uppercase'};
const fmtMerge=(s,ch)=>(s||'').replace(new RegExp('['+ch.toUpperCase()+ch.toLowerCase()+']','g'),'')+ch;
/* kiểu chữ cho cả dòng (hoặc 1 đoạn chữ khi đang gõ): bật nếu chưa có ở mọi chỗ, ngược lại tắt */
function tpFmtSpans(spans,f){const E=tpE();const all=spans.every(x=>fmtOn(x,f));const ch=all?f.toLowerCase():f;
  [...new Set(spans.map(x=>x.dataset.ti))].forEach(ti=>{E['f'+ti]=fmtMerge(E['f'+ti],ch)});return all}
const FMT_NAME={B:'in đậm',I:'in nghiêng',U:'gạch chân',C:'IN HOA'};
/* dòng thêm mới: dịch chỉ số kiểu chữ "fi<pi>.<j>" khi thêm/xóa dòng phía trên */
function tpShiftFi(E,pi,from,d){const ks=Object.keys(E).filter(k=>k.startsWith('fi'+pi+'.')).map(k=>[k,+k.split('.')[1]]).filter(([,j])=>j>=from).sort((a,b)=>d>0?b[1]-a[1]:a[1]-b[1]);
  ks.forEach(([k,j])=>{const v=E[k];delete E[k];if(d<0&&j===from)return;E['fi'+pi+'.'+(j+d)]=v})}
function tpCommit(msg){tpClean();persist();drawTpl();if(msg)toast(msg)}
function drawTpl(){
  const box=$('#tpBox'),desk=$('#tpDesk');if(!box)return;
  const k=tplSel,ed=tplEdits(k),orig=origTexts(k);
  const o=sheetFromTpl(TPL_REC[k],'edit');box.style.zoom=1;box.innerHTML=o.html;layoutDoc(box);
  $$('.wed',box).forEach(e=>{const ti=e.dataset.ti;if(ti in ed||ti[0]==='i')e.classList.add('mod')});
  $$('.wph',box).forEach(e=>{const ti=e.dataset.ti;if(/^\d+$/.test(ti)&&orig[ti]!=null&&!orig[ti].includes(e.dataset.raw))e.classList.add('mod')});
  const sc=Math.min(1.4,(desk.clientWidth-44)/Math.max(...[...box.children].map(x=>x.offsetWidth)));box.style.zoom=sc;
  const n=Object.keys(ed).length,nd=Object.keys(ed).filter(x=>/^d\d+$/.test(x)).length;
  $('#tpCount').textContent=n?`Đã sửa ${n} chỗ`:'Đang giống mẫu gốc';
  const ud=$('#tpUndel');ud.hidden=!nd;ud.textContent=`Hiện lại ${nd} dòng đã xóa`;
  ud.onclick=()=>{tpSnap();const E=tpE();Object.keys(E).filter(x=>/^d\d+$/.test(x)).forEach(x=>delete E[x]);tpCommit('Đã hiện lại các dòng đã xóa.')};
  $('#tpUndo').disabled=!TPU.length;
  $('#tpUndo').onclick=()=>{const s=TPU.pop();if(s==null)return;S.tplEdits=S.tplEdits||{};const v=JSON.parse(s);if(Object.keys(v).length)S.tplEdits[k]=v;else delete S.tplEdits[k];tpCommit('Đã hoàn tác.')};
  /* sửa chữ */
  let changed=false,snapped=false;
  box.onfocusin=e=>{if(e.target.closest('.wed')&&!snapped){tpSnap();snapped=true}};
  box.oninput=e=>{const t=e.target.closest('.wed');if(!t)return;const ti=t.dataset.ti;
    const txt=$$(`[data-ti="${ti}"]`,box).map(x=>x.classList.contains('wph')?x.dataset.raw:x.textContent).join('');
    const E=tpE();
    if(ti[0]==='i'){const [pi,j]=ti.slice(1).split('.');(E['a'+pi]=E['a'+pi]||[])[+j]=txt}
    else{if(txt===orig[ti])delete E[ti];else E[ti]=txt}
    tpClean();$$(`.wed[data-ti="${ti}"]`,box).forEach(x=>x.classList.add('mod'));
    changed=true;clearTimeout(drawTpl._t);drawTpl._t=setTimeout(()=>{persist();const c=Object.keys(tplEdits(k)).length;$('#tpCount').textContent=c?`Đã sửa ${c} chỗ, đã lưu`:'Đang giống mẫu gốc'},400)};
  box.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();e.target.blur();return}
    const f={b:'B',i:'I',u:'U'}[(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()];const t=e.target.closest('.wed');
    if(f&&t){e.preventDefault();const ti=t.dataset.ti;if(!snapped)tpSnap();const off=tpFmtSpans($$(`.wed[data-ti="${ti}"],.wph[data-ti="${ti}"]`,box),f);changed=false;tpCommit(`${off?'Đã bỏ':'Đã'} ${FMT_NAME[f]} đoạn chữ.`)}};
  box.onfocusout=()=>{setTimeout(()=>{if(!box.contains(document.activeElement)){snapped=false;if(changed){changed=false;drawTpl()}}},50)};
  /* chỗ điền (ô xanh): bấm để chỉnh */
  box.onclick=e=>{const c=e.target.closest('.wph');if(c){e.preventDefault();tpPhPop(c,box)}};
  /* thanh nút theo dòng: thêm / xóa */
  let bar=$('#tpLine');if(!bar){bar=document.createElement('div');bar.id='tpLine';bar.innerHTML=`${FMT_BTNS}<span class="sep"></span><button type="button" data-a="add" title="Thêm 1 dòng ngay dưới dòng này">${ico('plus')}<span>Thêm dòng</span></button><button type="button" data-a="del" title="Xóa hẳn dòng này">${ico('trash')}<span>Xóa dòng</span></button>`;desk.style.position='relative';desk.appendChild(bar)}
  bar.hidden=true;let curP=null;
  desk.onmousemove=e=>{if(e.target.closest('#tpLine')||e.target.closest('.tppop'))return;const p=e.target.closest('.wp[data-pi],.wp[data-ins]');
    if(!p||!box.contains(p)){return}curP=p;const r=p.getBoundingClientRect(),d=desk.getBoundingClientRect(),sh=p.closest('.wsheet').getBoundingClientRect();
    bar.hidden=false;bar.style.top=(r.top-d.top+desk.scrollTop+Math.min(r.height,22)/2-13)+'px';bar.style.left=Math.max(4,sh.right-d.left-bar.offsetWidth-6)+'px';
    $$('.wp.tphot',box).forEach(x=>x!==p&&x.classList.remove('tphot'));p.classList.add('tphot')};
  desk.onmouseleave=()=>{bar.hidden=true;$$('.wp.tphot',box).forEach(x=>x.classList.remove('tphot'))};
  bar.onclick=e=>{const fb=e.target.closest('[data-f]');if(fb&&curP){const sp=$$('.wed,.wph',curP);if(!sp.length){toast('Dòng trống, chưa có chữ để đổi kiểu.','err');return}
      tpSnap();const off=tpFmtSpans(sp,fb.dataset.f);tpCommit(`${off?'Đã bỏ':'Đã'} ${FMT_NAME[fb.dataset.f]} cả dòng.`);bar.hidden=true;return}
    const b=e.target.closest('[data-a]');if(!b||!curP)return;tpSnap();const E=tpE();
    const tx=curP.textContent.replace(/\u200b/g,''),m=tx.match(NUMRE),def=(m?m[1]+m[2]+m[3]+' ':'')+'Nội dung mới';
    if(b.dataset.a==='add'){if(curP.dataset.ins){const [pi,j]=curP.dataset.ins.split('.');tpShiftFi(E,pi,+j+1,1);E['a'+pi].splice(+j+1,0,def)}else{const pi=curP.dataset.pi;tpShiftFi(E,pi,0,1);(E['a'+pi]=E['a'+pi]||[]).unshift(def)}
      tpCommit('Đã thêm 1 dòng. Bấm vào chữ “Nội dung mới” để sửa.')}
    else{if(curP.dataset.ins){const [pi,j]=curP.dataset.ins.split('.');tpShiftFi(E,pi,+j,-1);E['a'+pi].splice(+j,1);if(!E['a'+pi].length)delete E['a'+pi]}else E['d'+curP.dataset.pi]=1;
      tpCommit(`Đã xóa dòng${m?', số thứ tự đã được đánh lại':''}. Bấm Hoàn tác nếu nhầm.`)}
    bar.hidden=true};
}
/* bảng chỉnh 1 chỗ điền */
function tpPhPop(c,box){
  $$('.tppop').forEach(x=>x.remove());const ti=c.dataset.ti,raw=c.dataset.raw;PHRE.lastIndex=0;const m=PHRE.exec(raw);if(!m)return;
  const [,key,fl,def]=m;const orig=origTexts(tplSel)[ti]||'';const origRaw=(orig.match(new RegExp('\\{\\{'+key+'(?:~\\w+)?\\|[^}]*\\}\\}'))||[])[0];
  const pop=document.createElement('div');pop.className='tppop';pop.setAttribute('role','dialog');
  pop.innerHTML=`<div class="hd"><b>Chỗ điền: ${esc(fieldLabel(key))}</b><button type="button" class="btn icon" data-x aria-label="Đóng">${ico('x')}</button></div>
   <div class="fmtrow"><span>Kiểu chữ khi in</span>${FMT_BTNS}</div>
   <label>Chữ in ra khi chưa có dữ liệu<input class="in" data-def value="${esc(def)}" placeholder="(để trống: không in gì)"></label>
   <div class="row"><button type="button" class="btn sm pri" data-save>Lưu</button>${origRaw&&origRaw!==raw?`<button type="button" class="btn sm ghost" data-restore>Như mẫu gốc</button>`:''}</div>
   <hr><label>Đổi thành chữ cố định (không lấy dữ liệu nữa)<input class="in" data-fix placeholder="Gõ chữ muốn in cố định"></label>
   <div class="row"><button type="button" class="btn sm" data-tofix>Đổi thành chữ cố định</button><button type="button" class="btn sm dang" data-del>Xóa chỗ điền này</button></div>`;
  document.body.appendChild(pop);const r=c.getBoundingClientRect();
  pop.style.top=Math.min(window.innerHeight-pop.offsetHeight-10,r.bottom+6)+'px';pop.style.left=Math.max(10,Math.min(window.innerWidth-pop.offsetWidth-10,r.left))+'px';
  pop.querySelector('[data-def]').focus();
  const put=(rep,msg)=>{tpSnap();const txt=$$(`[data-ti="${ti}"]`,box).map(x=>x===c?rep:x.classList.contains('wph')?x.dataset.raw:x.textContent).join('');const E=tpE();
    if(ti[0]==='i'){const [pi,j]=ti.slice(1).split('.');E['a'+pi][+j]=txt}else if(txt===origTexts(tplSel)[ti])delete E[ti];else E[ti]=txt;close();tpCommit(msg)};
  const close=()=>{pop.remove();document.removeEventListener('mousedown',out,true)};
  const out=e=>{if(!pop.contains(e.target)&&e.target!==c)close()};setTimeout(()=>document.addEventListener('mousedown',out,true),0);
  pop.onkeydown=e=>{if(e.key==='Escape')close();if(e.key==='Enter'){e.preventDefault();(e.target.dataset.fix!=null?pop.querySelector('[data-tofix]'):pop.querySelector('[data-save]')).click()}};
  pop.querySelector('[data-x]').onclick=close;
  pop.querySelectorAll('.fmtrow [data-f]').forEach(b=>{const f=b.dataset.f;if(fmtOn(c,f))b.classList.add('on');
    b.onclick=()=>{const on=fmtOn(c,f);const nfl=fmtMerge(fl,on?f.toLowerCase():f);put(`{{${key}~${nfl}|${def}}}`,`${on?'Đã bỏ':'Đã'} ${FMT_NAME[f]} chỗ điền “${fieldLabel(key)}”.`)}});
  pop.querySelector('[data-save]').onclick=()=>put(`{{${key}${fl?'~'+fl:''}|${pop.querySelector('[data-def]').value.replace(/[{}]/g,'')}}}`,'Đã lưu chữ mặc định của chỗ điền.');
  const rs=pop.querySelector('[data-restore]');if(rs)rs.onclick=()=>put(origRaw,'Đã đưa chỗ điền về như mẫu gốc.');
  pop.querySelector('[data-tofix]').onclick=()=>{const v=pop.querySelector('[data-fix]').value;if(!v.trim()){pop.querySelector('[data-fix]').focus();toast('Gõ chữ muốn in cố định trước đã.','err');return}put(v,'Đã đổi thành chữ cố định.')};
  pop.querySelector('[data-del]').onclick=()=>put('','Đã xóa chỗ điền. Bấm Hoàn tác nếu nhầm.');
}
/* ================= TỔNG QUAN ================= */
function leaveTable(){const y=new Date().getFullYear();const m={};
  S.records.filter(r=>r.type==='np'&&(+r.d.nam_phep||(pd(r.d.tu_ngay)||new Date()).getFullYear())===y).forEach(r=>{const k=key(r.d.ho_ten);if(!k)return;m[k]=(m[k]||0)+(num(r.d.so_ngay)||0)});
  return Object.entries(m).map(([k,u])=>{const p=S.people[k];const std=num(p&&p.phep)>0?num(p.phep):S.settings.phepNam;return{name:p?p.name:k,used:u,std,left:std-u}}).sort((a,b)=>a.left-b.left)}
function reminders(){
  const R=[],now=Date.now(),st=S.settings,today=todayISO();
  const drafts=S.records.filter(r=>r.status==='nhap');if(drafts.length)R.push({lv:'warn',msg:`${drafts.length} giấy còn lỗi, đang lưu ở dạng nháp.`,l:'Mở danh sách nháp',f:()=>{listFilter={t:'',q:'',st:'nhap'};go('list')}});
  const np=S.records.filter(r=>!r.printed&&!r.exported&&r.status!=='nhap'&&now-r.updated>864e5);if(np.length)R.push({lv:'warn',msg:`${np.length} giấy đã lưu hơn 1 ngày nhưng chưa in hoặc xuất Word.`,l:'Xem các giấy này',f:()=>{listFilter={t:'',q:'',st:'chuain'};go('list')}});
  leaveTable().forEach(x=>{if(x.left<0)R.push({lv:'err',msg:`${x.name} đã vượt phép năm: nghỉ ${fnum(x.used)} trên ${x.std} ngày.`});else if(x.left<=2)R.push({lv:'info',msg:`${x.name} chỉ còn ${fnum(x.left)} trên ${x.std} ngày phép năm nay.`})});
  const mth=today.slice(0,7),c={};S.records.filter(r=>r.type==='rn'&&String(r.d.ra||'').slice(0,7)===mth).forEach(r=>{const k=key(r.d.ho_ten);c[k]=(c[k]||0)+1});
  Object.entries(c).forEach(([k,n])=>{if(n>=st.rnMaxThang)R.push({lv:'warn',msg:`${S.people[k]?.name||k} đã ra ngoài ${n} lần trong tháng này.`})});
  S.records.filter(r=>r.type==='np'&&r.d.tu_ngay&&dayDiff(today,r.d.tu_ngay)>=0&&dayDiff(today,r.d.tu_ngay)<=7).forEach(r=>R.push({lv:'info',msg:`${titleCase(r.d.ho_ten)} nghỉ phép từ ${dmy(r.d.tu_ngay)}, ${fday(r.d.so_ngay)} ngày. Nhớ sắp xếp người làm thay.`}));
  if(S.records.length&&(!S.lastBackup||now-S.lastBackup>7*864e5))R.push({lv:'warn',msg:S.lastBackup?`Đã ${Math.floor((now-S.lastBackup)/864e5)} ngày chưa sao lưu dữ liệu.`:'Chưa sao lưu lần nào. Nếu xóa lịch sử trình duyệt, toàn bộ hồ sơ sẽ mất.',l:'Sao lưu ngay',f:backup});
  const o={err:0,warn:1,info:2};return R.sort((a,b)=>o[a.lv]-o[b.lv]);
}
function tilesHTML(withActs){
  const mth=todayISO().slice(0,7);const cnt=t=>S.records.filter(r=>r.type===t&&(r.d.ngay_don||iso(new Date(r.created))).slice(0,7)===mth).length;
  return `<div class="create">${typeOrder().map(([t,s],i)=>`<div class="ctile" data-new="${t}" role="button" tabindex="0"><div class="ico">${ico(t)}</div><div style="min-width:0">
    <div class="t">${TYPES[t].name}</div><div class="s">${TYPES[t].full}</div>
    <div class="m"><span>${TYPES[t].paper}</span><span>Tháng này: ${cnt(t)}</span>${i===0&&s>0?'<span class="fav">Hay dùng giờ này</span>':''}</div>
    ${withActs?`<div class="acts"><button class="btn sm pri" data-mk="${t}">${ico('plus')}Tạo giấy</button>${t==='xe'?`<button class="btn sm" data-blank="xe:km">Tải mẫu trắng giấy xin</button><button class="btn sm" data-blank="xe:sh">Tải mẫu trắng giấy đề nghị</button>`:`<button class="btn sm" data-blank="${t}">Tải mẫu trắng</button>`}</div>`:''}
  </div></div>`).join('')}</div>`;
}
function bindTiles(m){
  $$('[data-new]',m).forEach(e=>{e.onclick=ev=>{if(ev.target.closest('[data-blank]'))return;newRecord(e.dataset.new)};e.onkeydown=ev=>{if(ev.key==='Enter'&&ev.target===e)newRecord(e.dataset.new)}});
  $$('[data-blank]',m).forEach(b=>b.onclick=ev=>{ev.stopPropagation();const [t,l]=b.dataset.blank.split(':');exportDocx({type:t,d:t==='xe'?{loai:l,rows:[{},{},{}]}:{}},true).then(()=>toast('Đã tải mẫu trắng gốc. Mở bằng Word để in.'))});
}
function vHome(m){
  const R=reminders(),y=new Date().getFullYear(),LT=leaveTable(),h=new Date().getHours();
  const hi=h<11?'Chào buổi sáng':h<14?'Chào buổi trưa':h<18?'Chào buổi chiều':'Chào buổi tối';
  const todo=R.filter(x=>x.lv!=='info').length;
  const W=['Chủ nhật','Thứ Hai','Thứ Ba','Thứ Tư','Thứ Năm','Thứ Sáu','Thứ Bảy'][new Date().getDay()];
  m.innerHTML=`<div class="pagehead"><div><h1>${hi}</h1><p>${W}, ngày ${dmy(todayISO())}. ${todo?`Có ${todo} việc cần xử lý.`:'Không có việc nào tồn đọng.'}</p></div></div>
  ${tilesHTML(false)}
  <div class="grid g2" style="align-items:start">
   <section class="card"><div class="hd"><h2>Cần xử lý</h2>${R.length?`<span class="chip">${R.length}</span>`:''}</div>
    <div class="bd flush">${R.length?R.map((x,i)=>`<div class="rem"><span class="lvdot ${x.lv}"></span><div class="tx">${esc(x.msg)}${x.l?`<div style="margin-top:4px"><button class="btn link" data-rm="${i}">${esc(x.l)}</button></div>`:''}</div></div>`).join(''):'<div class="empty"><b>Mọi thứ đã gọn gàng</b>Giấy nào có vấn đề sẽ hiện ở đây.</div>'}</div></section>
   <section class="card"><div class="hd"><h2>Phép năm ${y}</h2><span class="spacer"></span><span class="muted small">Tiêu chuẩn ${S.settings.phepNam} ngày</span></div>
    <div class="bd flush">${LT.length?`<table class="tb"><thead><tr><th>Nhân viên</th><th class="num">Đã nghỉ</th><th class="num">Còn lại</th><th style="width:34%"></th></tr></thead><tbody>${LT.map(x=>`<tr><td class="who">${esc(x.name)}</td><td class="num">${fnum(x.used)}</td><td class="num">${x.left<0?`<span class="chip e">vượt ${fnum(-x.left)}</span>`:fnum(x.left)}</td><td><div class="meter ${x.left<0?'over':x.left<=2?'low':''}"><i style="width:${Math.min(100,x.used/x.std*100)}%"></i></div></td></tr>`).join('')}</tbody></table>`:'<div class="empty"><b>Chưa có đơn nghỉ phép năm nay</b>Số ngày đã nghỉ của từng người sẽ được cộng tự động.</div>'}</div></section>
  </div>
  ${S.flags.tplSeen?'':`<details class="card tplnote" style="margin-top:16px"><summary>${ico('alert')}<h2>Mẫu gốc có ${Object.values(TPL_ISSUES).flat().length} điểm chưa chuẩn</h2><span class="muted small">Tool giữ nguyên mẫu, không tự sửa</span><span class="spacer"></span>${ico('chev','chev')}</summary>
   <div class="issues">${Object.entries(TPL_ISSUES).map(([t,a])=>`<div><h3>${TYPES[t].name}</h3><ul>${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div>
   <div class="row" style="padding:0 18px 16px"><span class="muted small">Bạn có thể tự sửa các chữ này trong mục Sửa mẫu giấy.</span><span class="spacer"></span><button class="btn sm" id="tplOk">Đã hiểu, ẩn mục này</button></div></details>`}`;
  bindTiles(m);
  $$('[data-rm]',m).forEach(e=>e.onclick=()=>R[+e.dataset.rm].f());
  const ok=$('#tplOk',m);if(ok)ok.onclick=()=>{S.flags.tplSeen=1;persist();render()};
}
function vNew(m){
  m.innerHTML=`<div class="pagehead"><div><h1>Tạo giấy mới</h1><p>Loại giấy bạn hay dùng vào giờ này được xếp lên đầu.</p></div></div>${tilesHTML(true)}`;
  bindTiles(m);
}

/* ================= SOẠN GIẤY ================= */
function blankData(type){const d={};TYPES[type].fields.forEach(f=>{d[f.k]=f.t==='rows'?[{},{},{}]:''});
  if(type==='kt'){const last=S.records.filter(r=>r.type==='kt').sort((a,b)=>b.updated-a.updated)[0];const src=last?last.d:SAMPLE_KT;
    d.gio=src.gio??SAMPLE_KT.gio;d.cb=last?(Array.isArray(src.cb)?src.cb:ktCB(src)).map(cbObj):SAMPLE_KT.cb.map(x=>({...x}));d.nop=last?ktNOP(src).map(x=>({...x})):SAMPLE_KT.nop.map(x=>({...x}));d.ngay_kt=todayISO();d.ngay_don=d.ngay_kt;d.ngay_sh='';d.tong_hs='';
    d.khoa=last?(last.d.khoa||[]).map(w=>({khoa:incKhoa(w.khoa),hang:w.hang,tl:!!w.tl})):SAMPLE_KT.khoa.map(w=>({...w}));d.hs=[];return d}
  if(type==='bg'){const last=S.records.filter(r=>r.type==='bg').sort((a,b)=>b.updated-a.updated)[0];const src=last?last.d:SAMPLE_BG;
    for(const k of Object.keys(SAMPLE_BG))d[k]=src[k]??SAMPLE_BG[k];d.ngay_lap=todayISO();d.ngay_don=d.ngay_lap;d.mau=last&&last.d.mau==='2'?'2':'1';bgFill2(d);
    d.rows=[{hang:(last&&last.d.rows&&last.d.rows[0]&&last.d.rows[0].hang)||'A1'}];return d}
  if(type==='xe')d.loai='km';d.ngay_don=todayISO();if(type==='np')d.nam_phep=new Date().getFullYear();return d}
function bgFill2(d){const recs=S.records.filter(r=>r.type==='bg').sort((a,b)=>b.updated-a.updated);
  for(const k of Object.keys(SAMPLE_BG2)){if(k==='mau'||String(d[k]||'').trim())continue;if(k==='a_cv'&&d.a_cv)continue;const r=recs.find(r=>String(r.d[k]||'').trim());d[k]=r?r.d[k]:SAMPLE_BG2[k]}}
function newRecord(type,pre){cur={id:null,type,d:Object.assign(blankData(type),pre||{}),auto:{},dis:{},dirty:!!pre};lastStamp='';go('editor')}
function openRecord(id){const r=S.records.find(x=>x.id===id);if(!r)return;cur={id:r.id,type:r.type,d:r.type==='kt'?ktNorm(JSON.parse(JSON.stringify(r.d))):JSON.parse(JSON.stringify(r.d)),auto:{},dis:{},dirty:false};lastStamp='';go('editor')}
function dupRecord(id){const r=S.records.find(x=>x.id===id);if(!r)return;const d=JSON.parse(JSON.stringify(r.d));d.ngay_don=todayISO();if(r.type==='np')d.so='';if(r.type==='kt'){ktNorm(d);d.ngay_kt=todayISO();d.ngay_sh='';d.tong_hs='';d.hs=[];(d.khoa||[]).forEach(w=>{w.sl=''})}if(r.type==='bg'){d.ngay_lap=todayISO();d.rows=[{hang:(d.rows[0]||{}).hang||'A1'}]}cur={id:null,type:r.type,d,auto:{},dis:{},dirty:true};lastStamp='';go('editor');toast('Đã nhân bản. Nhớ sửa lại ngày tháng.')}

const ktTot1=t=>`Mang đi ${fnum(t.nopTot)}; hợp lệ ${fnum(t.hl)} (thi mới ${fnum(t.tm)}, thi lại ${fnum(t.tl)})`;
const ktTot2=t=>`Không hợp lệ: ${fnum(t.khl)}. Hợp lệ + không hợp lệ = ${fnum(t.hl+t.khl)}${t.tong!=null?' / tổng đề nghị '+fnum(t.tong):''}`;
function fieldHTML(f,d){
  const v=d[f.k]??'',req=f.req&&(!f.reqm||f.reqm===(d.mau==='2'?'2':'1'))?' <b>*</b>':'';
  if(f.t==='ktcb'){const rows=Array.isArray(d.cb)?d.cb.map(cbObj):[];
    return `<div class="full" style="margin-bottom:12px">${rows.map((w,i)=>`<div class="ktcb"><span class="n">${i+1}.</span><select class="in" data-arr="cb" data-row="${i}" data-c="cap" aria-label="Cấp bậc cán bộ ${i+1}"><option value="" ${!w.cap?'selected':''}>(không ghi)</option><optgroup label="Cấp úy">${CAP_BAC.slice(0,4).map(c=>`<option ${w.cap===c?'selected':''}>${c}</option>`).join('')}</optgroup><optgroup label="Cấp tá">${CAP_BAC.slice(4).map(c=>`<option ${w.cap===c?'selected':''}>${c}</option>`).join('')}</optgroup></select><input class="in" data-arr="cb" data-row="${i}" data-c="ten" value="${esc(w.ten||'')}" placeholder="Họ và tên" list="dl_cbten" aria-label="Họ tên cán bộ ${i+1}" autocomplete="off"><button type="button" class="btn icon" data-arr="cb" data-delrow="${i}" title="Bớt cán bộ ${i+1}" aria-label="Bớt cán bộ ${i+1}">${ico('x')}</button><input class="in cv ${w.cv===CB_CV_MAC_DINH?'auto':''}" data-arr="cb" data-row="${i}" data-c="cv" value="${esc(w.cv??'')}" placeholder="Chức vụ, đơn vị" list="dl_cbcv" title="Mặc định “${CB_CV_MAC_DINH}”. Sửa khi cần." aria-label="Chức vụ, đơn vị cán bộ ${i+1}" autocomplete="off"></div>`).join('')}
    <button type="button" class="btn sm" data-arr="cb" data-addrow="1">${ico('plus')}Thêm cán bộ</button>
    <datalist id="dl_cbten">${sugg('cb_ten').map(x=>`<option value="${esc(x)}">`).join('')}</datalist><datalist id="dl_cbcv">${[...new Set([CB_CV_MAC_DINH,...sugg('cb_cv')])].map(x=>`<option value="${esc(x)}">`).join('')}</datalist></div>`}
  if(f.t==='ktnop'){const rows=Array.isArray(d.nop)?d.nop:[],base=(Array.isArray(d.cb)?d.cb.length:0);
    return `<div class="full" style="margin-bottom:12px">${rows.map((w,i)=>`<div class="ktnp"><span class="n">${Math.max(base,1)+i+1}.</span><select class="in" data-arr="nop" data-row="${i}" data-c="xh" aria-label="Xưng hô người nộp ${i+1}"><option ${w.xh!=='Bà'?'selected':''}>Ông</option><option ${w.xh==='Bà'?'selected':''}>Bà</option></select><input class="in" data-arr="nop" data-row="${i}" data-c="ten" value="${esc(w.ten||'')}" placeholder="Họ tên người nộp" list="dl_nop" aria-label="Người nộp ${i+1}" autocomplete="off"><button type="button" class="btn icon" data-arr="nop" data-delrow="${i}" title="Bớt người nộp ${i+1}" aria-label="Bớt người nộp ${i+1}">${ico('x')}</button></div>`).join('')}
    <button type="button" class="btn sm" data-arr="nop" data-addrow="1">${ico('plus')}Thêm người nộp</button><datalist id="dl_nop">${sugg('nop').map(x=>`<option value="${esc(x)}">`).join('')}</datalist>
    <p class="muted small" style="margin:8px 0 0">Số thứ tự trên biên bản đánh liền: cán bộ trước, người nộp sau.</p></div>`}
  if(f.t==='ktkhoa'){const rows=d.khoa||[],t=ktSum(d);
    return `<div class="full" style="margin-bottom:12px">${rows.map((w,i)=>`<div class="ktk"><span class="n">${i+1}</span><input class="in" data-arr="khoa" data-row="${i}" data-c="khoa" value="${esc(w.khoa||'')}" placeholder="Tên khóa, VD: A1m-45" aria-label="Khóa, dòng ${i+1}" autocomplete="off"><input class="in" data-arr="khoa" data-row="${i}" data-c="hang" value="${esc(w.hang||'')}" placeholder="Hạng" list="dl_hang" aria-label="Hạng, dòng ${i+1}" autocomplete="off"><input class="in" data-arr="khoa" data-row="${i}" data-c="sl" value="${esc(w.sl||'')}" placeholder="Số HS" title="Số hồ sơ mang đi của khóa (chưa trừ không hợp lệ)" inputmode="numeric" aria-label="Số hồ sơ mang đi, dòng ${i+1}"><label class="tlck" title="Khóa thi lại và vắng các kỳ trước"><input type="checkbox" data-arr="khoa" data-row="${i}" data-c="tl" ${w.tl?'checked':''}>Thi lại</label><button type="button" class="btn icon" data-arr="khoa" data-delrow="${i}" title="Xóa dòng ${i+1}" aria-label="Xóa dòng ${i+1}">${ico('x')}</button></div>`).join('')}
    <div class="row" style="margin-top:6px"><button type="button" class="btn sm" data-arr="khoa" data-addrow="1">${ico('plus')}Thêm khóa</button><span class="spacer"></span><span class="muted small" id="ktTot1">${ktTot1(t)}</span></div><p class="muted small" style="margin:6px 0 0">Nhập số hồ sơ mang đi của từng khóa. Hồ sơ không hợp lệ chọn theo khóa sẽ được trừ ra.</p>
    <datalist id="dl_hang">${HANG10.map(x=>`<option value="${x}">`).join('')}</datalist></div>`}
  if(f.t==='kths'){const rows=d.hs||[],t=ktSum(d);
    return `<div class="full" style="margin-bottom:12px">${rows.length?'':'<p class="muted small" style="margin:0 0 8px">Không có hồ sơ không hợp lệ. Bấm “Thêm hồ sơ” nếu có.</p>'}${rows.map((w,i)=>`<div class="kth"><span class="n">${i+1}</span><input class="in nm" data-arr="hs" data-row="${i}" data-c="ten" value="${esc(w.ten||'')}" placeholder="Họ và tên" aria-label="Họ tên, dòng ${i+1}" autocomplete="off"><button type="button" class="btn icon" data-arr="hs" data-delrow="${i}" title="Xóa dòng ${i+1}" aria-label="Xóa dòng ${i+1}">${ico('x')}</button>
      <span></span><input class="in" type="date" data-arr="hs" data-row="${i}" data-c="ns" value="${esc(w.ns||'')}" aria-label="Ngày sinh, dòng ${i+1}" title="Ngày sinh"><input class="in" data-arr="hs" data-row="${i}" data-c="cccd" value="${esc(w.cccd||'')}" placeholder="Số CCCD" inputmode="numeric" aria-label="Số CCCD, dòng ${i+1}"><span></span>
      <span></span><select class="in" data-arr="hs" data-row="${i}" data-c="khoa" aria-label="Thuộc khóa, dòng ${i+1}"><option value="">Thuộc khóa…</option>${ktK(d).map(k=>`<option value="${esc(k.khoa)}" ${key(k.khoa)===key(w.khoa||'')?'selected':''}>${esc(k.khoa)}</option>`).join('')}${w.khoa&&!ktK(d).some(k=>key(k.khoa)===key(w.khoa))?`<option selected value="${esc(w.khoa)}">${esc(w.khoa)} (không còn)</option>`:''}</select><input class="in" data-arr="hs" data-row="${i}" data-c="hang" value="${esc(w.hang||'')}" placeholder="Hạng (theo khóa)" list="dl_hang" aria-label="Hạng, dòng ${i+1}" autocomplete="off"><span></span>
      <span></span><select class="in ly" data-arr="hs" data-row="${i}" data-c="ly" aria-label="Lý do, dòng ${i+1}"><option value="">Chọn lý do…</option>${LYDO.map((l,j)=>`<option value="${j}" ${String(w.ly)===String(j)?'selected':''}>${l}</option>`).join('')}</select><span></span></div>`).join('')}
    <div class="row" style="margin-top:6px"><button type="button" class="btn sm" data-arr="hs" data-addrow="1">${ico('plus')}Thêm hồ sơ</button><span class="spacer"></span><span class="muted small" id="ktTot2">${ktTot2(t)}</span></div></div>`}
  if(f.t==='bgds')return gxFieldHTML(d);
  if(f.t==='bgrows'){const rows=d.rows||[];
    return `<div class="full" style="margin-bottom:12px">${rows.length?'':'<p class="muted small" style="margin:0 0 8px">Chưa có dòng nào.</p>'}${rows.map((w,i)=>`<div class="bgrow"><span class="n">${i+1}</span><input class="in" data-row="${i}" data-c="hang" value="${esc(w.hang||'')}" placeholder="Hạng" list="dl_hang" aria-label="Hạng, dòng ${i+1}" autocomplete="off"><input class="in" type="date" data-row="${i}" data-c="ngay_thi" value="${esc(w.ngay_thi||'')}" aria-label="Ngày thi, dòng ${i+1}"><input class="in${w.dsk?' auto':''}" data-row="${i}" data-c="sl" value="${esc(w.sl||'')}" placeholder="Số thẻ" inputmode="numeric" aria-label="Số lượng, dòng ${i+1}"${w.dsk?' readonly title="Tự đếm từ danh sách Excel (số bàn giao). Muốn đổi, mở danh sách để tích chọn."':''}>${w.dsk?`<span class="gxlink" title="Dòng này lấy từ danh sách Excel. Gỡ đợt ở phần Danh sách GPLX nếu không dùng.">${ico('check')}</span>`:`<button type="button" class="btn icon" data-delrow="${i}" title="Xóa dòng ${i+1}" aria-label="Xóa dòng ${i+1}">${ico('x')}</button>`}<input class="in gc ${w.gm?'':'auto'}" data-row="${i}" data-c="gc" value="${esc(gcVal(w))}" placeholder="Ghi chú" title="Tự ghép từ hạng và ngày thi. Gõ để sửa tay, xóa trống để tự ghép lại." aria-label="Ghi chú, dòng ${i+1}"></div>`).join('')}
    <div class="row" style="margin-top:6px"><button type="button" class="btn sm" data-addrow="1">${ico('plus')}Thêm dòng</button><span class="spacer"></span><span class="muted small" id="bgTot">Tổng: ${fnum(bgTotal(d))} thẻ</span></div>
    <datalist id="dl_hang">${['A1','A','B1','B','B2','C1','C','D','E'].map(x=>`<option value="${x}">`).join('')}</datalist></div>`}
  if(f.t==='rows'){const H=ROWH[d.loai==='sh'?'sh':'km'];return `<div class="full" style="margin-bottom:12px"><table class="rowtb"><tr><th></th>${H.map(h=>`<th>${h}</th>`).join('')}</tr>${[0,1,2].map(i=>{const w=(d.rows||[])[i]||{};return `<tr><td class="n">${i+1}</td>${['a','b','c','d'].map(c=>{const au=d.loai!=='sh'&&c==='c';const tp=d.loai==='sh'&&c==='b'?'date':'text';let val=w[c]||'';if(au)val=kmVal(w);return `<td><input type="${tp}" data-row="${i}" data-c="${c}" value="${esc(val)}" aria-label="${H[['a','b','c','d'].indexOf(c)]} dòng ${i+1}" ${au?`class="${w.cm?'':'auto'}" title="Tự tính = Km cuối − Km đầu. Gõ để sửa tay, xóa trống để tự tính lại."`:''} inputmode="${d.loai==='sh'&&(c==='a'||c==='b')?'text':'decimal'}"></td>`}).join('')}</tr>`}).join('')}</table></div>`}
  let inp;const dl=f.learn||f.t==='person'?` list="dl_${f.k}"`:'';const cls='in'+(cur.auto[f.k]?' auto':'');
  if(f.t==='textarea')inp=`<textarea class="${cls}" data-k="${f.k}" rows="2" placeholder="${esc(f.ph||'')}">${esc(v)}</textarea>`;
  else if(f.t==='select')inp=`<select class="in" data-k="${f.k}">${f.opts.map(o=>`<option value="${o[0]}" ${o[0]===v?'selected':''}>${o[1]}</option>`).join('')}</select>`;
  else if(f.t==='ro')inp=`<input class="in" data-k="${f.k}" readonly tabindex="-1" value="${esc(v)}">`;
  else{const tp={date:'date',datetime:'datetime-local',number:'number',time:'time',month:'month'}[f.t]||'text';const roA=f.k==='sl2'&&gxHas(d);inp=`<input class="${cls}${roA?' auto':''}" type="${tp}" data-k="${f.k}" value="${esc(v)}"${roA?' readonly title="Tự đếm từ danh sách Excel (số bàn giao)"':''}${dl}${f.step?` step="${f.step}"`:''} placeholder="${esc(f.ph||'')}" autocomplete="off">`}
  return `<label class="f ${f.full?'full':''}"><span>${f.l}${req}</span>${inp}</label>`;
}
function datalists(type){let h='';TYPES[type].fields.forEach(f=>{if(f.t==='person')h+=`<datalist id="dl_${f.k}">${Object.values(S.people).sort((a,b)=>(b.t||0)-(a.t||0)).map(p=>`<option value="${esc(p.name)}">${esc([p.chuc_vu,p.bo_phan].filter(Boolean).join(', '))}</option>`).join('')}</datalist>`;else if(f.learn)h+=`<datalist id="dl_${f.k}">${sugg(f.k).map(s=>`<option value="${esc(s)}">`).join('')}</datalist>`});return h}
function vEditor(m){
  if(!cur){go('home');return}
  if(cur.type==='kt')ktNorm(cur.d);
  const T=TYPES[cur.type],rec=cur.id&&S.records.find(r=>r.id===cur.id),back=rec?'list':'home';
  m.innerHTML=`<div class="ebar"><div><div class="crumb"><button id="bBack">${back==='list'?'Hồ sơ đã lưu':'Tổng quan'}</button>${ico('chev')}<span>${rec?'Sửa giấy':'Giấy mới'}</span></div><h1>${T.full}</h1></div>
    <span id="stChip" class="row"></span><span class="spacer"></span>
    ${cur.id?`<button class="btn ghost" id="bDup">${ico('copy')}Nhân bản</button>`:''}
    <button class="btn ghost" id="bQuick" title="In ngay trên trình duyệt. Bố cục gần giống mẫu, không chuẩn 100%.">${ico('print')}In nhanh</button><button class="btn" id="bPrint" title="Tạo file Word điền vào chính mẫu gốc, mở bằng Word rồi Ctrl+P">${ico('word')}In đúng mẫu (Word)</button><button class="btn pri" id="bSave">${ico('save')}Lưu</button><button class="btn icon" id="bClose" title="Đóng" aria-label="Đóng">${ico('x')}</button></div>
  <div id="editor">
   <div class="formcol card"><div class="bd"><div class="fgrid" id="form">${T.fields.filter(f=>fShow(f,cur.d)).map(f=>{const s=f.sec||SECS[cur.type][f.k];return (s?`<div class="fsec">${s}</div>`:'')+fieldHTML(f,cur.d)}).join('')}</div>${datalists(cur.type)}<div id="autoNote" class="autonote"></div></div></div>
   <div class="pvcol"><div class="desk" id="pvwrap"><div id="stamp"></div><div class="pvbox" id="pvbox"></div></div><div class="pvmeta"><span>Xem trước gần giống mẫu, khổ ${T.paper}</span><span class="spacer"></span><span>Bản in chuẩn là file Word điền vào chính mẫu gốc</span></div></div>
   <section class="ascol card" id="assist"></section>
  </div>`;
  const form=$('#form');
  form.addEventListener('input',onInput);form.addEventListener('change',onChange);
  form.addEventListener('click',e=>{const a=e.target.closest('[data-addrow]'),x=e.target.closest('[data-delrow]');if(!a&&!x)return;e.preventDefault();cur.dirty=true;
    const A=(a||x).dataset.arr||'rows';if(cur.type==='kt')ktNorm(cur.d);if(!Array.isArray(cur.d[A]))cur.d[A]=[];const arr=cur.d[A];
    if(a){const l=arr[arr.length-1]||{};arr.push(A==='cb'?{cap:l.cap||'Thiếu tá',ten:'',cv:l.cv??CB_CV_MAC_DINH}:A==='nop'?{xh:'Ông',ten:''}:A==='khoa'?{hang:l.hang||'A1'}:A==='hs'?{}:{hang:l.hang||'A1'})}else arr.splice(+x.dataset.delrow,1);
    const y=window.scrollY;vEditor($('#main'));window.scrollTo(0,y);if(a){const f={rows:'ngay_thi',khoa:'khoa',hs:'ten',cb:'ten',nop:'ten'}[A];const ins=$$(`#form [data-arr="${A}"][data-c="${f}"],#form [data-c="${f}"]:not([data-arr])`);if(ins.length)ins[ins.length-1].focus()}});
  $('#bSave').onclick=()=>saveCur();
  $('#bPrint').onclick=()=>{saveCur(true);printRecs([{id:cur.id,type:cur.type,d:cur.d}])};
  $('#bQuick').onclick=()=>{saveCur(true);printRecs([{id:cur.id,type:cur.type,d:cur.d}],'quick')};
  const close=()=>{if(cur.dirty&&!confirm('Có thay đổi chưa lưu. Đóng mà không lưu?'))return;S.draft=null;persist();go(back)};
  $('#bClose').onclick=close;$('#bBack').onclick=close;
  if($('#bDup'))$('#bDup').onclick=()=>dupRecord(cur.id);
  if(cur.type==='rn')calcRN();
  if(cur.type==='bg')gxBind();
  refresh();
}
function setVal(k,v){cur.d[k]=v}
function onInput(e){const t=e.target;cur.dirty=true;
  if(t.dataset.row!=null){const i=+t.dataset.row,A=t.dataset.arr||'rows';cur.d[A]=cur.d[A]||[];cur.d[A][i]=cur.d[A][i]||{};cur.d[A][i][t.dataset.c]=t.type==='checkbox'?t.checked:t.value;
    const w=cur.d[A][i];if(cur.type==='kt'){const s=ktSum(cur.d);const a=$('#ktTot1'),b=$('#ktTot2');if(a)a.textContent=ktTot1(s);if(b)b.textContent=ktTot2(s);
      if(A==='hs'&&t.dataset.c==='khoa'){const k=ktK(cur.d).find(x=>key(x.khoa)===key(t.value));if(k&&(!w.hang||w.ha)){w.hang=k.hang;w.ha=true;const h=$(`[data-arr="hs"][data-row="${i}"][data-c="hang"]`);if(h)h.value=w.hang||''}}
      if(A==='hs'&&t.dataset.c==='hang')w.ha=false}
    if(cur.type==='bg'){if(t.dataset.c==='gc'){w.gm=t.value.trim()!=='';if(!w.gm)w.gc='';t.classList.toggle('auto',!w.gm)}else if(!w.gm){const g=$(`[data-row="${i}"][data-c="gc"]`);if(g)g.value=gcAuto(w)}const tt=$('#bgTot');if(tt)tt.textContent='Tổng: '+fnum(bgTotal(cur.d))+' thẻ'}
    if(cur.type==='xe'&&cur.d.loai!=='sh'&&t.dataset.c==='c'){w.cm=t.value.trim()!=='';t.classList.toggle('auto',!w.cm)}
    if(cur.type==='xe'&&cur.d.loai!=='sh'&&(t.dataset.c==='a'||t.dataset.c==='b')&&!w.cm){const c=$(`[data-row="${i}"][data-c="c"]`);if(c)c.value=kmAuto(w)}}
  else if(t.dataset.k){setVal(t.dataset.k,t.value);if(cur.type==='kt'&&t.dataset.k==='tong_hs'){const s=ktSum(cur.d),b=$('#ktTot2');if(b)b.textContent=ktTot2(s)}if(t.dataset.k==='tong'){cur.d.tong_m=t.value.trim()!=='';}if(cur.auto[t.dataset.k]){delete cur.auto[t.dataset.k];t.classList.remove('auto')}}
  if(cur.type==='rn')calcRN();
  debRefresh();
}
function onChange(e){const k=e.target.dataset.k;
  if(cur&&cur.type==='kt'&&e.target.dataset.arr==='khoa'&&e.target.dataset.c==='khoa'){const y=window.scrollY;vEditor($('#main'));window.scrollTo(0,y);return}
  if(k==='ho_ten')autoPerson();
  if(k==='tong'){cur.d.tong_m=String(cur.d.tong||'').trim()!=='';calcRN();const e=$('[data-k="tong"]');if(e)e.value=cur.d.tong||''}
  if(k==='loai'){cur.d.rows=[{},{},{}];vEditor($('#main'));return}
  if(k==='mau'&&cur.type==='bg'){if(cur.d.mau==='2')bgFill2(cur.d);else if(!(cur.d.rows||[]).length)cur.d.rows=[{hang:'A1'}];gxSync(cur.d);const y=window.scrollY;vEditor($('#main'));window.scrollTo(0,y);return}
  if(k==='tu_ngay'&&cur.type==='np'&&cur.d.tu_ngay){if(!cur.d.den_ngay)cur.d.den_ngay=cur.d.tu_ngay;cur.d.nam_phep=cur.d.nam_phep||pd(cur.d.tu_ngay).getFullYear();syncForm()}
  if(k==='tu_ngay'&&cur.type==='xe'&&cur.d.tu_ngay&&!cur.d.den_ngay){cur.d.den_ngay=cur.d.tu_ngay;syncForm()}
  if((k==='tu_ngay'||k==='den_ngay')&&cur.type==='np'&&cur.d.tu_ngay&&cur.d.den_ngay&&(cur.d.so_ngay===''||cur.auto.so_ngay)){const w=workdays(cur.d.tu_ngay,cur.d.den_ngay);if(isFinite(w)){cur.d.so_ngay=w;cur.auto.so_ngay=1;syncForm()}}
  if(k==='xe'&&cur.d.xe)cur.d.xe=cur.d.xe.trim().toUpperCase(),syncForm();
  refresh();
}
function autoPerson(){const p=person(cur.d.ho_ten||'');const note=$('#autoNote');if(!p){note.textContent=cur.d.ho_ten?'Nhân viên mới. Tool sẽ ghi nhớ thông tin sau khi lưu.':'';return}
  const filled=[];
  if(cur.type!=='rn'&&!cur.d.chuc_vu&&p.chuc_vu){cur.d.chuc_vu=p.chuc_vu;cur.auto.chuc_vu=1;filled.push('chức vụ')}
  if(cur.type!=='xe'&&!cur.d.bo_phan&&p.bo_phan){cur.d.bo_phan=p.bo_phan;cur.auto.bo_phan=1;filled.push('bộ phận')}
  if(cur.type==='xe'&&!cur.d.xe){const top=Object.entries(p.xe||{}).sort((a,b)=>b[1]-a[1])[0];if(top){cur.d.xe=top[0];cur.auto.xe=1;filled.push('xe hay dùng')}}
  cur.d.ho_ten=p.name;syncForm();
  note.innerHTML=filled.length?`${ico('check')}<span>Đã tự điền ${filled.join(', ')} theo hồ sơ của ${esc(p.name)} (ô nền xanh). Sửa lại nếu đã thay đổi.</span>`:'';
}
function calcRN(){const d=cur.d;const e0=$('[data-k="tong"]');if(e0)e0.classList.toggle('auto',!d.tong_m);if(d.tong_m&&String(d.tong||'').trim())return;d.tong_m=false;if(d.ra&&d.ve){const mn=Math.round((new Date(d.ve)-new Date(d.ra))/6e4);d.tong=mn>0?durText(mn):''}else d.tong='';const e=$('[data-k="tong"]');if(e&&document.activeElement!==e)e.value=d.tong}
function syncForm(){$$('#form [data-k]').forEach(e=>{const k=e.dataset.k;if(document.activeElement===e&&e.tagName!=='SELECT')return;const v=cur.d[k]??'';if(e.value!==String(v))e.value=v;e.classList.toggle('auto',!!cur.auto[k])});
  $$('#form [data-row]').forEach(e=>{const w=(cur.d[e.dataset.arr||'rows']||[])[+e.dataset.row]||{};const c=e.dataset.c;if(e.type==='checkbox'){e.checked=!!w[c];return}if(cur.type==='bg'&&c==='gc'){if(document.activeElement!==e)e.value=gcVal(w);e.classList.toggle('auto',!w.gm)}else if(cur.type==='xe'&&cur.d.loai!=='sh'&&c==='c'){if(document.activeElement!==e)e.value=kmVal(w);e.classList.toggle('auto',!w.cm)}else if(document.activeElement!==e)e.value=w[c]||''});
  if(cur.type==='rn')calcRN()}
let rT;function debRefresh(){clearTimeout(rT);rT=setTimeout(refresh,250)}
function refresh(){
  if(!cur)return;
  const all=rules(cur.type,cur.d,cur.id),H=habits(cur.type,cur.d,cur.id);
  const shown=all.filter(x=>x.lv==='err'||(!S.learn.muted[x.rid]&&!cur.dis[x.rid]));
  const hidden=all.length-shown.length;
  const ne=all.filter(x=>x.lv==='err').length,nw=shown.filter(x=>x.lv==='warn').length,ni=shown.filter(x=>x.lv==='info').length;
  const A=$('#assist');
  const ofr=Object.keys(cur.dis).filter(r=>(S.learn.dismiss[r]||0)>=3&&!S.learn.muted[r]&&!S.learn.keep[r]);
  const item=(x,i)=>`<div class="ck ${x.lv}"><span class="lvdot ${x.lv}"></span><div class="tx">${esc(x.msg)}${x.fix||x.lv!=='err'?`<div class="acts">${x.fix?`<button class="btn sm" data-fx="${i}">${x.fix.go?ico('go'):ico('check')}${esc(x.fix.l)}</button>`:''}${x.lv!=='err'?`<button class="btn link" data-ds="${i}" title="Bỏ qua lần này. Nếu bạn hay bỏ qua, tool sẽ hỏi có muốn ẩn hẳn không.">Bỏ qua</button>`:''}</div>`:''}</div></div>`;
  const sec=lv=>{const L=shown.map((x,i)=>[x,i]).filter(([x])=>x.lv===lv);return L.length?`<div class="cksec"><div class="lbl">${LVNAME[lv]}</div>${L.map(([x,i])=>item(x,i)).join('')}</div>`:''};
  const html=`<div class="ckhead"><h2>Phiếu kiểm tra</h2><div class="tally">${ne?`<span class="chip e"><span class="dot"></span>${ne} lỗi</span>`:''}${nw?`<span class="chip d"><span class="dot"></span>${nw} cảnh báo</span>`:''}${!ne&&!nw?`<span class="chip ok"><span class="dot"></span>Đạt</span>`:''}</div></div>
   ${shown.length?sec('err')+sec('warn')+sec('info'):`<div class="ckok">${ico('check')}Không phát hiện vấn đề nào. Có thể in.</div>`}
   ${ofr.length?`<div class="cksec"><div class="lbl">Học thói quen</div>${ofr.map(r=>`<div class="ck"><span class="lvdot info"></span><div class="tx">Bạn đã bỏ qua nhắc “${esc(RULE_NAMES[r]||r)}” ${S.learn.dismiss[r]} lần. Ẩn loại nhắc này từ giờ?<div class="acts"><button class="btn sm" data-mute="${r}">Ẩn từ giờ</button><button class="btn link" data-keep="${r}">Vẫn nhắc</button></div></div></div>`).join('')}</div>`:''}
   ${H.length?`<div class="cksec"><div class="lbl">${ico('learn')}${LVNAME.tip}</div>${H.map((x,i)=>`<div class="ck"><span class="lvdot tip"></span><div class="tx">${esc(x.msg)}${x.f?`<div class="acts"><button class="btn sm" data-hb="${i}">${esc(x.l)}</button></div>`:''}</div></div>`).join('')}</div>`:''}
   ${hidden?`<div class="ckhid">${hidden} nhắc nhở đã ẩn theo thói quen của bạn. Bật lại trong mục Tool đã học.</div>`:''}
   ${S.flags['tpl_'+cur.type]||!TPL_ISSUES[cur.type]||(cur.type==='bg'&&cur.d.mau==='2')?'':`<div class="cksec"><details style="padding:8px 16px 10px"><summary class="muted small" style="cursor:pointer">Mẫu gốc có ${TPL_ISSUES[cur.type].length} điểm chưa chuẩn</summary><ul class="small muted" style="padding-left:18px;margin:8px 0;line-height:1.55">${TPL_ISSUES[cur.type].map(x=>`<li>${esc(x)}</li>`).join('')}</ul><button class="btn link" id="tplT">Đã hiểu, không hiện nữa</button></details></div>`}`;
  if(A._h!==html){A.innerHTML=html;A._h=html;
  $$('[data-fx]',A).forEach(b=>b.onclick=()=>{const x=shown[+b.dataset.fx];if(x.fix.go){x.fix.go();return}x.fix.f(cur.d);delete cur.auto.so_ngay;cur.dirty=true;S.learn.acc++;syncForm();refresh()});
  $$('[data-ds]',A).forEach(b=>b.onclick=()=>{const x=shown[+b.dataset.ds];cur.dis[x.rid]=1;S.learn.dismiss[x.rid]=(S.learn.dismiss[x.rid]||0)+1;persist();refresh()});
  $$('[data-mute]',A).forEach(b=>b.onclick=()=>{S.learn.muted[b.dataset.mute]=1;persist();toast('Đã ẩn loại nhắc này. Bật lại trong mục Tool đã học.');refresh()});
  $$('[data-keep]',A).forEach(b=>b.onclick=()=>{S.learn.keep[b.dataset.keep]=1;persist();refresh()});
  $$('[data-hb]',A).forEach(b=>b.onclick=()=>{H[+b.dataset.hb].f(cur.d);cur.dirty=true;S.learn.acc++;syncForm();refresh()});
  const tt=$('#tplT',A);if(tt)tt.onclick=()=>{S.flags['tpl_'+cur.type]=1;persist();refresh()};
  }
  const rec=cur.id&&S.records.find(r=>r.id===cur.id);
  $('#stChip').innerHTML=(rec?(rec.status==='nhap'?'<span class="chip d">Nháp</span>':'<span class="chip ok">Đã lưu</span>')+(rec.printed?`<span class="chip">Đã in ${rec.printed} lần</span>`:''):'<span class="chip">Chưa lưu</span>')+(cur.dirty?'<span class="chip d">Có thay đổi</span>':'');
  // con dấu trạng thái + xem trước
  const sk=ne?'bad'+ne:'ok';const st=$('#stamp');
  st.className='stamp '+(ne?'bad':'ok')+(sk!==lastStamp&&lastStamp!==''?' pop':'');
  st.innerHTML=ne?`CÒN ${ne} LỖI<small>chưa nên in</small>`:'HỢP LỆ<small>sẵn sàng in</small>';lastStamp=sk;
  renderPreview();
  S.draft={type:cur.type,id:cur.id,d:cur.d};if(cur.dirty)persist();
}
function fitPreview(){const box=$('#pvbox'),wrap=$('#pvwrap');if(!box||!wrap)return;const ks=[...box.children];if(!ks.length)return;box.style.transform='none';box.style.height='auto';const w=Math.max(...ks.map(k=>k.offsetWidth));const h=box.scrollHeight;const sc=(wrap.clientWidth-44)/w;box.style.width=w+'px';box.style.transform=`scale(${sc})`;box.style.height=(h*sc)+'px'}
let pvTok=0;function renderPreview(){const box=$('#pvbox');if(!box)return;const tok=++pvTok;loadTemplates().then(()=>{if(tok!==pvTok||!cur||!$('#pvbox'))return;try{const bx=$('#pvbox');bx.style.transform='none';bx.innerHTML=sheetFromTpl({type:cur.type,d:cur.d}).html;layoutDoc(bx)}catch(e){console.error(e);$('#pvbox').innerHTML=sheetHTML(cur.type,cur.d)}fitPreview()})}
window.addEventListener('resize',()=>{if(view==='editor')fitPreview()});
function saveCur(silent){
  if(!cur)return;const d=cur.d;
  if(d.ho_ten)d.ho_ten=titleCase(d.ho_ten);
  if(cur.type==='kt'){ktNorm(d);d.nop.forEach(x=>{if(x.ten)x.ten=titleCase(x.ten)});d.ngay_don=d.ngay_kt||d.ngay_don}
  if(cur.type==='bg'){if(d.a_ten)d.a_ten=titleCase(d.a_ten);if(d.b_ten)d.b_ten=titleCase(d.b_ten);d.ngay_don=d.ngay_lap||d.ngay_don}
  const errs=rules(cur.type,d,cur.id).filter(x=>x.lv==='err');
  const now=Date.now();let r=cur.id&&S.records.find(x=>x.id===cur.id);
  const isNew=!r;
  if(!r){r={id:uid(),type:cur.type,created:now,printed:0,exported:0};S.records.push(r);cur.id=r.id}
  r.d=JSON.parse(JSON.stringify(d));r.updated=now;r.status=errs.length?'nhap':'ok';
  if(cur.type==='np'&&d.so&&/^\d+$/.test(String(d.so).trim())&&+d.so>=S.settings.soNext)S.settings.soNext=+d.so+1;
  if(isNew||cur.dirty)learnRecord(r);
  cur.dirty=false;S.draft=null;persist();badges();
  if(!silent)toast(errs.length?`Đã lưu dạng nháp, còn ${errs.length} lỗi cần sửa.`:'Đã lưu. Lần sau tool sẽ gợi ý từ thông tin này.');
  refresh();
}
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'&&view==='editor'){e.preventDefault();saveCur()}
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='p'&&view==='editor'){e.preventDefault();saveCur(true);printRecs([{id:cur.id,type:cur.type,d:cur.d}])}});

/* ================= HỒ SƠ ================= */
function summary(r){const d=r.d;if(r.type==='kt'){const t=ktSum(d);return `${fnum(t.hl)} hợp lệ, ${fnum(t.khl)} không hợp lệ. Khóa: ${ktK(d).map(w=>w.khoa).join(', ')}`}if(r.type==='bg'&&d.mau==='2'){return `${d.sl2||'?'} GPLX và hồ sơ gốc, kỳ tháng ${d.ky?d.ky.slice(5)+'/'+d.ky.slice(0,4):'?'}`}if(r.type==='bg'){const U=bgUsed(d);return `${fnum(bgTotal(d))} thẻ, ${U.length} đợt${U.length?': '+U.map(w=>gcVal(w)).join('; '):''}`}if(r.type==='np')return `${fday(d.so_ngay)} ngày, ${dm(d.tu_ngay)} đến ${dmy(d.den_ngay)}. ${d.ly_do||''}`;
  if(r.type==='xe'){const rs=(d.rows||[]).filter(w=>w.a||w.b);let km='';if(d.loai!=='sh'){const t=rs.reduce((s,w)=>{const a=num(w.a),b=num(w.b);return s+(b>a?b-a:0)},0),l=rs.reduce((s,w)=>s+(num(w.d)||0),0);km=`, ${fnum(t)} km, ${fnum(l)} lít`}else km=', đi sát hạch';return `${d.xe||''}${km}. ${dm(d.tu_ngay)} đến ${dmy(d.den_ngay)}`}
  return `${d.ra?hm(d.ra)+' đến '+(d.ve?hm(d.ve):'')+', '+dmy(d.ra.slice(0,10)):''}. ${d.ly_do||''}`}
function vList(m){
  const f=listFilter;let L=[...S.records].sort((a,b)=>b.updated-a.updated);
  if(f.t)L=L.filter(r=>r.type===f.t);if(f.st==='nhap')L=L.filter(r=>r.status==='nhap');if(f.st==='chuain')L=L.filter(r=>!r.printed&&!r.exported);
  if(f.q){const q=key(f.q);L=L.filter(r=>key((whoOf(r)||'')+' '+summary(r)).includes(q))}
  const segT=[['','Tất cả'],...Object.keys(TYPES).map(t=>[t,TYPES[t].name])];
  m.innerHTML=`<div class="pagehead"><div><h1>Hồ sơ đã lưu</h1><p>${S.records.length} giấy. Tìm theo tên, biển số xe hoặc lý do.</p></div><span class="spacer"></span><button class="btn" id="bCsv">${ico('down')}Xuất Excel (CSV)</button><button class="btn pri" id="bPrintSel">${ico('word')}In đúng mẫu các giấy đã chọn</button></div>
  <section class="card"><div class="toolbar"><div class="search">${ico('search')}<input class="in" id="q" placeholder="Tìm kiếm" value="${esc(f.q)}"></div>
   <div class="seg" role="group" aria-label="Loại giấy">${segT.map(([v,l])=>`<button data-ft="${v}" class="${f.t===v?'on':''}">${l}</button>`).join('')}</div>
   <select class="in" id="fs" style="width:auto"><option value="">Mọi trạng thái</option><option value="nhap" ${f.st==='nhap'?'selected':''}>Nháp (còn lỗi)</option><option value="chuain" ${f.st==='chuain'?'selected':''}>Chưa in hoặc xuất</option></select></div>
  ${L.length?`<table class="tb"><thead><tr><th style="width:36px"><input type="checkbox" id="ckAll" aria-label="Chọn tất cả"></th><th>Loại giấy</th><th>Người / nơi nhận</th><th>Nội dung</th><th>Ngày làm</th><th>Trạng thái</th><th></th></tr></thead><tbody>
   ${L.map(r=>`<tr><td><input type="checkbox" class="ckb" value="${r.id}" aria-label="Chọn"></td><td><span class="row" style="gap:8px;flex-wrap:nowrap;color:var(--ink-soft)">${ico(r.type)}<span style="color:var(--text)">${TYPES[r.type].name}</span></span></td><td class="who">${esc(whoOf(r)||'Chưa có tên')}</td><td class="muted" style="max-width:360px">${esc(summary(r))}</td><td>${dmy(r.d.ngay_don)||dmy(iso(new Date(r.created)))}</td>
   <td><div class="row" style="gap:5px">${r.status==='nhap'?'<span class="chip d">Nháp</span>':'<span class="chip ok">Hoàn tất</span>'}${r.printed?`<span class="chip">In ${r.printed}</span>`:''}${r.exported?'<span class="chip">Word</span>':''}</div></td>
   <td class="actions"><button class="btn sm" data-o="${r.id}">${ico('edit')}Mở</button><button class="btn icon" data-w="${r.id}" title="In đúng mẫu (tạo file Word)" aria-label="In đúng mẫu">${ico('word')}</button><button class="btn icon" data-p="${r.id}" title="In nhanh trên trình duyệt" aria-label="In nhanh">${ico('print')}</button><button class="btn icon" data-c="${r.id}" title="Nhân bản" aria-label="Nhân bản">${ico('copy')}</button><button class="btn icon dang" data-x="${r.id}" title="Xóa" aria-label="Xóa">${ico('trash')}</button></td></tr>`).join('')}</tbody></table>`:`<div class="empty"><b>${S.records.length?'Không có giấy nào khớp bộ lọc':'Chưa có giấy nào'}</b>${S.records.length?'Thử bỏ bớt điều kiện lọc.':'Giấy bạn lưu sẽ nằm ở đây.'}</div>`}</section>`;
  const q=$('#q');q.oninput=()=>{f.q=q.value;clearTimeout(rT);rT=setTimeout(()=>{vList(m);const n=$('#q');n.focus();n.setSelectionRange(n.value.length,n.value.length)},300)};
  $$('[data-ft]',m).forEach(b=>b.onclick=()=>{f.t=b.dataset.ft;vList(m)});$('#fs').onchange=e=>{f.st=e.target.value;vList(m)};
  const ca=$('#ckAll');if(ca)ca.onchange=()=>$$('.ckb').forEach(c=>c.checked=ca.checked);
  const byId=id=>S.records.find(r=>r.id===id);
  $$('[data-o]',m).forEach(b=>b.onclick=()=>openRecord(b.dataset.o));
  $$('[data-p]',m).forEach(b=>b.onclick=()=>printRecs([byId(b.dataset.p)],'quick'));
  $$('[data-w]',m).forEach(b=>b.onclick=()=>printRecs([byId(b.dataset.w)]));
  $$('[data-c]',m).forEach(b=>b.onclick=()=>dupRecord(b.dataset.c));
  $$('[data-x]',m).forEach(b=>b.onclick=()=>{const r=byId(b.dataset.x);if(confirm(`Xóa giấy ${TYPES[r.type].name.toLowerCase()} của ${r.d.ho_ten||'(chưa có tên)'}? Không hoàn tác được.`)){S.records=S.records.filter(x=>x.id!==r.id);persist();vList(m);badges();toast('Đã xóa giấy.')}});
  $('#bPrintSel').onclick=()=>{const ids=$$('.ckb').filter(c=>c.checked).map(c=>c.value);if(!ids.length){toast('Chưa chọn giấy nào. Đánh dấu ô ở đầu dòng để chọn.');return}printRecs(ids.map(byId))};
  $('#bCsv').onclick=()=>{const rows=[['Loại','Họ tên','Chức vụ','Bộ phận','Từ','Đến','Số ngày / Tổng','Xe','Lý do','Nơi nghỉ','Ngày làm','Số giấy','Trạng thái','Số lần in']];
    L.forEach(r=>{const d=r.d;rows.push([TYPES[r.type].name,d.ho_ten,d.chuc_vu,d.bo_phan,r.type==='rn'?(d.ra||'').replace('T',' '):dmy(d.tu_ngay),r.type==='rn'?(d.ve||'').replace('T',' '):dmy(d.den_ngay),r.type==='np'?d.so_ngay:r.type==='rn'?d.tong:summary(r),d.xe,d.ly_do,d.noi_nghi,dmy(d.ngay_don),d.so,r.status==='nhap'?'Nháp':'Hoàn tất',r.printed||0])});
    const csv='﻿'+rows.map(r=>r.map(c=>'"'+String(c??'').replace(/"/g,'""').replace(/\n/g,' ')+'"').join(',')).join('\r\n');download(new Blob([csv],{type:'text/csv'}),'HoSoGiayTo_'+todayISO()+'.csv');toast('Đã xuất file CSV, mở được bằng Excel.')};
}

/* ================= NHÂN VIÊN & XE ================= */
function vPeople(m){
  const P=Object.entries(S.people).sort((a,b)=>a[1].name.localeCompare(b[1].name,'vi'));
  const V=Object.entries(S.vehicles).sort();
  m.innerHTML=`<div class="pagehead"><div><h1>Nhân viên và xe</h1><p>Tool tự thêm khi bạn lưu giấy. Nhập trước ở đây thì lúc soạn giấy sẽ gõ nhanh hơn.</p></div></div>
  <section class="card" style="margin-bottom:16px"><div class="hd"><h2>Nhân viên</h2><span class="chip">${P.length}</span><span class="spacer"></span><button class="btn sm" id="addP">${ico('plus')}Thêm nhân viên</button></div>
  ${P.length?`<table class="tb"><thead><tr><th>Họ tên</th><th>Chức vụ</th><th>Bộ phận</th><th>Phép năm riêng</th><th class="num">Đã làm</th><th></th></tr></thead><tbody>${P.map(([k,p])=>`<tr><td><input class="in" data-pk="${k}" data-f="name" value="${esc(p.name)}" aria-label="Họ tên"></td><td><input class="in" data-pk="${k}" data-f="chuc_vu" value="${esc(p.chuc_vu||'')}" aria-label="Chức vụ"></td><td><input class="in" data-pk="${k}" data-f="bo_phan" value="${esc(p.bo_phan||'')}" aria-label="Bộ phận"></td><td><input class="in" type="number" data-pk="${k}" data-f="phep" value="${esc(p.phep||'')}" placeholder="${S.settings.phepNam}" style="width:90px" aria-label="Phép năm riêng"></td><td class="num muted">${p.n||0} giấy</td><td class="actions"><button class="btn icon dang" data-dp="${k}" title="Xóa khỏi danh bạ" aria-label="Xóa">${ico('trash')}</button></td></tr>`).join('')}</tbody></table>`:'<div class="empty"><b>Chưa có nhân viên</b>Thêm ở đây, hoặc tool sẽ tự ghi nhớ khi bạn lưu giấy đầu tiên.</div>'}</section>
  <section class="card"><div class="hd"><h2>Xe</h2><span class="chip">${V.length}</span><span class="spacer"></span><button class="btn sm" id="addV">${ico('plus')}Thêm xe</button></div>
  ${V.length?`<table class="tb"><thead><tr><th>Biển số</th><th>Định mức (lít/100 km)</th><th>Tool học được</th><th class="num">Km cuối gần nhất</th><th></th></tr></thead><tbody>${V.map(([k,v])=>{const rs=vehRows(k).filter(x=>x.l>0).map(x=>x.l/(x.b-x.a)*100);const lk=vehLastKm(k);return `<tr><td class="who">${esc(k)}</td><td><input class="in" data-vk="${esc(k)}" value="${esc(v.dinhMuc||'')}" placeholder="VD: 12" style="width:110px" aria-label="Định mức"></td><td class="muted">${rs.length?fnum(Math.round(median(rs)*10)/10)+' lít/100 km, từ '+rs.length+' lần ghi':'Cần ít nhất 2 lần ghi'}</td><td class="num">${isFinite(lk)?fnum(lk):'–'}</td><td class="actions"><button class="btn icon dang" data-dv="${esc(k)}" title="Xóa xe" aria-label="Xóa">${ico('trash')}</button></td></tr>`}).join('')}</tbody></table>`:'<div class="empty"><b>Chưa có xe</b>Thêm biển số và định mức để tool kiểm tra nhiên liệu ngay từ lần đầu.</div>'}</section>`;
  $$('[data-pk]',m).forEach(i=>i.onchange=()=>{const p=S.people[i.dataset.pk];const f=i.dataset.f;p[f]=f==='name'?titleCase(i.value):i.value.trim();if(f==='name'){const nk=key(p.name);if(nk!==i.dataset.pk){S.people[nk]=p;delete S.people[i.dataset.pk]}}persist();toast('Đã cập nhật nhân viên.')});
  $$('[data-dp]',m).forEach(b=>b.onclick=()=>{if(confirm('Xóa nhân viên này khỏi danh bạ? Các giấy đã lưu vẫn giữ nguyên.')){delete S.people[b.dataset.dp];persist();vPeople(m)}});
  $$('[data-vk]',m).forEach(i=>i.onchange=()=>{S.vehicles[i.dataset.vk].dinhMuc=i.value.trim();persist();toast('Đã lưu định mức.')});
  $$('[data-dv]',m).forEach(b=>b.onclick=()=>{if(confirm('Xóa xe này khỏi danh mục?')){delete S.vehicles[b.dataset.dv];persist();vPeople(m)}});
  $('#addP').onclick=()=>{const n=prompt('Họ tên nhân viên:');if(!n)return;const k=key(n);S.people[k]=S.people[k]||{name:titleCase(n),n:0,xe:{},types:{}};persist();vPeople(m)};
  $('#addV').onclick=()=>{const n=prompt('Biển số xe:');if(!n)return;const k=n.trim().toUpperCase();S.vehicles[k]=S.vehicles[k]||{dinhMuc:''};persist();vPeople(m)};
}

/* ================= TOOL ĐÃ HỌC ================= */
function vLearn(m){
  const L=S.learn;const top=(k,n=6)=>Object.entries(L.f[k]||{}).sort((a,b)=>b[1].n-a[1].n).slice(0,n);
  const mu=Object.keys(L.muted),dis=Object.entries(L.dismiss).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]);
  const use=Object.entries(L.use);
  const W=['Chủ nhật','Thứ Hai','Thứ Ba','Thứ Tư','Thứ Năm','Thứ Sáu','Thứ Bảy'];
  const peak=u=>{const d=u.dow.indexOf(Math.max(...u.dow)),h=u.hr.indexOf(Math.max(...u.hr));return `${W[d]}, khoảng ${h} giờ`};
  const LB={ly_do:'Lý do hay dùng',noi_nghi:'Nơi nghỉ phép',chuc_vu:'Chức vụ',bo_phan:'Bộ phận',xe:'Xe',chung_nhan:'Người chứng nhận'};
  m.innerHTML=`<div class="pagehead"><div><h1>Tool đã học</h1><p>Tool đếm những gì bạn hay nhập, nhớ lần gần nhất và ghi lại nhắc nhở nào bạn hay bỏ qua. Mọi thứ đều xem và xóa được. Lỗi thật sự không bao giờ bị ẩn.</p></div></div>
  <div class="grid g2" style="align-items:start;margin-bottom:16px">
   <section class="card"><div class="hd"><h2>Thói quen sử dụng</h2><span class="spacer"></span><span class="muted small">Đã dùng ${L.acc||0} gợi ý</span></div>${use.length?`<table class="tb"><thead><tr><th>Loại giấy</th><th class="num">Số lần</th><th>Hay làm vào</th></tr></thead><tbody>${use.map(([t,u])=>`<tr><td>${TYPES[t].name}</td><td class="num">${u.n}</td><td class="muted">${peak(u)}</td></tr>`).join('')}</tbody></table>`:'<div class="empty"><b>Chưa có dữ liệu</b>Lưu vài giấy để tool bắt đầu học.</div>'}</section>
   <section class="card"><div class="hd"><h2>Nhắc nhở đã ẩn</h2></div>${mu.length?mu.map(r=>`<div class="kv"><span>${esc(RULE_NAMES[r]||r)}</span><button class="btn sm" data-um="${r}">Bật lại</button></div>`).join(''):'<div class="kv muted">Chưa ẩn nhắc nào.</div>'}
   ${dis.length?`<div class="hd" style="border-top:1px solid var(--line)"><h2>Hay bị bỏ qua</h2></div>${dis.slice(0,8).map(([r,n])=>`<div class="kv"><span>${esc(RULE_NAMES[r]||r)}</span><span class="muted">${n} lần</span></div>`).join('')}`:''}</section>
  </div>
  <div class="grid g3" style="align-items:start">${Object.keys(LB).map(k=>{const t=top(k);return `<section class="card"><div class="hd"><h2>${LB[k]}</h2></div>${t.length?t.map(([v,o])=>`<div class="kv"><span style="min-width:0;overflow-wrap:anywhere">${esc(v)}</span><span class="row" style="flex-wrap:nowrap;gap:4px"><span class="muted small">${o.n} lần</span><button class="btn icon" data-fg="${k}" data-v="${esc(v)}" title="Quên gợi ý này" aria-label="Quên gợi ý này">${ico('x')}</button></span></div>`).join(''):'<div class="kv muted">Chưa có.</div>'}</section>`}).join('')}</div>`;
  $$('[data-um]',m).forEach(b=>b.onclick=()=>{delete L.muted[b.dataset.um];L.dismiss[b.dataset.um]=0;persist();vLearn(m)});
  $$('[data-fg]',m).forEach(b=>b.onclick=()=>{delete (L.f[b.dataset.fg]||{})[b.dataset.v];persist();vLearn(m)});
}

/* ================= CÀI ĐẶT ================= */
function backup(){S.lastBackup=Date.now();persist();download(new Blob([JSON.stringify(S,null,1)],{type:'application/json'}),'SaoLuu_TroLyGiayTo_'+todayISO()+'.json');toast('Đã sao lưu. Hãy cất file ở nơi an toàn như USB hoặc Google Drive.');render()}
function vSettings(m){
  const st=S.settings;
  const F=(k,l,tp='text',ex='')=>`<label class="f"><span>${l}</span><input class="in" data-s="${k}" type="${tp}" value="${esc(st[k])}" ${ex}></label>`;
  m.innerHTML=`<div class="pagehead"><div><h1>Cài đặt và sao lưu</h1><p>Chỉnh các mức nhắc nhở cho khớp quy chế nội bộ. Thay đổi được lưu ngay.</p></div></div>
  <div class="grid g2" style="align-items:start">
   <section class="card"><div class="hd"><h2>Thông tin chung</h2></div><div class="bd">${F('diaDanh','Địa danh ghi trên giấy')}${F('soNext','Số giấy nghỉ phép tiếp theo','number')}
   <label class="f"><span>Chữ màu đỏ trong mẫu (chỗ cần điền)</span><select class="in" data-s="denDo"><option value="" ${!st.denDo?'selected':''}>Giữ màu đỏ như mẫu gốc</option><option value="1" ${st.denDo?'selected':''}>Đổi thành màu đen khi in và xuất Word</option></select></label>
   <label class="f"><span>Lịch làm việc</span><select class="in" data-s="lamT7"><option value="1" ${st.lamT7?'selected':''}>Làm thứ Bảy, chỉ nghỉ Chủ nhật</option><option value="" ${!st.lamT7?'selected':''}>Nghỉ cả thứ Bảy và Chủ nhật</option></select></label>
   <label class="f"><span>Ngày lễ. Ghi dd/mm cho ngày lặp lại hằng năm, dd/mm/yyyy cho Tết âm lịch hoặc ngày nghỉ bù</span><textarea class="in" data-s="ngayLe" rows="3">${esc(st.ngayLe)}</textarea></label>
   <div class="fgrid">${F('gioVao','Giờ vào làm','time')}${F('gioTrua','Nghỉ trưa từ','time')}${F('gioChieu','Làm buổi chiều từ','time')}${F('gioRa','Giờ tan làm','time')}</div></div></section>
   <div class="grid">
   <section class="card"><div class="hd"><h2>Mức nhắc nhở</h2></div><div class="bd"><div class="fgrid">${F('phepNam','Tiêu chuẩn phép năm (ngày)','number')}${F('nopTruoc','Nộp đơn nghỉ trước ít nhất (ngày)','number')}${F('rnMaxGio','Ra ngoài quá bao nhiêu giờ thì gợi ý nghỉ phép','number')}${F('rnMaxThang','Số lần ra ngoài tối đa mỗi tháng','number')}${F('nlSaiSo','Nhiên liệu được lệch tối đa (%)','number')}</div></div></section>
   <section class="card"><div class="hd"><h2>Sao lưu dữ liệu</h2><span class="spacer"></span><span class="muted small">Lần cuối: ${S.lastBackup?new Date(S.lastBackup).toLocaleString('vi-VN'):'chưa có'}</span></div><div class="bd">
    <p class="muted" style="margin:0 0 12px">Dữ liệu chỉ nằm trong trình duyệt trên máy này. Sao lưu ra file để chuyển sang máy khác hoặc phòng khi mất dữ liệu.</p>
    <div class="row"><button class="btn pri" id="bBk">${ico('down')}Sao lưu ra file</button><label class="btn">${ico('up')}Khôi phục từ file<input type="file" id="fRs" accept=".json" hidden></label></div></div></section>
   ${updCardHTML()}
   <section class="card"><div class="hd"><h2>Phiên bản ${APP_VER}</h2><span class="spacer"></span><span class="muted small">Cập nhật ${APP_DATE}</span></div><div class="bd" style="max-height:260px;overflow:auto">${CHANGELOG.map(([v,dt,t])=>`<div style="margin-bottom:10px"><b>${v}</b> <span class="muted small">${dt}</span><div class="small">${esc(t)}</div></div>`).join('')}</div></section>
   <section class="card"><div class="hd"><h2>Xóa dữ liệu</h2></div><div class="bd"><div class="row"><button class="btn dang" id="bRL">Quên mọi thói quen đã học</button><button class="btn dang" id="bRA">${ico('trash')}Xóa toàn bộ dữ liệu</button></div></div></section>
   </div></div>`;
  $$('[data-s]',m).forEach(i=>i.onchange=()=>{const k=i.dataset.s;let v=i.value;if(i.type==='number')v=Number(v);if(k==='lamT7'||k==='denDo')v=!!v;st[k]=v;persist();toast('Đã lưu cài đặt.')});
  $('#bBk').onclick=backup;updBindCard();
  $('#fRs').onchange=e=>{const f=e.target.files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>{try{const o=JSON.parse(rd.result);if(!o.records)throw new Error('file không phải bản sao lưu của tool này');if(!confirm(`Khôi phục ${o.records.length} giấy từ file? Dữ liệu hiện tại sẽ bị thay thế.`))return;S=merge(defState(),o);persist();toast('Đã khôi phục dữ liệu.');go('home')}catch(err){toast('Không đọc được file: '+err.message,'err')}};rd.readAsText(f)};
  $('#bRL').onclick=()=>{if(confirm('Quên mọi gợi ý, nhắc đã ẩn và thói quen? Giấy đã lưu và danh bạ vẫn giữ nguyên.')){S.learn=defState().learn;persist();toast('Đã xóa dữ liệu học.')}};
  $('#bRA').onclick=()=>{if(confirm('Xóa toàn bộ giấy tờ, nhân viên và cài đặt? Nên sao lưu trước.')&&confirm('Thao tác này không hoàn tác được. Vẫn xóa?')){S=defState();persist();go('home')}};
}

