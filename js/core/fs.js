const nowIso = ()=> new Date().toISOString();

export class VirtualFS{
  constructor(storageKey){
    this.storageKey = storageKey;
    this.fs = { type:'dir', name:'/', children:{}, created: nowIso(), modified: nowIso() };
  }
  initIfEmpty(){
    const raw = localStorage.getItem(this.storageKey);
    if(raw){ try{ this.fs = JSON.parse(raw);}catch{}}
    else{
      this.mkdir('/Documents');
      this.writeFile('/Documents/Welcome.txt', 'Welcome to WebOS!\n\n- Notepad saves to the virtual filesystem.\n- Explorer lets you browse files.\n- Terminal supports a few commands: help, ls, cat, echo, mkdir, touch, rm, cd, pwd, theme.');
      this.mkdir('/Applications');
      this.persist();
    }
  }
  persist(){ localStorage.setItem(this.storageKey, JSON.stringify(this.fs)); }
  pathParts(path){ return path.split('/').filter(Boolean); }
  resolve(path){
    if(path === '/') return this.fs;
    const parts = this.pathParts(path);
    let node = this.fs;
    for(const p of parts){
      if(node.type !== 'dir') throw new Error('Not a directory');
      node = node.children[p];
      if(!node) throw new Error('Path not found: '+path);
    }
    return node;
  }
  ensureDir(path){
    const node = this.resolve(path);
    if(node.type !== 'dir') throw new Error('Not a directory');
    return node;
  }
  mkdir(path){
    const parts = this.pathParts(path);
    let node = this.fs;
    for(let i=0;i<parts.length;i++){
      const p = parts[i];
      if(!node.children[p]){
        node.children[p] = { type:'dir', name:p, children:{}, created: nowIso(), modified: nowIso() };
      }
      node = node.children[p];
      if(node.type !== 'dir') throw new Error('Path segment not a directory: '+p);
    }
    this.persist();
  }
  writeFile(path, content){
    const parts = this.pathParts(path);
    const file = parts.pop();
    const dirPath = '/' + parts.join('/');
    const dir = parts.length ? this.ensureDir(dirPath) : this.fs;
    dir.children[file] = { type:'file', name:file, content:String(content), created: nowIso(), modified: nowIso() };
    this.persist();
  }
  readFile(path){
    const node = this.resolve(path);
    if(node.type !== 'file') throw new Error('Not a file');
    return node.content;
  }
  ls(path){
    const dir = this.ensureDir(path);
    return Object.values(dir.children).sort((a,b)=> a.type===b.type ? a.name.localeCompare(b.name) : a.type==='dir' ? -1 : 1);
  }
  exists(path){
    try{ this.resolve(path); return true; } catch{ return false; }
  }
  rm(path){
    if(path === '/') throw new Error('Cannot remove root');
    const parts = this.pathParts(path);
    const name = parts.pop();
    const dirPath = '/' + parts.join('/');
    const dir = parts.length ? this.ensureDir(dirPath) : this.fs;
    delete dir.children[name];
    this.persist();
  }
  move(src, dest){
    const node = this.resolve(src);
    this.rm(src);
    const parts = this.pathParts(dest);
    const name = parts.pop();
    const dirPath = '/' + parts.join('/');
    const dir = parts.length ? this.ensureDir(dirPath) : this.fs;
    dir.children[name] = node; node.name = name; node.modified = nowIso();
    this.persist();
  }
}
