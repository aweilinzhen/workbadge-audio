// Home-only mock adapter. Persist local calendar dates, absolute times and the originating time zone.
const deepService=(()=>{
 const templates=[
 ['all','综合洞察','sparkles','发现主题与变化趋势','综合分析录音内容，发现核心主题、变化趋势及潜在机会。','例如，找出近期反复出现的问题和改进方向。','高频主题 核心发现 变化趋势 潜在问题 潜在机会 行动建议','产品功能规划与交互优化复盘'],
 ['work','工作复盘','diWork','总结成果与工作进展','梳理工作成果、关键决策、遗留问题及后续计划。','例如，重点总结本周完成的工作及尚未解决的问题。','工作成果 关键决策 项目进展 遗留问题 待跟进事项 下阶段计划','工作进展与后续计划'],
 ['customer','客户洞察','diUsers','挖掘客户需求与商机','分析客户需求、关注重点、潜在商机及跟进方向。','例如，重点分析客户的核心需求和后续跟进机会。','核心需求 客户痛点 客户反馈 合作风险 潜在商机 跟进建议','客户需求与合作机会'],
 ['growth','个人成长','diTrend','发现习惯与成长变化','发现近期关注重点、行为习惯及个人成长变化。','例如，分析我近期的沟通方式及可以改进的地方。','关注重点 思维变化 行为习惯 潜在盲点 成长机会 改进建议','沟通习惯与个人成长'],
 ['life','生活回顾','diHeart','回顾近期生活与经历','回顾重要事件、生活经历及值得关注的变化。','例如，整理最近值得记录的生活经历与重要时刻。','重要事件 生活变化 高频话题 值得关注 美好回忆 生活建议','近期生活与重要安排'],
 ['custom','自定义洞察','diPen','按照你的要求分析','根据你的具体要求，对所选录音进行专项分析。','请描述你希望AI分析的具体内容和输出要求。','']
 ].map(([id,name,icon,hint,description,promptPlaceholder,categories,title])=>({id,name,icon,hint,description,promptPlaceholder,categories:categories.split(' '),title,requireCustomPrompt:id==='custom'}));
 const template=id=>templates.find(t=>t.id===id),uid=()=>globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random();
 const date=d=>formatRecordingTimestamp(new Date(d)).slice(0,10);
 const start=f=>+new Date(f.startTime??f.fullDate.replace(' ','T'));
 function range(mode,from,to){
  const now=new Date(),today=date(now),first=new Date(now);
  if(mode==='自定义'){
   if(!from||!to||from>to||to>today||![from,to].every(v=>Number.isFinite(Date.parse(v+'T00:00:00'))))throw Error('结束日期不能早于开始日期或晚于今天');
  }else{
   first.setDate(mode==='本月'?1:now.getDate()-({'近7天':6,'近30天':29}[mode]||0));
   from=date(first);to=today;
  }
  return {mode,from,to,startTime:+new Date(from+'T00:00:00'),endTime:Math.min(+now,+new Date(to+'T23:59:59.999'))};
 }
 const key=()=>overallHistoryKey()+':manual-v2';
 const palette=overallInsightMocks['insight-adaptive'];
 function initial(){
  const legacy=JSON.parse(localStorage.getItem(overallHistoryKey())||'[]');
  const reports=legacy.filter(v=>v.status==='completed'&&v.cards?.length).map(v=>{
   const createdAt=Date.parse(v.generatedAt);
   const items=v.cards.map((c,i)=>({...c,id:v.id+'-'+i,reportId:v.id,category:c.type,summary:c.text,relatedRecordings:[],messages:JSON.parse(localStorage.getItem(overallHistoryKey()+':chat:'+v.id+':'+i)||'[]')}));
   return {id:v.id,templateId:'all',templateName:v.templateName,title:v.overview||v.templateName,legacy:true,recordingIds:[],recordingCount:v.recordingCount||0,createdAt,completedAt:createdAt,status:'completed',items,insightCount:items.length};
  });
  return {anchor:Date.now(),reports,removed:[]};
 }
 let account,db;
 function store(){
  if(account!==key()){
   const raw=localStorage.getItem(key());
   const data=raw?JSON.parse(raw):initial();
   if(!raw)localStorage.setItem(key(),JSON.stringify(data));
   db=data;account=key();
  }
  return db;
 }
 function save(data){localStorage.setItem(key(),JSON.stringify(data));db=data}
 function change(id,fn){
  const data=store(),r=structuredClone(report(id));
  if(!r)throw Error('报告已不存在');
  fn(r);save({...data,reports:data.reports.map(x=>x.id===id?r:x)});return r;
 }
 const history=()=>store().reports.slice().sort((a,b)=>b.createdAt-a.createdAt);
 const report=id=>store().reports.find(r=>r.id===id);
 const latest=()=>history().filter(r=>r.status==='completed').sort((a,b)=>b.completedAt-a.completedAt||b.createdAt-a.createdAt)[0];
 const item=(id,k)=>report(id)?.items.find(i=>i.id===k);
 const fixtures=[
 ['产品交互评审','用户希望从录音列表快速定位原话，返回时保留阅读位置。'],
 ['客户访谈 · 录音管理','客户希望批量整理录音，导出时保留逐字稿和时间标记。'],
 ['本周工作进展','本周已统一录音列表的操作入口，下周要验证新用户能否独立完成导出。'],
 ['产品体验复盘','用户反馈页面层级过多，团队决定精简录音详情页的操作步骤。'],
 ['需求梳理与后续计划','客户最关心同步进度和失败后的恢复方式，建议补充明确的状态提示。'],
 ['个人学习记录','本周尝试在会议结束前复述关键决定，减少会后反复确认。'],
 ['周末出行计划','计划周末去海边露营，需要提前确认天气和装备。']
 ];
 function recordings(){
  const {anchor,removed}=store(),list=FILES.filter(f=>!f.deepTemporary);
  if(list.some(f=>[1,2].includes(f.id)&&f.ai&&!f.audioFile&&!f.transcriptSegments&&!f.transcriptionStatus&&!f.deleted&&!f.inTrash&&f.canAccess!==false&&f.hasAccess!==false&&!f.deviceOnly&&!transcriptLoading(f))){
   for(let i=0;i<19;i++){
    const d=new Date(anchor);
    d.setDate(d.getDate()-(i<5?i+1:i<10?i-5:i-3));
    const [name,text]=fixtures[i%7],status=['未转写','转写中','转写失败','上传中','上传失败'][i-5];
    list.push({id:-88000-i,deepTemporary:true,title:name+(i>=5?' · '+formatRecordingDate(d).slice(0,5):''),fullDate:formatRecordingTimestamp(d),date:formatRecordingDate(d),duration:'00:'+(10+i)+':20',ai:!status,status,
     transcriptSegments:status?[]:[{time:'00:00',speaker:'说话人 01',text:'今天的讨论主题是'+name+'。'},{time:'00:18',speaker:'说话人 01',text}]});
   }
  }
  return list.filter(f=>!removed.includes(f.id)&&!f.deleted&&!f.inTrash&&f.canAccess!==false&&f.hasAccess!==false&&!(f.deviceOnly&&!aiTranscriptSourceFor(f).length)).map(f=>{
   const source=aiTranscriptSourceFor(f);
   const saved=readRecordingContent(f);
   const raw=String(saved.transcriptionStatus||saved.transcriptStatus||f.transcriptionStatus||f.transcriptStatus||'').toLowerCase();
   const demo=!f.audioFile&&!f.transcriptSegments&&f.ai&&!saved.transcript&&!readSavedRecordingTranscript(f);
   const status=(['未转写','转写中','转写失败','上传中','上传失败'].includes(f.status)?f.status:'')||
    ({uploading:'上传中',failed:'上传失败'})[f.uploadStatus]||(f.transfer?'上传中':'')||
    ({pending:'未转写',processing:'转写中',failed:'转写失败',error:'转写失败',untranscribed:'未转写','未转写':'未转写','转写失败':'转写失败'})[raw]||
    (transcriptLoading(f)||source.some(s=>s.isFinal===false||s.is_final===false||s.partial)?'转写中':source.some(s=>String(s.text??s.transcript??'').trim())||demo?'':'未转写');
   // The built-in first demo recording is recreated at page load; keep its source timestamp stable.
   const recordingTime=demo&&f.id===1&&f.fullDate===formatRecordingTimestamp(firstRecordingCreatedAt)?anchor:start(f);
   return {...f,status,startTime:recordingTime,fullDate:formatRecordingTimestamp(new Date(recordingTime))};
  }).sort((a,b)=>start(b)-start(a));
 }
 const query=({startTime,endTime})=>recordings().filter(f=>start(f)>=startTime&&start(f)<=endTime);
 const find=id=>recordings().find(f=>f.id===id&&!f.status);
 function link(f,i=0){
  const segs=transcriptFor(f),index=f.deepTemporary||segs===MOCK_TRANSCRIPT_SEGMENTS?1:i%Math.max(1,segs.length);
  return {recordingId:f.id,recordingName:f.title,recordingTime:start(f),segmentIndex:index,startOffset:segmentStartSeconds(segs[index]),endOffset:segmentStartSeconds(segs[index+1]),isAvailable:true};
 }
 function related(id,k){
  const r=report(id);
  const ids=new Set(recordings().filter(f=>!f.status).map(f=>f.id));
  return (k?item(id,k).relatedRecordings:r.sources||[]).map(s=>({...s,isAvailable:ids.has(s.recordingId)}));
 }
 const duration=files=>files.reduce((sum,f)=>sum+markerTimeSeconds(f.duration),0);
 const running=r=>['pending','processing'].includes(r.status);
 function create(request){
  const t=template(request.templateId),ids=[...new Set(request.recordingIds)];
  if(!t||!ids.length||t.requireCustomPrompt&&!request.customPrompt.trim())throw Error('请检查洞察配置');
  const files=query(request).filter(f=>!f.status&&ids.includes(f.id));
  if(files.length!==ids.length)throw Error('部分录音已不可用，请重新确认分析来源');
  const fingerprint=JSON.stringify([t.id,request.from,request.to,ids.slice().sort(),request.customPrompt]);
  const existing=history().find(r=>running(r)&&r.fingerprint===fingerprint);
  if(existing)return existing;
  const r={...request,id:uid(),fingerprint,templateName:t.name,title:t.name,recordingIds:ids,recordingCount:ids.length,totalDuration:duration(files),sources:files.map(f=>link(f)),status:'pending',createdAt:Date.now(),completedAt:null,errorMessage:'',items:[],insightCount:0};
  save({...store(),reports:[r,...history()]});
  return r;
 }
 const stages=['正在整理录音内容','正在分析关键主题','正在生成洞察报告'];
 function makeItems(r,files){
  const t=template(r.templateId),custom=t.requireCustomPrompt;
  const topics=custom?[...new Set(r.customPrompt.split(/[，,、。；;！？\n]+/).map(x=>x.trim()).filter(Boolean))].slice(0,6):t.categories.slice(0,Math.min(6,files.length+2));
  if(!topics.length)topics.push('专项分析');
  return topics.map((topic,i)=>{
   const base=palette[i%palette.length],category=topic.slice(0,22);
   const refs=files.slice(i%files.length).concat(files.slice(0,i%files.length)).slice(0,Math.max(1,files.length-i%3)).map(f=>link(f,i));
   const quotes=refs.map(s=>{const seg=transcriptFor(files.find(f=>f.id===s.recordingId))[s.segmentIndex];return String(seg?.text??seg?.transcript??'').slice(0,120)}).filter(Boolean);
   const focus=custom?topic:r.customPrompt;
   const title=custom?topic.slice(0,42):t.id==='all'?base.title:category+' · '+refs[0].recordingName;
   const summary=t.id==='all'&&!focus?base.text:(focus?'围绕“'+focus.slice(0,36)+'”，':'')+'从'+refs.length+'条录音中梳理'+(custom?'相关信息':category)+'。'+(quotes[0]||'');
   const sections=t.id==='all'?structuredClone(base.sections):[
    {title:custom?'分析重点':category,text:(quotes[0]||title).replace(/[。！？]+$/,'')+'。结合录音中的具体情境，先确认“'+title+'”所涉及的事实，再决定下一步行动。'},
    {title:'录音中的线索',items:quotes.slice(0,4)},
    {title:'下一步',text:'回到原文核对关键细节，记录尚未确认的事项。下次复盘时对照本次结论检查变化。'}];
   if(focus)sections.push({title:'专项分析',text:focus+'。相关原文：'+quotes.slice(0,2).join('；')});
   return {...base,id:uid(),reportId:r.id,type:category,category,title,breakAt:t.id==='all'?base.breakAt:null,summary,text:summary,intro:t.id==='all'?base.intro:summary,sections,relatedRecordings:refs,messages:[]};
  });
 }
 function advance(id){
  const row=report(id);
  if(!row||!running(row))return row;
  const step=Math.floor((Date.now()-row.createdAt)/1800);
  if(step<3&&navigator.onLine!==false&&row.step===step)return row;
  return change(id,r=>{
   const usable=new Map(recordings().filter(f=>!f.status).map(f=>[f.id,f]));
   const files=r.recordingIds.map(id=>usable.get(id));
   if(navigator.onLine===false||files.some(f=>!f)){
    r.status='failed';r.errorMessage='洞察生成失败，请稍后重试';return;
   }
   if(step<3){r.step=step;r.status='processing';return}
   try{r.items=makeItems(r,files);r.insightCount=r.items.length}
   catch{r.status='failed';r.errorMessage='洞察生成失败，请稍后重试';return}
   r.title=template(r.templateId).title||r.customPrompt.slice(0,32)+' · 专项分析';
   r.completedAt=Date.now();r.status='completed';
  });
 }
 function messages(id,k){return item(id,k)?.messages||[]}
 function ask(reportId,itemId,question){
  const recordingIds=related(reportId).filter(s=>s.isAvailable).map(s=>s.recordingId);
  const context=messages(reportId,itemId);
  const card=item(reportId,itemId);
  const refs=card.relatedRecordings.filter(s=>recordingIds.includes(s.recordingId));
  const terms=(question+' '+(context.at(-2)?.text||'')).match(/[a-zA-Z]+|[一-龥]{2}/g)||[];
  const ranked=refs.map(ref=>{
   const f=find(ref.recordingId),s=transcriptFor(f)[ref.segmentIndex];
   return {ref,score:terms.filter(t=>(f.title+(s?.text||'')).includes(t)).length};
  }).sort((a,b)=>b.score-a.score);
  const ref=ranked[0]?.score?ranked[0].ref:refs[(context.length/2)%refs.length];
  const seg=ref&&transcriptFor(find(ref.recordingId))[ref.segmentIndex];
  const section=/行动|建议|下一步/.test(question)?card.sections.at(-1):card.sections[(context.length/2)%card.sections.length];
  const detail=refs.length===card.relatedRecordings.length?(section.text||section.items?.join('；')||card.intro):'部分原录音已不可用，仅可核对这条原文。';
  const answer=ref?'《'+ref.recordingName+'》中提到：“'+(seg?.text??seg?.transcript??'')+'”\n'+detail:'当前没有可访问的关联录音，无法核对原文。';
  change(reportId,r=>r.items.find(i=>i.id===itemId).messages.push({role:'user',text:question},{role:'assistant',text:answer}));
 }
 return {templates:()=>templates,template,latest,history,report,item,related,query,recordings,find,range,date,duration,create,advance,running,stages,
  task:id=>report(id),rename:(id,title)=>change(id,r=>r.title=title),
  remove(id){
   const data=store(),r=report(id);
   if(r?.legacy){
    const old=JSON.parse(localStorage.getItem(overallHistoryKey())||'[]');
    localStorage.setItem(overallHistoryKey(),JSON.stringify(old.filter(row=>row.id!==id)));
    r.items.forEach((_,i)=>localStorage.removeItem(overallHistoryKey()+':chat:'+id+':'+i));
   }
   save({...data,reports:data.reports.filter(r=>r.id!==id)});
  },
  regenerate(id){const {templateId,from,to,startTime,endTime,recordingIds,customPrompt,timeZone,mode}=report(id);return create({templateId,from,to,startTime,endTime,recordingIds,customPrompt,timeZone,mode})},
  ask,messages,hideFixture(id){save({...store(),removed:[...store().removed,id]})}
 };
})();
