import {keys,mods,vk,parse,format,example,keymapper,patchProfile,readBoard} from './core.mjs'
const $=id=>document.getElementById(id)
const label={Escape:'Esc',Backquote:'`',Minus:'−',Equal:'=',Backspace:'⌫',PageUp:'PgUp',PageDown:'PgDn',Delete:'Del',BracketLeft:'[',BracketRight:']',Backslash:'\\',CapsLock:'Caps',Semicolon:';',Quote:"'",ShiftLeft:'Shift',ShiftRight:'Shift',ControlLeft:'Ctrl',ControlRight:'Ctrl',AltLeft:'L Alt',AltRight:'R Alt',MetaLeft:'Win',Comma:',',Period:'.',Slash:'/',ArrowLeft:'←',ArrowDown:'↓',ArrowRight:'→',ArrowUp:'↑',Space:'Space'}
const widths={Backspace:2,Tab:1.5,Backslash:1.5,CapsLock:1.75,Enter:2.25,ShiftLeft:2.25,ShiftRight:1.75,ControlLeft:1.25,MetaLeft:1.25,AltLeft:1.25,Space:6.25}
const buttons=new Map(),held=new Set()
let rules=new Map(),current=new Map(),timer
function say(text){clearTimeout(timer);$('msg').textContent=text;timer=setTimeout(()=>$('msg').textContent='',5200)}
function bind(id,fn){$(id).onclick=async()=>{try{await fn()}catch(e){say(e.message)}}}
function select(k){$('from').value=k;render()}
for(const k of keys)if(!mods.includes(k))$('from').add(new Option(label[k]||k,k))
for(const k of ['Home','End',...Object.keys(vk).filter(x=>!['Home','End'].includes(x))])$('to').add(new Option(k,k))
$('from').value='PageUp'
$('from').onchange=()=>render()
const order=[0,...Array.from({length:13},(_,i)=>i+2),1,...keys.slice(16,31).map((_,i)=>16+i),...keys.slice(32,45).map((_,i)=>32+i),15,...keys.slice(45,58).map((_,i)=>45+i),31,...keys.slice(58).map((_,i)=>58+i)]
for(const count of [15,15,14,14,10]){
 const row=document.createElement('div');row.className='row'
 for(const i of order.splice(0,count)){
  const k=keys[i],b=document.createElement('button')
  b.className='key';b.style.setProperty('--w',widths[k]||1)
  if(widths[k]||mods.includes(k))b.dataset.wide=''
  b.disabled=mods.includes(k)&&!k.startsWith('Alt')
  b.onclick=()=>{if(k.startsWith('Alt')){$('mod').value=$('mod').value===k?'':k;render()}else select(k)}
  buttons.set(k,b);row.append(b)
 }
 $('board').append(row)
}
$('mod').onchange=()=>render()
function render(){
 $('cmd').value=format(rules)
 $('rules').replaceChildren()
 if(!rules.size)$('rules').textContent='还没有规则。点选键帽或使用预设。'
 const involved=new Set()
 for(const [a,b] of rules){
  a.split('+').forEach(k=>involved.add(k))
  const row=document.createElement('div'),del=document.createElement('button')
  row.className='rule';row.textContent=a+' → '+b
  del.className='link';del.textContent='移除';del.onclick=()=>{rules.delete(a);render()}
  row.append(del);$('rules').append(row)
 }
 for(const [k,b] of buttons){
  const actual=current.get(k)||k
  b.textContent=label[k]||k
  b.title=k+' · '+actual+(rules.has(k)?' → '+rules.get(k):'')
  b.classList.toggle('selected',k===$('from').value||k===$('mod').value)
  b.classList.toggle('planned',involved.has(k))
  b.classList.toggle('changed',actual!==k)
 }
 $('system').open=[...rules.keys()].some(k=>k.includes('+'))
 $('single').open=!!rules.size&&!$('system').open
}
function load(s){rules=parse(s);render()}
function merge(s){const next=new Map([...rules,...parse(s)]);load(format(next))}
bind('add',()=>merge([$('mod').value,$('from').value].filter(Boolean).join('+')+'='+$('to').value))
bind('nav',()=>merge('PgUp=Home,PgDn=End'))
bind('alt',()=>merge(example))
bind('clear',()=>load(''))
bind('load',()=>load($('cmd').value))
function url(){return location.href.split('#')[0]+'#map='+encodeURIComponent(format(rules))}
bind('copy',async()=>{await navigator.clipboard.writeText(url());say('方案链接已复制')})
bind('prompt',async()=>{await navigator.clipboard.writeText('阅读 https://awszyai.github.io/dk68/llms.txt ，按我的需求生成 DK68 方案链接。只改指定设备，区分左右 Alt。当前规则 '+(format(rules)||'空'));say('已复制，粘贴给 AI 并补充需求')})
function save(name,data){
 const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(new Blob([data]));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
bind('export',()=>save('dk68.txt',format(rules)))
bind('config',()=>save('dk68.conf',keymapper(rules,$('device').value.trim())))
bind('choose',()=>{if(!rules.size||[...rules.keys()].some(k=>k.includes('+')))throw Error('请先设置纯单键方案');$('file').click()})
$('file').onchange=async e=>{
 const f=e.target.files[0];e.target.value=''
 try{if(!f||f.size!==684720)throw Error('配置大小不匹配');save('pro.dct',patchProfile(new Uint8Array(await f.arrayBuffer()),rules));say('已生成副本，尚未应用到键盘')}catch(err){say(err.message)}
}
bind('read',async()=>{
 if(!navigator.hid)throw Error('请用桌面版 Chrome 或 Edge 通过 HTTPS 打开')
 $('read').disabled=true
 try{
  const devices=await navigator.hid.requestDevice({filters:[{vendorId:0x258a,productId:0x49,usagePage:0xff00}]})
  if(!devices.length)return
  current=await readBoard(devices)
  $('status').textContent='已读取 DK68 RGB · 只读快照 · 258A:0049'
  $('current').textContent='板载差异　'+([...current].filter(([a,b])=>a!==b).map(([a,b])=>a+' → '+b).join('　')||'无')
  render()
 }catch(e){$('status').textContent='读取失败 · '+e.message+'。请退出原驱动，确认有线连接后再试。'}finally{$('read').disabled=false}
})
$('test').onkeydown=e=>{
 if(e.code==='Tab')return
 e.preventDefault()
 const k=e.code.replace(/^(Key|Digit)/,'')
 if(k.startsWith('Alt'))held.add(k)
 const src=held.size===1?[...held][0]+'+'+k:k
 const out=rules.get(src)||rules.get(k)
 $('test').textContent=src+(out?' → '+out:' · 原样')
}
$('test').onkeyup=e=>held.delete(e.code)
$('test').onblur=()=>held.clear()
function route(){
 if(!location.hash.startsWith('#map='))return
 try{load(decodeURIComponent(location.hash.slice(5)))}catch(e){say(e.message)}
}
window.onhashchange=route
render();route()
window.dk68=Object.freeze({preview:s=>{load(s);return format(rules)},state:()=>({rules:format(rules),board:Object.fromEntries(current)})})

$('edit').hidden=!window.showDirectoryPicker
async function writeFile(handle,bytes){
 const writer=await handle.createWritable()
 try{await writer.write(bytes);await writer.close()}
 catch(e){await writer.abort().catch(()=>{});throw e}
}
async function readProfile(handle){
 const file=await handle.getFile()
 if(file.size!==684720)throw Error('文件大小与 DK68 RGB 不符')
 return new Uint8Array(await file.arrayBuffer())
}
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i])
bind('edit',async()=>{
 const plan=new Map(rules)
 if(!plan.size||[...plan.keys()].some(k=>k.includes('+')))throw Error('请选择纯单键方案')
 const dir=await window.showDirectoryPicker({mode:'readwrite'})
 if(dir.name.toUpperCase()!=='BY916')throw Error('请选择原驱动的 BY916 目录')
 const handle=await dir.getFileHandle('pro.dct')
 const before=await readProfile(handle),after=patchProfile(before,plan)
 if(same(before,after))return say('文件已包含相同映射，无需写入')
 if(!confirm('确认原驱动已完全退出？将备份并更新 BY916/pro.dct 的 Profile1。\n'+format(plan)))return
 $('edit').disabled=true
 let backup=''
 try{
  const name='pro-'+Date.now()+'-'+crypto.randomUUID()+'.bak'
  const bak=await dir.getFileHandle(name,{create:true})
  await writeFile(bak,before)
  if(!same(before,await readProfile(bak)))throw Error('备份校验失败')
  backup=name
  if(!same(before,await readProfile(handle)))throw Error('原文件已变化，停止写入')
  await writeFile(handle,after)
  if(!same(after,await readProfile(handle)))throw Error('文件复核失败，请检查备份')
  $('status').textContent='文件已更新，备份为 '+backup+'。请在原驱动 Profile1 点击应用，再重新读取键盘。'
  say('已保存到文件，仍需驱动应用')
 }catch(e){
  if(backup)$('status').textContent='保存未完成。已备份至 '+backup
  throw e
 }finally{$('edit').disabled=false}
})
