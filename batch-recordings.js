const batchRecordings=(()=>{
 let active=false,busy=false,dialog='',homeTop=0,restoreTop=false,groups=[];
 const selected=new Set();
 function enter(id){
  if(active)return;
  homeTop=document.querySelector('.file-list')?.scrollTop||0;
  selected.clear();
  if(id!=null)selected.add(id);
  state.menu=state.sortOpen=false;
  active=true;
  render();
  const list=document.querySelector('.batch-list');
  list.scrollTop=homeTop;
  list.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'});
 }
 function leave(){
  active=false;dialog='';restoreTop=true;selected.clear();
 }
 function bind(previousTop){
  if(active)document.querySelector('.batch-list').scrollTop=previousTop;
  else if(restoreTop){
   const list=document.querySelector('.file-list');
   if(list)list.scrollTop=homeTop;
   restoreTop=false;
  }
 }
 function chosen(){return groups.flatMap(g=>g.files).filter(f=>selected.has(f.id))}
 function all(files){return files.length&&files.every(f=>selected.has(f.id))}
 function toggle(files){
  const remove=all(files);
  for(const f of files)if(remove)selected.delete(f.id);else selected.add(f.id);
 }
 function view(files){
  groups=groupRecordingsByDate(files);
  const cards=groups.map(g=>`<section class="recording-day-group">
   <h2 class="recording-day-title">${g.heading}</h2>
   <div class="recording-day-list">${g.files.map(f=>`<button class="file-card" data-action="batch-toggle" data-value="${f.id}" aria-pressed="${selected.has(f.id)}">
   <span class="batch-circle">${selected.has(f.id)?icon('check',15,2.6):''}</span>
   <span class="batch-copy"><span class="file-title">${escapeHtml(f.title)}</span><span class="file-meta">${escapeHtml(f.date)}<span class="meta-divider"></span>${escapeHtml(f.duration)}${f.ai?label():''}</span></span></button>`).join('')}</div></section>`).join('');
  return `<section class="batch-page" ${dialog?'inert':''}><header><button data-action="batch-cancel">取消</button><h1>已选择 ${selected.size} 项</h1><button data-action="batch-all" ${files.length?'':'disabled'}>${all(files)?'取消全选':'全选'}</button></header>
   <div class="file-list batch-list">${cards}</div><footer class="batch-floating ${selected.size?'visible':''}" ${selected.size?'':'inert aria-hidden="true"'}>
   <button data-action="batch-clear">${icon('trash',21,1.8)}清空所有文件</button>
   <button data-action="batch-delete">${icon('trash',21,1.8)}删除</button></footer></section>`;
 }
 const api={moveToTrash:ids=>recycleBin.move(ids)};
 function overlay(){
  if(!dialog)return '';
  const clear=dialog==='clear';
  return `<div class="confirm-overlay bin-mask" data-action="batch-mask"><section class="confirm-card" role="alertdialog" aria-modal="true">
   <h3>${clear?'清空所有文件？':'删除选中的文件？'}</h3>
   <p>${clear?'此操作将删除所有录音文件，而不仅是当前选中的文件。':'确定删除已选中的 '+selected.size+' 个录音文件吗？'}</p>
   <div class="dialog-actions"><button data-action="batch-dismiss">取消</button>
   <button class="danger-confirm" data-action="batch-move" ${busy?'disabled':''}>${clear?'确认清空':'删除'}</button></div></section></div>`;
 }
 async function action(a,v,e,b){
  if(busy||a==='batch-mask'&&e.target!==b)return;
  if(a==='batch-enter')return enter();
  if(!active)return;
  let toast='';
  try{
   switch(a){
    case 'batch-cancel':leave();break;
    case 'batch-all':toggle(groups.flatMap(g=>g.files));break;
    case 'batch-toggle':toggle([{id:Number(v)}]);break;
    case 'batch-delete':if(selected.size)dialog='delete';break;
    case 'batch-clear':if(groups.length)dialog='clear';break;
    case 'batch-mask':case 'batch-dismiss':dialog='';break;
    case 'batch-move':
     if(!dialog||dialog==='delete'&&!selected.size)return;
     busy=true;renderModal();
     await api.moveToTrash(dialog==='clear'?FILES.filter(f=>!f.transfer).map(f=>f.id):[...selected]);
     leave();toast='已移入回收站';break;
   }
  }catch{toast='操作失败，请重试'}
  finally{busy=false}
  if(toast)showRecordingToast(toast,true);else render();
 }
 return {get active(){return active},enter,bind,view,overlay,action};
})();
