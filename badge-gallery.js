function initPersonalGallery(api) {
  const {getBadges,setBadges,getSnapshot,persist,openPage,toast,confirmAsk,uid,ico,canConnect,canSync,sync,store}=api;
  const $=s=>document.querySelector(s),manager=$('#manager'),phone=$('#app');
  const {width,height}=badgeEinkConfig;
  phone.style.setProperty('--badge-ratio',width+'/'+height);
  const defaults=()=>({rotation:0,zoom:1,offsetX:0,offsetY:0,mode:'fit'});
  const displayModes={
    standard:{name:'清晰模式',description:'色块分明，适合文字、标志及简洁图案。'},
    dither:{name:'细腻模式',description:'色彩过渡自然，适合照片、插画及复杂图案。'}
  };
  let tab='personal',selected=null,draft=null,syncing=false,busy=false,syncLabel='',previewTicket=0,cropTicket=0,screen='list',replaceId=null;
  const cache=new Map();
  function loadImage(src){
    if(!cache.has(src))cache.set(src,new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>{cache.delete(src);reject(new Error('图片加载失败'));};image.src=src;}));
    return cache.get(src);
  }
  function badge(id){return getBadges().find(b=>b.badgeId===id);}
  function adjustment(b){return {...defaults(),...(b.adjustment||{})};}
  function params(b){return {adjustment:adjustment(b),displayMode:b.displayMode||'standard',imageVersion:b.imageVersion||b.sourceVersion||1};}
  function onDevice(b){const s=getSnapshot();return !!b&&s?.badgeType==='personal'&&s.badgeId===b.badgeId;}
  function displayed(b){
    if(!onDevice(b))return false;
    const s=getSnapshot();
    if(s.galleryParams){
      const p=s.galleryParams;
      const saved={adjustment:{...defaults(),...p.adjustment},displayMode:p.displayMode||'standard',imageVersion:p.imageVersion||p.sourceVersion||1};
      return JSON.stringify(saved)===JSON.stringify(params(b));
    }
    return !b.sourceVersion&&!(b.galleryRevision||0)&&!(s.galleryRevision||0);
  }
  function go(page,id){
    screen=page;
    try{history.pushState({badgeGallery:page,id},'');}catch(e){}
    if(page==='preview')showPreview(id);else showCrop();
  }
  function back(page){
    // popstate handles browser/system back as well as the visible controls.
    if(history.state?.badgeGallery===screen){history.back();return;}
    if(page==='preview')showPreview(selected);else {screen='list';openPage('list');render();}
  }
  window.addEventListener('popstate',e=>{
    if(syncing||busy){try{history.pushState({badgeGallery:screen,id:selected},'');}catch(_){}return;}
    const dest=e.state?.badgeGallery;
    if(dest==='preview'&&badge(e.state.id)){draft=null;screen='preview';showPreview(e.state.id);}
    else if(dest==='crop'&&badge(e.state.id)){selected=e.state.id;screen='crop';showCrop();}
    else {draft=null;screen='list';openPage('list');render();}
  });
  window.addEventListener('keydown',e=>{
    if(e.key!=='Escape')return;
    if(!modeSheet.hidden){closeModeSheet();return;}
    if(!sheet.hidden){closeMenu();return;}
    if(!syncing&&!busy&&screen!=='list'){e.preventDefault();back(screen==='crop'?'preview':'list');}
  });
  const nav=manager.querySelector('.nav');
  nav.querySelector('h1').outerHTML='<div class="gallery-tabs" role="tablist"><button role="tab" data-gallery-tab="enterprise">企业</button><button role="tab" data-gallery-tab="personal">个人</button></div>';
  const grid=document.createElement('main');grid.id='personalGalleryGrid';grid.className='gallery-scroll';$('#badgeList').before(grid);
  const status=manager.querySelector('.status').outerHTML;
  const preview=document.createElement('section');preview.id='galleryPreview';preview.className='screen gallery-screen';
  preview.innerHTML=status+'<header class="nav gallery-nav"><button class="icon-btn gallery-back" id="galleryBack" aria-label="返回">'+ico('back')+'</button><h1>工卡预览</h1><button class="icon-btn gallery-back gallery-more" id="galleryMore" type="button" aria-label="更多操作" aria-haspopup="dialog"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true" style="fill:currentColor;stroke:none"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg></button></header><main class="gallery-preview-body"><div class="gallery-device"><span class="device-side-button one"></span><span class="device-side-button two"></span><div class="gallery-device-screen"><canvas id="galleryEink" width="'+width+'" height="'+height+'"></canvas><canvas id="galleryOriginal" width="'+width+'" height="'+height+'" hidden></canvas></div></div><div class="gallery-preview-controls"><button class="gallery-mode-trigger" id="galleryModeButton" type="button" aria-haspopup="dialog" aria-expanded="false"><span id="galleryModeLabel">细腻模式</span><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button><button class="gallery-crop-trigger" id="galleryAdjust" aria-label="调整图片">'+ico('crop')+'</button></div></main><footer class="gallery-footer"><button class="big-primary" id="gallerySync"></button></footer>';
  phone.append(preview);
  const crop=document.createElement('section');crop.id='galleryCrop';crop.className='screen gallery-crop-screen';
  crop.innerHTML=status+'<header class="nav gallery-nav"><button class="icon-btn" id="galleryCropCancel" aria-label="取消">'+ico('x')+'</button><h1>调整图片</h1><button class="icon-btn" id="galleryCropDone" aria-label="确认">'+ico('check')+'</button></header><main class="gallery-crop-body"><div class="gallery-crop-stage"><canvas class="gallery-crop-surround" id="galleryCropSurround" aria-hidden="true"></canvas><div class="gallery-crop-frame" id="galleryFrame"><canvas width="'+width+'" height="'+height+'" id="galleryCropCanvas"></canvas><div class="gallery-gridlines"></div></div></div></main><footer class="gallery-crop-tools"><button data-mode="fill"><svg class="ico" viewBox="0 0 24 24"><path d="M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6M3 3l7 7m11-7-7 7M3 21l7-7m11 7-7-7"/></svg><span>填充</span></button><button data-mode="fit">'+ico('image')+'<span>适应</span></button><button id="galleryRotate"><svg class="ico" viewBox="0 0 24 24"><path d="M8 7H4v13h13v-9M11 4a8 8 0 0 1 9 7m-4-2 4 2 2-4"/></svg><span>旋转</span></button><button id="galleryReset">'+ico('undo')+'<span>重置</span></button></footer>';
  phone.append(crop);
  const sheet=document.createElement('div');sheet.className='gallery-overlay';sheet.hidden=true;
  sheet.innerHTML='<div class="gallery-action-sheet" role="dialog" aria-modal="true" aria-label="图片操作"><div class="gallery-handle"></div><button id="galleryReplace">'+ico('replace')+' 更换图片</button><button id="galleryDelete">'+ico('trash')+' 删除图片</button></div>';
  phone.append(sheet);
  const modeSheet=document.createElement('div');modeSheet.className='gallery-overlay gallery-mode-overlay';modeSheet.hidden=true;
  modeSheet.innerHTML='<section class="gallery-action-sheet gallery-mode-sheet" role="dialog" aria-modal="true" aria-labelledby="galleryModeTitle"><div class="gallery-handle"></div><h2 id="galleryModeTitle">显示模式</h2><div class="gallery-mode-options" role="radiogroup" aria-label="显示模式"></div><button type="button" class="gallery-mode-save">保存</button></section>';
  const modeOptions=modeSheet.querySelector('.gallery-mode-options');
  const modeSave=modeSheet.querySelector('.gallery-mode-save');
  let draftMode=null;
  function selectModeCard(mode){
    draftMode=mode;
    modeOptions.querySelectorAll('[data-mode-choice]').forEach(b=>b.setAttribute('aria-checked',String(b.dataset.modeChoice===mode)));
  }
  Object.entries(displayModes).forEach(([key,option])=>{
    const button=document.createElement('button');button.type='button';button.dataset.modeChoice=key;
    button.setAttribute('role','radio');button.innerHTML='<span class="gallery-mode-copy"><strong>'+option.name+'</strong><small>'+option.description+'</small></span><span class="gallery-mode-radio" aria-hidden="true"></span>';
    modeOptions.append(button);
    button.onclick=()=>{if(!busy)selectModeCard(key);};
  });
  phone.append(modeSheet);
  function closeModeSheet(){
    if(busy)return;
    draftMode=null;modeSheet.hidden=true;$('#galleryModeButton').setAttribute('aria-expanded','false');$('#galleryModeButton').focus();
  }
  $('#galleryModeButton').onclick=()=>{
    if(busy||syncing)return;
    const current=badge(selected)?.displayMode||'dither';
    selectModeCard(current);
    modeSheet.hidden=false;$('#galleryModeButton').setAttribute('aria-expanded','true');
    modeOptions.querySelector('[aria-checked="true"]')?.focus();
  };
  modeSheet.onclick=e=>{if(e.target===modeSheet)closeModeSheet();};
  modeSave.onclick=async()=>{
    if(!draftMode||busy||syncing)return;
    modeSave.disabled=true;
    try{if(await chooseDisplayMode(draftMode))closeModeSheet();}
    finally{modeSave.disabled=false;}
  };
  const modePanel=modeSheet.querySelector('.gallery-mode-sheet');
  let modeDrag=null,modeSuppressClick=false;
  modePanel.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||busy)return;
    modeDrag={id:e.pointerId,y:e.clientY,dy:0};
  });
  window.addEventListener('pointermove',e=>{
    if(!modeDrag||e.pointerId!==modeDrag.id)return;
    modeDrag.dy=Math.max(0,e.clientY-modeDrag.y);
    if(modeDrag.dy>8)modePanel.style.transform='translateY('+modeDrag.dy+'px)';
  });
  function finishModeDrag(e){
    if(!modeDrag||e.pointerId!==modeDrag.id)return;
    const dismiss=e.type==='pointerup'&&modeDrag.dy>60;
    if(modeDrag.dy>10){modeSuppressClick=true;setTimeout(()=>{modeSuppressClick=false;},0);}
    modeDrag=null;modePanel.style.transform='';
    if(dismiss)closeModeSheet();
  }
  window.addEventListener('pointerup',finishModeDrag);
  window.addEventListener('pointercancel',finishModeDrag);
  modePanel.addEventListener('click',e=>{if(modeSuppressClick){e.preventDefault();e.stopPropagation();}},true);
  let menuId=null;
  function setTab(value){tab=value;render();}
  function render(){
    manager.classList.toggle('gallery-personal',tab==='personal');
    grid.hidden=tab!=='personal';$('#badgeList').hidden=tab==='personal';$('#newBadge').parentElement.hidden=tab!=='personal';
    $('#newBadge').innerHTML='<svg class="ico" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg> 添加图片';
    nav.querySelectorAll('[data-gallery-tab]').forEach(b=>{b.classList.toggle('chosen',b.dataset.galleryTab===tab);b.setAttribute('aria-selected',String(b.dataset.galleryTab===tab));});
    if(tab!=='personal')return;
    const scroll=grid.scrollTop,list=document.createElement('div');list.className='gallery-grid';
    getBadges().forEach(b=>{
      const button=document.createElement('button');button.className='gallery-tile';button.type='button';
      button.setAttribute('aria-label',displayed(b)?'使用中的工卡图片':'预览工卡图片');
      const img=document.createElement('img');img.src=b.croppedImage||b.imageUrl;img.alt='';img.draggable=false;button.append(img);
      if(displayed(b)){const label=document.createElement('span');label.className='gallery-current';label.textContent='使用中';button.append(label);}
      let timer=null,held=false,start=null;
      const clear=()=>{clearTimeout(timer);timer=null;};
      {
        button.addEventListener('pointerdown',e=>{held=false;start=[e.clientX,e.clientY];clear();timer=setTimeout(()=>{held=true;showMenu(b.badgeId);},500);});
        button.addEventListener('pointermove',e=>{if(start&&Math.hypot(e.clientX-start[0],e.clientY-start[1])>10)clear();});
        ['pointerup','pointercancel','pointerleave'].forEach(ev=>button.addEventListener(ev,clear));
        button.addEventListener('contextmenu',e=>{e.preventDefault();clear();held=true;showMenu(b.badgeId);});
      }
      button.onclick=()=>{clear();if(held){held=false;return;}if(screen==='list')go('preview',b.badgeId);};
      list.append(button);
    });
    grid.replaceChildren(list);grid.scrollTop=scroll;
  }
  nav.querySelectorAll('[data-gallery-tab]').forEach(b=>b.onclick=()=>setTab(b.dataset.galleryTab));
  function showMenu(id){if(syncing||busy||!badge(id))return;menuId=id;sheet.hidden=false;}
  const sheetPanel=sheet.querySelector('.gallery-action-sheet');
  let sheetDrag=null,suppressSheetClick=false;
  function closeMenu(){sheet.hidden=true;menuId=null;sheetDrag=null;sheetPanel.style.transform='';}
  $('#galleryMore').onclick=()=>{if(!syncing&&!busy)showMenu(selected);};
  sheet.onclick=e=>{if(e.target===sheet)closeMenu();};
  sheetPanel.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    sheetDrag={id:e.pointerId,y:e.clientY,dy:0};
  });
  window.addEventListener('pointermove',e=>{
    if(!sheetDrag||e.pointerId!==sheetDrag.id)return;
    sheetDrag.dy=Math.max(0,e.clientY-sheetDrag.y);
    if(sheetDrag.dy>8)sheetPanel.style.transform='translateY('+sheetDrag.dy+'px)';
  });
  function finishSheetDrag(e){
    if(!sheetDrag||e.pointerId!==sheetDrag.id)return;
    const dismiss=e.type==='pointerup'&&sheetDrag.dy>60;
    if(sheetDrag.dy>10){suppressSheetClick=true;setTimeout(()=>{suppressSheetClick=false;},0);}
    sheetDrag=null;sheetPanel.style.transform='';
    if(dismiss)closeMenu();
  }
  window.addEventListener('pointerup',finishSheetDrag);
  window.addEventListener('pointercancel',finishSheetDrag);
  sheetPanel.addEventListener('click',e=>{if(suppressSheetClick){e.preventDefault();e.stopPropagation();}},true);
  const picker=$('#personalImagePicker');
  $('#galleryReplace').onclick=()=>{
    const b=badge(menuId);closeMenu();if(!b||busy||syncing)return;
    replaceId=b.badgeId;picker.value='';picker.click();
  };
  $('#galleryDelete').onclick=()=>{
    const id=menuId;closeMenu();const b=badge(id);if(!b)return;
    if(onDevice(b)){toast('请先切换其他图片');return;}
    const dialog=$('#confirmOverlay');dialog.classList.add('gallery-danger-confirm');
    const observer=new MutationObserver(()=>{if(!dialog.classList.contains('show')){dialog.classList.remove('gallery-danger-confirm');observer.disconnect();}});
    observer.observe(dialog,{attributes:true,attributeFilter:['class']});
    confirmAsk('删除图片','删除后将无法恢复，确定删除这张图片吗？',async()=>{
      if(busy||syncing)return;
      if(onDevice(badge(id))){toast('请先切换其他图片');return;}
      const before=getBadges();busy=true;
      try{
        await store.remove(id);setBadges(before.filter(x=>x.badgeId!==id));
        if(!persist()){setBadges(before);await store.put(b);return;}
      }catch(e){setBadges(before);toast('删除失败，请重试');return;}
      finally{busy=false;}
      render();toast('删除成功');
      if(screen==='preview'&&selected===id)back('list');
    },'删除');
  };
  async function initializeDisplay(){
    const b=getBadges().find(x=>x.preset);if(!b)return;
    const pixels=await thumbnail(b,adjustment(b),b.displayMode||'standard');
    const image=await store.saveDevice({...b,croppedImage:pixels});
    api.initializeSnapshot({badgeId:b.badgeId,badgeType:'personal',galleryParams:params(b),...image});
  }
  async function migrate(){
    let list=getBadges();
    let seeded=false;try{seeded=localStorage.getItem('jeetoo_badge_presets_initialized_v1')==='1';}catch(e){}
    if(!seeded&&!list.some(b=>b.preset)){
      const presets=[0,1,2].map(i=>{const src=makeBadgeLandscape(i,width,height);return {id:'preset-'+(i+1),badgeId:'preset-'+(i+1),badgeType:'personal',preset:true,imageUrl:src,croppedImage:src,adjustment:defaults(),displayMode:'dither',sourceVersion:2};});
      list=[...presets,...list];setBadges(list);
    }
    for(const b of list){
      if(b.preset&&!b.sourceVersion&&!b.galleryRevision&&!onDevice(b)){
        b.imageUrl=makeBadgeLandscape(Number(b.badgeId.split('-').pop())-1,width,height);
        b.croppedImage=b.imageUrl;b.sourceVersion=2;b.adjustment=defaults();b.displayMode=b.displayMode||'dither';
      }
      b.adjustment=adjustment(b);b.displayMode=b.displayMode||'dither';
      if(!b.preset&&!b.sourceVersion)b.sourceVersion=1;
      b.imageVersion=b.imageVersion||b.sourceVersion||1;
      try{await store.put(b);}catch(e){toast('图片存储失败，请检查本机存储空间');}
    }
    // Upgrade older device records only when their saved revision still matches.
    const snapshot=getSnapshot(),current=list.find(b=>onDevice(b));
    if(current&&!snapshot.galleryParams&&(current.galleryRevision||0)===(snapshot.galleryRevision||0)){
      const pixels=await thumbnail(current,adjustment(current),current.displayMode);
      Object.assign(snapshot,{galleryParams:params(current),...await store.saveDevice({...current,croppedImage:pixels})});
    }
    if(persist()){try{localStorage.setItem('jeetoo_badge_presets_initialized_v1','1');}catch(e){}}
  }
  async function saveBadge(b,changes){
    const before={...b};Object.assign(b,changes);
    try{await store.put(b);if(!persist())throw new Error('保存失败');return true;}
    catch(e){Object.assign(b,before);try{await store.put(b);}catch(_){}toast('图片保存失败，请检查存储空间');return false;}
  }
  async function thumbnail(b,a,mode){
    const img=await loadImage(b.imageUrl||b.croppedImage),c=document.createElement('canvas');
    renderBadgeImage(c,img,a,mode);return c.toDataURL('image/png');
  }
  function showPreview(id){
    const b=badge(id);if(!b)return;
    selected=id;screen='preview';syncLabel='';openPage('gallery-preview');updateButton();updateModes();paintPreview(b);
  }
  function updateModes(){
    const mode=badge(selected)?.displayMode||'dither';
    $('#galleryModeLabel').textContent=displayModes[mode]?.name||displayModes.dither.name;
    $('#galleryModeButton').disabled=syncing||busy;
    $('#galleryAdjust').disabled=syncing||busy;
  }
  async function paintPreview(b){
    const ticket=++previewTicket;
    try{const img=await loadImage(b.imageUrl||b.croppedImage);if(ticket!==previewTicket)return;
      renderBadgeImage($('#galleryEink'),img,adjustment(b),b.displayMode||'standard');
    }catch(e){toast('图片加载失败');}
  }
  // Hold the screen to compare with the original, using the same crop transform.
  const display=$('.gallery-device-screen'),original=$('#galleryOriginal');
  let holdTimer=null,holdPointer=null,holdTicket=0;
  function endHold(){
    clearTimeout(holdTimer);holdTimer=null;holdPointer=null;++holdTicket;original.hidden=true;
  }
  display.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||screen!=='preview')return;
    e.preventDefault();endHold();holdPointer=e.pointerId;display.setPointerCapture(e.pointerId);
    const ticket=holdTicket;
    holdTimer=setTimeout(async()=>{
      const b=badge(selected);if(!b)return;
      try{
        const img=await loadImage(b.imageUrl||b.croppedImage);
        if(ticket!==holdTicket||screen!=='preview')return;
        renderBadgeImage(original,img,adjustment(b));original.hidden=false;
      }catch(_){}
    },300);
  });
  display.addEventListener('pointermove',e=>{
    if(e.pointerId!==holdPointer)return;
    const r=display.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)endHold();
  });
  ['pointerup','pointercancel','lostpointercapture'].forEach(type=>display.addEventListener(type,endHold));
  display.addEventListener('contextmenu',e=>e.preventDefault());
  window.addEventListener('popstate',endHold);
  window.addEventListener('blur',endHold);
  function updateButton(){
    const button=$('#gallerySync'),current=displayed(badge(selected));
    button.disabled=syncing||busy||current;
    button.classList.toggle('is-current',current&&!syncing);
    button.innerHTML=syncing?syncLabel:current?ico('check')+' 使用中':syncLabel==='failed'?'重新同步':'同步到设备';
  }
  $('#galleryBack').onclick=()=>{if(!syncing&&!busy){++previewTicket;back('list');}};
  async function chooseDisplayMode(mode){
    const b=badge(selected);if(!b||!displayModes[mode]||busy||syncing)return false;
    if(b.displayMode===mode)return true;
    busy=true;updateModes();updateButton();
    try{const a=adjustment(b),thumb=await thumbnail(b,a,mode);
      if(await saveBadge(b,{displayMode:mode,croppedImage:thumb})){syncLabel='';paintPreview(b);return true;}
      return false;
    }catch(e){toast('图片处理失败');return false;}
    finally{busy=false;updateModes();updateButton();}
  }
  $('#gallerySync').onclick=async()=>{
    if(syncing||busy||displayed(badge(selected)))return;
    if(!canConnect()){toast('请先连接设备');return;}
    if(!canSync()){toast('设备正在同步，请稍后重试');return;}
    const id=selected,b=badge(id),snapshot=params(b);syncing=true;syncLabel='处理中…';updateButton();updateModes();
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    let ok=false;
    try{
      const pixels=await thumbnail(b,adjustment(b),b.displayMode||'standard');
      ok=await sync(id,snapshot,pct=>{syncLabel=pct>=100?'屏幕刷新中':'同步中 '+pct+'%';updateButton();},pixels);
      if(ok){syncLabel='✓ 同步成功';updateButton();await new Promise(r=>setTimeout(r,700));}
    }catch(e){toast('同步失败，请重试');}
    syncing=false;syncLabel=ok?'':'failed';updateModes();updateButton();
    if(ok){render();back('list');}
  };
  $('#galleryAdjust').onclick=()=>{
    if(syncing||busy)return;go('crop',selected);
  };
  function showCrop(){
    endHold();
    const b=badge(selected);if(!b)return;
    screen='crop';draft=adjustment(b);openPage('gallery-crop');
    renderCrop();
  }
  function paintCropSurround(img,a){
    const canvas=$('#galleryCropSurround'),w=width,h=height;
    if(canvas.width!==w*3||canvas.height!==h*3){canvas.width=w*3;canvas.height=h*3;}
    const ctx=canvas.getContext('2d'),swap=a.rotation%180!==0;
    const iw=swap?img.height:img.width,ih=swap?img.width:img.height;
    const scale=(a.mode==='fill'?Math.max:Math.min)(w/iw,h/ih)*a.zoom;
    ctx.clearRect(0,0,canvas.width,canvas.height);ctx.save();
    ctx.translate(canvas.width/2+a.offsetX*w,canvas.height/2+a.offsetY*h);
    ctx.rotate(a.rotation*Math.PI/180);ctx.scale(scale,scale);
    ctx.drawImage(img,-img.width/2,-img.height/2);ctx.restore();
    ctx.globalCompositeOperation='source-atop';ctx.fillStyle='rgba(0,0,0,.38)';
    ctx.fillRect(0,0,canvas.width,canvas.height);ctx.globalCompositeOperation='source-over';
  }
  async function renderCrop(){
    const ticket=++cropTicket,b=badge(selected),a=draft;if(!b||!a)return;
    crop.querySelectorAll('[data-mode]').forEach(el=>{el.classList.toggle('chosen',el.dataset.mode===a.mode);el.setAttribute('aria-pressed',String(el.dataset.mode===a.mode));});
    try{const img=await loadImage(b.imageUrl||b.croppedImage);if(ticket!==cropTicket)return;renderBadgeImage($('#galleryCropCanvas'),img,a);paintCropSurround(img,a);}
    catch(e){toast('图片加载失败');}
  }
  $('#galleryCropCancel').onclick=()=>{if(!busy){++cropTicket;draft=null;back('preview');}};
  $('#galleryRotate').onclick=()=>{if(!draft)return;draft.rotation=(draft.rotation+90)%360;draft.zoom=1;draft.offsetX=0;draft.offsetY=0;renderCrop();};
  $('#galleryReset').onclick=()=>{if(draft){draft=defaults();renderCrop();}};
  crop.querySelectorAll('[data-mode]').forEach(el=>el.onclick=()=>{if(!draft)return;draft.mode=el.dataset.mode;draft.zoom=1;draft.offsetX=0;draft.offsetY=0;renderCrop();});
  const frame=$('#galleryFrame'),points=new Map();let gesture=null,raf=0;
  function measure(){const p=[...points.values()];return p.length>1?{x:(p[0].x+p[1].x)/2,y:(p[0].y+p[1].y)/2,d:Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y)}:p.length?{...p[0],d:0}:null;}
  function scheduleCrop(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;renderCrop();});}
  frame.onpointerdown=e=>{if(!draft)return;frame.setPointerCapture(e.pointerId);points.set(e.pointerId,{x:e.clientX,y:e.clientY});gesture=measure();frame.classList.add('interacting');};
  frame.onpointermove=e=>{
    if(!draft||!points.has(e.pointerId))return;
    points.set(e.pointerId,{x:e.clientX,y:e.clientY});const next=measure(),r=frame.getBoundingClientRect();
    if(gesture&&next){draft.offsetX+=(next.x-gesture.x)/r.width;draft.offsetY+=(next.y-gesture.y)/r.height;
      if(gesture.d&&next.d)draft.zoom=Math.max(1,Math.min(5,draft.zoom*next.d/gesture.d));}
    gesture=next;scheduleCrop();
  };
  function endPointer(e){points.delete(e.pointerId);gesture=measure();if(!points.size)frame.classList.remove('interacting');}
  frame.onpointerup=endPointer;frame.onpointercancel=endPointer;frame.onlostpointercapture=endPointer;
  frame.addEventListener('wheel',e=>{if(!draft)return;e.preventDefault();draft.zoom=Math.max(1,Math.min(5,draft.zoom*Math.exp(-e.deltaY*.002)));frame.classList.add('interacting');scheduleCrop();clearTimeout(frame._wheelTimer);frame._wheelTimer=setTimeout(()=>frame.classList.remove('interacting'),700);},{passive:false});
  $('#galleryCropDone').onclick=async()=>{
    const b=badge(selected);if(!b||!draft||busy)return;busy=true;
    try{const a={...draft},thumb=await thumbnail(b,a,b.displayMode||'standard');
      if(await saveBadge(b,{adjustment:a,croppedImage:thumb})){++cropTicket;draft=null;points.clear();frame.classList.remove('interacting');back('preview');}
    }catch(e){toast('图片保存失败，请重试');}finally{busy=false;if(screen==='preview'){updateModes();updateButton();}}
  };
  $('#newBadge').onclick=()=>{if(tab!=='personal')return;replaceId=null;picker.value='';picker.click();};
  picker.onchange=async()=>{
    const file=picker.files?.[0];if(!file)return;
    if(!file.type.startsWith('image/')){toast('请选择图片');return;}
    if(busy)return;busy=true;const replacing=replaceId;replaceId=null;
    try{
      const imageUrl=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file);});
      if(replacing){
        const b=badge(replacing);if(!b)return;
        const a=defaults(),mode=b.displayMode||'standard';
        const thumb=await thumbnail({imageUrl},a,mode);
        if(await saveBadge(b,{imageUrl,croppedImage:thumb,adjustment:a,displayMode:mode,imageVersion:(b.imageVersion||b.sourceVersion||1)+1})){
          render();if(screen==='preview'){showPreview(b.badgeId);}else go('preview',b.badgeId);
        }
        return;
      }
      const id='personal-'+uid(),b={id,badgeId:id,badgeType:'personal',imageUrl,adjustment:defaults(),displayMode:'dither',sourceVersion:1,imageVersion:1,syncStatus:'unsynced'};
      b.croppedImage=await thumbnail(b,b.adjustment,b.displayMode);
      await store.put(b);const before=getBadges();setBadges([b,...before]);
      if(!persist()){setBadges(before);await store.remove(id);return;}
      render();go('preview',id);
    }catch(e){toast('图片加载或保存失败，请重试');}
    finally{busy=false;if(screen==='preview'){updateModes();updateButton();}}
  };
  return {render,migrate,initializeDisplay};
}
