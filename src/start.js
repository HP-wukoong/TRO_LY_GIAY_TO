/* ================= KHỞI ĐỘNG ================= */
if(S.draft&&S.draft.type&&TYPES[S.draft.type]){const dr=S.draft;setTimeout(()=>{if(confirm('Có một giấy đang soạn dở lần trước. Mở lại?')){cur={id:dr.id,type:dr.type,d:dr.d,auto:{},dis:{},dirty:true};go('editor')}else{S.draft=null;persist()}},300)}
go('home');loadTemplates();updAuto();
