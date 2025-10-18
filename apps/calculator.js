export class CalculatorApp{
  constructor(){ this.id='calculator'; this.name='Calculator'; this.icon='🧮'; }
  launch(ctx){
    const ui = document.createElement('div'); ui.className='calc';
    const display = document.createElement('input'); display.className='display'; display.readOnly=true; display.value='0';
    ui.appendChild(display);
    const keys = ['7','8','9','/','4','5','6','*','1','2','3','-','0','.','=','+'];
    let buffer = '';
    const update=()=>{ display.value = buffer || '0'; };
    for(const k of keys){
      const b = document.createElement('button'); b.textContent=k; b.addEventListener('click', ()=>{
        if(k==='='){
          try{ buffer = String(Function('return ('+buffer+')')()); }catch{ buffer='Error'; }
        } else {
          if(buffer==='Error') buffer='';
          buffer += k;
        }
        update();
      }); ui.appendChild(b);
    }
    const id = ctx.windows.create(this.id, this.name, ui, { width: 280, height: 340 });
    return id;
  }
}
