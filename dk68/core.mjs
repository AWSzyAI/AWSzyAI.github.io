// Matrix order in the DK68 RGB profile, independent of the visual order.
export const keys='Escape Backquote 1 2 3 4 5 6 7 8 9 0 Minus Equal Backspace PageUp Tab Q W E R T Y U I O P BracketLeft BracketRight Backslash Delete PageDown CapsLock A S D F G H J K L Semicolon Quote Enter ShiftLeft Z X C V B N M Comma Period Slash ShiftRight ArrowUp ControlLeft MetaLeft AltLeft Space AltRight Fn ControlRight ArrowLeft ArrowDown ArrowRight'.split(' ')
export const slots=[0,85,7,13,19,25,31,37,43,49,55,61,67,73,79,87,2,8,14,20,26,32,38,44,50,56,62,68,74,80,86,88,3,9,15,21,27,33,39,45,51,57,63,69,81,4,10,16,22,28,34,40,46,52,58,64,70,76,5,11,17,35,53,59,65,71,77,89]
export const mods=keys.filter(k=>/^(Control|Alt|Shift|Meta|Fn)/.test(k))
export const vk={Escape:27,Backquote:192,Minus:189,Equal:187,Backspace:8,PageUp:33,Tab:9,BracketLeft:219,BracketRight:221,Backslash:220,Delete:46,PageDown:34,CapsLock:20,Semicolon:186,Quote:222,Enter:13,Comma:188,Period:190,Slash:191,Space:32,ArrowLeft:37,ArrowUp:38,ArrowRight:39,ArrowDown:40,Home:36,End:35,Insert:45}
for(const k of keys)if(k.length===1)vk[k]=k.charCodeAt(0)
for(let i=1;i<=12;i++)vk['F'+i]=111+i
export const usb='A B C D E F G H I J K L M N O P Q R S T U V W X Y Z 1 2 3 4 5 6 7 8 9 0 Enter Escape Backspace Tab Space Minus Equal BracketLeft BracketRight Backslash _ Semicolon Quote Backquote Comma Period Slash CapsLock F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 PrintScreen ScrollLock Pause Insert Home PageUp Delete End PageDown ArrowRight ArrowLeft ArrowDown ArrowUp'.split(' ')
export const example='LAlt+Left=Home,RAlt+Right=End'
const names=new Map([...keys,...Object.keys(vk)].map(k=>[k.toLowerCase(),k]))
for(const [k,v] of Object.entries({lalt:'AltLeft',ralt:'AltRight',left:'ArrowLeft',right:'ArrowRight',up:'ArrowUp',down:'ArrowDown',pgup:'PageUp',pgdn:'PageDown',esc:'Escape','左alt':'AltLeft','右alt':'AltRight','左':'ArrowLeft','右':'ArrowRight'}))names.set(k,v)
export function parse(text){
 if(typeof text!=='string'||text.length>2500)throw Error('指令过长')
 const result=new Map()
 for(const line of text.split(/[,，;；\n]/).filter(a=>a.trim())){
  const [src,dst,extra]=line.toLowerCase().replace(/\s/g,'').replace(/->|→/,'=').split('=')
  const parts=src.split('+').map(k=>names.get(k)), last=parts.at(-1), to=names.get(dst)
  if(extra!==undefined||!Object.hasOwn(vk,to)||!keys.includes(last)||mods.includes(last)||parts.length>2||(parts.length===2&&!['AltLeft','AltRight'].includes(parts[0])))throw Error('不支持这条规则 · '+line.slice(0,48))
  const from=parts.join('+')
  if(result.has(from))throw Error('重复的来源键 · '+from)
  result.set(from,to)
 }
 for(const k of result.keys())if(k.includes('+')&&result.has(k.split('+')[1]))throw Error('同一个键不能同时用作单键改写和组合输入')
 return result
}
export const format=m=>Array.from(m,([a,b])=>a+'='+b).join(',')
export function patchProfile(bytes,rules){
 if(bytes.length!==684720||!rules.size)throw Error('需要 DK68 RGB 的原始 pro.dct 和至少一条规则')
 const copy=new Uint8Array(bytes), view=new DataView(copy.buffer,copy.byteOffset,copy.length)
 for(let i=0;i<68;i++){
  const base=624+i*88
  if(view.getUint32(base+20,true)!==slots[i]||view.getUint32(base+76,true)!==[21,35,22,23,24,25,26,27,28,29,30,31,32,33,34,77,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,98,63,64,65,66,67,68,69,70,71,72,73,74,76,84,85,86,87,88,89,90,91,92,93,94,95,96,105,106,107,110,113,114,115,116,117,119][i])throw Error('Profile1 布局不符，已停止')
 }
 for(const [src,target] of rules){
  const n=keys.indexOf(src), b=624+88*n
  if(n<0||mods.includes(src)||!Object.hasOwn(vk,target))throw Error('原驱动只支持此处的单键规则，组合键请导出系统配置')
  if(![0,160].includes(copy[b])||copy[b+3]!==2||copy[b+28]||copy[b+30]||copy[b+31])throw Error(src+' 已有特殊功能，已停止')
  copy[b]=src===target?160:0
  copy[b+29]=vk[target]
 }
 return copy
}
export function decode(data){
 const b=new Uint8Array(data.buffer,data.byteOffset,data.byteLength)
 const p=b.length===1032&&b[0]===6?1:0
 if(b.length-p!==1031||b[p]!==132||b[p+1]!==212||b[p+3]!==132)throw Error('键位表格式不符')
 const row=i=>b.slice(p+7+4*i,p+11+4*i)
 for(const [i,t,u] of [[59,32,0],[87,2,29],[88,2,30],[17,6,226],[53,6,230],[71,2,18],[89,2,19],[76,2,16],[77,2,17]]){
  const a=row(i)
  if(a[0]!==t||a[3]!==u)throw Error('与 DK68 RGB 的矩阵不符')
 }
 const current=new Map()
 for(let i=0;i<68;i++){
  if(mods.includes(keys[i]))continue
  let r=row(slots[i])
  if(r[0]===2&&r[3]<48)r=row(132+r[3])
  const name=r[0]===0&&!r[1]&&!r[2]?usb[r[3]-4]:null
  current.set(keys[i],name||'特殊功能')
 }
 return current
}
export async function readBoard(devices){
 return withBoard(devices,async io=>decode(await io.read()))
}
export async function withBoard(devices,fn){
 const candidates=devices.filter(d=>d.vendorId===0x258a&&d.productId===0x49)
 const endpoint=(id,bits)=>{
  const matches=candidates.filter(d=>d.collections.some(c=>c.usagePage===0xff00&&c.featureReports.some(r=>r.reportId===id&&r.items.reduce((n,i)=>n+i.reportSize*i.reportCount,0)===bits)))
  if(matches.length!==1)throw Error('未找到唯一的 DK68 接口，请只连接一把并选中 Gaming Keyboard')
  return matches[0]
 }
 const cmd=endpoint(5,40), response=endpoint(6,8248)
 const list=[...new Set([cmd,response])]
 try{
  for(const d of list)if(!d.opened)await d.open()
  return await fn({
   async read(){
    await cmd.sendFeatureReport(5,Uint8Array.of(132,212,0,0,0))
    await new Promise(done=>setTimeout(done,160))
    const view=await response.receiveFeatureReport(6)
    decode(view)
    const bytes=new Uint8Array(view.buffer,view.byteOffset,view.byteLength)
    return bytes.length===1032?bytes.slice():Uint8Array.of(6,...bytes)
   },
   async write(frame){
    await response.sendFeatureReport(6,frame.slice(1))
   }
  })
 }finally{await Promise.allSettled(list.filter(d=>d.opened).map(d=>d.close()))}
}

export function keymapper(rules,id){
 if(!/^HID\\VID_258A&PID_0049&MI_(00|01&COL04)\\[0-9A-F&]+$/i.test(id)||!rules.size)throw Error('请提供这把有线 DK68 的完整 HID 设备实例路径')
 const exact=id.replaceAll('\\','\\\\')
 return ['# DK68 USB • Keymapper / Windows + Interception','[system="Windows" device-id=/^'+exact+'$/i]',...Array.from(rules,([src,to])=>{
  const [a,b]=src.split('+')
  return (b?a+'{'+b+'}':a)+' >> '+to
 })].join('\n')+'\n'
}
