/* ================= ĐỌC / GHI EXCEL (.xlsx) =================
   Tự viết, chỉ dùng JSZip có sẵn — chạy offline, không cần thư viện ngoài.
   xlsxRead(buf)  -> [{name, rows:[[giá trị ô,...]], merges:['A1:E1',...]}]
   xlsxWrite(sheets) -> Blob .xlsx  (xem mô tả tham số ở hàm) */

const XL_NS='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const xlColIdx=ref=>{let n=0;for(const ch of ref.replace(/\d+/g,''))n=n*26+ch.charCodeAt(0)-64;return n-1};
const xlColName=i=>{let s='';i++;while(i>0){const m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=Math.floor((i-1)/26)}return s};

async function xlsxRead(buf){
  let z;try{z=await JSZip.loadAsync(buf)}catch(e){throw new Error('File không phải Excel .xlsx (nếu là .xls đời cũ, hãy mở bằng Excel rồi Lưu thành .xlsx)')}
  const P=new DOMParser(),get=async n=>{const f=z.file(n);return f?P.parseFromString(await f.async('string'),'application/xml'):null};
  const tags=(d,t)=>d?[...d.getElementsByTagNameNS(XL_NS,t)]:[];
  const ss=tags(await get('xl/sharedStrings.xml'),'si').map(si=>tags(si,'t').map(t=>t.textContent).join(''));
  const wb=await get('xl/workbook.xml');if(!wb)throw new Error('File Excel bị hỏng (thiếu workbook).');
  const rels=await get('xl/_rels/workbook.xml.rels');const rmap={};
  if(rels)[...rels.getElementsByTagName('Relationship')].forEach(r=>rmap[r.getAttribute('Id')]=r.getAttribute('Target'));
  const out=[];
  for(const sh of tags(wb,'sheet')){
    const rid=sh.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id')||sh.getAttribute('r:id');
    let tg=rmap[rid]||'';tg=tg.replace(/^\/?xl\//,'').replace(/^\//,'');
    const d=await get('xl/'+tg);if(!d)continue;
    const rows=[];
    for(const r of tags(d,'row')){const ri=(+r.getAttribute('r')||rows.length+1)-1;const row=rows[ri]=rows[ri]||[];let ci=-1;
      for(const c of tags(r,'c')){const ref=c.getAttribute('r');ci=ref?xlColIdx(ref):ci+1;const t=c.getAttribute('t');const v=tags(c,'v')[0];let val='';
        if(t==='s')val=v?(ss[+v.textContent]??''):'';
        else if(t==='inlineStr')val=tags(c,'t').map(x=>x.textContent).join('');
        else if(t==='b')val=v?(v.textContent==='1'):'';
        else if(v)val=t==='str'||t==='e'?v.textContent:(isNaN(+v.textContent)?v.textContent:+v.textContent);
        row[ci]=val}}
    for(let i=0;i<rows.length;i++)rows[i]=rows[i]||[];
    out.push({name:sh.getAttribute('name')||('Sheet'+(out.length+1)),rows,merges:tags(d,'mergeCell').map(m=>m.getAttribute('ref'))});
  }
  return out;
}

/* Kiểu ô dùng khi ghi (chỉ số trong styles.xml bên dưới):
   0 thường | 1 tiêu đề lớn đậm giữa | 2 đậm giữa | 3 nghiêng giữa | 4 ô tiêu đề bảng (kẻ, đậm, nền xám, xuống dòng)
   5 ô bảng trái | 6 ô bảng giữa | 7 đậm trái | 8 ô bảng đậm giữa | 9 thường giữa | 10 đậm gạch chân giữa | 11 ô bảng đậm trái
   12 ô bảng số (giữa) | 13 ô bảng tô vàng nhạt | 14 ô bảng tô xanh nhạt
   15 thường canh phải | 16 đậm giữa (không kẻ) */
const XL_STYLES=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="${XL_NS}"><fonts count="6">
<font><sz val="12"/><name val="Times New Roman"/><family val="1"/></font>
<font><b/><sz val="14"/><name val="Times New Roman"/><family val="1"/></font>
<font><b/><sz val="12"/><name val="Times New Roman"/><family val="1"/></font>
<font><i/><sz val="12"/><name val="Times New Roman"/><family val="1"/></font>
<font><b/><u/><sz val="12"/><name val="Times New Roman"/><family val="1"/></font>
<font><b/><sz val="11"/><name val="Times New Roman"/><family val="1"/></font></fonts>
<fills count="5"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FFE7ECF3"/><bgColor indexed="64"/></patternFill></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FFFFF3D6"/><bgColor indexed="64"/></patternFill></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FFE2F2E8"/><bgColor indexed="64"/></patternFill></fill></fills>
<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>
<border><left style="thin"><color auto="1"/></left><right style="thin"><color auto="1"/></right><top style="thin"><color auto="1"/></top><bottom style="thin"><color auto="1"/></bottom><diagonal/></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="17">
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"><alignment vertical="center"/></xf>
<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="5" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf numFmtId="49" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>
<xf numFmtId="49" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="0" fontId="2" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="4" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="0" fontId="2" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="49" fontId="0" fillId="3" borderId="1" xfId="0" applyNumberFormat="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>
<xf numFmtId="49" fontId="0" fillId="4" borderId="1" xfId="0" applyNumberFormat="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;

/* sheets: [{name, cols:[độ rộng], rows:[[ô]], heights:{chỉ số dòng: cao}, merges:['A1:D1'],
             landscape:bool, repeat:[dòng đầu, dòng cuối] (lặp tiêu đề khi in, tính từ 1)}]
   ô: null | chuỗi | số | {v, s:kiểu} */
function xlsxWrite(sheets){
  const z=new JSZip(),x=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'');
  const names=[];sheets.forEach(sh=>{let n=String(sh.name||'Sheet').replace(/[\\\/\?\*\[\]:]/g,'-').slice(0,31)||'Sheet';let k=n,i=2;while(names.includes(k.toLowerCase()))k=n.slice(0,28)+' '+i++;names.push(k.toLowerCase());sh._n=k});
  z.file('[Content_Types].xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((s,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`);
  z.file('_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>');
  const dn=sheets.map((s,i)=>s.repeat?`<definedName name="_xlnm.Print_Titles" localSheetId="${i}">'${x(s._n).replace(/'/g,"''")}'!$${s.repeat[0]}:$${s.repeat[1]}</definedName>`:'').join('');
  z.file('xl/workbook.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="${XL_NS}" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><bookViews><workbookView activeTab="0"/></bookViews><sheets>${sheets.map((s,i)=>`<sheet name="${x(s._n)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets>${dn?`<definedNames>${dn}</definedNames>`:''}</workbook>`);
  z.file('xl/_rels/workbook.xml.rels',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((s,i)=>`<Relationship Id="rId${i+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`);
  z.file('xl/styles.xml',XL_STYLES);
  sheets.forEach((sh,si)=>{
    const rows=sh.rows.map((r,ri)=>{const ht=sh.heights&&sh.heights[ri];const cells=(r||[]).map((c,ci)=>{if(c==null||c==='')return '';const o=typeof c==='object'?c:{v:c};const ref=xlColName(ci)+(ri+1);const s=o.s?` s="${o.s}"`:'';
        if(o.v==null||o.v==='')return `<c r="${ref}"${s}/>`;
        return typeof o.v==='number'?`<c r="${ref}"${s}><v>${o.v}</v></c>`:`<c r="${ref}"${s} t="inlineStr"><is><t xml:space="preserve">${x(o.v)}</t></is></c>`}).join('');
      return `<row r="${ri+1}"${ht?` ht="${ht}" customHeight="1"`:''}>${cells}</row>`}).join('');
    const cols=(sh.cols||[]).map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('');
    z.file(`xl/worksheets/sheet${si+1}.xml`,`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="${XL_NS}" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0"${si===0?' tabSelected="1"':''}${sh.freeze?'':''}>${sh.freeze?`<pane ySplit="${sh.freeze}" topLeftCell="A${sh.freeze+1}" activePane="bottomLeft" state="frozen"/>`:''}</sheetView></sheetViews><sheetFormatPr defaultRowHeight="16.5"/>${cols?`<cols>${cols}</cols>`:''}<sheetData>${rows}</sheetData>${(sh.merges||[]).length?`<mergeCells count="${sh.merges.length}">${sh.merges.map(m=>`<mergeCell ref="${m}"/>`).join('')}</mergeCells>`:''}<printOptions horizontalCentered="1"/><pageMargins left="0.5" right="0.4" top="0.5" bottom="0.5" header="0.2" footer="0.2"/><pageSetup paperSize="9" orientation="${sh.landscape?'landscape':'portrait'}" fitToWidth="1" fitToHeight="0"/>${sh.footer?`<headerFooter><oddFooter>${x(sh.footer)}</oddFooter></headerFooter>`:''}</worksheet>`);
  });
  return z.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',compression:'DEFLATE'});
}
