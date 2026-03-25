// Simple local-file-manager demo (SPA-like) using localStorage
(function(){
  const ROOT_ID = 'root'
  const grid = document.getElementById('fmGrid');
  const currentPathEl = document.getElementById('currentPath');
  const newFolderBtn = document.getElementById('btnNewFolder');
  const uploadBtn = document.getElementById('btnUpload');
  const fileInput = document.getElementById('fileInput');
  const previewModal = document.getElementById('previewModal');
  const modalBody = document.getElementById('modalBody');
  const modalClose = document.getElementById('modalClose');

  function uid(){ return 'id_' + Date.now() + '_' + Math.random().toString(36).slice(2,6); }

  let data = { currentFolder: ROOT_ID, items: [] };

  function save(){ localStorage.setItem('fm_data', JSON.stringify(data)); }
  function load(){ 
    const raw = localStorage.getItem('fm_data');
    if(raw){
      try { data = JSON.parse(raw); } catch(e){ data = { currentFolder: ROOT_ID, items: [] }; }
    } else {
      // seed sample data
      data = {
        currentFolder: ROOT_ID,
        items: [
          { id: 'fld_docs', type: 'folder', name: '文档', parentId: ROOT_ID },
          { id: 'fld_images', type: 'folder', name: '图片', parentId: ROOT_ID },
          { id: 'file_welcome', type: 'file', name: '欢迎.txt', parentId: ROOT_ID, mime: 'text/plain', content: '欢迎使用 FileNest，本地演示文件管理。' }
        ]
      };
      save();
    }
  }

  function render(){
    // update path display
    const path = data.currentFolder === ROOT_ID ? '/' : '/root/' + data.currentFolder;
    currentPathEl.textContent = path;

    // determine children
    const children = data.items.filter(it => it.parentId === data.currentFolder);
    grid.innerHTML = '';
    if(children.length === 0){ grid.innerHTML = '<div class="hint">空空如也，尝试新建文件夹或上传文件</div>'; return; }
    for(const it of children){
      const card = document.createElement('div');
      card.className = 'card';
      card.dataset.id = it.id;
      const icon = document.createElement('div');
      icon.className = 'icon';
      icon.textContent = it.type === 'folder' ? '🗂️' : '📄';
      const name = document.createElement('div');
      name.className = 'name';
      name.textContent = it.name;
      const meta = document.createElement('div');
      meta.className = 'meta';
      meta.textContent = it.type === 'folder' ? '文件夹' : (it.mime || '文件');
      card.appendChild(icon);
      card.appendChild(name);
      card.appendChild(meta);
      grid.appendChild(card);
    }
  }

  function addFolder(name){
    const id = uid();
    data.items.push({ id, type: 'folder', name, parentId: data.currentFolder });
    save();
    render();
  }

  function addFileFromName(name, content, mime){
    const id = uid();
    data.items.push({ id, type: 'file', name, parentId: data.currentFolder, mime: mime || 'text/plain', content, dataUrl: undefined });
    save();
    render();
  }

  // events
  newFolderBtn.addEventListener('click', ()=>{
    const name = prompt('请输入新建文件夹名称');
    if(name && name.trim()) addFolder(name.trim());
  });

  uploadBtn.addEventListener('click', ()=>{ fileInput.click(); });

  fileInput.addEventListener('change', (e)=>{
    const files = Array.from(e.target.files);
    if(files.length === 0) return;
    const queue = files.map(f => new Promise((resolve, reject)=>{
      const reader = new FileReader();
      reader.onload = ()=>{
        const dataUrl = reader.result;
        if(f.type.startsWith('image/')){
          // image file
          data.items.push({ id: uid(), type: 'file', name: f.name, parentId: data.currentFolder, mime: f.type, dataUrl, content: undefined });
          save();
          render();
          resolve();
        } else {
          // text or other
          const text = reader.result;
          data.items.push({ id: uid(), type: 'file', name: f.name, parentId: data.currentFolder, mime: f.type, content: text, dataUrl: undefined });
          save();
          render();
          resolve();
        }
      };
      // For text-like, readAsText; for binary types, read as DataURL
      if(f.type.startsWith('image/') || f.type.startsWith('text/')){
        reader.readAsText ? reader.readAsText(f) : reader.readAsDataURL(f);
      } else {
        reader.readAsDataURL(f);
      }
    }));
    Promise.all(queue).then(()=>{ fileInput.value = ''; });
  });

  // simple preview modal
  grid.addEventListener('click', (e)=>{
    const card = e.target.closest('.card');
    if(!card) return;
    const id = card.dataset.id;
    const item = data.items.find(it => it.id === id);
    if(!item) return;
    if(item.type === 'folder'){
      data.currentFolder = item.id;
      render();
    } else {
      // preview
      if(item.dataUrl){
        modalBody.innerHTML = `<img src="${item.dataUrl}" style="max-width:100%; height:auto"/>`;
      } else if(item.content){
        modalBody.innerHTML = `<pre style="white-space:pre-wrap;" >${item.content}</pre>`;
      } else {
        modalBody.innerHTML = `<p>无法预览该文件。</p>`;
      }
      previewModal.hidden = false;
    }
  });
  modalClose.addEventListener('click', ()=>{ previewModal.hidden = true; });
  previewModal.addEventListener('click', (ev)=>{ if(ev.target === previewModal) previewModal.hidden = true; });

  // navigate back to root when clicking root path
  // simple click on path back to root
  currentPathEl.addEventListener('dblclick', ()=>{ data.currentFolder = ROOT_ID; render(); });

  // init
  load(); render();
})();
