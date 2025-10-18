let zCounter = 100;

export class WindowManager{
  constructor(stage){
    this.stage = stage;
    this.windows = new Map(); // id -> {el, appId}
  }
  anyOpenFor(appId){
    for(const w of this.windows.values()) if(w.appId===appId) return true;
    return false;
  }
  create(appId, title, contentEl, opts={}){
    const id = `${appId}-${Date.now()}-${Math.random().toString(36).slice(2,6)}`;
    const win = document.createElement('div');
    win.className = 'window';
    win.style.left = (opts.left ?? 80 + Math.random()*160) + 'px';
    win.style.top = (opts.top ?? 80 + Math.random()*80) + 'px';
    win.style.width = (opts.width ?? 520) + 'px';
    win.style.height = (opts.height ?? 360) + 'px';
    win.style.zIndex = String(zCounter++);
    win.dataset.windowId = id;

    const titlebar = document.createElement('div');
    titlebar.className = 'titlebar';

    const traffic = document.createElement('div');
    traffic.className = 'traffic';

    const btnClose = document.createElement('button'); btnClose.className = 'close';
    const btnMin = document.createElement('button'); btnMin.className = 'min';
    const btnMax = document.createElement('button'); btnMax.className = 'max';

    const titleEl = document.createElement('div'); titleEl.className = 'title'; titleEl.textContent = title;

    const content = document.createElement('div'); content.className = 'content';
    if(contentEl) content.appendChild(contentEl);

    traffic.append(btnClose, btnMin, btnMax);
    titlebar.append(traffic, titleEl);
    win.append(titlebar, content);

    this.stage.appendChild(win);
    this.windows.set(id, { el: win, appId, titleEl, content });

    // Interactions
    const onPointerDown = (e)=>{ this.focus(win); startDrag(e); };
    titlebar.addEventListener('pointerdown', onPointerDown);
    win.addEventListener('pointerdown', ()=> this.focus(win));

    btnClose.addEventListener('click', ()=> this.close(id));
    btnMax.addEventListener('click', ()=> this.toggleMaximize(win));
    btnMin.addEventListener('click', ()=> this.minimize(id));

    const startRect = ()=> win.getBoundingClientRect();
    let dragOffset = null; let dragRect = null;
    const startDrag = (e)=>{
      if(e.button!==0) return;
      dragRect = startRect();
      dragOffset = { x: e.clientX - dragRect.left, y: e.clientY - dragRect.top };
      window.addEventListener('pointermove', onDrag);
      window.addEventListener('pointerup', endDrag, { once:true });
    };
    const onDrag = (e)=>{
      if(!dragOffset) return;
      const x = e.clientX - dragOffset.x; const y = e.clientY - dragOffset.y;
      Object.assign(win.style, { left: x + 'px', top: y + 'px' });
    };
    const endDrag = ()=>{
      dragOffset = null; dragRect = null;
      window.removeEventListener('pointermove', onDrag);
    };

    // Resize corners (simple)
    win.style.resize = 'both';

    return id;
  }
  focus(winEl){
    winEl.style.zIndex = String(zCounter++);
  }
  close(id){
    const w = this.windows.get(id); if(!w) return;
    w.el.remove();
    this.windows.delete(id);
  }
  minimize(id){
    const w = this.windows.get(id); if(!w) return;
    w.el.classList.add('hidden');
  }
  restore(id){
    const w = this.windows.get(id); if(!w) return;
    w.el.classList.remove('hidden');
    this.focus(w.el);
  }
  toggleMaximize(winEl){
    winEl.classList.toggle('maximized');
  }
}
