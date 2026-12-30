// Home-only mock adapter. Persist local calendar dates, absolute times and the originating time zone.
const deepService=(()=>{
 const templates=[
 ['all','综合洞察','sparkles','发现重点与变化趋势','分析近期重点事项、潜在机会、风险及变化趋势。','例如，重点分析近期工作中值得关注的问题及改进方向。','近期关注 潜在机会 风险提醒 行动建议','产品功能规划与交互优化复盘'],
 ['work','工作复盘','diWork','总结成果与工作进展','梳理工作成果、关键决策、遗留问题及后续计划。','例如，重点总结本周完成的工作及尚未解决的问题。','工作成果 关键决策 项目进展 遗留问题 待跟进事项 下阶段计划','工作进展与后续计划'],
 ['customer','客户洞察','diUsers','挖掘客户需求与商机','分析客户需求、关注重点、潜在商机及跟进方向。','例如，重点分析客户的核心需求和后续跟进机会。','客户需求 客户异议 潜在商机 跟进建议','客户需求与合作机会'],
 ['sales','销售复盘','diSales','分析销售表现与成交机会','分析销售沟通过程、客户意向、成交阻碍及后续跟进策略。','例如，重点分析影响客户成交的因素及后续跟进策略。','需求挖掘 沟通表现 客户意向 成交阻碍 成交机会 跟进策略','销售沟通与成交机会复盘'],
 ['talk','话术优化','diTalk','优化沟通技巧与表达方式','分析沟通中的表达方式、需求挖掘及异议处理，提供话术改进建议。','例如，重点分析客户提出价格异议时的应对方式，并提供更合适的话术。','表达方式 需求挖掘 异议处理 沟通技巧 话术建议','沟通表达与话术优化'],
 ['growth','个人成长','diTrend','发现习惯与成长变化','发现近期关注重点、行为习惯及个人成长变化。','例如，分析我近期的沟通方式及可以改进的地方。','关注重点 思维变化 行为习惯 潜在盲点 成长机会 改进建议','沟通习惯与个人成长'],
 ['life','生活回顾','diHeart','回顾近期生活与经历','回顾重要事件、生活经历及值得关注的变化。','例如，整理最近值得记录的生活经历与重要时刻。','重要事件 生活变化 高频话题 值得关注 美好回忆 生活建议','近期生活与重要安排'],
 ['custom','自定义洞察','diPen','按照你的要求分析','根据你的分析要求，生成个性化洞察内容。','请输入希望 AI 分析的内容，例如总结本周工作成果及下周工作计划。','']
 ].map(([id,name,icon,hint,description,promptPlaceholder,categories,title])=>({id,name,icon,hint,description,promptPlaceholder,categories:categories.split(' '),title,requireCustomPrompt:id==='custom'}));
 const availableIds=['all','customer','talk','custom'];
 const availableTemplates=()=>availableIds.map(id=>templates.find(t=>t.id===id));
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
 // Seed historical examples once in mock mode. Existing reports are never replaced.
 function seedDemoHistory(data){
  if(!recordingMock.enabled||scope()!=='personal'||data.demoHistoryVersion===1||!FILES.some(f=>f.isMockRecording))return false;
  const examples=[
   ['customer','客户需求与合作机会',0,35,[910002,910010,910003]],
   ['talk','销售沟通中的改进建议',1,15,[910007,910008]],
   ['all','近期工作重点与潜在风险',1,180,[910011,910014,910009]],
   ['work','智能工卡项目进展分析',2,60,[910011,910014,910015]],
   ['customer','客户价格异议分析',3,90,[910006,910007]],
   ['all','产品需求与市场反馈',4,120,[910011,910012,910013]],
   ['customer','企业客户跟进建议',6,45,[910003,910004,910009]]
  ];
  const now=Date.now(),today=new Date(now);today.setHours(0,0,0,0);
  const additions=[];
  examples.forEach(([templateId,title,days,minutes,ids],i)=>{
   const when=new Date(now);
   when.setDate(when.getDate()-days);
   if(days===0)when.setTime(Math.max(+today,now-minutes*60000));
   else when.setHours(17-Math.floor(minutes/60),minutes%60,0,0);
   const files=ids.map(id=>FILES.find(f=>f.id===id&&f.isMockRecording)).filter(Boolean);
   if(!files.length)return;
   const createdAt=Math.min(now,Math.max(+when,...files.map(start)));
   const id='mock-history-v1-'+i;
   if(data.reports.some(r=>r.id===id))return;
   const period=range('自定义',date(Math.min(...files.map(start))),date(createdAt));
   const r={...period,id,source:'manual',mockHistory:true,templateId,templateName:template(templateId).name,title,
    createdAt,completedAt:createdAt,status:'completed',
    recordingIds:files.map(f=>f.id),recordingCount:files.length,totalDuration:duration(files),sources:files.map(f=>link(f)),customPrompt:'',contentVersion:1};
   r.items=makeItems(r,files);r.insightCount=r.items.length;additions.push(r);
  });
  data.reports.push(...additions);data.demoHistoryVersion=1;return true;
 }
 let account,db;
 function store(){
  if(account!==key()){
   const raw=localStorage.getItem(key());
   const data=raw?JSON.parse(raw):initial();
   if(!raw)localStorage.setItem(key(),JSON.stringify(data));
   // Upgrade only prototype reports; preserve user titles, IDs and legacy records.
   let migrated=seedDemoHistory(data);
   for(const r of data.reports||[]){
    if(r.status!=='completed'||r.contentVersion===1)continue;
    const files=(r.recordingIds||[]).map(id=>FILES.find(f=>f.id===id)).filter(Boolean);
    const mock=files.length>0&&files.every(f=>f.isMockRecording);
    if(r.source==='auto'&&r.items?.some(c=>c.relatedRecordings?.some(x=>x.recordingId<=-99000&&x.recordingId>=-99009))){
     r.items=r.items.map((c,i)=>{
      const refs=(recordingMock.autoIds[i]||[]).map(id=>FILES.find(f=>f.id===id)).filter(Boolean).map(f=>link(f));
      return {...c,relatedRecordings:refs};
     });
     r.sources=[...new Map(r.items.flatMap(c=>c.relatedRecordings).map(s=>[s.recordingId,s])).values()];
     r.recordingIds=r.sources.map(s=>s.recordingId);r.recordingCount=r.sources.length;
    }
    if(r.source==='manual'&&mock&&r.items?.some(c=>files.some(f=>c.title?.includes(f.title)||c.summary?.includes(f.title)))){
     const rows=makeItems(r,files);
     r.items=rows.map((c,i)=>({...c,id:r.items[i]?.id||c.id,messages:r.items[i]?.messages||[]}));
     r.insightCount=r.items.length;
    }
    r.items=(r.items||[]).map(c=>c.detail?c:r.source==='auto'?deepContent.autoDetail(c,FILES):{...c,detail:deepContent.fallback(c,FILES)});
    r.contentVersion=1;migrated=true;
   }
   if(migrated)localStorage.setItem(key(),JSON.stringify(data));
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
 const history=()=>store().reports.filter(r=>r.source!=='auto'||r.scope===scope()).slice().sort((a,b)=>b.createdAt-a.createdAt);
 const report=id=>store().reports.find(r=>r.id===id&&(r.source!=='auto'||r.scope===scope()));
 const latest=()=>history().filter(r=>r.status==='completed').sort((a,b)=>b.completedAt-a.completedAt||b.createdAt-a.createdAt)[0];
 const item=(id,k)=>report(id)?.items.find(i=>i.id===k);
 function recordings(){
  const {removed}=store(),list=FILES.filter(f=>!f.deepTemporary);
  return list.filter(f=>!removed.includes(f.id)&&!f.deleted&&!f.inTrash&&f.canAccess!==false&&f.hasAccess!==false&&!(f.deviceOnly&&!aiTranscriptSourceFor(f).length)).map(f=>{
   const source=aiTranscriptSourceFor(f);
   const saved=readRecordingContent(f);
   const raw=String(saved.transcriptionStatus||saved.transcriptStatus||f.transcriptionStatus||f.transcriptStatus||'').toLowerCase();
   const demo=recordingMock.enabled&&[1,2,4].includes(f.id)&&!f.audioFile&&!f.transcriptSegments&&f.ai&&!saved.transcript&&!readSavedRecordingTranscript(f);
   const status=(['未转写','转写中','转写失败','上传中','上传失败'].includes(f.status)?f.status:'')||
    ({uploading:'上传中',failed:'上传失败'})[f.uploadStatus]||(f.transfer?'上传中':'')||
    ({pending:'未转写',processing:'转写中',failed:'转写失败',error:'转写失败',untranscribed:'未转写','未转写':'未转写','转写失败':'转写失败'})[raw]||
    (transcriptLoading(f)||source.some(s=>s.isFinal===false||s.is_final===false||s.partial)?'转写中':source.some(s=>String(s.text??s.transcript??'').trim())||demo?'':'未转写');
   // The built-in first demo recording is recreated at page load; keep its source timestamp stable.
   const recordingTime=start(f);
   return {...f,status,startTime:recordingTime,fullDate:formatRecordingTimestamp(new Date(recordingTime))};
  }).sort((a,b)=>start(b)-start(a));
 }
 const query=({startTime,endTime})=>recordings().filter(f=>start(f)>=startTime&&start(f)<=endTime);
 const find=id=>recordings().find(f=>f.id===id&&!f.status);
 function link(f,i=0){
  const segs=transcriptFor(f),index=f.isMockRecording?Math.min(1,segs.length-1):segs===MOCK_TRANSCRIPT_SEGMENTS?1:i%Math.max(1,segs.length);
  return {recordingId:f.id,recordingName:f.title,recordingTime:start(f),segmentIndex:index,startOffset:segmentStartSeconds(segs[index]),endOffset:segmentStartSeconds(segs[index+1]),isAvailable:true};
 }
 const scope=()=>String(state.account.enterpriseId??state.enterpriseId??'personal');
 const latestAuto=()=>history().find(r=>r.source==='auto'&&r.status==='completed');
 const unread=()=>!!latestAuto()&&!latestAuto().readAt;
 function markRead(){const r=latestAuto();if(r&&!r.readAt)change(r.id,x=>x.readAt=Date.now());}
 const autoKinds=[
  {type:'近期关注',shape:'cluster',color:'#8266cf',light:'#b8a6ef',ink:'#7155b4',keys:/4G|工卡|弱网|网络稳定/i},
  {type:'客户需求',shape:'choice',color:'#488eb8',light:'#9ccfe5',ink:'#35799c',keys:/客户.{0,20}(需求|关注|希望|要求|安全)|私有化|访问权限/},
  {type:'销售商机',shape:'rise',color:'#3a9b7a',light:'#a0d9bd',ink:'#328267',keys:/采购|商机|合作机会|批量/},
  {type:'话术优化',shape:'steps',color:'#a477c0',light:'#d8b8e7',ink:'#88599e',keys:/硬件参数|话术|使用场景|表达方式/},
  {type:'风险提醒',shape:'risk',color:'#d18b52',light:'#f0c39d',ink:'#aa6b37',keys:/异议|疑问|风险|未反馈|失败/},
  {type:'潜在机会',shape:'rise',color:'#579a9e',light:'#a8d9d5',ink:'#397c80',keys:/潜在机会|合作机会|增长/},
  {type:'待办跟进',shape:'steps',color:'#7189c0',light:'#b5c8eb',ink:'#4e6da5',keys:/待办|跟进|下一步|截止/},
  {type:'客户异议',shape:'gap',color:'#c18485',light:'#ecc1bc',ink:'#a56568',keys:/客户.{0,20}(异议|顾虑|担心|质疑)|价格异议/}
 ];
 const demoCards=[
  ['4G 工卡进入关键验证阶段','近期多次会议围绕 4G 工卡的录音上传、网络稳定性及续航表现展开，建议集中验证弱网环境下的上传能力及异常恢复机制。',[0,1,2,3]],
  ['客户更加关注录音数据安全','近期金蝶客户沟通中，客户重点关注录音数据的存储位置、访问权限及私有化部署能力，建议提前准备相关解决方案。',[4,5,6]],
  ['智能工卡存在规模采购机会','部分企业客户已开始了解批量采购价格、设备管理及系统对接能力，建议进一步确认采购规模及项目落地时间。',[5,7]],
  ['先了解客户需求，再介绍产品','近期销售沟通中，产品介绍主要集中在硬件参数，较少询问客户的实际使用场景。建议先了解客户痛点，再针对性介绍产品价值。',[4,7,8]],
  ['部分客户异议仍需进一步跟进','近期客户对报价价值和多人访谈中的说话人区分提出疑问，建议补充时间对比和访谈样本演示。',[8,9]]
 ];
 function ensureAuto(){
  const data=store(),now=new Date(),runDay=new Date(now);
  if(now.getHours()<2)runDay.setDate(runDay.getDate()-1);
  const cycle=date(runDay),stateByScope=data.autoState||{},previous=stateByScope[scope()];
  if(previous?.lastRunDay===cycle||navigator.onLine===false)return;
  const window=range('近7天');
  const files=query(window).filter(f=>!f.status&&String(f.enterpriseId??f.spaceId??'personal')===scope());
  const signatures=Object.fromEntries(files.map(f=>[f.id,JSON.stringify(transcriptFor(f).map(s=>s.text??s.transcript??''))]));
  const changed=files.filter(f=>previous?.signatures?.[f.id]!==signatures[f.id]);
  let reports=data.reports;
  if(files.length>=2&&changed.length&&navigator.onLine!==false){
   const byId=new Map(files.map(f=>[f.id,f]));
   let cards=[];
   if(recordingMock.enabled&&scope()==='personal'&&!previous&&recordingMock.autoIds.every(ids=>ids.every(id=>byId.has(id)))){
    cards=demoCards.map(([title,summary,indices],i)=>{
     const refs=recordingMock.autoIds[i].map(id=>byId.get(id));
     if(refs.some(f=>!f))return null;
     return {...autoKinds[i],id:'auto-card-'+i,category:autoKinds[i].type,title,summary,text:summary,intro:summary,
      sections:[{title:'核心发现',text:summary}],relatedRecordings:refs.map(f=>link(f)),messages:[]};
    }).filter(Boolean);
   }else{
    cards=autoKinds.map((kind,i)=>{
     const matches=files.filter(f=>kind.keys.test(transcriptFor(f).map(s=>s.text??s.transcript??'').join(' ')));
     if(matches.length<2)return null;
     const refs=matches.slice(0,6),segment=transcriptFor(refs[0]).find(s=>kind.keys.test(s.text??s.transcript??''));
     const quote=String(segment?.text??segment?.transcript??'').slice(0,120);
     const summary='近7天的'+refs.length+'条录音涉及'+kind.type+'。'+(quote?'录音中提到：'+quote:'请核对关联录音中的具体信息。');
     return {...kind,id:'auto-card-'+i,category:kind.type,title:kind.type+' · '+refs[0].title,summary,text:summary,intro:summary,
      sections:[{title:'核心发现',text:summary}],relatedRecordings:refs.map(f=>link(f)),messages:[]};
    }).filter(Boolean);
   }
   cards=cards.filter(c=>c.relatedRecordings.some(ref=>changed.some(f=>f.id===ref.recordingId)));
   const prior=latestAuto();
   if(cards.length&&prior){const categories=new Set(cards.map(c=>c.category||c.type));cards=cards.concat(prior.items.filter(c=>!categories.has(c.category||c.type)));}
   cards=cards.slice(0,5).map(c=>deepContent.autoDetail(c,files));
   if(cards.length){
    const id=uid(),sources=[...new Map(cards.flatMap(c=>c.relatedRecordings).map(s=>[s.recordingId,s])).values()];
    cards=cards.map(c=>({...c,id:uid(),reportId:id}));
    reports=[{id,source:'auto',scope:scope(),templateId:'all',templateName:'综合洞察',title:'综合洞察',
     ...window,createdAt:Date.now(),completedAt:Date.now(),status:'completed',readAt:null,
     contentVersion:1,items:cards,insightCount:cards.length,sources,recordingIds:sources.map(s=>s.recordingId),recordingCount:sources.length},...reports];
   }
  }
  save({...data,reports,autoState:{...stateByScope,[scope()]:{lastRunDay:cycle,signatures}}});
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
  if(!t||!availableIds.includes(t.id)||!ids.length||t.requireCustomPrompt&&!request.customPrompt?.trim())throw Error('请检查洞察配置');
  const files=query(request).filter(f=>!f.status&&ids.includes(f.id));
  if(files.length!==ids.length)throw Error('部分录音已不可用，请重新确认分析来源');
  const fingerprint=JSON.stringify([t.id,request.from,request.to,ids.slice().sort(),request.customPrompt]);
  const existing=history().find(r=>running(r)&&r.fingerprint===fingerprint);
  if(existing)return existing;
  const r={...request,source:'manual',id:uid(),fingerprint,templateName:t.name,title:t.name,recordingIds:ids,recordingCount:ids.length,totalDuration:duration(files),sources:files.map(f=>link(f)),status:'pending',createdAt:Date.now(),completedAt:null,errorMessage:'',items:[],insightCount:0};
  save({...store(),reports:[r,...store().reports]});
  return r;
 }
 const stages=['正在整理录音内容','正在分析关键主题','正在生成洞察报告'];
 function makeItems(r,files){
  const t=template(r.templateId);
  let rows=deepContent.build(r,files);
  if(!rows.length)rows=deepContent.extract(r,files,t);
  return rows.slice(0,5).map((row,i)=>({...palette[i%palette.length],...row,id:uid(),reportId:r.id,breakAt:null,messages:[]}));
 }
 function advance(id){
  const row=report(id);
  if(!row||!running(row))return row;
  const step=Math.floor((Date.now()-row.createdAt)/800);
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
   r.title=files.length&&files.every(f=>f.isMockRecording)&&r.items[0]?.title
    ?r.items[0].title:(template(r.templateId).title||r.customPrompt.slice(0,32)+' · 专项分析');
   r.completedAt=Date.now();r.contentVersion=1;r.status='completed';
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
 return {templates:availableTemplates,template,isAvailable:id=>availableIds.includes(id),latest,latestAuto,unread,markRead,ensureAuto,history,report,item,related,query,recordings,find,range,date,duration,create,advance,running,stages,
  task:id=>report(id),rename:(id,title)=>change(id,r=>{r.title=title;r.titleEdited=true}),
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
