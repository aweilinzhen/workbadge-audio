Object.assign(icons,{
 diWork:'<rect x="2" y="7" width="20" height="14" rx="3"/><path d="M8 7V4q0-1 1-1h6q1 0 1 1v3M2 12q10 5 20 0M12 13v3"/>',
 diUsers:'<circle cx="9" cy="8" r="4"/><path d="M2 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2M16 4a4 4 0 0 1 0 8m2 3q4 1 4 6"/>',
 diTrend:'<path d="M2 18l7-7 4 4 9-10m-6 0h6v6"/>',
 diHeart:'<path d="M12 21 4 13C-2 6 6 0 12 6c6-6 14 0 8 7z"/>',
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
  const report=api.report(p.id)||api.latest();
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
  const nav=header('深度洞察','<div class="overall-tools">'+button('history',icon('history',21),'','aria-label="历史洞察"')+button('add',icon('plus',23),'','aria-label="新建洞察"')+'</div>');
  const r=current(p),task=api.task(p.task);
  if(r&&p.index>=r.items.length)p.index=0;
  if(task&&!p.id&&task.status!=='completed'){
   const failed=task.status==='failed';
   return nav+`<div class="di-empty ${failed?'':'di-pulse'}">${art()}<h2>${failed?task.errorMessage:'正在生成深度洞察'}</h2>
    ${failed?primary('retry','重新生成')+button('edit','修改配置'):`<p>AI正在分析所选录音，完成后可在历史洞察中查看。</p><strong>${api.stages[task.step||0]}</strong>`}
    ${r?button('previous','查看上一份报告 '+chev()):''}</div>`;
  }
  if(!r){
   const ok=api.recordings().some(f=>!f.status);
   return nav+`<div class="di-empty">${art()}<h2>${ok?'发现录音背后的更多价值':'暂无可分析的录音'}</h2><p>${ok?'选择一段时间内的录音，让AI帮你发现关键主题、变化趋势、潜在问题与行动机会。':'完成录音转写后，即可创建深度洞察。'}</p>${ok?primary('add','创建首次洞察'):primary('exit','查看录音')}</div>`;
  }
  return nav+`<div class="overall-deck" tabindex="0">${r.items.map((c,i)=>`<div class="overall-slide"><button class="overall-card" style="--glow:${c.light}88;--ink:${c.ink};--tint:${c.light}36" data-action="overall-detail" data-value="${i}">${overallArtwork(c)}
   <small>${esc(c.category||c.type||'')}</small><strong>${overallTitle(c)}</strong><span class="overall-copy">${esc(c.summary||c.text||'')}</span></button></div>`).join('')}</div>
   <div class="overall-dots">${r.items.map((_,i)=>`<i class="${p.index===i?'active':''}"></i>`).join('')}</div>`;
 }
 function config(d){
  const t=api.template(d.templateId),files=available(d),picked=files.filter(f=>d.ids.has(f.id));
  return header('新建洞察')+`<div class="di-scroll di-config">
   <button class="di-row di-template" data-action="overall-add">${icon(t.icon,24)}<span><b>${t.name}</b><small>${t.description}</small></span><em>切换${chev()}</em></button>
   <h3>时间范围</h3><div class="di-modes">${['今天','近7天','近30天','本月','自定义'].map(m=>button('mode',m,m,'aria-pressed="'+(m===d.mode)+'"')).join('')}</div>
   <p>${actual(d)}</p><h3>分析来源</h3>
   <button class="di-row" data-action="overall-files"><span>选择录音</span><em>${picked.length}条 · ${duration(api.duration(picked))}${chev()}</em></button>
   <p>${!files.length?'当前时间范围内暂无可分析的录音，请调整时间范围。':'默认选中时间范围内已完成转写的录音。'}</p>
   ${d.review?'<p class="di-warning">部分原录音已失效，请重新确认分析来源。</p>':''}
   ${picked.length===1?'<p>建议选择多条录音，以获得更全面的洞察。</p>':''}
   <h3>补充要求<small>${t.requireCustomPrompt?'必填':'选填'}</small></h3>
   <div class="di-prompt"><textarea maxlength="500" placeholder="${t.promptPlaceholder}" aria-label="补充要求">${esc(d.customPrompt)}</textarea><output>${d.customPrompt.length}/500</output></div>
  </div><footer>${primary('submit','开始洞察',!allowed(d))}</footer>`;
 }
 const results=p=>api.query(p.d).filter(f=>f.title.toLowerCase().includes(p.q.trim().toLowerCase()));
 function selectedAll(p){const usable=results(p).filter(f=>!f.status);return usable.length&&usable.every(f=>p.temp.has(f.id))}
 function list(p){
  const matches=results(p);
  return groupRecordingsByDate(matches.slice(0,p.limit)).map(g=>`<section class="recording-day-group"><h2 class="recording-day-title">${g.heading}</h2><div class="recording-day-list">
   ${g.files.map(f=>`<button class="file-card" data-action="overall-toggle" data-value="${f.id}" aria-pressed="${p.temp.has(f.id)}" ${f.status?'disabled':''}><span class="batch-circle">${p.temp.has(f.id)?icon('check',15):''}</span>
   <span class="batch-copy"><span class="file-title">${esc(f.title)}</span><span class="file-meta">${esc(f.fullDate.slice(5,16))} ｜ ${esc(f.duration)}</span></span>${f.status?'<small>'+esc(f.status)+'</small>':''}</button>`).join('')}</div></section>`).join('')+(matches.length>p.limit?button('more','加载更多'):!matches.length?'<p>没有匹配的录音</p>':'');
 }
 function picker(p){
  return `<div class="batch-page di-picker"><header>${button('back','取消')}<h1>选择录音</h1>${button('all',selectedAll(p)?'取消全选':'全选')}</header>
   <label>${icon('search',18)}<input type="search" placeholder="搜索录音" value="${esc(p.q)}"></label><div class="batch-list di-scroll">${list(p)}</div>
   <footer>${primary('confirm-files','确认选择（'+p.temp.size+'）',!p.temp.size)}</footer></div>`;
 }
 function history(){
  const groups=groupRecordingsByDate(api.history().map(r=>({...r,fullDate:formatRecordingTimestamp(new Date(r.createdAt))})));
  return header('历史洞察')+'<div class="overall-history di-scroll">'+(groups.map(g=>`<section class="history-date-group"><h2>${g.date.getFullYear()===new Date().getFullYear()?g.heading:g.key.replace(/-(\d+)-(\d+)/,'年$1月$2日')}</h2><div class="overall-history-list">
   ${g.files.map(r=>`<button class="overall-history-item" data-action="overall-version" data-value="${esc(r.id)}"><div><strong><span class="history-topic">${esc(r.title)}</span><span class="history-current">${esc(r.templateName)}</span></strong>
   <p>${brief(r)}</p><p>${r.fullDate.slice(11,16)}${api.running(r)?' 生成中':r.status==='failed'?' 生成失败':'生成'} ｜ ${r.recordingCount}条录音${r.status==='completed'?' ｜ '+r.insightCount+'个洞察':''}</p></div>${chev()}</button>`).join('')}</div></section>`).join('')||'<p class="overall-history-empty">暂无历史洞察</p>')+'</div>';
 }
 function links(p,all=false,limit=Infinity){
  const refs=api.related(current(p).id,all?null:card(p).id);
  return '<div class="di-links">'+(refs.slice(0,limit).map(s=>button('source',`<span>${esc(s.recordingName)}<small>${s.isAvailable?formatRecordingTimestamp(new Date(s.recordingTime)).slice(0,16)+(s.startOffset==null?'':' · '+pad(Math.floor(s.startOffset/60))+':'+pad(Math.floor(s.startOffset%60))):'原录音暂不可用'}</small></span>${s.isAvailable?chev():''}`,s.recordingId,s.isAvailable?'':'disabled')).join('')||'<p>原录音暂不可用</p>')+'</div>';
 }
 function detail(p){
  const r=current(p),c=card(p);
  const more=c.relatedRecordings.length>3?button('related','查看全部关联录音 '+chev()):'';
  return header('洞察详情')+overallReport(c,`<div class="di-evidence">${brief(r)} · 关联${c.relatedRecordings.length}条录音</div>`,`<div class="di-related"><b>关联录音</b>${links(p,false,3)}${more}</div>`)+overallChatBar();
 }
 function overlay(p){
  if(!p.modal)return '';
  const sheet=(title,body)=>`<div class="sheet-root gen-overlay di-mask" data-action="overall-mask"><section class="bottom-sheet gen-panel" role="dialog" aria-modal="true"><div class="sheet-grabber"></div><div class="gen-head"><h2>${title}</h2>${button('dismiss',icon('close',18),'','class="gen-close" aria-label="关闭"')}</div>${body}</section></div>`;
  if(p.modal==='templates')return sheet('选择洞察模板','<div class="gen-grid">'+api.templates().map(t=>`<div class="gen-card">${button('template','<i>'+icon(t.icon,24,1.8)+'</i><strong>'+t.name+'</strong><small>'+t.hint+'</small>',t.id,'class="gen-body"')}</div>`).join('')+'</div>');
  if(p.modal==='dates')return sheet('自定义时间范围',`<div class="di-dates">${['开始日期','结束日期'].map((s,i)=>`<label>${s}<input type="date" value="${i?p.d.to:p.d.from}" max="${api.date(Date.now())}"></label>`).join('')}</div>${primary('dates','确认')}`);
  const r=api.report(p.target);
  if(p.modal==='actions')return sheet('报告操作','<div class="di-actions">'+(r.status==='completed'?button('rename','重命名'):'')+(api.running(r)?'':button('again',r.status==='failed'?'修改配置':'再次生成'))+button('remove','删除')+'</div>');
  const [title,body,action,text]=p.modal==='rename'?['重命名洞察报告',`<input class="di-name" maxlength="100" value="${esc(r.title)}">`,'save','保存']:p.modal==='remove'?['删除该洞察报告？','<p>删除后，该洞察报告及相关追问记录将无法恢复，原始录音不受影响。</p>','destroy','删除']:['修改时间范围？','<p>将重新选择新日期范围内的可用录音，覆盖手动选择。</p>','apply','确认'];
  return `<div class="confirm-overlay bin-mask" data-action="overall-mask"><div class="confirm-card" role="dialog" aria-modal="true"><h3>${title}</h3>${body}<div class="dialog-actions">${button('dismiss','取消')}${button(action,text,'',action==='destroy'?'class="bin-red"':'')}</div></div></div>`;
 }
 function view(){
  const p=cur();
  if(p.screen==='home'&&p.task&&!p.id&&p.stack.at(-1)?.screen==='history'&&api.task(p.task)?.status==='completed')p.id=p.task;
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
  if(p.d.manual){p.pending=range;p.modal='replace'}
  else{setRange(p.d,range);p.modal=''}
 }
 let timer,voice;
 function monitor(){
  clearTimeout(timer);
  try{
   const jobs=api.history().filter(api.running);
   let changed=false,completed=false;
   for(const r of jobs){
    const next=api.advance(r.id);
    if(next!==r)changed=true;
    if(next.status==='completed')completed=true;
   }
   const p=cur();
   if(changed&&p&&!p.modal&&(p.screen==='history'||p.screen==='home'&&!p.id)){
    if(p.screen==='home'&&completed)p.index=0;
    draw(top());
   }
   if(completed)notify('深度洞察已生成');
   if(jobs.length)timer=setTimeout(monitor,500);
  }catch{notify('洞察未保存，请检查本地存储')}
 }
 function submitted(p,r){
  Object.assign(p,{screen:'home',stack:[],task:r.id,id:null,index:0,modal:''});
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
 function source(p,id){
  const f=api.find(id);
  if(!f)return notify('原录音暂不可用');
  const ref=api.related(current(p).id,p.screen==='sources'?null:card(p).id).find(s=>s.recordingId===id);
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
    const task=api.history().find(api.running)?.id;
    state.sortOpen=state.menu=false;
    state.overallInsights={screen:'home',stack:[],index:0,id:null,task,scrollY:window.scrollY,listTop:document.querySelector('.file-list').scrollTop};
    draw();monitor();return;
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
     if(p.screen!=='config'){
      push(p,'config');y=0;p.d={customPrompt:''};setRange(p.d,api.range('近7天'));
     }
     p.d.templateId=v;p.modal='';break;
    case 'mode':if(v==='自定义')p.modal='dates';else if(v!==p.d.mode)changeRange(p,api.range(v));break;
    case 'dates':{
     const next=api.range('自定义',...Array.from(document.querySelectorAll('.di-dates input'),el=>el.value));
     if(next.from===p.d.from&&next.to===p.d.to){p.d.mode='自定义';p.modal=''}
     else changeRange(p,next);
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
     push(p,'home');p.id=r.status==='completed'?v:null;p.task=v;y=0;break;
    }
    case 'previous':push(p,'home');p.id=api.latest().id;break;
    case 'retry':return submitted(p,api.regenerate(p.task));
    case 'edit':case 'again':edit(p,api.report(a==='again'?p.target:p.task));y=0;break;
    case 'rename':case 'remove':p.modal=a;break;
    case 'save':{
     const title=document.querySelector('.di-name').value.trim();
     if(!title)return notify('请输入报告标题');
     api.rename(p.target,title);p.modal='';break;
    }
    case 'destroy':api.remove(p.target);p.modal='';break;
    case 'sources':case 'related':case 'detail':
     p.id=current(p).id;if(a==='detail')p.index=Number(v);
     push(p,a);y=0;break;
    case 'source':return source(p,Number(v));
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
   sheet.ontouchstart=e=>{y=sheet.scrollTop?null:e.touches[0].clientY};
   sheet.ontouchend=e=>{if(y!=null&&e.changedTouches[0].clientY-y>65)action('dismiss')};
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
  if(document.activeElement.matches('.di-prompt textarea'))document.activeElement.scrollIntoView({block:'nearest'});
 }
 window.visualViewport?.addEventListener('resize',fit);
 window.addEventListener('offline',monitor);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)monitor()});
 return {view,bind,action,ask,resume,monitor};
})();
