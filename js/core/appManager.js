export class AppManager{
  constructor(bus, fs, windows){
    this.bus = bus; this.fs = fs; this.windows = windows;
    this.registry = new Map();
  }
  register(app){
    this.registry.set(app.id, app);
  }
  list(){ return Array.from(this.registry.values()); }
  launch(id, args){
    const app = this.registry.get(id);
    if(!app) return;
    const ctx = { bus: this.bus, fs: this.fs, windows: this.windows, apps: this, args };
    return app.launch(ctx);
  }
  ready(){
    // Auto show desktop (Explorer)
    if(!this.windows.anyOpenFor('explorer')){
      this.launch('explorer');
    }
    this.bus.emit('apps:ready', this.list());
  }
}
