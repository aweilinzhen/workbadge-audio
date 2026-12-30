// Shared prototype recordings. Set JEETOO_MOCK_MODE=false before loading to disable seeding.
const recordingMock=(()=>{
 const key='jeetoo.recording-mock.v1';
 const enabled=globalThis.JEETOO_MOCK_MODE!==false;
 // Each conversation contains its own speakers, statements and follow-up.
 const conversations=[
 ['中国电信智能工卡项目需求沟通','中国电信','客户负责人|产品经理',[
 '我们希望工卡支持独立 4G 上传，门店人员离开 Wi-Fi 后也能同步录音。','我们可以先安排弱网测试，验证上传失败后的断点续传。','请把连续录音的续航数据也放进测试报告，下周三一起评审。'],'确认 4G 上传、续航和断点续传验证范围。','下周三前提供测试报告'],
 ['金蝶企业录音解决方案交流','金蝶','客户负责人|销售顾问',[
 '我们希望录音内容能与现有企业系统关联，权限按部门隔离。','可以先介绍设备管理和接口能力，接口细节我会请技术同事补充。','请提供私有化部署的架构说明和权限配置清单。'],'客户关注系统集成及部门权限。','销售顾问发送部署架构和权限清单'],
 ['得到 AI 录音卡产品合作洽谈','得到','客户负责人|销售顾问',[
 '我们想在课程访谈中试用录音卡，重点是转写质量和内容授权。','可以先提供试用设备，再根据访谈样本评估转写效果。','先确认试用数量和内容授权范围，再讨论采购。'],'先开展访谈转写试用并确认授权范围。','销售顾问确认试用设备数量'],
 ['企业客户批量采购需求确认','中国电信','采购负责人|销售顾问',[
 '首批预计采购 200 台，希望了解阶梯报价和设备统一管理。','我会按 200 台和 500 台分别准备报价，附上管理接口说明。','我们还需要确认项目验收时间，报价请包含售后服务。'],'首批采购规模约 200 台，需确认阶梯报价与售后。','销售顾问准备两档报价'],
 ['门店智能工卡应用场景调研','零售门店','客户店长|产品经理',[
 '门店交接班经常漏记顾客反馈，希望能快速找到当天的录音。','我们可以按日期和关键词整理录音，先观察交接班流程。','请安排一次门店实测，看看员工戴工卡是否方便。'],'门店希望快速定位交接班记录。','安排门店现场实测'],
 ['客户采购预算及报价方案沟通','中国电信','客户负责人|销售顾问',[
 '预算比初步报价低一些，能否按分批采购给出价格？','我可以先核算不同批量的单价和服务费用。','请把试点与正式采购的费用分开，我们周五内部讨论。'],'客户要求区分试点与批量采购成本。','周五前提交分批报价'],
 ['客户价格异议及产品价值沟通','金蝶','客户负责人|销售顾问',[
 '相比现有方案，设备价格偏高，节省多少时间还不清楚。','这款工卡支持 4G、长续航和自动转写，硬件参数很有优势。','能否结合我们的会议流程算一下整理纪要的时间？'],'价格异议需要结合实际节省时间回应。','准备会议纪要整理时间对比'],
 ['智能工卡产品演示与客户反馈','得到','客户负责人|销售顾问',[
 '演示中转写比较清楚，但多人访谈时如何区分说话人？','我先介绍一下设备芯片和屏幕参数。','我们更关心采访后能否快速校对说话人，请用访谈样本演示。'],'客户希望看到访谈说话人校对流程。','使用访谈样本进行二次演示'],
 ['重点客户二次拜访及合作跟进','中国电信','客户负责人|销售顾问',[
 '试点可以继续，但弱网上传失败后能否恢复还没有验证。','我们会补充断线恢复测试并同步测试结果。','如果测试通过，再确认 200 台采购的交付计划。'],'采购推进取决于弱网恢复测试。','补充测试结果并确认交付计划'],
 ['企业客户数据安全需求沟通','金蝶','客户负责人|销售顾问',[
 '录音数据存在哪里？我们要求部门之间不能互相访问。','我们会提供存储位置、访问权限和私有化部署方案。','请同时说明管理员审计日志如何导出。'],'客户关注存储、访问权限与审计。','整理安全方案及审计日志说明'],
 ['4G 智能工卡产品需求评审','产品团队','产品经理|测试负责人',[
 '本次评审重点是 4G 工卡弱网上传和续航表现。','网络切换时上传可能中断，需要验证断点续传。','测试组本周补充连续录音与弱网恢复用例。'],'确定弱网恢复及续航测试范围。','测试组补充用例'],
 ['Jeetoo App 深度洞察功能讨论','产品团队','产品经理|设计师',[
 '深度洞察需要区分自动生成和手动创建，避免覆盖用户报告。','首页保留最新综合洞察，历史记录统一展示来源。','下一步验证选择录音和返回列表的交互。'],'明确自动与手动洞察独立保存。','验证录音选择和返回交互'],
 ['六色墨水屏显示效果优化','硬件团队','硬件工程师|设计师',[
 '六色墨水屏展示文字时边缘需要清晰，风景照片需要自然过渡。','可以分别使用最近色匹配和误差扩散抖动。','请比较两种模式在文字和照片上的效果。'],'分别验证清晰与细腻显示效果。','准备文字和风景对比样张'],
 ['录音文件自动上传方案评审','研发团队','研发工程师|测试负责人',[
 '录音结束后需要自动上传，失败时保留本地文件。','我们将增加重试和上传状态，避免弱网丢失录音。','测试需要覆盖断网恢复及重复上传。'],'确认上传重试和本地保留策略。','补充断网恢复与去重测试'],
 ['智能工卡量产进度同步','硬件团队','项目经理|硬件工程师',[
 '首批工卡已完成装配，下一阶段是屏幕刷新和电池抽检。','供应商需要在周四前确认电池批次。','量产风险是抽检结果延迟，周五同步验收进展。'],'量产进入屏幕刷新和电池抽检阶段。','周四确认电池批次'],
 ['产品团队周例会','产品团队','产品经理|设计师',[
 '本周完成工卡预览交互，录音详情仍有几个细节待确认。','我会整理按钮状态和空状态的设计标注。','下周一一起检查移动端原型。'],'完成工卡预览交互，继续核对录音详情。','下周一检查原型'],
 ['本周工作总结及下周计划','个人工作','记录者|同事',[
 '本周完成三次客户演示，整理了采购和权限方面的问题。','下周先把报价和安全资料发给客户。','周五复盘反馈，再调整演示材料。'],'整理客户问题并安排下周资料发送。','周五复盘客户反馈'],
 ['销售团队业务复盘','销售团队','销售经理|销售顾问',[
 '本月客户对报价和数据权限的异议较集中。','我们之前过多介绍硬件参数，没有充分了解使用场景。','下次先询问客户流程，再用案例解释产品价值。'],'销售沟通需先了解需求再回应异议。','准备场景化演示话术'],
 ['AI 硬件行业趋势交流','行业交流','分享者|参与者',[
 'AI 硬件正在强调端云协同，设备端需要兼顾功耗与隐私。','企业客户更关注数据权限和设备管理。','下次交流可以比较不同产品的部署方式。'],'行业关注端云协同、功耗与数据权限。','整理部署方式对比'],
 ['个人职业发展及学习计划','个人记录','记录者|导师',[
 '我希望今年提升需求访谈能力，每周整理一次沟通笔记。','可以从复盘客户问题和改进提问方式开始。','我计划每月回顾学习进展并选择下一阶段主题。'],'通过访谈复盘提升需求分析能力。','每月回顾学习计划']
 ];
 const offsets=[0,0,0,1,1,2,2,3,4,5,6,6,8,10,12,14,17,20,24,28];
 const read=()=>{try{return JSON.parse(localStorage.getItem(key)||'null')}catch{return null}};
 let saved;
 function write(){if(enabled&&saved)localStorage.setItem(key,JSON.stringify(saved))}
 function seed(anchor){
  return conversations.map(([title,customer,speakers,lines,conclusion,action],i)=>{
   const d=new Date(anchor);
   d.setDate(d.getDate()-offsets[i]);
   if(!offsets[i]){
    const midnight=new Date(anchor);midnight.setHours(0,0,0,0);
    d.setTime(anchor-Math.min((anchor-midnight)*(i+1)/4,(i+1)*300000));
   }else d.setHours(15-i%5,45-i%4*10,0,0);
   const seconds=180+Math.floor(Math.random()*3421);
   const duration=[Math.floor(seconds/3600),Math.floor(seconds%3600/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
   const names=speakers.split('|');
   const transcriptSegments=[{time:'00:00',speaker:names[0],text:customer+'，今天讨论'+title+'。'},...lines.map((text,j)=>({time:['00:40','01:25','02:10'][j],speaker:names[j%2],text}))];
   const fullDate=formatRecordingTimestamp(d);
   return {id:910001+i,isMockRecording:true,title,date:formatRecordingDate(d),fullDate,duration,ai:true,transcriptionStatus:'completed',transcriptSegments,speakers:names,
    summary:{topic:conclusion,conclusions:[conclusion,lines[1]],actions:[action],mindMap:title+' → '+conclusion+' → '+action}};
  });
 }
 function load(existing=[]){
  if(!enabled)return existing;
  const raw=read();
  saved=raw&& !Array.isArray(raw)&&Array.isArray(raw.records)?raw:{anchor:Date.now(),records:Array.isArray(raw)?raw:[],removed:[]};
  saved.removed=Array.isArray(saved.removed)?saved.removed:[];
  const provided=[...existing,...saved.records];
  const ids=new Set(provided.map(f=>f.id));
  for(const f of seed(saved.anchor)){
   if(!ids.has(f.id)&&!saved.removed.includes(f.id)){saved.records.push(f);ids.add(f.id)}
  }
  write();
  return [...new Map([...saved.records,...existing].map(f=>[f.id,f])).values()];
 }
 function persist(files){
  if(!enabled||!saved)return;
  const present=new Set(files.map(f=>f.id));
  const removed=new Set(saved.removed);
  for(const f of saved.records)if(f.isMockRecording&&!present.has(f.id))removed.add(f.id);
  for(const f of files)if(f.isMockRecording)removed.delete(f.id);
  saved={...saved,removed:[...removed],records:[...saved.records.filter(f=>!f.isMockRecording),...files.filter(f=>f.isMockRecording)]};
  write();
 }
 return {enabled,load,persist,autoIds:[[910001,910011,910014,910009],[910002,910010],[910003,910004,910006],[910007,910008],[910007,910008]]};
})();
