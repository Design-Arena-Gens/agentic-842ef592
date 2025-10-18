const HELP = `Commands:\nhelp, ls [path], cat <file>, echo <text>, mkdir <path>, touch <file>, rm <path>, cd <path>, pwd, theme <light|dark>`;

export class TerminalApp{
  constructor(){ this.id='terminal'; this.name='Terminal'; this.icon='>_'; this.cwd = '/'; }
  launch(ctx){
    const root = document.createElement('div'); root.className='terminal';
    const screen = document.createElement('div'); screen.className='screen';
    const prompt = document.createElement('div'); prompt.className='prompt';
    const input = document.createElement('input'); input.placeholder='Type a command...';
    prompt.append(input);
    root.append(screen, prompt);

    let cwd = this.cwd;
    const print = (text='')=>{ const pre = document.createElement('pre'); pre.textContent = text; screen.appendChild(pre); screen.scrollTop = screen.scrollHeight; };

    const resolve = (p)=>{
      if(!p || p==='.') return cwd;
      if(p.startsWith('/')) return p;
      return (cwd.replace(/\/$/,'')) + '/' + p;
    };

    const run = (cmdline)=>{
      const [cmd, ...args] = cmdline.trim().split(/\s+/);
      if(!cmd) return;
      try{
        switch(cmd){
          case 'help': print(HELP); break;
          case 'pwd': print(cwd); break;
          case 'ls':{
            const p = resolve(args[0]||cwd);
            const list = ctx.fs.ls(p).map(n=> (n.type==='dir'?'[d] ':'[f] ') + n.name).join('\n');
            print(list); break; }
          case 'cat':{
            const p = resolve(args[0]); print(ctx.fs.readFile(p)); break; }
          case 'echo': print(args.join(' ')); break;
          case 'mkdir': ctx.fs.mkdir(resolve(args[0])); break;
          case 'touch': ctx.fs.writeFile(resolve(args[0]), ''); break;
          case 'rm': ctx.fs.rm(resolve(args[0])); break;
          case 'cd':{
            const p = resolve(args[0]); ctx.fs.ensureDir(p); cwd = p; this.cwd = p; break; }
          case 'theme':{
            const mode = args[0]==='dark'?'dark':'light'; window.webos.bus.emit('theme:set', mode); print('theme set to '+mode); break; }
          default: print('Unknown: '+cmd+'\n'+HELP);
        }
      }catch(e){ print('Error: '+e.message); }
    };

    input.addEventListener('keydown', (e)=>{
      if(e.key==='Enter'){
        print('➜ ' + input.value);
        run(input.value);
        input.value='';
      }
    });

    setTimeout(()=> input.focus(), 50);

    return ctx.windows.create(this.id, this.name, root, { width: 720, height: 420 });
  }
}
