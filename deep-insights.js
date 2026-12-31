Object.assign(icons,{
 diCalendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/>',
 diWork:'<rect x="2" y="7" width="20" height="14" rx="3"/><path d="M8 7V4q0-1 1-1h6q1 0 1 1v3M2 12q10 5 20 0M12 13v3"/>',
 diUsers:'<circle cx="9" cy="8" r="4"/><path d="M2 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2M16 4a4 4 0 0 1 0 8m2 3q4 1 4 6"/>',
 diTrend:'<path d="M2 18l7-7 4 4 9-10m-6 0h6v6"/>',
 diHeart:'<path d="M12 21 4 13C-2 6 6 0 12 6c6-6 14 0 8 7z"/>',
 diSales:'<path d="M3 20h18M6 16v-4m6 4V8m6 8V4"/>',
 diTalk:'<path d="M4 4h16v12H9l-5 4V4zM8 8h8m-8 4h5"/>',
 diSales:'<path d="M3 20h18M6 16v-4m6 4V8m6 8V4"/>',
 diTalk:'<path d="M4 4h16v12H9l-5 4V4zM8 8h8m-8 4h5"/>',
 diPen:'<path d="m3 21 5-1L21 7l-4-4L4 16zM14 6l4 4m-6 11h9"/>'
});
const deep=(()=>{
 const api=deepService,esc=escapeHtml,cur=()=>state.overallInsights;
 const pad=n=>String(n).padStart(2,'0'),chev=()=>icon('right',16);
 const button=(a,label,v='',extra='')=>`<button data-action="overall-${a}" data-value="${esc(v)}" ${extra}>${label}</button>`;
 const primary=(a,label,off=false)=>button(a,label,'','class="di-primary" '+(off?'disabled':''));
 const header=(title,tools='')=>`<header class="template-header">${button('back',icon('back',23,2),'','aria-label="返回"')}<h1>${title}</h1>${tools}</header>`;
 const actual=r=>r.from?r.from.replaceAll('-','.')+' — '+r.to.replaceAll('-','.'):'原报告未记录日期范围';
 const brief=r=>r.from?[r.from,r.to].map(v=>Number(v.slice(5,7))+'月'+Number(v.slice(8))+'日').join(' — '):actual(r);
 const art=()=>overallArtwork(overallInsightMocks['insight-adaptive'][0]);
 const current=p=>{
  const report=api.report(p.id)||api.latestAuto();
  // Never pass a half range from a carousel card to the reader.
  return report?.from&&!report.to?{...report,from:null}:report;
 };
 const card=p=>current(p)?.items[p.index];
 const available=d=>api.query(d).filter(f=>!f.status);
 const allowed=d=>d.ids.size&&!d.review&&(!api.template(d.templateId).requireCustomPrompt||d.customPrompt.trim())&&available(d).some(f=>d.ids.has(f.id));
 const duration=s=>[Math.floor(s/3600)+'小时',Math.floor(s%3600/60)+'分钟',s%60+'秒'].filter((x,i)=>!x.startsWith('0')&&(i<2||s<60)).join('')||'0秒';
 function notify(text){
  document.querySelector('.di-toast')?.remove();
  const el=document.createElement('div');el.className='recording-toast di-toast';el.role='status';el.textContent=text;
  document.querySelector('.app-shell').append(el);setTimeout(()=>el.remove(),2200);
 }
 function home(p){
  const nav=p.id?header('洞察结果'):header('深度洞察','<div class="overall-tools">'+button('history',icon('history',21),'','aria-label="历史洞察"')+button('add',icon('plus',23),'','aria-label="新建洞察"')+'</div>');
  const r=current(p),task=api.task(p.task);
  if(task&&p.id===task.id&&task.status!=='completed'){
   const failed=task.status==='failed';
   return nav+`<div class="di-empty ${failed?'':'di-pulse'}">${art()}<h2>${failed?task.errorMessage:'正在生成深度洞察'}</h2>
    ${failed?primary('retry','重新生成')+button('edit','修改配置'):`<p>AI正在分析所选录音，完成后可在历史洞察中查看。</p><strong>${api.stages[task.step||0]}</strong>`}</div>`;
  }
  if(!r)return nav+`<div class="di-empty">${art()}<h2>洞察正在积累中</h2><p>AI 将根据你近期的录音，自动发现值得关注的信息、潜在机会及行动建议。</p>${primary('add','新建洞察')}</div>`;
  return nav+`<div class="overall-deck" tabindex="0">${r.items.map((c,i)=>`<div class="overall-slide"><article class="overall-card" style="--glow:${c.light}88;--ink:${c.ink};--tint:${c.light}36">
   <button class="di-card-main" data-action="overall-detail" data-value="${i}">${overallArtwork(c)}
   <small>${esc(c.category||c.type||'')}</small><strong>${overallTitle(c)}</strong><span class="overall-copy">${esc(c.summary||c.text||'')}</span></button>
   <div class="di-card-meta">${button('related','关联 '+c.relatedRecordings.length+' 条录音 '+chev(),String(i))}
   <time>${new Date(r.completedAt||r.createdAt).getMonth()+1}月${new Date(r.completedAt||r.createdAt).getDate()}日 ${new Date(r.completedAt||r.createdAt).toTimeString().slice(0,5)}</time></div>
   </article></div>`).join('')}</div>
   <div class="overall-dots">${r.items.map((_,i)=>`<i class="${p.index===i?'active':''}"></i>`).join('')}</div>`;
 }
 const rangeModes=['今天','近7天','近30天','本月','自定义'];
 const configCopy={
  all:['发现近期重点与变化趋势','例如，重点分析近期工作中的问题与改进方向。'],
  customer:['挖掘客户需求与潜在商机','例如，重点分析客户需求及后续跟进机会。'],
  talk:['发现沟通问题与改进方向','例如，分析客户提出价格异议时的应对话术。'],
  custom:['按照你的要求进行分析','请输入希望 AI 分析的内容。']
 };
 function rangeLabel(d){
  if(!d.from||!d.to)return '';
  const from=d.from.split('-'),to=d.to.split('-');
  if(d.from===d.to)return from.join('.');
  return from.join('.')+' – '+(from[0]===to[0]?to.slice(1).join('.'):to.join('.'));
 }
 function config(d){
  const t=api.template(d.templateId),files=available(d),picked=files.filter(f=>d.ids.has(f.id));
  const copy=configCopy[t.id]||[t.description,t.promptPlaceholder];
  return header('新建洞察')+`<div class="di-scroll di-config">
   <button class="di-row di-template" data-action="overall-add"><i class="di-template-icon">${icon(t.icon,22)}</i><span><b>${esc(t.name)}</b><small>${esc(copy[0])}</small></span><em>切换${chev()}</em></button>
   <section class="di-config-module"><div class="di-config-heading"><h3>时间范围</h3></div>
    <button class="di-row di-source-row di-range-row" data-action="overall-range-open">${icon('diCalendar',22)}<span>${esc(d.mode)}</span><em>${esc(rangeLabel(d))}${chev()}</em></button>
   </section>
   <section class="di-config-module"><div class="di-config-heading"><h3>分析来源</h3></div>
    <button class="di-row di-source-row" data-action="overall-files">${icon('wave',22)}<span>${picked.length?'已选 '+picked.length+' 条录音':'选择录音'}</span><em>${picked.length?duration(api.duration(picked)):'未选择'}${chev()}</em></button>
    ${!files.length?'<p>当前时间范围内暂无可分析的录音，请调整时间范围。</p>':''}
    ${d.review?'<p class="di-warning">部分原录音已失效，请重新确认分析来源。</p>':''}
   </section>
   <section class="di-config-module"><div class="di-config-heading di-prompt-heading"><h3>${t.requireCustomPrompt?'分析要求':'补充要求'}</h3><small>${t.requireCustomPrompt?'必填':'选填'}</small></div>
    <div class="di-prompt"><textarea maxlength="500" placeholder="${esc(copy[1])}" aria-label="${t.requireCustomPrompt?'分析要求':'补充要求'}">${esc(d.customPrompt)}</textarea><output>${d.customPrompt.length}/500</output></div>
   </section>
  </div><footer>${primary('submit','开始洞察',!allowed(d))}</footer>`;
 }
 const searchKey=s=>String(s||'').normalize('NFKC').toLocaleLowerCase().replace(/\s+/g,'');
 const results=p=>{
  const q=searchKey(p.q);
  return api.query(p.d).filter(f=>{
   if(!q)return true;
   const title=searchKey(f.title);
   if(title.includes(q))return true;
   let index=0;
   for(const char of title)if(char===q[index])index++;
   return index===q.length;
  });
 };
 function selectedAll(p){const usable=results(p).filter(f=>!f.status);return usable.length&&usable.every(f=>p.temp.has(f.id))}
 function recordingDuration(value){
  const seconds=markerTimeSeconds(value),hours=Math.floor(seconds/3600),minutes=Math.floor(seconds%3600/60),secs=seconds%60;
  const pad=n=>String(n).padStart(2,'0');
  return (hours?hours+'小时':'')+(hours?pad(minutes):minutes)+'分'+pad(secs)+'秒';
 }
 function list(p){
  const matches=results(p),counts=new Map(groupRecordingsByDate(matches).map(g=>[g.key,g.files.length]));
  return groupRecordingsByDate(matches.slice(0,p.limit)).map(g=>`<section class="recording-day-group"><h2 class="recording-day-title">${esc(g.heading)}（${counts.get(g.key)}）</h2><div class="recording-day-list">
   ${g.files.map(f=>`<button class="file-card" data-action="overall-toggle" data-value="${f.id}" aria-pressed="${p.temp.has(f.id)}" ${f.status?'disabled':''}><span class="batch-circle">${p.temp.has(f.id)?icon('check',14,2.5):''}</span>
   <span class="batch-copy"><span class="file-title">${esc(f.title)}</span><span class="file-meta">${esc(f.fullDate.slice(11,16))} ｜ ${recordingDuration(f.duration)}</span></span>${f.status?'<small>'+esc(f.status)+'</small>':''}</button>`).join('')}</div></section>`).join('')+(matches.length>p.limit?button('more','加载更多'):!matches.length?'<p>没有匹配的录音</p>':'');
 }
 function picker(p){
  return `<div class="batch-page di-picker"><header>${button('back',icon('back',23,2),'','aria-label="返回"')}<h1>选择录音</h1>${button('all',selectedAll(p)?'取消全选':'全选')}</header>
   <label>${icon('search',18)}<input type="search" placeholder="搜索录音" aria-label="搜索录音标题" value="${esc(p.q)}"></label><p class="di-picker-note">${esc(rangeLabel(p.d))} · 共 ${available(p.d).length} 条录音</p><div class="batch-list di-scroll">${list(p)}</div>
   <footer>${primary('confirm-files','确认选择（'+p.temp.size+'）',!p.temp.size)}</footer></div>`;
 }

 const historyIcons={
  all:['sparkles','#F1EDFF','#8064D5'],
  customer:['diUsers','#EAF2FF','#5686D9'],
  talk:['diTalk','#E6F7F2','#34A68B'],
  custom:['diPen','#FFF2E5','#DB9145']
 };
 function history(){
  const groups=groupRecordingsByDate(api.history().map(r=>({...r,fullDate:formatRecordingTimestamp(new Date(r.createdAt))})));
  return header('历史洞察')+'<div class="overall-history di-scroll">'+(groups.map(g=>`<section class="history-date-group"><h2>${esc(g.heading)}</h2><div class="overall-history-list">
   ${g.files.map(r=>{
    const [symbol,bg,ink]=historyIcons[r.templateId]||['sparkles','#F0F0F3','#777780'];
    const count=Number(r.recordingCount);
    const meta=[r.templateName||'洞察',...(Number.isFinite(count)&&count>0?[count+' 条录音']:[])];
    const t=api.template(r.templateId);
    const mockOnly=r.recordingIds?.length&&r.recordingIds.every(id=>api.find(id)?.isMockRecording);
    const defaultTitle=mockOnly&&!r.legacy&&!r.mockHistory&&!r.titleEdited&&t&&[t.name,t.title].includes(r.title);
    const title=defaultTitle?(r.items?.[0]?.title||r.title):r.title;
    return `<button class="overall-history-item" data-action="overall-version" data-value="${esc(r.id)}">
     <i class="di-history-icon" style="--history-bg:${bg};--history-ink:${ink}">${icon(symbol,22,1.8)}</i>
     <span class="di-history-copy"><strong>${esc(title||r.templateName||'洞察')}</strong>
      <span class="di-history-meta"><span class="di-history-description">${esc(meta.join(' · '))}</span>${r.source==='auto'?'<span class="di-history-auto">自动生成</span>':''}${api.running(r)?'<span>生成中</span>':r.status==='failed'?'<span>生成失败</span>':''}</span></span>
     <time>${esc(r.fullDate.slice(11,16))}</time>${chev()}</button>`;
   }).join('')}</div></section>`).join('')||'<p class="overall-history-empty">暂无历史洞察</p>')+'</div>';
 }
 function links(p,all=false,limit=Infinity){
  const refs=[...new Map(api.related(current(p).id,all?null:card(p).id).map(s=>[s.recordingId,s])).values()];
  return '<div class="di-links">'+(refs.slice(0,limit).map(s=>button('source',`<span>${esc(s.recordingName)}<small>${s.isAvailable?formatRecordingTimestamp(new Date(s.recordingTime)).slice(0,16)+' · '+(api.find(s.recordingId)?.duration||''):'原录音暂不可用'}</small></span>${s.isAvailable?chev():''}`,s.recordingId,s.isAvailable?'':'disabled')).join('')||'<p>原录音暂不可用</p>')+'</div>';
 }
 function detail(p){
  const r=current(p),c=card(p);
  if(!c)return header('洞察详情')+'<div class="di-empty"><h2>洞察暂不可用</h2></div>';
  const d=deepContent.readingDetail(c,FILES);
  const refs=[...new Map(api.related(r.id,c.id).map(s=>[s.recordingId,s])).values()];
  const dateRange=r.from&&r.to?(r.from.replaceAll('-','.')+' – '+(r.from.slice(0,4)===r.to.slice(0,4)?r.to.slice(5):r.to).replaceAll('-','.')):'';
  const files=refs.map(s=>FILES.find(f=>f.id===s.recordingId)).filter(Boolean);
  const matched=files.length&&files.every(f=>f.isMockRecording)?deepContent.build(r,files).find(row=>row.category===(c.category||c.type)):null;
  const rawTitle=c.title||r.title;
  const fromMockTitle=files.length&&files.every(f=>f.isMockRecording)&&files.some(f=>rawTitle?.includes(f.title));
  const title=matched?.title||(fromMockTitle?deepContent.mockHeadline(d.coreFinding||'',c.category||c.type):rawTitle);
  const evidence=[...new Map((d.evidence||[]).filter(e=>{
   const f=FILES.find(x=>x.id===e.recordingId);
   const segment=f&&transcriptFor(f)[e.segmentIndex];
   return e.quote&&![d.talk?.client?.quote,d.talk?.sales?.quote].includes(e.quote)&&refs.some(s=>s.recordingId===e.recordingId)&&(!f||String(segment?.text??segment?.transcript??'')===e.quote);
  }).map(e=>[e.recordingId+':'+e.segmentIndex,e])).values()];
  const quotes=evidence.slice(0,2).map(e=>{
   const available=!!api.find(e.recordingId);
   const at=e.startOffset==null?'':String(Math.floor(e.startOffset/60)).padStart(2,'0')+':'+String(Math.floor(e.startOffset%60)).padStart(2,'0');
   return '<button class="di-quote" data-action="overall-evidence" data-value="'+e.recordingId+':'+e.segmentIndex+'" '+(available?'':'disabled')+'><span>“'+esc(e.quote)+'”</span><small><em>'+esc(e.recordingName)+'</em>'+(at?'<b>'+at+'</b>':'')+chev()+'</small></button>';
  }).join('');
  const talk=d.talk?'<div class="di-talk">'+
   [['客户原话',d.talk.client?.quote],['销售原话',d.talk.sales?.quote],['存在问题',d.talk.problem],['推荐话术',d.talk.recommendation],['优化说明',d.talk.explanation]].filter(([,v])=>v).map(([label,value])=>'<div class="'+(label==='推荐话术'?'di-recommend':'')+'"><h4>'+label+'</h4><p>'+esc(value)+'</p></div>').join('')+'</div>':'';
  const normalized=s=>String(s||'').replace(/[\s，。！？、]/g,'');
  const analysis=d.talk?[]:(d.analysis||[]).filter(s=>s.title&&s.text&&normalized(s.text)!==normalized(d.coreFinding)&&!evidence.some(e=>normalized(e.quote)===normalized(s.text)));
  const actions=(d.actions||[]).filter(a=>typeof a==='string'&&a.trim()).slice(0,3);
  return header('洞察详情')+'<article class="di-reader di-scroll" data-report="'+esc(r.id)+'" data-card="'+esc(c.id)+'">'+
   '<div class="di-reader-intro"><div class="di-reader-tags"><span>'+esc(r.templateName)+'</span><i>·</i><em>'+esc(c.category||c.type||'')+'</em></div>'+
   '<h2>'+esc(title)+'</h2>'+(dateRange?'<p class="di-reader-meta">分析范围：'+esc(dateRange)+'</p>':'')+'</div>'+
   (d.coreFinding?'<section class="di-finding"><h3>'+icon('sparkles',19,1.8)+'核心发现</h3><p>'+esc(d.coreFinding)+'</p></section>':'')+
   ((analysis.length||talk)?'<section class="di-reader-panel"><h3>详细分析</h3>'+analysis.map((s,i)=>'<div class="di-analysis-row"><h4><b>'+String(i+1).padStart(2,'0')+'</b>'+esc(s.title)+'</h4><p>'+esc(s.text)+'</p></div>').join('')+talk+'</section>':'')+
   (actions.length?'<section class="di-reader-panel"><h3>行动建议</h3><ul>'+actions.map(a=>'<li>'+esc(a)+'</li>').join('')+'</ul></section>':'')+
   (quotes||refs.length?'<section class="di-reader-panel di-quote-panel"><h3>分析依据</h3>'+quotes+(refs.length?'<button class="di-all-related" data-action="overall-related" data-value="">查看全部关联录音（'+refs.length+'） '+chev()+'</button>':'')+'</section>':'')+
   '<footer class="di-reader-footer">内容由 AI 生成，仅供参考</footer></article>';
 }

 function overlay(p){
  if(!p.modal)return '';
  const sheet=(title,body)=>`<div class="sheet-root gen-overlay di-mask" data-action="overall-mask"><section class="bottom-sheet gen-panel" role="dialog" aria-modal="true"><div class="sheet-grabber"></div><div class="gen-head"><h2>${title}</h2>${button('dismiss',icon('close',18),'','class="gen-close" aria-label="关闭"')}</div>${body}</section></div>`;
  if(p.modal==='related')return sheet('关联录音',links(p));
  if(p.modal==='templates')return sheet('选择洞察模板','<div class="gen-grid">'+api.templates().map(t=>`<div class="gen-card">${button('template','<i>'+icon(t.icon,24,1.8)+'</i><strong>'+t.name+'</strong><small>'+t.hint+'</small>',t.id,'class="gen-body"')}</div>`).join('')+'</div>');
  if(p.modal==='ranges'){
   const rows=rangeModes.map(mode=>{
    const custom=mode==='自定义',selected=p.d.mode===mode;
    const range=custom?(selected?rangeLabel(p.d):''):(()=>{
     const r=api.range(mode);
     return r.from===r.to?r.from.replaceAll('-','.'):rangeLabel(r);
    })();
    const marks=(selected?icon('check',18,2.3,'di-range-check'):'')+(custom?chev():'');
    return button('mode','<span>'+mode+'</span><em>'+esc(range)+marks+'</em>',mode,'class="di-range-option" role="radio" aria-checked="'+selected+'"');
   }).join('');
   return sheet('选择时间范围','<div class="di-range-options" role="radiogroup" aria-label="时间范围">'+rows+'</div>');
  }
  if(p.modal==='dates')return sheet('自定义时间范围',`<div class="di-dates">${['开始日期','结束日期'].map((s,i)=>`<label>${s}<input type="date" value="${i?p.d.to:p.d.from}" max="${api.date(Date.now())}"></label>`).join('')}</div>${primary('dates','确认')}`);
  const r=api.report(p.target);
  if(p.modal==='actions')return sheet('报告操作','<div class="di-actions">'+(r.status==='completed'?button('rename','重命名'):'')+(api.running(r)||!api.isAvailable(r.templateId)?'':button('again',r.status==='failed'?'修改配置':'再次生成'))+button('remove','删除')+'</div>');
  const [title,body,action,text]=p.modal==='rename'?['重命名洞察报告',`<input class="di-name" maxlength="100" value="${esc(r.title)}">`,'save','保存']:p.modal==='remove'?['删除该洞察报告？','<p>删除后，该洞察报告及相关追问记录将无法恢复，原始录音不受影响。</p>','destroy','删除']:['修改时间范围？','<p>将重新选择新日期范围内的可用录音，覆盖手动选择。</p>','apply','确认'];
  return `<div class="confirm-overlay bin-mask" data-action="overall-mask"><div class="confirm-card" role="dialog" aria-modal="true"><h3>${title}</h3>${body}<div class="dialog-actions">${button('dismiss','取消')}${button(action,text,'',action==='destroy'?'class="bin-red"':'')}</div></div></div>`;
 }
 function view(){
  const p=cur();

  if(p.screen==='chat')return overallChatView(p,card(p),current(p));
  const body=({home:()=>home(p),config:()=>config(p.d),files:()=>picker(p),history,detail:()=>detail(p),sources:()=>header('分析来源')+'<div class="di-scroll">'+links(p,true)+'</div>',related:()=>header('关联录音')+'<div class="di-scroll">'+links(p)+'</div>'})[p.screen]();
  return '<section class="template-library-page overall-page di-page" '+(p.modal?'inert':'')+'>'+body+'</section>'+overlay(p);
 }
 const scroll=()=>document.querySelector('.di-scroll,.overall-detail,.insight-chat-body');
 const top=()=>scroll()?.scrollTop||0;
 function draw(y=0){render();if(scroll())scroll().scrollTop=y}
 function push(p,screen){
  p.stack.push({screen:p.screen,id:p.id,task:p.task,index:p.index,y:top()});
  p.screen=screen;p.modal='';p.index=screen==='home'?0:p.index;
 }
 function exit(p){
  state.overallInsights=null;render();
  document.querySelector('.file-list').scrollTop=p.listTop;
  window.scrollTo(0,p.scrollY);
 }
 function back(p){
  const prev=p.stack.pop();
  if(!prev)return exit(p);
  Object.assign(p,prev);
  if(p.id&&!api.report(p.id)){p.id=null;p.index=0}
  draw(prev.y);
 }
 function setRange(d,range){
  Object.assign(d,range,{manual:false,review:false});
  d.ids=new Set(available(d).map(f=>f.id));
 }
 function edit(p,r){
  push(p,'config');
  const d=p.d={templateId:r.templateId,customPrompt:r.customPrompt||''};
  if(r.legacy){setRange(d,api.range('近7天'));d.review=true;return}
  const {mode,from,to,startTime,endTime}=r;
  const same=api.range(mode,from,to);
  Object.assign(d,{mode:same.from===from&&same.to===to?mode:'自定义',from,to,startTime,endTime,manual:true});
  d.ids=new Set(available(d).filter(f=>r.recordingIds.includes(f.id)).map(f=>f.id));
  d.review=d.ids.size!==r.recordingIds.length;
 }
 function changeRange(p,range){
  if(p.d.from===range.from&&p.d.to===range.to)Object.assign(p.d,range);
  else setRange(p.d,range);
  p.modal='';
 }
 let timer,voice;
 function monitor(){
  clearTimeout(timer);
  try{
   const previousAuto=api.latestAuto()?.id;
   api.ensureAuto();
   const freshAuto=api.latestAuto()?.id!==previousAuto;
   const homeEntry=document.querySelector('[data-action="overall-open"]');
   if(freshAuto&&homeEntry&&api.unread()){
    if(!homeEntry.querySelector('.di-unread'))homeEntry.insertAdjacentHTML('beforeend','<i class="di-unread" aria-label="有未查看的自动洞察"></i>');
   }
   const jobs=api.history().filter(api.running);
   let changed=false,completed=false;
   for(const r of jobs){
    const next=api.advance(r.id);
    if(next!==r)changed=true;
    if(next.status==='completed')completed=true;
   }
   const p=cur();
   if(changed&&p&&!p.modal&&(p.screen==='history'||p.screen==='home')){
    if(p.screen==='home'&&completed){
     p.index=0;
    }
    draw(top());
   }
   if(freshAuto&&p?.screen==='home'&&!p.id&&!p.modal){draw();if(document.querySelector('.overall-deck'))api.markRead();}
   if(completed)notify('深度洞察已生成');
   if(jobs.length)timer=setTimeout(monitor,500);
  }catch{notify('洞察未保存，请检查本地存储')}
 }
 function submitted(p,r){
  Object.assign(p,{screen:'home',task:r.id,id:r.id,index:0,modal:''});
  draw();monitor();
 }
 function ask(question){
  const p=cur();if(!p||p.screen!=='chat'||!question.trim())return;
  try{api.ask(current(p).id,card(p).id,question.trim());draw(1e7)}catch{notify('提问未保存，请重试')}
 }
 function speak(){
  const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
  const input=document.querySelector('.insight-chat-form input');
  if(!Speech){input.focus();return notify('当前环境不支持语音识别')}
  voice?.abort();voice=new Speech();voice.lang='zh-CN';
  voice.onresult=e=>{if(input.isConnected)input.value=e.results[0][0].transcript};
  voice.onerror=e=>{if(e.error!=='aborted')notify('语音识别失败，请重试')};
  voice.start();
 }
 let origin=null;
 function source(p,id,segmentIndex=null){
  const f=api.find(id);
  if(!f)return notify('原录音暂不可用');
  let ref=api.related(current(p).id,p.screen==='sources'?null:card(p).id).find(s=>s.recordingId===id);
  if(ref&&segmentIndex!==null){
   const segment=transcriptFor(f)[segmentIndex];
   const valid=(card(p)?.detail?.evidence||[]).some(s=>s.recordingId===id&&s.segmentIndex===segmentIndex&&s.quote===String(segment?.text??segment?.transcript??''));
   if(!valid)return notify('原文已变更，请重新查看录音');
   ref={...ref,segmentIndex,startOffset:segmentStartSeconds(segment)};
  }
  if(!ref?.isAvailable)return notify('原录音暂不可用');
  origin={p,y:top(),f};
  if(f.deepTemporary)FILES.push(f);
  state.overallInsights=null;state.recordingId=id;state.detailTab='transcript';state.outputDetail=null;state.aiDraft='';state.playSeconds=0;
  render();
  const node=document.querySelector('[data-transcript-index="'+ref.segmentIndex+'"]');
  if(node&&ref.startOffset!=null){
   node.scrollIntoView({block:'center'});node.classList.add('di-highlight');
   setTimeout(()=>node.classList.remove('di-highlight'),2800);
  }
 }
 function resume(){
  if(!origin||state.recordingId!==null)return false;
  const {p,y,f}=origin;origin=null;
  if(f.deepTemporary){
   const i=FILES.indexOf(f);
   if(i>=0)FILES.splice(i,1);else api.hideFixture(f.id);
  }
  state.overallInsights=p;draw(y);return true;
 }
 function action(a,v,e,b){
  try{
   if(a==='open'){
    api.ensureAuto();
    const task=null;
    state.sortOpen=state.menu=false;
    state.overallInsights={screen:'home',stack:[],index:0,id:null,task,scrollY:window.scrollY,listTop:document.querySelector('.file-list').scrollTop};
    draw();if(api.latestAuto()&&document.querySelector('.overall-deck')){api.markRead();document.querySelectorAll('[data-action=overall-open] .di-unread').forEach(el=>el.remove());}monitor();return;
   }
   const p=cur();if(!p)return;
   let y=top();
   switch(a){
    case 'exit':return exit(p);
    case 'back':case 'chat-back':voice?.abort();return back(p);
    case 'mask':if(e.target!==b)return;
    case 'dismiss':p.modal='';break;
    case 'add':p.modal='templates';break;
    case 'template':
     if(!api.isAvailable(v))return;
     if(p.screen!=='config'){
      push(p,'config');y=0;p.d={customPrompt:''};setRange(p.d,api.range('近7天'));
     }
     p.d.templateId=v;p.modal='';break;
    case 'range-open':p.modal='ranges';break;
    case 'mode':if(!rangeModes.includes(v))return;
     if(v==='自定义')p.modal='dates';else changeRange(p,api.range(v));break;
    case 'dates':{
     const next=api.range('自定义',...Array.from(document.querySelectorAll('.di-dates input'),el=>el.value));
     changeRange(p,next);
     break;
    }
    case 'apply':setRange(p.d,p.pending);p.modal='';break;
    case 'files':push(p,'files');p.q='';p.limit=10;p.temp=new Set(p.d.ids);y=0;break;
    case 'toggle':case 'all':case 'more':{
     const id=Number(v);
     if(a==='toggle'){if(p.temp.has(id))p.temp.delete(id);else p.temp.add(id)}
     if(a==='all'){
      const remove=selectedAll(p);
      for(const f of results(p))if(!f.status){if(remove)p.temp.delete(f.id);else p.temp.add(f.id)}
     }
     if(a==='more')p.limit+=10;
     return refreshPicker(p,y);
    }
    case 'confirm-files':p.d.ids=p.temp;p.d.manual=true;p.d.review=false;return back(p);
    case 'submit':{
     if(p.screen!=='config'||!allowed(p.d))return;
     const {templateId,mode,from,to,startTime,endTime,customPrompt,ids}=p.d;
     return submitted(p,api.create({templateId,mode,from,to,startTime,endTime,customPrompt,recordingIds:[...ids],timeZone:Intl.DateTimeFormat().resolvedOptions().timeZone}));
    }
    case 'history':push(p,'history');y=0;break;
    case 'version':{
     const r=api.report(v);if(!r)return;
     push(p,'home');p.id=v;p.task=v;y=0;break;
    }
    case 'previous':push(p,'home');p.id=api.latestAuto()?.id||null;break;
    case 'retry':return submitted(p,api.regenerate(p.task));
    case 'edit':case 'again':edit(p,api.report(a==='again'?p.target:p.task));y=0;break;
    case 'rename':case 'remove':p.modal=a;break;
    case 'save':{
     const title=document.querySelector('.di-name').value.trim();
     if(!title)return notify('请输入报告标题');
     api.rename(p.target,title);p.modal='';break;
    }
    case 'destroy':api.remove(p.target);p.modal='';break;
    case 'related':
     if(!current(p))return;
     if(v!=='')p.index=Number(v);
     p.modal='related';break;
    case 'sources':case 'detail':{
     const r=current(p);if(!r)return;
     push(p,a);p.id=r.id;if(a==='detail'||a==='related'&&v!=='')p.index=Number(v);
     y=0;break;
    }
    case 'source':return source(p,Number(v));
    case 'evidence':{const [id,index]=v.split(':').map(Number);return source(p,id,index)}
    case 'chat-send':return ask(v);
    case 'chat-open':case 'chat-voice':
     if(p.screen!=='chat'){push(p,'chat');draw(1e7)}
     if(a==='chat-voice')speak();else document.querySelector('.insight-chat-form input').focus();
     return;
    default:return;
   }
   draw(y);
  }catch(error){notify(error.name==='Error'?error.message:'操作未保存，请重试')}
 }
 function refreshPicker(p,y){
  const body=scroll();body.innerHTML=list(p);body.scrollTop=y;
  const confirm=document.querySelector('[data-action="overall-confirm-files"]');
  confirm.disabled=!p.temp.size;confirm.textContent='确认选择（'+p.temp.size+'）';
  document.querySelector('[data-action="overall-all"]').textContent=selectedAll(p)?'取消全选':'全选';
 }
 function bind(p){
  bindOverallDeck(p);
  document.querySelectorAll('.di-page .overall-card').forEach(el=>{
   el.addEventListener('click',e=>{if(!e.target.closest('button'))el.querySelector('.di-card-main')?.click()});
   const related=el.querySelector('.di-card-meta button');
   related?.addEventListener('click',e=>{e.stopPropagation();action('related',related.dataset.value,e,related)});
  });
  const reader=document.querySelector('.di-reader');
  if(reader){
   const route='#insight-detail='+encodeURIComponent(reader.dataset.report)+'/'+encodeURIComponent(reader.dataset.card);
   if(location.hash!==route)window.history.replaceState(null,'',route);
   const key='jeetoo.reader-scroll:'+route;
   reader.addEventListener('scroll',()=>sessionStorage.setItem(key,String(reader.scrollTop)),{passive:true});
  }else if(location.hash.startsWith('#insight-detail=')){
   window.history.replaceState(null,'',location.pathname+location.search);
  }
  const dates=document.querySelectorAll('.di-dates input');
  if(dates.length){
   dates[0].oninput=()=>{dates[1].min=dates[0].value};
   dates[0].oninput();
  }
  const area=document.querySelector('.di-prompt textarea');
  if(area)area.oninput=()=>{
   p.d.customPrompt=area.value;area.nextElementSibling.textContent=area.value.length+'/500';
   document.querySelector('[data-action="overall-submit"]').disabled=!allowed(p.d);
  };
  const input=document.querySelector('.di-picker input');
  if(input)input.oninput=()=>{p.q=input.value;p.limit=10;refreshPicker(p,0)};
  const sheet=document.querySelector('.di-mask section');
  if(sheet){
   let y;
   sheet.addEventListener('touchstart',e=>{y=sheet.scrollTop?null:e.touches[0]?.clientY},{passive:true});
   sheet.addEventListener('touchend',e=>{
    if(y!=null&&e.changedTouches[0]?.clientY-y>65)action('dismiss');
    y=null;
   },{passive:true});
  }
  document.querySelectorAll('.overall-history-item').forEach(el=>{
   let timeout,x,y;
   const open=()=>{
    clearTimeout(timeout);
    if(!el.isConnected)return;
    p.target=el.dataset.value;p.modal='actions';draw(top());
   };
   el.oncontextmenu=e=>{e.preventDefault();open()};
   el.onpointerdown=e=>{x=e.clientX;y=e.clientY;timeout=setTimeout(open,500)};
   el.onpointermove=e=>{if(Math.abs(x-e.clientX)+Math.abs(y-e.clientY)>10)clearTimeout(timeout)};
   el.onpointercancel=()=>clearTimeout(timeout);
   el.onpointerup=e=>{clearTimeout(timeout);if(x-e.clientX>58&&Math.abs(y-e.clientY)<40)open()};
  });
  fit();
 }
 function fit(){
  if(!cur()||!window.visualViewport)return;
  const page=document.querySelector('.di-page');
  if(!page)return;
  const vv=window.visualViewport;
  page.style.height='calc(100% - '+Math.max(0,innerHeight-vv.height-vv.offsetTop)+'px)';
  if(document.activeElement.matches('.di-prompt textarea')){
   const area=document.activeElement,scroll=area.closest('.di-config');
   if(scroll){
    const a=area.getBoundingClientRect(),b=scroll.getBoundingClientRect();
    if(a.bottom>b.bottom-12)scroll.scrollTop+=a.bottom-b.bottom+12;
    else if(a.top<b.top+12)scroll.scrollTop-=b.top+12-a.top;
   }
  }
 }
 window.visualViewport?.addEventListener('resize',fit);
 window.addEventListener('offline',monitor);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)monitor()});
 function restore(){
  if(!location.hash.startsWith('#insight-detail='))return;
  try{
   const [id,cardId]=location.hash.slice(16).split('/').map(decodeURIComponent);
   const r=api.report(id),index=r?.items.findIndex(c=>c.id===cardId)??-1;
   if(!r||index<0)throw Error('missing');
   state.overallInsights={screen:'detail',id,task:id,index,modal:'',stack:[{screen:'home',id:r.source==='auto'?null:id,task:id,index,y:0}],scrollY:0,listTop:0};
   requestAnimationFrame(()=>{const el=document.querySelector('.di-reader');if(el)el.scrollTop=Number(sessionStorage.getItem('jeetoo.reader-scroll:'+location.hash)||0)});
  }catch{window.history.replaceState(null,'',location.pathname+location.search)}
 }
 return {view,bind,action,ask,resume,monitor,restore};
})();
