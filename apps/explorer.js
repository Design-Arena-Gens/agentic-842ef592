function renderList(fs, path, container, onOpen){
  container.innerHTML = '';
  const crumb = document.createElement('div'); crumb.className='crumbs'; crumb.textContent = path;
  container.appendChild(crumb);
  const grid = document.createElement('div'); grid.className='grid'; container.appendChild(grid);
  const items = fs.ls(path);
  for(const it of items){
    const card = document.createElement('div'); card.className='item';
    card.innerHTML = `<div class="app-icon">${it.type==='dir'?'📁':'📄'}</div><div>${it.name}</div>`;
    card.addEventListener('dblclick', ()=>{
      if(it.type==='dir') onOpen(path + (path==='/'?'':'/') + it.name);
      else alert(fs.readFile(path + (path==='/'?'':'/') + it.name));
    });
    grid.appendChild(card);
  }
}

export class ExplorerApp{
  constructor(){ this.id='explorer'; this.name='Explorer'; this.icon='🧭'; }
  launch(ctx){
    const root = document.createElement('div'); root.className='explorer';
    const sidebar = document.createElement('div'); sidebar.className='sidebar';
    const main = document.createElement('div'); main.className='main';
    const toolbar = document.createElement('div');

    const inputPath = document.createElement('input'); inputPath.value='/'; inputPath.style.width='70%';
    const btnGo = document.createElement('button'); btnGo.textContent='Go';
    const btnNewFolder = document.createElement('button'); btnNewFolder.textContent='New Folder';
    const btnNewFile = document.createElement('button'); btnNewFile.textContent='New File';

    toolbar.append(inputPath, btnGo, btnNewFolder, btnNewFile);
    main.append(toolbar);

    const list = document.createElement('div'); main.append(list);
    const openPath = (p)=>{ try{ renderList(ctx.fs, p, list, openPath); inputPath.value = p; }catch(e){ alert(e.message);} };

    sidebar.innerHTML = `
      <div><strong>Favorites</strong></div>
      <div class="item" data-path="/">🏠 Home</div>
      <div class="item" data-path="/Documents">📄 Documents</div>
      <div class="item" data-path="/Applications">🧩 Applications</div>
    `;
    sidebar.querySelectorAll('.item').forEach(el=> el.addEventListener('click', ()=> openPath(el.dataset.path)));

    btnGo.addEventListener('click', ()=> openPath(inputPath.value||'/'));
    btnNewFolder.addEventListener('click', ()=>{ const name = prompt('Folder name'); if(!name) return; const p = inputPath.value.replace(/\/$/,''); ctx.fs.mkdir(p + '/' + name); openPath(inputPath.value); });
    btnNewFile.addEventListener('click', ()=>{ const name = prompt('File name'); if(!name) return; const p = inputPath.value.replace(/\/$/,''); ctx.fs.writeFile(p + '/' + name, ''); openPath(inputPath.value); });

    openPath('/');

    root.append(sidebar, main);
    return ctx.windows.create(this.id, this.name, root, { width: 780, height: 480 });
  }
}
