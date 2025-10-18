export class UI{
  constructor(bus, apps, windows){
    this.bus = bus; this.apps = apps; this.windows = windows;
    this.dock = document.getElementById('dock');
    this.menuClock = document.getElementById('menu-clock');
    this.activeTitle = document.getElementById('active-app-title');
  }
  mount(){
    this.renderDock();
    this.tickClock(); setInterval(()=> this.tickClock(), 1000);
    this.bindShortcuts();
  }
  tickClock(){
    const d = new Date();
    const pad = (n)=> (n<10?'0':'')+n;
    this.menuClock.textContent = `${d.toLocaleString(undefined,{weekday:'short'})} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }
  bindShortcuts(){
    window.addEventListener('keydown', (e)=>{
      if((e.metaKey||e.ctrlKey) && e.key.toLowerCase()==='q'){
        // Close focused window
        const top = [...this.windows.windows.values()].sort((a,b)=> +a.el.style.zIndex - +b.el.style.zIndex).pop();
        if(top) top.el.querySelector('.traffic .close').click();
      }
      if((e.metaKey||e.ctrlKey) && e.key.toLowerCase()==='m'){
        const top = [...this.windows.windows.values()].sort((a,b)=> +a.el.style.zIndex - +b.el.style.zIndex).pop();
        if(top){ top.el.classList.toggle('maximized'); }
      }
    });
  }
  renderDock(){
    this.dock.innerHTML = '';
    for(const app of this.apps.list()){
      const item = document.createElement('button');
      item.className = 'dock-item';
      item.title = app.name;
      item.innerHTML = app.icon ?? '🧩';
      item.addEventListener('click', ()=> this.apps.launch(app.id));
      item.addEventListener('mouseenter', ()=> this.showDockLabel(item, app.name));
      item.addEventListener('mouseleave', ()=> this.hideDockLabel());
      this.dock.appendChild(item);
    }
    // Finder-like Explorer first
    this.dock.prepend(this.dock.querySelector('button[title="Explorer"]'));
  }
  showDockLabel(target, text){
    let label = this.dock.querySelector('.dock-label');
    if(!label){ label = document.createElement('div'); label.className = 'dock-label'; this.dock.appendChild(label); }
    label.textContent = text;
    const r = target.getBoundingClientRect();
    label.style.left = (r.left + r.width/2 - (label.offsetWidth/2)) + 'px';
  }
  hideDockLabel(){ const l = this.dock.querySelector('.dock-label'); if(l) l.remove(); }
}
