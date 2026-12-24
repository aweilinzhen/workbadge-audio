// Local-only recording outputs. A pending replacement retains the last usable payload.
const outputs=(()=>{
 const types={
  analysis:['深度分析','发现问题、机会、风险与行动方向','#8562da','sparkles'],
  map:['思维导图','梳理内容结构与主题关系','#5089da','network'],
  tasks:['行动清单','提取待办事项与执行计划','#29976c','checks'],
  report:['分析报告','生成完整的专业分析报告','#df8641','note'],
  slides:['幻灯片','将录音整理为演示文稿','#c9971b','presentation'],
  graphic:['信息图','可视化展示关键信息','#179baa','chart'],
  table:['数据表','从当前录音中提取关键信息，生成结构化数据表格。','#5865E8','table'],
  audio:['音频概览','基于当前录音内容，生成可播放的 AI 语音概览。','#E94B8A','audio']
 };
 const paths={
  table:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 9v12"/>',
  audio:'<path d="M2 10v4M6 6v12M10 3v18M14 8v8M18 5v14M22 10v4"/>',
  network:'<rect x="8" y="3" width="8" height="6" rx="2"/><path d="M12 9v4M5 16v-3h14v3"/><rect x="2" y="16" width="6" height="5" rx="1"/><rect x="16" y="16" width="6" height="5" rx="1"/>',
  checks:'<path d="m2 6 2 2 4-4M11 6h10M2 14l2 2 4-4m3 2h10M11 20h7"/>',
  presentation:'<path d="M2 4h20M4 4v12h16V4M12 16v3m-4 3 4-3 4 3M8 12l3-3 2 2 3-3"/>',
  chart:'<path d="M4 21v-6m6 6V12m6 9v-8m5 8V9M2 10l7-6 5 4 7-6"/>'
 };
 const esc=value=>escapeHtml(value);
 function glyph(k){
  const [,,color,key]=types[k];
  return `<i style="color:${color}">${paths[key]?`<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[key]}</svg>`:icon(key,21)}</i>`;
 }
 const storage=id=>'jeetoo.recording-output.demo.v1:'+encodeURIComponent(state.account.email||'demo')+':'+id;
 const uid=()=>newTemplateId();
 function create(file,k,time=Date.now()){
  return {id:uid(),recordingId:file.id,type:k,title:extra(k)?file.title:recordingOutputMocks[k].title,time,order:time,templateId:'insight-adaptive',done:[],ready:true};
 }
 const extra=k=>k==='table'||k==='audio';
 async function extract(row){
  const file=FILES.find(f=>f.id===row.recordingId);
  if(!file||navigator.onLine===false)throw Error();
  const {language='跟随原文',prompt=''}=row.generationConfig||{};
  const segments=transcriptFor(file);
  if(segments===MOCK_TRANSCRIPT_SEGMENTS&&(file.audioFile||!file.ai))throw Error();
  const lines=segments.map((s,i)=>[formatSegmentTimestamp(s),recordingSegmentSpeakerName(file,s,i),String(s.text??s.transcript??'').trim()]).filter(a=>a[2]);
  if(!lines.length)throw Error();
  if(location.protocol!=='file:'){
   const response=await fetch('/api/recording-output',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type:row.type,language,prompt,lines}),signal:AbortSignal.timeout(95000)});
   if(response.ok)return response.json();
   if(![404,503].includes(response.status))throw Error();
  }
  // Standalone demo: retain source quotes, without inventing translated or missing facts.
  const terms=prompt.match(/[a-zA-Z]+|[\u4e00-\u9fff]{2}/g)||[];
  const ranked=lines.map((line,index)=>({line,index,score:terms.filter(t=>line[2].includes(t)).length*10+Number(/决定|结论|需要|下一步|建议|important|should|next/i.test(line[2]))+Number(/\d/.test(line[2])&&prompt.includes('数据'))}));
  const selected=ranked.sort((a,b)=>b.score-a.score).slice(0,row.type==='table'?30:4).sort((a,b)=>a.index-b.index).map(x=>x.line);
  return row.type==='table'?{local:true,columns:['时间','发言人','关键信息'],rows:selected.map(([t,n,s])=>[t,n,s.slice(0,250)])}:{local:true,script:selected.map(a=>a[2].split(/(?<=[。！？.!?])\s*/)[0]).join(' ').slice(0,600)};
 }
 function tableMarkup(data){
  return `<div class="out-data"><table><thead><tr>${data.columns.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${data.rows.map(line=>`<tr>${line.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
 }
 let speaking=null;
 function stopOverview(){
  if(!speaking)return;
  const button=speaking;
  speaking=null;window.speechSynthesis.cancel();button.textContent='播放概览';
 }
 function playOverview(row,button){
  if(speaking)return stopOverview();
  if(!window.speechSynthesis)return showRecordingToast('当前环境不支持语音播放');
  const utterance=new SpeechSynthesisUtterance(row.payload.script);
  const lang=row.payload.local?'':row.generationConfig?.language;
  utterance.lang=({'简体中文':'zh-CN',English:'en-US','日本語':'ja-JP'})[lang]||(/[ぁ-ヿ]/.test(utterance.text)?'ja-JP':/[一-龥]/.test(utterance.text)?'zh-CN':'en-US');
  speaking=button;button.textContent='停止播放';
  utterance.onend=utterance.onerror=e=>{
   if(speaking!==button||button.utterance!==utterance)return;
   speaking=null;button.textContent='播放概览';
   if(e.error)showRecordingToast('语音播放失败，请检查系统语音设置');
  };
  button.utterance=utterance;
  window.speechSynthesis.speak(utterance);
 }
 window.addEventListener('pagehide',stopOverview);
 new MutationObserver(()=>{if(speaking&&!speaking.isConnected)stopOverview()}).observe(document.body,{childList:true,subtree:true});
 const timers=new Set();
 function read(file){
  const key=storage(file.id);
  let rows=JSON.parse(localStorage.getItem(key));
  if(!rows){
   rows=['report','tasks','map','analysis'].map((k,i)=>create(file,k,new Date().setHours(14,[40,38,35,32][i],0,0)));
   localStorage.setItem(key,JSON.stringify(rows));
  }
  for(const r of rows)if(r.pending)schedule(key,r);
  return rows;
 }
 function schedule(key,row){
  const job=row.pending;
  if(timers.has(job.id))return;
  timers.add(job.id);
  setTimeout(async()=>{
   let payload;
   if(job.templateId===customerInsightTemplate.id){
    const file=FILES.find(f=>f.id===row.recordingId);
    try{
     if(file&&(file.ai||transcriptFor(file)!==MOCK_TRANSCRIPT_SEGMENTS))payload=buildCustomerInsight(file,insightSegments(file,true));
    }catch{payload=null;}
   }else if(extra(row.type)){
    try{payload=await extract(row)}catch{payload=null}
   }
   timers.delete(job.id);
   const rows=JSON.parse(localStorage.getItem(key)||'[]');
   const item=rows.find(r=>r.pending?.id===job.id);
   if(!item)return;
   delete item.pending;
   if(job.templateId===customerInsightTemplate.id?!payload:extra(item.type)?!payload:(!recordingOutputMocks[item.type]||navigator.onLine===false))item.failed=true;
   else{
    if(job.templateId===customerInsightTemplate.id)item.customerInsight=payload;
    else if(payload)item.payload=payload;
    item.ready=true;item.failed=false;item.templateId=job.templateId;
    item.done=[];item.time=Date.now();item.order=job.order;
    if(item.type==='analysis'&&!item.renamed)item.title=job.templateId===customerInsightTemplate.id?'客户洞察':recordingOutputMocks.analysis.titles[job.templateId]||recordingOutputMocks.analysis.title;
   }
   localStorage.setItem(key,JSON.stringify(rows));
   if(state.recordingId===item.recordingId&&state.detailTab==='insights'&&document.querySelector('.output-list')&&!state.outputSheet&&!state.recordingActionsOpen){
    const old=document.querySelector('.output-list');
    old.outerHTML=list({id:item.recordingId});
   }
  },Math.max(0,job.until-Date.now()));
 }
 function generate(file,k,id,templateId='insight-adaptive',config=null){
  const rows=read(file);
  const item=id?rows.find(r=>r.id===id):{...create(file,k),ready:false};
  if(!item||item.pending)return;
  if(!id)item.templateId=templateId;
  if(!id&&templateId===customerInsightTemplate.id)item.title='客户洞察';
  if(!id)rows.unshift(item);
  // Seed times are fixed afternoon examples, even when the demo runs before noon.
  const order=Math.max(Date.now(),...rows.map(r=>(r.pending?.order??r.order??r.time)+1));
  if(config)item.generationConfig=config;
  item.pending={id:uid(),order,until:Date.now()+1600,templateId};
  item.failed=false;
  localStorage.setItem(storage(file.id),JSON.stringify(rows));
  state.outputDetail=null;
  render();
  document.querySelector('.recording-body').scrollTop=0;
 }
 function date(ms){
  const d=new Date(ms);
  return (d.toDateString()===new Date().toDateString()?'今天':d.toLocaleDateString('zh-CN'))+' '+d.toTimeString().slice(0,5);
 }
 function tree(full){
  return `<div class="out-tree ${full?'expanded':''}"><b>产品方向</b><div>${recordingOutputMocks.map.nodes.map(([name,...children])=>`<div><strong>${name}</strong>${full?`<div>${children.map(c=>`<span>${c}</span>`).join('')}</div>`:''}</div>`).join('')}</div></div>`;
 }
 function preview(r){
  if(r.pending)return '<div class="out-wait"><i class="voiceprint-spinner"></i>生成中…</div>';
  if(r.templateId===customerInsightTemplate.id)return (r.failed?'<p class="out-error">生成失败，请重试</p>':'')+(r.customerInsight?'<p>'+esc(r.customerInsight.sections[0].fields[0].text)+'</p>':'');
  const data=recordingOutputMocks[r.type];
  if(extra(r.type)){
   const excerpt=r.type==='table'?r.payload?.columns.join(' · '):r.payload?.script.slice(0,90);
   return (r.failed?'<p class="out-error">生成失败，请重试</p>':'')+(r.ready?`<p>${esc(excerpt)}</p>`:'');
  }
  const text=r.type==='map'?tree(false):r.type==='tasks'?data.tasks.map((t,i)=>`<div class="out-task">${icon(r.done.includes(i)?'check':'',14)}${t}</div>`).join(''):`<p>${esc(r.type==='analysis'&&r.templateId!=='insight-adaptive'?insightTemplate(r.templateId).context:data.summary)}</p>`;
  return (r.failed?'<p class="out-error">生成失败，请重试</p>':'')+(r.ready?text:'');
 }
 function list(file){
  const rows=read(file).sort((a,b)=>(b.pending?.order??b.order??b.time)-(a.pending?.order??a.order??a.time));
  return `<div class="output-list">${rows.map(r=>`<article class="output-card">
    <button class="out-open" data-action="out-open" data-value="${r.id}" ${r.pending||!r.ready?'disabled':''}>
    <div class="out-kind">${glyph(r.type)}${types[r.type][0]}</div><h3>${esc(r.title)}</h3>${preview(r)}<time>${date(r.time)}</time></button>
    <button class="out-more" data-action="out-more" data-value="${r.id}" aria-label="更多操作">${icon('moreHorizontal',20)}</button></article>`).join('')||'<div class="out-empty">暂无生成内容<p>点击右下角「＋」创建内容</p></div>'}</div>`;
 }
 function detail(file,r){
  const data=recordingOutputMocks[r.type];
  let body;
  switch(r.type){
   case 'table':body=tableMarkup(r.payload);break;
   case 'audio':body=`<button class="out-listen" data-action="out-listen">播放概览</button><p>${esc(r.payload.script)}</p>`;break;
   case 'analysis':body=r.templateId===customerInsightTemplate.id?customerInsightView(file,r):insightView(file,r.templateId);break;
   case 'map':body=`<div class="out-canvas">${tree(true)}</div><div class="out-zoom"><button data-action="out-less">−</button><button data-action="out-fit">适应画布</button><button data-action="out-plus">＋</button></div>`;break;
   case 'tasks':body=data.tasks.map((task,i)=>`<button class="out-check" data-action="out-check" data-value="${i}" aria-pressed="${r.done.includes(i)}">${icon(r.done.includes(i)?'check':'',21)}${task}</button>`).join('');break;
   case 'report':body=data.sections.map(([title,text])=>`<section class="insight-row"><h3>${title}</h3><p>${text}</p></section>`).join('');break;
   case 'slides':body=`<div class="out-slides">${data.pages.map(([title,text],i)=>`<section><small>0${i+1} / 0${data.pages.length}</small><strong>${title}</strong><p>${text}</p></section>`).join('')}</div>`;break;
   case 'graphic':body=`<div class="out-flow">${data.flow.map(([symbol,title,text],i)=>`${i?icon('down',19):''}<section>${icon(symbol,23)}<div><strong>${title}</strong><p>${text}</p></div></section>`).join('')}</div>`;break;
  }
  const title=extra(r.type)&&!r.renamed&&r.title===file.title?types[r.type][0]:r.title;
  return `<section class="result-page" aria-label="${esc(title)}">
   <header><button data-action="out-back" aria-label="返回洞察">${icon('back',24,2)}</button><h1 title="${esc(title)}">${esc(title)}</h1></header>
   <article class="out-detail" data-output="${esc(r.id)}">${r.payload?.local?'<p>本地原文摘录</p>':''}${body}</article>
  </section>`;
 }
 function reader(file){
  const row=read(file).find(r=>r.id===state.outputDetail);
  if(row)return detail(file,row);
  state.outputDetail=null;
  return '';
 }
 function bindReader(){
  const page=document.querySelector('.result-page');
  if(!page)return;
  bindOutputMap();
  let edge=null;
  page.addEventListener('touchstart',e=>{
   const t=e.touches[0];
   edge=e.touches.length===1&&t.clientX-page.getBoundingClientRect().left<=24?t:null;
  },{passive:true});
  page.addEventListener('touchcancel',()=>{edge=null});
  page.addEventListener('touchend',e=>{
   if(!edge)return;
   const t=e.changedTouches[0],dx=t.clientX-edge.clientX,dy=t.clientY-edge.clientY;
   edge=null;
   if(dx>72&&dx>2*Math.abs(dy))page.querySelector('[data-action="out-back"]').click();
  },{passive:true});
 }
 function controls(file){
  if(state.detailTab!=='insights'||state.outputDetail)return '';
  const plus=`<div class="out-anchor"><button aria-label="创建内容" data-action="out-add">${icon('plus',27)}</button></div>`;
  const mode=state.outputSheet;
  if(!mode)return plus;
  const row=read(file).find(r=>r.id===state.outputTarget);
  const option=(action,title,symbol,sub='',value='')=>`<button class="out-option" data-action="out-${action}" data-value="${value}">${symbol}<span>${title}${sub?`<small>${sub}</small>`:''}</span>${sub?icon('right',17):''}</button>`;
  let body,title;
  if(mode==='create'||mode==='language')return `<div class="sheet-root out-overlay gen-overlay" data-action="out-dismiss"><section class="bottom-sheet out-sheet gen-panel" role="dialog" aria-modal="true" aria-label="生成内容">${panel()}</section></div>`;
  else if(mode==='rename'){
   title='重命名';body=`<input id="output-title" maxlength="80" value="${esc(row.title)}">${option('save','保存',icon('check',18))}`;
  }else{
   title='内容操作';body=option('rename','重命名',icon('edit',20))+(row.pending?'':option('retry','重新生成',icon('refresh',20)))+option('delete','删除',icon('trash',20));
  }
  return plus+`<div class="sheet-root out-overlay" data-action="out-dismiss"><section class="bottom-sheet out-sheet" role="dialog" aria-label="${title}"><div class="sheet-grabber"></div><div class="sheet-heading"><h2>${title}</h2><button class="icon-button" data-action="out-close" aria-label="关闭">${icon('close',20)}</button></div>${body}</section></div>`;
 }
 const hints={
  analysis:['发现问题、风险与机会','重点分析风险','提取核心观点','提供改进建议'],
  map:['梳理内容与主题关系','按主题分支','突出层级关系','标注关键节点'],
  tasks:['提取待办与执行计划','明确负责人','标注截止时间','按优先级排序'],
  report:['生成结构化分析报告','结论前置','列出关键数据','补充决策依据'],
  slides:['生成演示文稿','每页一个重点','添加演讲备注','突出关键数据'],
  graphic:['可视化展示关键信息','突出数据对比','呈现时间线','标注关键趋势'],
  table:['将关键信息整理成表格','提取关键数据','整理事项清单','对比不同方案'],
  audio:['用语音讲解录音要点','概括核心内容','重点解读','通俗易懂']
 };
 const languages=['跟随原文','简体中文','English','日本語'];
 const analysisCommands=[
  ['重点分析风险','识别本次沟通中存在的潜在风险、关键问题及可能产生的影响，并提出应对建议。'],
  ['提取核心观点','提取本次沟通中的核心观点、重要结论及各方主要意见。'],
  ['提供改进建议','分析本次沟通中存在的问题与不足，并提出具体、可执行的改进建议。'],
  ['分析客户需求','分析本次沟通中客户的核心需求、潜在需求、关注重点、购买意向及顾虑，并提供后续跟进建议。'],
  ['复盘销售沟通','分析本次销售沟通中的表现，包括需求挖掘、产品介绍、异议处理及成交引导，提炼亮点与改进建议。'],
  ['挖掘潜在机会','识别本次沟通中潜在的合作机会、未被满足的需求及可进一步推进的事项。']
 ];
 let language=languages[0],prompt='',commandNoticeTimer;
 const selectedCommands=new Map();
 function trackCommandEdit(next){
  if(!selectedCommands.size||next===prompt)return;
  if(!next){selectedCommands.clear();return;}
  let start=0,oldEnd=prompt.length,newEnd=next.length;
  while(start<oldEnd&&start<newEnd&&prompt[start]===next[start])start++;
  while(oldEnd>start&&newEnd>start&&prompt[oldEnd-1]===next[newEnd-1]){oldEnd--;newEnd--;}
  const delta=newEnd-oldEnd;
  for(const [id,range] of selectedCommands){
   const insertion=start===oldEnd;
   if((insertion&&start>range.start&&start<range.end)||(!insertion&&start<range.end&&oldEnd>range.start)){
    selectedCommands.delete(id);continue;
   }
   if(range.separator&&start<=range.start&&oldEnd>range.start-1)range.separator=false;
   if(oldEnd<=range.start){range.start+=delta;range.end+=delta;}
  }
 }
 function refreshCommandSelection(){
  document.querySelectorAll('.gen-analysis-tags button').forEach(button=>button.setAttribute('aria-pressed',String(selectedCommands.has(Number(button.dataset.value)))));
 }
 function commandLimitNotice(){
  const notice=document.querySelector('.gen-analysis-notice');if(!notice)return;
  notice.textContent='自定义要求不能超过500字';notice.hidden=false;
  clearTimeout(commandNoticeTimer);commandNoticeTimer=setTimeout(()=>{notice.hidden=true;},2200);
 }
 function toggleAnalysisCommand(index,field){
  const range=selectedCommands.get(index);
  if(range){
   const start=range.start-(range.separator&&prompt[range.start-1]==='\n'?1:0);
   let end=range.end;
   selectedCommands.delete(index);
   if(start===0){
    for(const other of selectedCommands.values()){
     if(other.start===end+1&&other.separator&&prompt[end]==='\n'){end++;other.separator=false;break;}
    }
   }
   prompt=prompt.slice(0,start)+prompt.slice(end);
   for(const other of selectedCommands.values()){
    if(other.start>=end){other.start-=end-start;other.end-=end-start;}
   }
  }else{
   const separator=prompt&&!prompt.endsWith('\n')?'\n':'';
   const addition=separator+analysisCommands[index][1];
   if(prompt.length+addition.length>500){commandLimitNotice();return;}
   const start=prompt.length+separator.length;
   prompt+=addition;selectedCommands.set(index,{start,end:prompt.length,separator:!!separator});
  }
  field.value=prompt;field.nextElementSibling.textContent=prompt.length+'/500';refreshCommandSelection();
 }
 const sliders='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 7h3m5 0h10M3 17h10m5 0h3"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/></svg>';
 function panel(){
  const k=state.outputConfig, picking=state.outputSheet==='language';
  const title=picking?'生成语言':k?'自定义生成':'生成内容';
  const head=`<div class="gen-fixed"><div class="sheet-grabber"></div><div class="gen-head">${k?`<button data-action="out-config-back" aria-label="返回">${icon('back',22,2)}</button>`:''}<h2>${title}</h2><button class="gen-close" data-action="out-close" aria-label="关闭">${icon('close',18)}</button></div></div>`;
  if(!k)return head+`<div class="gen-grid">${Object.entries(types).map(([key,[name]])=>`<div class="gen-card">
    <button class="gen-body" data-action="out-create" data-value="${key}">${glyph(key)}<strong>${name}</strong><small>${hints[key][0]}</small></button>
    <button class="gen-tune" data-action="out-config" data-value="${key}" aria-label="自定义生成${name}">${sliders}</button></div>`).join('')}</div>`;
  if(picking)return head+languages.map(l=>`<button class="gen-lang" data-action="out-pick" data-value="${l}">${l}${language===l?icon('check',20):''}</button>`).join('');
  const placeholder=k==='table'?'描述需要提取的数据及表格字段，例如事项、负责人、截止时间、完成状态。':k==='audio'?'描述你希望重点讲解的内容，例如核心观点、关键结论或行动建议。':k==='analysis'?'描述你希望 AI 重点分析的内容，例如关注潜在风险、用户需求或改进建议。':`描述你希望 AI 生成的${types[k][0]}包含哪些内容。`;
  const fields=`<div class="gen-kind">${glyph(k)}<div><strong>${types[k][0]}</strong><small>${types[k][1]}</small></div></div>
  <button class="gen-lang" data-action="out-language">生成语言<span>${language}${icon('right',16)}</span></button>
  <label for="out-prompt">自定义要求<small>选填</small></label>
  <div class="gen-text"><textarea id="out-prompt" maxlength="500" placeholder="${placeholder}">${esc(prompt)}</textarea><output>${prompt.length}/500</output></div>
  ${k==='analysis'?`<div class="gen-tags gen-analysis-tags">${analysisCommands.map(([label],i)=>`<button data-action="out-analysis-tag" data-value="${i}" aria-pressed="${selectedCommands.has(i)}">${label}</button>`).join('')}</div><div class="gen-analysis-notice" role="status" hidden></div>`:
  `<div class="gen-tags">${hints[k].slice(1).map(t=>`<button data-action="out-tag" data-value="${t}">${t}</button>`).join('')}</div>`}`;
  const start=`<button class="gen-start" data-action="out-config-start">开始生成</button>`;
  return head+(k==='analysis'?`<div class="gen-analysis-config">${fields}</div><div class="gen-analysis-footer">${start}</div>`:fields+start);
 }
 function updatePanel(){
  const el=document.querySelector('.gen-panel');
  el.innerHTML=panel();el.scrollTop=0;
  if(el.style.maxHeight)fitPanel();
 }
 document.addEventListener('input',e=>{
  if(e.target.id!=='out-prompt')return;
  if(state.outputConfig==='analysis'){trackCommandEdit(e.target.value);refreshCommandSelection();}
  prompt=e.target.value;
  e.target.nextElementSibling.textContent=prompt.length+'/500';
 });
 function fitPanel(){
  const el=document.querySelector('.gen-panel');
  if(!el||!window.visualViewport)return;
  const vv=window.visualViewport;
  el.style.maxHeight=Math.round(vv.height*(state.outputConfig==='analysis' ? 0.9 : 0.85))+'px';
  el.parentElement.style.bottom=Math.max(0,innerHeight-vv.height-vv.offsetTop)+'px';
 }
 window.visualViewport?.addEventListener('resize',fitPanel);
 window.visualViewport?.addEventListener('scroll',fitPanel);
 function action(a,v,e,b){
  const file=FILES.find(f=>f.id===state.recordingId),rows=read(file);
  const row=rows.find(r=>r.id===(state.outputDetail||state.outputTarget));
  const save=()=>localStorage.setItem(storage(file.id),JSON.stringify(rows));
  switch(a){
   case 'out-dismiss':if(e.target!==b)return;
   case 'out-close':state.outputSheet=null;state.outputConfig=null;break;
   case 'out-config':e.stopPropagation();state.outputConfig=v;language=languages[0];prompt='';selectedCommands.clear();return updatePanel();
   case 'out-config-back':
    if(state.outputSheet==='language')state.outputSheet='create';
    else state.outputConfig=null;
    return updatePanel();
   case 'out-language':state.outputSheet='language';return updatePanel();
   case 'out-pick':language=v;state.outputSheet='create';return updatePanel();
   case 'out-analysis-tag':{
    const index=Number(v),field=document.getElementById('out-prompt');
    if(state.outputConfig==='analysis'&&analysisCommands[index]&&field)toggleAnalysisCommand(index,field);
    return;
   }
   case 'out-tag':{
    const field=document.getElementById('out-prompt');
    const addition=(field.value?'；':'')+v;
    if(field.value.length+addition.length>500)return;
    field.value+=addition;field.dispatchEvent(new Event('input',{bubbles:true}));return;
   }
   case 'out-config-start':{
    const k=state.outputConfig;
    const config={language,prompt};
    state.outputConfig=null;state.outputSheet=null;
    return generate(file,k,null,'insight-adaptive',config);
   }
   case 'out-add':state.outputConfig=null;state.outputSheet='create';break;
   case 'out-more':state.outputTarget=v;state.outputSheet='menu';break;
   case 'out-rename':state.outputSheet='rename';break;
   case 'out-save':{
    const title=document.querySelector('#output-title').value.trim();if(!title)return;
    row.title=title;row.renamed=true;save();state.outputSheet=null;break;
   }
   case 'out-delete':rows.splice(rows.indexOf(row),1);save();state.outputSheet=null;break;
   case 'out-create':state.outputSheet=null;return v==='analysis'?insightAction('insight-create'):generate(file,v);
   case 'out-retry':
    state.outputSheet=null;
    if(row.type==='analysis'){
     if(row.templateId===customerInsightTemplate.id)return generate(file,'analysis',row.id,customerInsightTemplate.id);
     state.outputRetry=row.id;return insightAction('insight-retry');
    }
   case 'out-customer-copy':case 'out-customer-share':case 'out-customer-export':
    return exportCustomerInsight(row,a);
   case 'out-customer-ask':
    state.aiCustomerInsightId=row.id;
    return openAiPanelWithPrompt('请根据这份客户洞察说明下一步跟进建议','customer-insight',{scope:'recording',recordingId:file.id});
   case 'out-customer-retry':return generate(file,'analysis',row.id,customerInsightTemplate.id);
    return generate(file,row.type,row.id);
   case 'out-open':state.outputDetail=v;break;
   case 'out-listen':return playOverview(row,b);
   case 'out-back':state.outputDetail=null;state.detailTab='insights';break;
   case 'out-check':{
    const i=Number(v);row.done=row.done.includes(i)?row.done.filter(n=>n!==i):[...row.done,i];save();break;
   }
   default:return;
  }
  render();
  if(a==='out-rename')document.querySelector('#output-title').focus();
 }
 return {view:list,reader,bindReader,controls,action,generate,read};
})();

let outSwipe;
document.addEventListener('touchstart',e=>{
 const sheet=e.target.closest('.out-sheet');
 outSwipe=sheet&&sheet.scrollTop===0?e.touches[0].clientY:null;
},{passive:true});
document.addEventListener('touchend',e=>{
 if(outSwipe!=null&&state.outputSheet&&e.changedTouches[0].clientY-outSwipe>65){state.outputSheet=null;state.outputConfig=null;render();}
 outSwipe=null;
},{passive:true});

function bindOutputMap(){
 const canvas=document.querySelector('.out-canvas');
 if(!canvas)return;
 const tree=canvas.firstElementChild,points=new Map();
 let zoom,x,y;
 function paint(){tree.style.transform=`translate(${x}px,${y}px) scale(${zoom})`;}
 function fit(){
  zoom=Math.min(1,(canvas.clientWidth-20)/tree.offsetWidth,(canvas.clientHeight-20)/tree.offsetHeight);
  x=(canvas.clientWidth-tree.offsetWidth*zoom)/2;y=(canvas.clientHeight-tree.offsetHeight*zoom)/2;paint();
 }
 function scale(factor,cx=canvas.clientWidth/2,cy=canvas.clientHeight/2){
  const next=Math.max(.35,Math.min(3,zoom*factor));
  x=cx-(cx-x)*next/zoom;y=cy-(cy-y)*next/zoom;zoom=next;paint();
 }
 fit();
 canvas.nextElementSibling.onclick=e=>{
  const a=e.target.dataset.action;
  if(a==='out-fit')fit();else if(a)scale(a==='out-plus'?1.25:.8);
 };
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,e);};
 canvas.onpointermove=e=>{
  const old=points.get(e.pointerId);if(!old)return;
  const other=[...points.values()].find(p=>p.pointerId!==e.pointerId);
  if(other){
   const distance=p=>Math.hypot(p.clientX-other.clientX,p.clientY-other.clientY),rect=canvas.getBoundingClientRect();
   scale(distance(e)/Math.max(distance(old),1),other.clientX-rect.left,other.clientY-rect.top);
  }else{x+=e.clientX-old.clientX;y+=e.clientY-old.clientY;paint();}
  points.set(e.pointerId,e);
 };
 canvas.onlostpointercapture=e=>points.delete(e.pointerId);
}
