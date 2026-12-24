// Recording-scoped analysis. The summary and transcript stores are read-only here.
const insightDemoMode=true;
const insightJobs=new Map();
const insightFailures=new Map();
const insightKey=file=>'jeetoo.insights.v1:'+file.id;
const recordingInsightTemplates=[...insightTemplates,customerInsightTemplate];
const insightTemplate=id=>recordingInsightTemplates.find(t=>t.id===id)||recordingInsightTemplates[0];
function insightRecord(file){
  if(insightDemoMode)return insightMock.record(file);
  const key=insightKey(file);
  if(insightFailures.has(key))return insightFailures.get(key);
  try{return JSON.parse(localStorage.getItem(key))||{history:[]};}
  catch{return {history:[],status:'failed'};}
}
function saveInsight(file,record){
  localStorage.setItem(insightKey(file),JSON.stringify(record));
  insightFailures.delete(insightKey(file));
}
function transcriptLoading(file){
  const saved=readRecordingContent(file);
  const statuses=[saved.transcriptionStatus,file.transcriptionStatus,saved.transcriptStatus,file.transcriptStatus];
  return statuses.some(s=>s&&!['completed','complete','ready','success','done','已完成'].includes(String(s).toLowerCase()))||
    [saved,file].some(s=>s.transcribing||s.isTranscribing||s.transcriptReady===false||s.transcriptionComplete===false||s.transcriptLoading);
}
function insightSegments(file,demo=false){
  if(transcriptLoading(file))return [];
  const source=demo?transcriptFor(file):aiTranscriptSourceFor(file);
  if(!Array.isArray(source)||(!demo&&source===MOCK_TRANSCRIPT_SEGMENTS)||source.some(s=>!s||s.isFinal===false||s.is_final===false||s.partial))return [];
  const duration=demo?markerTimeSeconds(file.duration):0;
  const used=new Set();
  return source.map((s,index)=>{
    const rawId=s.id??s.segmentId??s.segment_id;
    let id=rawId==null?null:String(rawId);
    if(!demo){
      id??='segment-'+index;
      if(!id||used.has(id))id='index-'+index+'-'+id;
      while(used.has(id))id='_'+id;
      used.add(id);
    }
    const start=segmentStartSeconds(s)??s.startTime;
    const end=segmentStartSeconds({start_ms:s.end_ms??s.endMs,start:s.end??s.endSeconds??s.end_seconds??s.endTime??s.end_time});
    const startTime=Number.isFinite(start)&&start>=0?start:null;
    return {index,id,text:String(s.text??s.transcript??''),speaker:demo?segmentSpeakerId(s):s.speaker||recordingSegmentSpeakerName(file,s,index),
      startTime,endTime:startTime!==null&&end>=startTime?end:null};
  }).filter(s=>s.text.trim()&&(!duration||s.startTime===null||s.startTime<=duration));
}
function refreshInsight(file){
  if(state.recordingId===file.id&&state.detailTab==='insights'&&!state.insightPicker&&!state.recordingEditOpen)renderRecordingKeepingScroll();
}
function ensureInsight(file,chosen){
  if(insightDemoMode){
    if(chosen)insightMock.select(file,chosen);
    return;
  }
  const key=insightKey(file);
  const record=insightRecord(file);
  if(insightJobs.has(key)||(!chosen&&(record.status==='failed'||record.status==='completed')))return;
  if(record.status==='running'&&Date.now()-record.started<100000){
    if(!insightJobs.has(key)){
      const timer=setTimeout(()=>{insightJobs.delete(key);ensureInsight(file);refreshInsight(file);},1000);
      insightJobs.set(key,timer);
    }
    return;
  }
  const template=insightTemplate(chosen||record.templateId);
  const segments=insightSegments(file);
  const taskId=globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random();
  const task={...record,recordingId:file.id,templateId:template.id,version:template.version,taskId,started:Date.now()};
  if(!chosen&&record.status==='running'){
    task.status='failed';
    try{saveInsight(file,task);}catch{insightFailures.set(key,task);}
    return;
  }
  if(!segments.length){
    task.status='waiting';
    try{saveInsight(file,task);}catch{insightFailures.set(key,{...task,status:'failed'});return;}
    const timer=setInterval(()=>{
      if(insightRecord(file).taskId===taskId&&!insightSegments(file).length)return;
      clearInterval(timer);
      insightJobs.delete(key);
      if(insightRecord(file).taskId===taskId)ensureInsight(file);
      refreshInsight(file);
    },1000);
    insightJobs.set(key,timer);
    return;
  }
  insightJobs.set(key,{taskId,templateId:template.id});
  async function run(){
    if(insightRecord(file).taskId!==record.taskId)return;
    task.status='running';
    try{
      saveInsight(file,task);
      refreshInsight(file);
      const response=await fetch('/api/insights',{method:'POST',headers:{'Content-Type':'application/json'},
        signal:AbortSignal.timeout(95000),body:JSON.stringify({recordingId:file.id,taskId,templateId:template.id,version:template.version,segments})});
      if(!response.ok)throw Error();
      const result=await response.json();
      if(insightRecord(file).taskId!==taskId)return;
      if(result.taskId!==taskId||!Array.isArray(result.dimensions)||!result.dimensions.length||
        JSON.stringify(insightSegments(file))!==JSON.stringify(segments))throw Error();
      const byId=new Map(segments.map(s=>[s.id,s]));
      const dimensions=result.dimensions.map(row=>{
        if(!template.dimensions.some(d=>d.name===row.dimensionName)||typeof row.content!=='string'||!row.content.trim())throw Error();
        const evidence=row.segmentIds.map(id=>byId.get(id)).filter(Boolean).map(s=>({
          transcriptSegmentId:s.id,startTime:s.startTime,endTime:s.endTime,sourceText:s.text
        }));
        return {dimensionName:row.dimensionName,content:row.content,evidence};
      });
      const entry={id:taskId,recordingId:file.id,templateId:template.id,version:template.version,configuration:template,
        generatedAt:new Date().toISOString(),status:'completed',dimensions};
      saveInsight(file,{...task,status:'completed',history:[...record.history,entry]});
    }catch{
      if(![record.taskId,taskId].includes(insightRecord(file).taskId))return;
      task.status='failed';
      try{saveInsight(file,task);}catch{insightFailures.set(key,task);}
    }
  }
  const work=navigator.locks?navigator.locks.request(key,{ifAvailable:true},lock=>lock&&run()):run();
  work.finally(()=>{
    insightJobs.delete(key);
    refreshInsight(file);
  });
}
let displayedInsightSources=[];
let insightHighlight=null;
let sourceTimer,highlightTimer,loadingTimer;
function insightLocations(row,segments,file){
  if(!Array.isArray(row?.evidence))return [];
  const locations=new Map();
  for(const e of row.evidence){
    if(!e||(e.recordingId!=null&&e.recordingId!==file.id))continue;
    const id=e.transcriptSegmentId;
    const hasId=id!=null&&String(id).trim()!=='';
    if(!hasId&&(!e.sourceText||e.startTime==null))continue;
    const matches=segments.filter(s=>
      (hasId?s.id===String(id):s.id===null)&&
      (e.sourceText===undefined||s.text===e.sourceText)&&
      (e.startTime===undefined||s.startTime===e.startTime)&&
      (e.endTime===undefined||s.endTime===e.endTime)&&
      (e.speaker===undefined||s.speaker===e.speaker));
    if(matches.length!==1)continue;
    const s=matches[0],offset=e.offset??0,length=e.length??s.text.length;
    if(!Number.isInteger(offset)||!Number.isInteger(length)||offset<0||length<=0||
       offset+length>s.text.length||!s.text.slice(offset,offset+length).trim())continue;
    locations.set(s.index,{...s,offset,length});
  }
  return [...locations.values()].sort((a,b)=>a.index-b.index);
}
let lastInsightJump=null;
function applyInsightHighlight(body){
  if(!insightHighlight||insightHighlight.fileId!==state.recordingId)return;
  for(const s of insightHighlight.locations){
    const p=body.querySelector(`[data-transcript-index="${s.index}"] p`);
    if(!p||p.textContent!==s.text||p.querySelector('mark'))continue;
    const range=document.createRange();
    range.setStart(p.firstChild,s.offset);
    range.setEnd(p.firstChild,s.offset+s.length);
    const mark=document.createElement('mark');
    mark.className='insight-highlight';
    range.surroundContents(mark);
  }
}
function goToInsightSource(file,row){
  clearTimeout(sourceTimer);
  const deadline=Date.now()+10000;
  const initialContent=row?.content,initialOutput=state.outputDetail;
  function locate(){
    if(state.outputDetail!==initialOutput||state.recordingId!==file.id||state.detailTab!=='insights'||state.insightPicker||state.recordingActionsOpen||!displayedInsightSources.some(r=>r.content===initialContent))return;
    if(transcriptLoading(file)&&Date.now()<deadline){
      sourceTimer=setTimeout(locate,200);
      return;
    }
    const locations=row?insightLocations(row,insightSegments(file,insightDemoMode),file):[];
    if(!locations.length)return showRecordingToast('无法定位原文');
    if(row.customerSource&&locations[0].startTime!==null){
      clearInterval(playbackTimer);state.playing=false;state.playSeconds=locations[0].startTime;
      if(recordingAudioSource(file))playRecordingSnippet(file,locations[0].index,true);
    }
    state.outputDetail=null;
    state.detailTab='transcript';
    insightHighlight={fileId:file.id,locations};
    render();
    const body=document.querySelector('.recording-tabs')?.nextElementSibling;
    if(!body)return;
    // Highlight every linked segment. Reopening the same link advances to the next one.
    const key=JSON.stringify([file.id,row.content,locations.map(s=>[s.id,s.index,s.startTime])]);
    const position=lastInsightJump?.key===key?(lastInsightJump.position+1)%locations.length:0;
    lastInsightJump={key,position};
    const mark=body.querySelector(`[data-transcript-index="${locations[position].index}"] .insight-highlight`);
    mark?.scrollIntoView({block:'center',behavior:'instant'});
    clearTimeout(highlightTimer);
    highlightTimer=setTimeout(()=>{
      insightHighlight=null;
      document.querySelectorAll('mark.insight-highlight').forEach(m=>m.replaceWith(m.textContent));
    },2500);
  }
  locate();
}
function customerInsightView(file,result){
 const sections=result.customerInsight?.sections||[],segments=insightSegments(file,true);
 displayedInsightSources=[];
 const body=sections.map(section=>`<section class="insight-row customer-insight-section"><h3>${escapeHtml(section.dimensionName)}</h3>
  ${section.fields.map(field=>{
    const links=(field.evidence||[]).map(e=>{
      const row={content:section.dimensionName+' · '+field.label+' · '+e.startTime,evidence:[e],customerSource:true};
      const location=insightLocations(row,segments,file)[0];if(!location)return '';
      const index=displayedInsightSources.push(row)-1;
      const stamp=formatSegmentTimestamp({start:location.startTime});
      return `<button class="customer-source-link" data-action="insight-source" data-value="${index}">${escapeHtml(stamp)} · 查看原文</button>`;
    }).join('');
    const intent=section.dimensionName==='客户意向'&&field.label==='意向程度';
    return `<div class="customer-field"><div class="customer-field-label">${escapeHtml(field.label)}</div>
     ${intent?`<span class="customer-intent">${escapeHtml(field.text)}</span>`:`<p>${escapeHtml(field.text)}</p>`}<div class="customer-source-links">${links}</div></div>`;
  }).join('')}</section>`).join('');
 return `<div class="insight customer-insight">${body}
  <footer class="customer-actions">
   <button data-action="out-customer-copy">复制</button><button data-action="out-customer-share">分享</button>
   <button data-action="out-customer-export">导出</button><button data-action="out-customer-ask">AI 追问</button>
   <button data-action="out-customer-retry">重新生成</button>
  </footer></div>`;
}
function customerInsightText(row){
 return '客户洞察\n\n'+(row?.customerInsight?.sections||[]).map(s=>s.dimensionName+'\n'+s.fields.map(f=>f.label+'：'+f.text).join('\n')).join('\n\n');
}
async function exportCustomerInsight(row,action){
 if(!row?.customerInsight)return;
 const text=customerInsightText(row);
 try{
  if(action==='out-customer-copy'){await copyRecordingText(text);showRecordingToast('客户洞察已复制');}
  else if(action==='out-customer-share'){
   if(navigator.share)await navigator.share({title:'客户洞察',text});
   else{await copyRecordingText(text);showRecordingToast('分享内容已复制');}
  }else{
   const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
   const link=document.createElement('a');link.href=url;link.download='客户洞察.txt';link.click();
   setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
 }catch(error){if(error?.name!=='AbortError')showRecordingToast('操作失败，请重试');}
}
function insightSymbol(index){
  return '<span style="color:'+['#7564cf','#ce7639','#259579','#437acf','#bd5681','#427f99','#8563bd'][index]+'">'+
    icon(['sparkle','search','rocket','shield','wave','send','info'][index],19,1.9)+'</span>';
}
function insightView(file,templateId){
  const segments=insightSegments(file,insightDemoMode);
  const entry=(insightDemoMode?insightMock.record(file,segments,templateId):insightRecord(file)).history.at(-1);
  displayedInsightSources=entry?.dimensions||[];
  if(transcriptLoading(file)){
    clearTimeout(loadingTimer);
    const check=()=>{
      if(state.recordingId!==file.id||state.detailTab!=='insights'||state.insightPicker)return;
      if(transcriptLoading(file))loadingTimer=setTimeout(check,400);
      else refreshInsight(file);
    };
    loadingTimer=setTimeout(check,400);
  }
  const rows=entry?.dimensions.map((row,i)=>{
    const index=entry.configuration.dimensions.findIndex(d=>d.name===row.dimensionName);
    return `<section class="insight-row"><h3>${insightSymbol(index)}${escapeHtml(row.dimensionName)}</h3><p>${escapeHtml(row.content)}</p>
      ${insightLocations(row,segments,file).length?`<button data-action="insight-source" data-value="${i}">查看原文 ${icon('right',13)}</button>`:''}</section>`;
  }).join('')||'';
  return `<div class="insight">${rows}</div>`;
}
function insightPickerView(){
  const preview=recordingInsightTemplates.find(t=>t.id===state.insightPreview);
  const purposes=['识别场景，发现问题、机会与行动方向','梳理需求、痛点与业务推进机会','分析观点、论据、分歧与待验证假设','分析当前录音中的客户需求、意向与跟进方向'];
  const cards=recordingInsightTemplates.map((t,i)=>`<article class="template-card ${state.insightDraft===t.id?'selected':''}">
    <button class="template-card-main" data-action="insight-select" data-value="${t.id}" aria-pressed="${state.insightDraft===t.id}">
      <strong class="template-card-title">${t.name}</strong><span class="template-card-function-icon">${templateCardIcon({id:['system-adaptive','system-sales-visit','system-general-meeting','system-sales-followup'][i]})}</span>
      <span>${purposes[i]}</span><small>${t.dimensions.length} 个分析维度</small></button>
    <button class="template-card-detail" data-action="insight-preview" data-value="${t.id}" aria-label="预览${t.name}">${icon('expand',17)}</button></article>`).join('');
  return `<section class="template-library-page insight-picker" aria-label="${preview?'模版详情':'洞察模版'}">
    <header class="template-header"><button data-action="insight-back" aria-label="返回">${icon('back',23)}</button><h1>${preview?.name||'洞察模版'}</h1><span></span></header>
    <main class="template-detail-body">${preview?`<article class="template-detail-card"><section class="template-detail-section template-detail-context"><h3>整体分析上下文</h3><p>${preview.context}</p></section>
      <section class="template-detail-section"><h3>分析维度</h3>${preview.dimensions.map(d=>`<div class="template-detail-module"><strong>${d.name}</strong><p>${d.description}</p></div>`).join('')}</section></article>`:`<div class="template-grid">${cards}</div>`}</main>
    <footer class="template-detail-actions"><button class="primary" data-action="insight-use">使用此模版</button></footer></section>`;
}
function insightAction(action,value){
  const file=FILES.find(f=>f.id===state.recordingId);
  if(!file)return;
  switch(action){
    case 'insight-create':
      state.outputSheet=null;state.outputConfig=null;state.outputRetry=null;
      state.insightDraft=recordingInsightTemplates[0].id;state.insightPreview=null;state.insightPicker=true;
      break;
    case 'insight-retry':
      state.recordingActionsOpen=false;
      const target=outputs.read(file).find(r=>state.outputRetry?r.id===state.outputRetry:r.type==='analysis'&&!r.pending);
      state.outputRetry=target?.id;
      state.insightDraft=target?.templateId||insightTemplates[0].id;
      state.insightPreview=null;
      state.insightPicker=true;
      break;
    case 'insight-back':
      if(state.insightPreview)state.insightPreview=null;
      else {state.insightPicker=false;state.outputRetry=null;}
      break;
    case 'insight-preview':state.insightPreview=value;break;
    case 'insight-select':
      if(value===customerInsightTemplate.id){
        const id=state.outputRetry;state.outputRetry=null;state.insightPicker=false;state.insightPreview=null;
        return outputs.generate(file,'analysis',id,customerInsightTemplate.id);
      }
      state.insightDraft=value;break;
    case 'insight-use':{
      if(!state.insightPicker)return;
      state.insightPicker=false;
      state.detailTab='insights';
      if(insightDemoMode){
        const id=state.outputRetry;state.outputRetry=null;
        return outputs.generate(file,'analysis',id,state.insightPreview||state.insightDraft);
      }
      const key=insightKey(file);
      if(insightRecord(file).status==='waiting'){
        clearInterval(insightJobs.get(key));
        insightJobs.delete(key);
      }
      ensureInsight(file,state.insightPreview||state.insightDraft);
      break;
    }
    case 'insight-source':
      return goToInsightSource(file,displayedInsightSources[Number(value)]);
  }
  render();
}
