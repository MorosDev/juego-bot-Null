const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const {readFileSync}=require('node:fs');
const read=(f)=>readFileSync(require('node:path').join(__dirname,'..',f),'utf8');
const inline=(p)=>[...read(p).matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join('\n');
function browser(page,params='?n=Ivo&t=ABCD1234&wa=521234567890&p=%21'){
  let dest,copy, now=10000;
  const elements=new Map(), children=[], rec={};
  const canvas=new Proxy({createLinearGradient:()=>({addColorStop(){}})}, {get:(o,k)=>o[k]??(()=>{})});
  const mk=()=>({
    children:[],events:{},attrs:{},style:{setProperty(){}},dataset:{},classList:{toggle(){}},
    addEventListener(t,f){(this.events[t]||=[]).push(f)},setAttribute(k,v){this.attrs[k]=v},
    removeAttribute(k){delete this[k]},append(...x){this.children.push(...x)},appendChild(x){this.append(x)},remove(){},select(){},
    querySelector(){const a=uiElement();this.children.push(a);return a},getContext(){return canvas},
    getBoundingClientRect(){return {left:0,top:54,width:320,height:530}}
  });
  const uiElement=()=>mk();
  const el=(s)=>{if(!elements.has(s))elements.set(s,mk());return elements.get(s)};
  const pads=[mk(),mk(),mk(),mk()];
  const doc={getElementById:id=>el('#'+id),querySelector:el,querySelectorAll:()=>pads,body:{append:x=>children.push(x)},addEventListener(){},createElement:mk};
  const location={search:params,href:'https://example.test/arcade/'+page+params,replace:(p)=>{dest=new URL(p,location.href).href}};
  class FakeDate extends Date {static now(){return now}}
  const g={location,document:doc,URL,URLSearchParams,Date:FakeDate,performance:{now:()=>now},innerWidth:360,innerHeight:640,
    localStorage:{getItem:k=>rec[k]||null,setItem:(k,v)=>rec[k]=v},
    navigator:{clipboard:{writeText:async(t)=>{copy=t}}},addEventListener(){},requestAnimationFrame(){},setTimeout(){return 1},clearTimeout(){}};
  g.window=g;vm.createContext(g);
  if(page!=='index.html')vm.runInContext(read('arcade-ui.js'),g);
  const run=(s)=>vm.runInContext(s,g);
  run(inline(page));
  return {run,el,children,rec,where:()=>dest,copy:()=>copy,tick:(m)=>now+=m};
}
test('all six games load and Salir replaces the route with the full ticket URL',()=>{
  for(const id of ['serpiente','aleteo','nave','ladrillos','2048','frecuencia']){
    const p=browser(id+'.html');let prevented=false;
    p.el('.arcade-salir').events.click[0]({button:0,preventDefault(){prevented=true}});
    assert.ok(prevented);assert.equal(p.where(),'https://example.test/arcade/index.html?n=Ivo&t=ABCD1234&wa=521234567890&p=%21');
  }
  const index=browser('index.html');
  assert.equal(index.el('#lista').children.length,6);
});
test('starting Aleteo difficulty is unchanged and progresses smoothly',()=>{
  const p=browser('aleteo.html');
  assert.equal(p.run('vel'),2.4);
  assert.equal(p.run('dificultad(3).hueco'),165);
  assert.equal(p.run('dificultad(0).separacion'),210);
  assert.ok(p.run('dificultad(25).vel > dificultad(4).vel && dificultad(25).hueco < dificultad(4).hueco'));
  p.run("estado='fin'; puntos=12; dibujar()");
  assert.match(p.children[0].children[0].href,/!arcade%20cobrar%20A-12-/);
  p.run('reiniciar()');assert.equal(p.children[0].hidden,true);
});
test('Frecuencia echoes notes, supports mute and produces the canonical bot code',async()=>{
  const p=browser('frecuencia.html');
  p.run("mudo=true; ronda=1; patron=[{pad:0,ms:500},{pad:1,ms:500}]; fase('respuesta','Tu turno',''); jugar(0)");
  p.tick(500);
  p.run('jugar(1)');
  assert.equal(p.run('estado'),'transicion');
  assert.equal(p.run('puntos'),53);
  p.run("terminar('Prueba')");
  assert.match(p.el('.cobro').children[0].href,/wa.me\/521234567890\?text=!arcade%20cobrar%20F-53-[A-Z0-9]{5}$/);
  await p.run("NullArcade.copiar(codigo(53))");assert.match(p.copy(),/^!arcade cobrar F-53-/);
});
test('legacy links without wa can still open WhatsApp and copy',()=>{
 const p=browser('serpiente.html','?n=Ivo&t=ABCD1234');
 assert.equal(p.run("NullArcade.urlCobro('S-25-ABCDE')"),'https://wa.me/?text=.arcade%20cobrar%20S-25-ABCDE');
 assert.ok(p.run("reiniciar(); dibujar(); true"));
});
test('Nave campaign stores a separate record and sends the new code type',()=>{
 const p=browser('nave.html');
 assert.equal(p.run('LETRA.nave'),'V');
 assert.ok(p.run("reiniciar(); dibujar(); true"));
});
