export class NotepadApp{
  constructor(){ this.id='notepad'; this.name='Notepad'; this.icon='📝'; }
  launch(ctx){
    const root = document.createElement('div'); root.className='notepad';
    const toolbar = document.createElement('div'); toolbar.className='toolbar';
    const inputPath = document.createElement('input'); inputPath.placeholder='/Documents/Notes.txt'; inputPath.style.flex='1';
    const btnOpen = document.createElement('button'); btnOpen.textContent='Open';
    const btnSave = document.createElement('button'); btnSave.textContent='Save';
    toolbar.append(inputPath, btnOpen, btnSave);

    const ta = document.createElement('textarea'); ta.placeholder='Start typing...';
    root.append(toolbar, ta);

    btnOpen.addEventListener('click', ()=>{
      try{ const p=inputPath.value||'/Documents/Notes.txt'; ta.value = ctx.fs.readFile(p); }catch(e){ alert('Open failed: '+e.message); }
    });
    btnSave.addEventListener('click', ()=>{
      try{ const p=inputPath.value||'/Documents/Notes.txt'; ctx.fs.writeFile(p, ta.value); alert('Saved to '+p); }catch(e){ alert('Save failed: '+e.message); }
    });

    return ctx.windows.create(this.id, this.name, root, { width: 640, height: 420 });
  }
}
