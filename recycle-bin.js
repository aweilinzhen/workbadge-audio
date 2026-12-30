// Mock adapter. deletedAt/expiresAt are epoch milliseconds; expiresAt takes precedence.
// A Java adapter can implement list(), restore(ids), remove(ids), clear() with Promises.
// restore returns original recording DTOs; list returns {file, deletedAt, expiresAt?}[].
const recycleBin=(()=>{
 const day=86400000,hour=3600000;
 const retentionDays=30;
 const expiry=r=>r.expiresAt??(r.deletedAt+retentionDays*day);
 function mockApi(){
  const now=Date.now(),midnight=new Date(now).setHours(0,0,0,0);
  const samples=[
   ['智能工卡产品体验评审会',now,'00:15:32',true],
   ['JEETOO Pro 新版录音详情页交互设计与用户体验优化方案讨论',Math.max(midnight,now-3*hour),'00:42:18',false],
   ['Weekly Team Sync — Product Roadmap and Customer Feedback',midnight-6*hour,'00:28:06',true],
   ['客户访谈｜一线销售的录音需求',midnight-9*hour,'00:16:43',true],
   ['项目进度与下阶段工作安排',now-5*day,'00:09:26',false],
   ['用户研究访谈纪要',now-15*day,'00:32:10',true],
   ['渠道合作方案沟通',now-27*day,'00:18:52',true],
   ['市场调研电话录音',now-29.5*day,'00:07:24',false]
  ];
  let rows=samples.map(([title,deletedAt,duration,ai],i)=>{
   const recorded=new Date(deletedAt-(i+1)*day);
   const file={id:-(i+10001),title,duration,ai,date:formatRecordingDate(recorded),fullDate:formatRecordingTimestamp(recorded)};
   return {file,deletedAt,expiresAt:deletedAt+retentionDays*day};
  });
  const storageKey='jeetoo.mock-recording-trash.v1';
  if(recordingMock.enabled){
   try{
    const stored=JSON.parse(localStorage.getItem(storageKey)||'[]');
    if(Array.isArray(stored))rows.push(...stored.filter(r=>r?.file?.isMockRecording&&!rows.some(x=>x.file.id===r.file.id)));
   }catch{}
  }
  function persist(){
   if(!recordingMock.enabled)return;
   try{localStorage.setItem(storageKey,JSON.stringify(rows.filter(r=>r.file.isMockRecording)));}catch{}
  }
  function list(){
   rows=rows.filter(r=>expiry(r)>Date.now());
   persist();
   return rows.slice();
  }
  function take(ids){
   const selected=new Set(ids);
   const files=list().filter(r=>selected.has(r.file.id)).map(r=>r.file);
   rows=rows.filter(r=>!selected.has(r.file.id));
   persist();return files;
  }
  function move(ids){
   const files=ids.map(id=>FILES.find(f=>f.id===id&&!f.transfer));
   if(!files.length||files.some(f=>!f)||new Set(ids).size!==ids.length)throw Error('Invalid selection');
   const deletedAt=Date.now();
   // Keep original objects and IDs so linked notes, recordings and insights survive restoration.
   const moved=files.map(file=>({file,deletedAt,expiresAt:deletedAt+retentionDays*day}));
   for(const file of files)FILES.splice(FILES.indexOf(file),1);
   rows=moved.concat(rows);
   return list();
  }
  return {list,move,restore:take,remove:take,clear(){rows=[];persist()}};
 }
 const api=mockApi();
 let rows=api.list(),active=false,dialog='',busy=false,timer;
 const selected=new Set();
 const trash=(size=22,stroke=1.7)=>icon('trash',size,stroke);
 function update(data){
  rows=data.filter(r=>expiry(r)>Date.now()).sort((a,b)=>b.deletedAt-a.deletedAt);
  const ids=new Set(rows.map(r=>r.file.id));
  for(const id of selected)if(!ids.has(id))selected.delete(id);
  if(!rows.length||dialog&&!selected.size)dialog='';
 }
 function remaining(r){
  const ms=expiry(r)-Date.now();
  const urgent=ms<day;
  return `<div class="bin-time ${urgent?'bin-red':ms<=3*day?'bin-orange':''}">剩余${Math.max(1,Math.ceil(ms/(urgent?hour:day)))}${urgent?'小时':'天'}</div>`;
 }
 function item(r){
  const f=r.file,on=selected.has(f.id);
  const info=`<div class="bin-info"><div class="file-title">${escapeHtml(f.title)}</div><div class="file-meta"><span>${escapeHtml(f.date)}</span><span class="meta-divider"></span>${escapeHtml(f.duration)}${f.ai?'<span class="meta-divider"></span>'+label():''}</div>${remaining(r)}</div>`;
  return `<button class="bin-row bin-select" data-action="bin-toggle" data-value="${f.id}" aria-pressed="${on}"><span class="bin-check">${on?icon('check',15,2.6):''}</span>${info}</button>`;
 }
 function view(){
  const now=new Date();
  const groups=groupRecordingsByDate(rows.map(r=>({...r,fullDate:formatRecordingTimestamp(new Date(r.deletedAt))})),now);
  const list=groups.map(g=>{
   const heading=g.date.getFullYear()===now.getFullYear()?g.heading:`${g.date.getFullYear()}年${g.date.getMonth()+1}月${g.date.getDate()}日`;
   return `<section class="recording-day-group"><h2 class="recording-day-title">${heading}</h2><div class="recording-day-list">${g.files.map(item).join('')}</div></section>`;
  }).join('');
  const disabled=selected.size?'':'disabled';
  return `<section class="bin-page" aria-label="回收站">
   <header><button data-action="bin-back" aria-label="返回">${icon('back',23,2)}</button><h1>${selected.size?'已选择 '+selected.size+' 项':'回收站'}</h1>${rows.length?`<button data-action="bin-all">${selected.size===rows.length?'取消全选':'全选'}</button>`:''}</header>
   ${rows.length?`<div class="bin-list ${selected.size?'has-selection':''}"><p>删除的录音将在回收站中保留${retentionDays}天，到期后自动彻底删除。</p>${list}</div>`:`<div class="bin-empty">${trash(76,1.05)}<h2>回收站为空</h2><p>删除的录音将在这里保留${retentionDays}天</p></div>`}
   <footer class="bin-floating ${selected.size?'visible':''}" ${selected.size?'':'inert aria-hidden="true"'}>
    <button data-action="bin-restore">${icon('binRestore',22,1.8)}恢复</button><button class="bin-red" data-action="bin-confirm-open">${trash(22,1.8)}彻底删除</button>
   </footer>
   ${state.toast?`<div class="recording-toast" role="status">${escapeHtml(state.toast)}</div>`:''}
  </section>`;
 }
 function overlay(){
  if(!active||!dialog)return '';
  const title='彻底删除文件？',message='彻底删除后，文件将无法恢复。';
  return `<div class="confirm-overlay bin-mask" data-action="bin-mask"><section class="confirm-card" role="alertdialog" aria-modal="true" aria-labelledby="bin-title"><h3 id="bin-title">${title}</h3><p>${message}</p><div class="dialog-actions"><button data-action="bin-dismiss">取消</button><button class="bin-red" data-action="bin-confirm">彻底删除</button></div></section></div>`;
 }
 function schedule(){
  clearTimeout(timer);
  if(!active||!rows.length)return;
  const next=Math.min(60000,...rows.map(r=>expiry(r)-Date.now()));
  timer=setTimeout(async()=>{
   if(!active||busy)return;
   update(await api.list());
   if(active)render();
  },Math.max(50,next));
 }
 function bind(top){
  const list=document.querySelector('.bin-list');
  if(list){
   list.scrollTop=top;
   list.closest('.bin-page').inert=!!dialog;

  }
  schedule();
 }
 async function action(a,value,e,b){
  if(busy||a==='bin-mask'&&e.target!==b)return;
  const id=Number(value);
  let toast='';
  busy=true;
  try{
   switch(a){
    case 'bin-open':
     update(await api.list());clearTimeout(sidebarCloseTimer);
     state.sidebarOpen=state.sidebarClosing=false;active=true;break;
    case 'bin-back':active=false;state.restoreWindowScroll=true;clearTimeout(timer);break;
    case 'bin-all':
     if(selected.size===rows.length)selected.clear();
     else rows.forEach(r=>selected.add(r.file.id));
     break;
    case 'bin-toggle':if(selected.has(id))selected.delete(id);else selected.add(id);break;
    case 'bin-mask':case 'bin-dismiss':dialog='';break;
    case 'bin-confirm-open':if(selected.size)dialog='delete';break;
    case 'bin-restore':case 'bin-confirm':{
     const ids=[...selected];
     if(!ids.length)break;
     if(a==='bin-restore'){
      const files=await api.restore(ids);
      for(const file of files)if(!FILES.some(f=>f.id===file.id))FILES.push(file);
      if(files.length)toast='录音已恢复';
     }else if(dialog==='delete')await api.remove(ids);
     update(await api.list());selected.clear();dialog='';break;
    }
   }
  }catch{toast='操作失败，请重试'}
  finally{busy=false}
  if(toast)showRecordingToast(toast);else render();
 }
 async function move(ids){update(await api.move(ids))}
 return {move,retentionDays,get active(){return active},view,overlay,action,bind};
})();
