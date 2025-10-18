export class SettingsApp{
  constructor(){ this.id='settings'; this.name='Settings'; this.icon='⚙️'; }
  launch(ctx){
    const root = document.createElement('div'); root.className='settings';
    const nav = document.createElement('div'); nav.className='nav';
    const panel = document.createElement('div'); panel.className='panel';

    nav.innerHTML = `
      <div class="item" data-pane="general">General</div>
      <div class="item" data-pane="appearance">Appearance</div>
      <div class="item" data-pane="about">About</div>
    `;

    const panes = {
      general(){
        const el = document.createElement('div');
        el.innerHTML = `<h3>General</h3><p>Basic preferences.</p>`;
        return el;
      },
      appearance(){
        const el = document.createElement('div');
        el.innerHTML = `<h3>Appearance</h3>`;
        const light = document.createElement('button'); light.textContent='Light';
        const dark = document.createElement('button'); dark.textContent='Dark';
        light.addEventListener('click', ()=> window.webos.bus.emit('theme:set','light'));
        dark.addEventListener('click', ()=> window.webos.bus.emit('theme:set','dark'));
        el.append(light, dark);
        return el;
      },
      about(){
        const el = document.createElement('div');
        el.innerHTML = `<h3>About</h3><p>WebOS, macOS-inspired, vanilla JS.</p>`;
        return el;
      }
    };

    const render = (pane='general')=>{ panel.innerHTML=''; panel.appendChild(panes[pane]()); };
    nav.querySelectorAll('.item').forEach(i=> i.addEventListener('click', ()=> render(i.dataset.pane)));
    render('appearance');

    root.append(nav, panel);
    return ctx.windows.create(this.id, this.name, root, { width: 620, height: 420 });
  }
}
