// Image payloads live in IndexedDB; badge metadata remains in the existing store.
const badgeImageStore = (() => {
  const images = new Map();
  let db = null;
  function transaction(mode, action) {
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('images',mode), request=action(tx.objectStore('images'));
      tx.oncomplete=()=>resolve(request?.result);
      tx.onerror=tx.onabort=()=>reject(tx.error||new Error('Image storage failed'));
    });
  }
  async function open() {
    if(!window.indexedDB)return;
    try {
      db=await new Promise((resolve,reject)=>{
        const req=indexedDB.open('jeetoo-badge-images',1);
        req.onupgradeneeded=()=>req.result.createObjectStore('images',{keyPath:'id'});
        req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
        req.onblocked=()=>reject(new Error('Storage blocked'));
      });
      const rows=await transaction('readonly',s=>s.getAll());
      rows.forEach(row=>images.set(row.id,row));
    } catch(e) { db=null; }
  }
  function hydrate(b) {
    const row=images.get(b.badgeId||b.id);
    return row?{...b,imageUrl:row.imageUrl,croppedImage:row.croppedImage}:b;
  }
  function metadata(b) {
    if(!images.has(b.badgeId))return b;
    const {imageUrl,croppedImage,...rest}=b;return rest;
  }
  async function put(b) {
    if(!db)return;
    const row={id:b.badgeId,imageUrl:b.imageUrl,croppedImage:b.croppedImage};
    await transaction('readwrite',s=>s.put(row));images.set(row.id,row);
  }
  async function remove(id) {
    if(!db)return;
    await transaction('readwrite',s=>s.delete(id));images.delete(id);
  }
  // Keep the last transmitted pixels independent of the editable gallery image.
  async function saveDevice(b) {
    if(!db)return {deviceImage:{imageUrl:b.imageUrl,croppedImage:b.croppedImage}};
    const id='__device_display__';
    await put({badgeId:id,imageUrl:b.imageUrl,croppedImage:b.croppedImage});
    return {deviceImageRef:id};
  }
  return {open,hydrate,metadata,put,remove,saveDevice};
})();
