// Local, evidence-backed insight content for the prototype.
const deepContent=(()=>{
 const recipe=(label,title,summary,checks,analysis,actions)=>({label,title,summary,checks,analysis,actions});
 const recipes={
  customer:[
   recipe('核心需求','客户重点关注录音数据安全','金蝶客户希望明确录音的存储位置、部门访问边界及私有化部署方式。建议先核对权限和审计要求，再提供对应的技术方案。',[/存储位置|录音数据存在哪里/,/部门.*(权限|访问)|权限按部门/],[['数据存储','客户要求确认录音存储位置及私有化部署方式。'],['权限管理','客户希望按部门隔离访问，并了解管理员审计日志。'],['部署方案','部署架构和权限配置清单仍需提供给客户核对。']],['准备存储、权限及私有化部署说明。','确认客户对审计日志导出的要求。']),
   recipe('关注重点','设备续航成为关键采购指标','客户希望连续录音及独立 4G 上传能够满足工作场景。现阶段应把连续录音和网络上传条件一起纳入测试，并确认验收口径。',[/续航/,/4G|弱网/],[['连续使用','中国电信提出连续录音续航数据需要进入评审报告。'],['弱网条件','独立上传与断线恢复需要在网络切换条件下验证。'],['验收口径','测试范围和通过标准应在评审前与客户确认。']],['准备连续录音及弱网测试报告。','与客户确认续航验收条件。']),
   recipe('客户异议','批量采购成本仍存在顾虑','客户认为初步报价偏高，尚不清楚整理录音能节省多少时间。分开说明试点与批量采购费用，有助于客户比较整体投入。',[/预算比初步报价|设备价格偏高/],[['预算压力','客户希望将试点与正式采购费用分开，并了解不同批量的成本。'],['价值验证','金蝶希望结合实际会议流程估算整理纪要的时间。']],['准备分批报价和服务费用清单。','用客户的会议流程核对时间节省估算。']),
   recipe('潜在商机','客户具备进一步试点合作意向','客户已讨论试用设备数量、访谈转写效果及后续采购安排。建议先确认试点范围和验收要求，再推进批量交付计划。',[/试用设备|试点可以继续|试用数量/],[['试用范围','得到希望在课程访谈中验证转写质量及内容授权。'],['采购条件','中国电信表示弱网恢复测试通过后再确认采购交付计划。']],['确认试用设备数量及授权范围。','约定弱网测试通过后的采购评审时间。']),
   recipe('跟进建议','优先推进样机测试与技术对接','建议围绕客户已提出的转写、上传和权限要求安排样机演示，提前准备测试结果及接口说明，减少技术评估中的反复沟通。',[/样本演示|访谈样本/,/接口说明|测试结果|测试报告|权限配置清单/],[['样本演示','得到希望用访谈样本验证说话人校对流程。'],['技术材料','中国电信要求测试报告，金蝶要求部署架构和权限清单。']],['安排访谈样本和弱网恢复演示。','分别发送测试报告及权限配置说明。'])
  ],
  work:[
   recipe('工作成果','工卡预览交互已完成首轮设计','产品团队已完成工卡预览交互，录音详情仍有细节待确认。下一步应整理状态标注并走查移动端原型。',[/完成工卡预览交互/],[['交付进展','工卡预览交互已完成，录音详情仍有细节待确认。'],['下一步','设计团队计划整理按钮状态和空状态标注。']],['下周一检查移动端原型。']),
   recipe('项目进展','录音上传方案已明确重试方向','研发计划增加上传重试和状态反馈，并保留失败后的本地文件。测试需覆盖断网恢复及重复上传。',[/增加重试和上传状态/],[['方案方向','上传失败时应保留本地文件，并提供重试状态。'],['测试范围','测试需覆盖断网恢复及重复上传。']],['补充断网恢复与去重测试。']),
   recipe('存在问题','量产验收仍受电池抽检进度影响','首批工卡已完成装配，后续屏幕刷新和电池抽检尚待完成。供应商需要先确认电池批次，避免抽检结果延迟。',[/量产风险|电池批次/],[['当前阶段','首批装配完成，下一阶段是屏幕刷新和电池抽检。'],['待确认','供应商需在周四前确认电池批次。']],['周四确认电池批次，周五同步验收进展。'])
  ],
  sales:[
   recipe('销售表现','硬件参数介绍尚未覆盖客户场景','销售演示主要介绍芯片和屏幕参数，客户更关心多人访谈后的说话人校对。下一次演示应先确认客户流程，再展示对应能力。',[/先介绍一下设备芯片/,/更关心采访后/],[['沟通表现','销售先介绍硬件参数，客户随后明确提出访谈校对需求。'],['改进方向','演示内容应围绕客户的实际访谈样本展开。']],['准备多人访谈样本并演示校对流程。']),
   recipe('客户意向','中国电信采购取决于弱网测试结果','客户愿意继续试点，但断线恢复能力尚未验证。若测试通过，客户将进一步确认 200 台采购的交付计划。',[/试点可以继续/,/200 台采购/],[['意向依据','客户表示试点可以继续，并给出测试通过后的采购条件。'],['成交阻碍','弱网上传失败后的恢复能力仍需验证。']],['补充测试结果并确认交付计划。']),
   recipe('成交阻碍','报价需区分试点与批量成本','客户预算低于初步报价，希望分开了解试点和正式采购费用。销售可按批量规模提供报价，并说明服务成本。',[/预算比初步报价低/],[['预算顾虑','客户要求按分批采购报价，区分试点与正式采购。'],['下一步','周五内部讨论前需要费用清单。']],['提交分批报价和服务费用说明。'])
  ],
  talk:[
   recipe('异议处理','先确认预算，再回应价格顾虑','金蝶认为设备价格偏高，尚未看到节省时间的依据。直接介绍硬件参数没有回应成本问题，应先确认预算范围及现有整理流程。',[/设备价格偏高/,/硬件参数很有优势/],[['存在问题','销售直接强调硬件优势，尚未询问预算范围及现有整理成本。'],['优化说明','先明确客户对单价还是整体投入有顾虑，再用实际流程比较时间成本。']],['准备会议纪要整理时间对比。']),
   recipe('需求挖掘','演示前先确认访谈校对流程','得到希望验证多人访谈的说话人区分，销售却先介绍芯片与屏幕。建议先询问访谈场景，再用样本展示校对步骤。',[/多人访谈时如何区分说话人/,/先介绍一下设备芯片/],[['存在问题','参数介绍没有直接回答客户对多人访谈的疑问。'],['优化说明','使用客户熟悉的访谈样本，确认其最需要校对的环节。']],['安排访谈样本二次演示。']),
   recipe('价值表达','用权限方案回应企业安全需求','金蝶询问录音存储及部门隔离，销售已提出提供部署与权限方案。后续应明确审计日志如何导出，让客户核对实际管理流程。',[/录音数据存在哪里/,/审计日志如何导出/],[['存在问题','权限方案已提出，审计日志的具体导出方式仍待说明。'],['优化说明','先复述部门隔离要求，再逐项演示存储与审计能力。']],['整理安全方案及审计日志说明。'])
  ],
  growth:[
   recipe('能力变化','访谈复盘成为需求分析的练习方向','个人学习计划希望提升需求访谈能力，计划每周整理沟通笔记。可以从客户提问方式入手，定期回顾是否更准确地识别需求。',[/提升需求访谈能力/],[['成长目标','通过每周整理沟通笔记练习需求访谈。'],['练习方式','从客户问题和提问方式开始复盘。']],['每周整理一次访谈笔记，每月回顾学习进展。']),
   recipe('改进方向','场景化提问可作为销售复盘重点','销售团队发现此前过多介绍硬件参数，未充分了解使用场景。下次可先询问客户流程，再用案例解释产品价值。',[/过多介绍硬件参数/],[['行为习惯','沟通中较多关注参数，使用场景询问不足。'],['改进方向','先了解流程，再选择匹配的案例。']],['准备场景化演示话术。'])
  ],
  life:[
   recipe('近期经历','学习计划以定期回顾访谈为主','个人记录提出每周整理沟通笔记、每月回顾学习进展。当前可先落实固定练习，情绪及其他生活变化尚未提及。',[/个人职业发展|每周整理一次沟通笔记/,/每月回顾学习进展/],[['近期安排','计划每周整理沟通笔记，并按月回顾。'],['生活感悟','记录重点是学习安排，未提及明确情绪变化。']],['每月检查访谈学习进展。'])
  ],
  all:[
   recipe('近期关注','4G 工卡进入关键验证阶段','近期讨论集中在独立上传、弱网恢复和连续录音续航。测试组需要覆盖网络切换与断点续传，并把结果带入客户评审。',[/弱网|断点续传/,/续航/],[['上传恢复','网络切换可能中断上传，需要验证恢复机制。'],['续航验证','连续录音与上传条件应纳入测试报告。']],['补充弱网恢复和续航测试用例。']),
   recipe('潜在机会','智能工卡存在规模采购机会','中国电信已提出首批 200 台采购计划，并希望比较阶梯报价和统一管理能力。采购推进仍取决于测试结果和项目验收时间。',[/首批预计采购 200 台/,/测试通过.*交付计划/],[['采购规模','客户提出 200 台首批采购需求，希望了解阶梯报价。'],['推进条件','弱网测试通过后再确认交付计划。']],['准备阶梯报价并确认验收时间。']),
   recipe('风险提醒','客户价格与演示疑问仍需跟进','客户对设备价格和多人访谈校对提出疑问。建议分别准备整理时间对比与访谈样本演示，避免后续讨论停留在硬件参数。',[/设备价格偏高/,/多人访谈时如何区分说话人/],[['价格顾虑','客户尚未看到节省时间的依据。'],['演示问题','多人访谈校对需要用实际样本说明。']],['准备时间对比和访谈样本演示。'])
  ]
 };
 const text=s=>String(s?.text??s?.transcript??'');
 function mockHeadline(value,topic){
  const rules=[[/存储|权限|私有化/,'客户重点关注录音数据安全'],[/续航|连续录音/,'连续录音续航需要进一步验证'],[/价格|预算|报价|成本/,'采购成本仍需进一步确认'],[/弱网|断点续传|断线恢复/,'上传稳定性需要专项验证'],[/访谈|说话人/,'多人访谈校对需要场景演示'],[/采购|试点|合作/,'合作推进需要确认试点计划'],[/重试|上传状态/,'录音上传需要完善重试反馈']];
  return rules.find(([pattern])=>pattern.test(value))?.[1]||String(topic||'相关发现').slice(0,24)+'的分析发现';
 }
 function evidence(files,checks){
  const all=files.flatMap(f=>transcriptFor(f).map((s,i)=>({recordingId:f.id,recordingName:f.title,segmentIndex:i,quote:text(s),startOffset:segmentStartSeconds(s),recordingTime:+new Date(f.fullDate.replace(' ','T')),isAvailable:true})));
  const hits=checks.map(re=>all.find(s=>re.test(s.quote)));
  return {matches:hits.every(Boolean),hits:[...new Map(hits.filter(Boolean).map(s=>[s.recordingId+':'+s.segmentIndex,s])).values()]};
 }
 // Keep the original recipes available for historical reports.
 const relabel=(r,label)=>({...r,label});
 function activeRecipes(id){
  if(id==='all')return [
   ...recipes.all,
   recipe('行动建议','先补齐测试与技术资料','近期客户评审和采购推进都依赖可核对的测试及技术资料。优先完成弱网恢复测试，并提供权限配置和访谈演示材料。',[/弱网测试|断线恢复测试/,/权限配置清单|访谈样本/],[['测试资料','确认连续录音和网络切换测试范围。'],['客户材料','准备权限配置清单及访谈样本。']],['汇总测试结果并安排客户评审。'])
  ];
  if(id==='customer')return [
   relabel(recipes.customer[0],'客户需求'),
   recipes.customer[2],recipes.customer[3],recipes.customer[4]
  ];
  if(id==='talk')return [
   relabel(recipes.talk[2],'沟通亮点'),
   relabel(recipes.talk[0],'存在问题'),
   recipe('推荐话术','先确认预算范围，再比较采购方案','面对价格顾虑，可以先询问客户更关心单台成本还是项目总预算，再按试点与批量采购分别核算，结合实际流程说明价值。',[/设备价格偏高|预算比初步报价低/,/硬件参数很有优势|核算不同批量/],[['推荐方向','先确认预算范围和采购规模，再比较不同方案。'],['价值说明','用会议整理时间对比回应客户的成本顾虑。']],['准备分批报价和会议整理时间对比。'])
  ];
  return recipes[id]||[];
 }
 function build(report,files){
  const rows=activeRecipes(report.templateId);
  const out=[];
  for(const r of rows){
   const e=evidence(files.filter(f=>f.isMockRecording),r.checks);
   if(!e.matches)continue;
   const refs=[...new Map(e.hits.map(s=>[s.recordingId,s])).values()];
   out.push({category:r.label,type:r.label,title:r.title,summary:r.summary,text:r.summary,intro:r.summary,
    detail:{version:1,coreFinding:r.summary,analysis:r.analysis.map(([title,text])=>({title,text})),evidence:e.hits,actions:r.actions},relatedRecordings:refs});
   if(out.length===5)break;
  }
  return report.templateId==='talk'?out.map(c=>talkDetail(c,files)):out;
 }
 function talkDetail(c,files){
  const ids=new Set(c.relatedRecordings.map(r=>r.recordingId));
  const candidates=files.filter(f=>ids.has(f.id)).flatMap(f=>transcriptFor(f).map((s,i)=>({
   recordingId:f.id,recordingName:f.title,recordingTime:+new Date(f.fullDate.replace(' ','T')),segmentIndex:i,
   quote:text(s),speaker:s.speaker||'',startOffset:segmentStartSeconds(s),isAvailable:true
  })));
  const client=candidates.find(s=>/客户|采购|甲方/i.test(s.speaker)&&s.segmentIndex>0);
  const sales=candidates.find(s=>/销售|顾问/i.test(s.speaker)&&s.segmentIndex>0);
  if(!client||!sales)return c;
  const price=/价格|预算|报价|成本/.test(client.quote);
  const recommendation=price?'您主要担心单台采购成本，还是整体项目预算？我们可以按试点和批量规模分别核算。':/权限|存储|安全|部署/.test(client.quote)?'我们先确认贵方的存储和权限要求，再逐项核对部署与审计方案。':'您最希望先验证哪一步？我们可以用实际访谈样本演示对应流程。';
  const problem=c.detail.analysis.find(s=>s.title==='存在问题')?.text||'需要进一步确认客户提出的具体问题。';
  c.detail.talk={client,sales,problem,recommendation,explanation:price?'先区分单价和整体预算，再结合采购规模核算。':'先确认实际场景，再针对客户问题展示方案。'};
  c.detail.evidence=[client,sales];
  return c;
 }
 function extract(report,files,template){
  const labels={
   all:['近期关注','潜在机会','风险提醒','行动建议'],
   work:['工作成果','项目进展','存在问题','改进方向','后续计划'],
   customer:['客户需求','客户异议','潜在商机','跟进建议'],
   sales:['销售表现','客户意向','成交阻碍','销售亮点','改进策略'],
   talk:['沟通亮点','存在问题','推荐话术'],
   growth:['能力变化','行为习惯','优势表现','改进方向','成长建议'],
   life:['近期经历','重要事件','情绪变化','生活感悟','生活建议']
  };
  const patterns={
   all:[/希望|重点|关注/,/采购|合作|试用/,/风险|失败|担心|偏高|尚未/,/建议|需要|计划|安排/],
   work:[/完成|交付/,/阶段|进度|评审/,/风险|延迟|待确认/,/改进|调整|建议/,/下周|下一步|计划/],
   customer:[/希望|需求|要求/,/异议|偏高|预算|担心|疑问/,/采购|试点|合作/,/请|跟进|确认/],
   sales:[/销售|介绍|演示/,/采购|试点|意向/,/价格|预算|风险|偏高/,/演示|方案|报价/,/建议|下次|确认/],
   talk:[/方案|介绍|演示/,/价格|预算|顾虑|偏高|参数/,/建议|可以|演示/],
   growth:[/提升|学习|希望/,/每周|每月|之前|习惯/,/完成|优势|擅长/,/不足|问题|较少|改进/,/计划|回顾|建议/],
   life:[/个人|生活|计划/,/完成|本周|重要/,/开心|担心|情绪|压力/,/希望|回顾|感悟/,/建议|计划|下周/]
  };
  const custom=report.templateId==='custom';
  const topics=custom?[...new Set((report.customPrompt||'').split(/[，,、。；;！？\n]+/).map(x=>x.trim()).filter(Boolean))].slice(0,5):labels[report.templateId]||[];
  const used=new Set(),out=[];
  for(let i=0;i<topics.length;i++){
   const topic=topics[i];
   const words=topic.match(/[一-龥]{2}|[a-zA-Z0-9]+/g)||[];
   const pattern=custom?null:patterns[report.templateId]?.[i];
   const candidates=files.flatMap(f=>transcriptFor(f).map((s,j)=>({f,s,j,q:text(s)})))
    .filter(x=>!x.f.isMockRecording||x.j>0)
    .filter(x=>x.q&&!used.has(x.q)&&(custom?words.some(w=>x.q.includes(w)):pattern?.test(x.q)));
   if(!candidates.length)continue;
   const x=candidates[0];used.add(x.q);
   const ref={recordingId:x.f.id,recordingName:x.f.title,recordingTime:+new Date(x.f.fullDate.replace(' ','T')),segmentIndex:x.j,startOffset:segmentStartSeconds(x.s),quote:x.q,isAvailable:true};
   const title=x.f.isMockRecording?mockHeadline(x.q,topic):x.q.replace(/[。！？]+$/,'').slice(0,24);
   const actions=(summaryFor(x.f).actions||[]).filter(a=>typeof a==='string').slice(0,2);
   out.push({category:topic,type:topic,title,summary:x.q,text:x.q,intro:x.q,relatedRecordings:[ref],
    detail:{version:1,coreFinding:x.q,analysis:[{title:topic,text:x.q}],evidence:[ref],actions}});
  }
  if(!out.length){
   const title=custom?'所选录音暂无直接依据':'暂无可确认的相关发现';
   out.push({category:custom?'专项分析':template.name,type:template.name,title,summary:'所选录音未提及与分析要求直接相关的信息。',relatedRecordings:[],
    detail:{version:1,coreFinding:'所选录音未提及与分析要求直接相关的信息。',analysis:[],evidence:[],actions:[]}});
  }
  return report.templateId==='talk'?out.map(c=>c.detail?talkDetail(c,files):c):out;
 }
 function autoDetail(c,files){
  const ids=new Set((c.relatedRecordings||[]).map(r=>r.recordingId));
  const refs=files.filter(f=>ids.has(f.id));
  const template=/话术/.test(c.type)?'talk':/客户需求|客户异议/.test(c.type)?'customer':'all';
  const rows=build({templateId:template},refs);
  const matched=rows.find(r=>r.title===c.title)||rows.find(r=>r.category===c.category||r.category===c.type);
  if(matched)return {...c,detail:{...matched.detail,coreFinding:c.summary||matched.summary}};
  const pattern=/风险|异议/.test(c.type)?/担心|偏高|疑问|顾虑|失败|预算|如何/:/销售|商机/.test(c.type)?/采购|批量|试点|合作/:/话术/.test(c.type)?/参数|介绍|场景/:/客户/.test(c.type)?/权限|存储|需求|希望|关注/:/弱网|4G|续航|计划|安排/;
  const relatedRecordings=(c.relatedRecordings||[]).map(ref=>{
   const f=refs.find(x=>x.id===ref.recordingId);
   if(!f)return ref;
   const segs=transcriptFor(f),index=segs.findIndex(s=>pattern.test(text(s)));
   return index<0?ref:{...ref,segmentIndex:index,startOffset:segmentStartSeconds(segs[index]),endOffset:segmentStartSeconds(segs[index+1])};
  });
  const updated={...c,relatedRecordings};
  return {...updated,detail:fallback(updated,refs)};
 }
 function fallback(c,files){
  const refs=(c.relatedRecordings||[]).map(ref=>({ref,file:files.find(f=>f.id===ref.recordingId)})).filter(x=>x.file);
  const evidence=refs.flatMap(({ref,file})=>{
   const seg=transcriptFor(file)[ref.segmentIndex];
   return text(seg)?[{...ref,quote:text(seg),startOffset:segmentStartSeconds(seg)}]:[];
  }).slice(0,4);
  const sections=(c.sections||[]).filter(s=>s.title!=='核心发现'&&s.title!=='录音中的依据').flatMap(s=>s.items?s.items.map((v,i)=>({title:s.title+' '+(i+1),text:v})):s.text?[s]:[]);
  if(!sections.length)for(const e of evidence)sections.push({title:'录音中的相关信息',text:e.quote});
  const actions=sections.filter(s=>/行动|建议|下一步|后续/.test(s.title)).map(s=>s.text);
  if(!actions.length){
   for(const {file} of refs)for(const a of summaryFor(file).actions||[])if(typeof a==='string'&&!actions.includes(a))actions.push(a);
  }
  return {version:1,coreFinding:c.summary||c.text||c.intro||'',analysis:sections.filter(s=>!/行动|建议|下一步|后续/.test(s.title)),evidence,actions:actions.slice(0,4)};
 }
 // Reader-only presentation. Keep stored reports and their generation flow intact.
 function readingDetail(card,files){
  const original=card.detail||fallback(card,files);
  const ids=new Set((card.relatedRecordings||[]).map(r=>r.recordingId));
  const refs=files.filter(f=>ids.has(f.id));
  const mock=refs.length&&refs.every(f=>f.isMockRecording);
  const templateId=/话术/.test(card.category||card.type)?'talk':/客户需求|客户异议/.test(card.category||card.type)?'customer':'all';
  const matched=mock?build({templateId},refs).find(r=>r.category===(card.category||card.type)):null;
  const row=mock?Object.values(recipes).flat().find(r=>r.title===card.title||r.title===matched?.title):null;
  const curated={
   '4G 工卡进入关键验证阶段':{
    coreFinding:'近期项目讨论集中在弱网上传恢复及连续录音续航表现。网络切换可能中断上传，持续使用 4G 也会增加功耗，这两项指标将影响下一阶段的产品评审。',
    analysis:[{title:'上传稳定性',text:'网络切换及弱网环境可能导致录音传输中断，恢复机制不完善会影响录音数据的完整性。'},{title:'设备续航',text:'连续录音与 4G 上传同时进行可能增加设备功耗，影响全天使用体验。'}],
    actions:['补充弱网及断网恢复测试。','验证连续录音与上传场景下的续航表现。','整理测试结果并提交项目评审。']
   }
  };
  const chosen=mock?curated[card.title]||row:null;
  let coreFinding=chosen?.coreFinding||chosen?.summary||original.coreFinding||'';
  if(mock){
   coreFinding=coreFinding.replace(/^近\d+天的\d+条录音涉及[^。]*。/,'').replace(/录音中提到：/g,'');
   if(!coreFinding.trim())coreFinding=original.evidence?.[0]?.quote||'';
   coreFinding=coreFinding.replace(/[，。](?:建议|下一步|后续应|应先|需要先|可先)[^。]*。?/g,'。');
   const sentences=coreFinding.match(/[^。！？]+[。！？]?/g)||[];
   coreFinding=sentences.filter(s=>!(/^(建议|下一步|请|应先|后续应)/.test(s.trim()))).join('').slice(0,120);
  }
  const analysis=(chosen?.analysis||original.analysis||[]).map(s=>Array.isArray(s)?{title:s[0],text:s[1]}:s)
   .map(s=>mock?{...s,text:(s.text||'').replace(/[，。](?:建议|下一步|后续应|应先|需要先|可先)[^。]*。?/g,'。')}:s)
   .filter(s=>s?.title&&s.text&&!/行动|建议|下一步|后续/.test(s.title)&&s.text!==coreFinding);
  const actions=(chosen?.actions||original.actions||[]).filter(a=>typeof a==='string'&&a.trim());
  return {...original,coreFinding,analysis,actions:[...new Set(actions)].slice(0,3)};
 }
 return {build,extract,fallback,talkDetail,autoDetail,mockHeadline,readingDetail};
})();
