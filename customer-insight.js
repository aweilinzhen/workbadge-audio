// Recording-scoped mock. Every evidence link points to a segment of the current transcript.
const customerInsightTemplate={
 id:'insight-customer',version:1,isOfficial:true,name:'客户洞察',
 context:'根据当前录音分析客户需求、意向、顾虑及跟进方向，区分原话和建议。',
 dimensions:['沟通概览','客户需求','客户意向','异议与顾虑','商机与风险','跟进建议'].map((name,sortOrder)=>({
  name,sortOrder,description:['总结沟通内容及结果','区分核心需求、潜在需求与关注事项','依据原话判断意向','整理疑问与未解决事项','识别机会及成交因素','提出行动、时间和沟通建议'][sortOrder]
 }))
};
const customerSalesDemoSegments=[
 ['00:00','销售','今天主要了解贵团队的录音整理需求，也给您介绍一下企业版的试用方式。'],
 ['00:12','客户','我们有三十多位销售，每周都要整理客户拜访记录，希望自动转写并生成跟进纪要。'],
 ['00:28','客户','核心需求是多人协作和权限隔离，客户资料不能让其他团队随意查看。'],
 ['00:43','客户','后续如果能同步到现有 CRM 就更好了，先确认能不能通过接口导出。'],
 ['00:58','客户','价格怎么算？按席位收费的话，三十个账号的预算可能要重新审批。'],
 ['01:13','销售','可以先提供十个席位的试用。正式报价和接口范围需要我们再确认。'],
 ['01:28','客户','我们有兴趣先试用，效果和权限验证通过后再考虑采购。'],
 ['01:43','客户','数据存在哪里、能否设置自动删除？这两点今天还没有确认。'],
 ['01:58','销售','我周三前发试用方案和数据安全说明，接口问题也一起确认。'],
 ['02:12','客户','可以，周四我们再开一次会，采购还需要负责人审批。']
].map(([time,speaker,text])=>({time,speaker,text}));
const customerInsightDemoFile={
 id:4,title:'企业客户拜访 · 录音协作方案沟通',date:'12-23 10:30',
 fullDate:'2026-12-23 10:30:00',duration:'00:02:20',ai:true,
 transcriptSegments:customerSalesDemoSegments
};
function buildCustomerInsight(file,segments){
 if(!segments.length)return null;
 const evidence=i=>{
  const s=segments[i];return s&&s.startTime!==null?[{recordingId:file.id,transcriptSegmentId:s.id,startTime:s.startTime,endTime:s.endTime,speaker:s.speaker,sourceText:s.text}]:[];
 };
 const field=(label,text,indices=[])=>({label,text:text||'未提及',evidence:indices.flatMap(evidence)});
 const demo=file.id===4&&segments.length===customerSalesDemoSegments.length&&segments.every((s,i)=>s.text===customerSalesDemoSegments[i].text);
 let sections;
 if(demo){
  sections=[
   [field('沟通内容','围绕销售拜访录音的转写、纪要和团队协作展开沟通。', [0,1]),field('沟通结果','双方同意先评估试用，销售将补充方案与安全说明，采购尚未确定。',[6,8,9])],
   [field('核心需求','自动转写、生成跟进纪要，支持多人协作和权限隔离。',[1,2]),field('潜在需求','希望后续同步到现有 CRM，接口可用性待确认。',[3]),field('重点关注事项','客户资料的访问权限与数据安全。',[2,7])],
   [field('意向程度','中',[6,9]),field('判断依据','客户愿意试用，采购取决于效果、权限验证和内部审批。',[6,9])],
   [field('价格顾虑','按席位收费可能需要重新审批预算。',[4]),field('产品与服务问题','询问 CRM 接口、数据存储位置及自动删除能力。',[3,7]),field('尚未解决的问题','正式报价、接口范围及数据安全问题仍待确认。',[5,7])],
   [field('潜在合作机会','先以十个席位开展试用，验证后再讨论扩大使用范围。',[5,6]),field('影响成交的关键因素','权限与安全验证、接口确认、报价及采购审批。',[4,5,7,9])],
   [field('下一步行动','销售发送试用方案和数据安全说明，确认接口范围。',[8]),field('建议跟进时间','按沟通约定，周三前发送材料，周四复会。',[8,9]),field('推荐沟通话术','建议先确认十个试用席位和权限验证标准，再一起核对报价与接口范围。',[2,5,6])]
  ];
 }else{
  const customer=segments.map((s,i)=>({s,i})).filter(({s})=>/客户|甲方|买方|customer|client/i.test(String(s.speaker||'')));
  const find=re=>customer.filter(({s})=>re.test(s.text)).slice(0,3);
  const quote=(label,items)=>items.length?field(label,items.map(({s})=>s.text).join('\n'),items.map(({i})=>i)):field(label);
  const needs=find(/需要|希望|需求|require|need|want/i),questions=find(/价格|预算|担心|顾虑|安全|\?|？|cost|price|concern/i);
  const high=find(/确定采购|决定购买|签约|ready to buy/i),low=find(/不考虑采购|不购买|暂无采购|not interested/i),medium=find(/有兴趣|试用|考虑采购|trial|interested/i);
  const intent=low.length?'低':high.length?'高':medium.length?'中':'暂无法判断';
  const basis=low.length?low:high.length?high:medium;
  sections=[
   [field('沟通内容',segments[0].text,[0]),field('沟通结果','未提及')],
   [quote('核心需求',needs),field('潜在需求'),quote('重点关注事项',questions)],
   [field('意向程度',intent,basis.map(x=>x.i)),quote('判断依据',basis)],
   [quote('客户疑问与顾虑',questions),field('尚未解决的问题')],
   [field('潜在合作机会'),quote('影响成交的关键因素',questions)],
   [field('下一步行动'),field('建议跟进时间'),field('推荐沟通话术')]
  ];
 }
 return {sections:customerInsightTemplate.dimensions.map((d,i)=>({dimensionName:d.name,fields:sections[i]}))};
}
