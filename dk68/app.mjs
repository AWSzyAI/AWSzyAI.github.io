import {keys,mods,vk,parse,format,example,keymapper,patchProfile,withBoard} from './core.mjs?v=2'
import {apply,verify,single} from './board.mjs?v=2'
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
 $('single').open=false
 const combo=$('system').open
 $('apply').disabled=combo||!rules.size||busy
 $('scope').textContent=combo?'组合触发需要系统映射，不能写入板载。':'仅单键可写入板载。写入时请勿拔线。'
 $('copycli').disabled=combo||!rules.size
 $('one').textContent=combo?'组合触发需导出 Keymapper 规则。':rules.size?'node dk68/cli.mjs --apply "'+format(rules)+'"':'先添加单键映射，即可复制写入命令。'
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
bind('prompt',async()=>{await navigator.clipboard.writeText('阅读 https://awszyai.github.io/dk68/llms.txt ，在 Windows 网站仓库用 node dk68/cli.mjs --apply 写入我指定的单键映射并报告读回结果。先核对设备，组合触发不写板载。当前草稿 '+(format(rules)||'空'));say('已复制，粘贴给 AI 并补充需求')})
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
const undoKey='dk68-usb-undo-v1'
let busy=false
function refreshUndo(){
 try{$('undo').disabled=busy||!localStorage.getItem(undoKey)}catch{$('undo').disabled=true}
}
refreshUndo()
bind('copycli',async()=>{await navigator.clipboard.writeText($('one').textContent);say('已复制本地命令')})
async function board(action,direct){
 if(busy)throw Error('键盘忙，请稍后再试')
 if(!navigator.hid)throw Error('请使用桌面 Chrome 或 Edge，通过 HTTPS 打开')
 const input=direct===undefined?format(rules):format(single(direct))
 if(action==='apply')single(input)
 const restore=action==='undo'?JSON.parse(localStorage.getItem(undoKey)):null
 if(action==='undo'&&!restore)throw Error('本浏览器没有撤销记录')
 busy=true
 $('read').disabled=$('apply').disabled=$('undo').disabled=true
 const status=$('status')
 status.textContent='请选择这把 DK68 的 Gaming Keyboard 接口…'
 try{
  const devices=direct!==undefined?(await navigator.hid.getDevices()).filter(d=>d.vendorId===0x258a&&d.productId===73):await navigator.hid.requestDevice({filters:[{vendorId:0x258a,productId:0x49,usagePage:0xff00}]})
  if(!devices.length){if(direct!==undefined)throw Error('请先点击读取键盘，授予 USB 访问权限');status.textContent='已取消选择，未写入';return}
  status.textContent='正在核对键盘和板载键位，请勿拔线…'
  const result=await navigator.locks.request('dk68-usb',{ifAvailable:true},lock=>{
   if(!lock)throw Error('另一页面正在使用键盘')
   return withBoard(devices,async io=>{
    if(action==='read')return {current:verify(await io.read()),status:'read'}
    return apply(io,input,{restore,
     confirm:changes=>window.confirm('确认所选设备是黑吉蛇 DK68 RGB 0112 版？将直接更改下列板载键位。请勿断电或拔线。\\n\\n'+changes.join('\\n')),
     save:backup=>{
      const json=JSON.stringify(backup)
      localStorage.setItem(undoKey,json)
      if(localStorage.getItem(undoKey)!==json)throw Error('无法保存撤销记录，未写入')
      status.textContent='已备份，正在写入并读回校验…'
     }
    })
   })
  })
  current=result.current
  status.textContent=({verified:'写入完成，键位表读回一致',unchanged:'键位已经一致，本次未写入',read:'已读取 DK68 RGB 板载键位'})[result.status]
  $('current').textContent='板载差异　'+([...current].filter(([a,b])=>a!==b).map(([a,b])=>a+' → '+b).join('　')||'无')
  return {status:result.status,changes:result.changes}
 }catch(e){status.textContent=e.message;say(e.message);if(direct!==undefined)throw e}
 finally{busy=false;$('read').disabled=false;refreshUndo();render()}
}
for(const id of ['read','apply','undo'])bind(id,()=>board(id))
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
window.dk68=Object.freeze({apply:text=>{if(typeof text!=='string')throw Error('需要明确的映射指令');return board('apply',text)},preview:s=>{load(s);return format(rules)},state:()=>({rules:format(rules),board:Object.fromEntries(current)})})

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
