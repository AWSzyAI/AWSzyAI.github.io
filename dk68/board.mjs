import {keys,slots,decode,parse,format,vk,usb} from './core.mjs?v=2'

// DK68 RGB rev 0112. Paired physical records reference their normal action
// at 132 + index. Never write the paired record or its Fn half at 180 + index.
const records=[147,85,164,165,166,167,168,169,170,171,172,173,174,175,163,161,156,176,152,177,178,132,133,134,157,158,159,140,141,137,160,162,3,154,153,21,27,179,39,45,51,57,63,69,81,-1,10,16,22,28,34,40,46,52,58,64,-1,148,-1,-1,-1,35,-1,-1,-1,150,149,151]
const equal=(a,b)=>a.length===b.length&&a.every((v,i)=>b[i]===v)
const delay=ms=>new Promise(done=>setTimeout(done,ms))
const hash=async data=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),v=>v.toString(16).padStart(2,'0')).join('')
export function verify(b){
 const result=decode(b)
 if(!equal(b.slice(0,8),[6,132,212,0,132,0,0,0]))throw Error('不支持的键盘版本')
 for(let i=0;i<records.length;i++){
  const r=records[i],o=8+slots[i]*4
  if(r<0)continue
  if(r>=132?!equal(b.slice(o,o+4),[2,0,0,r-132]):r!==slots[i]||b[o]===2)
   throw Error('键位矩阵不一致，拒绝写入')
 }
 return result
}
export function single(input){
 const plan=parse(input)
 if(!plan.size||[...plan.keys()].some(k=>k.includes('+')))throw Error('板载仅支持单键来源。Alt 组合触发需要系统映射，未写入。')
 return plan
}
export async function prepare(b,input){
 const rules=single(input), current=verify(b), after=new Uint8Array(b)
 const undo=new Map(), changes=[]
 for(const [k,to] of rules){
  const record=records[keys.indexOf(k)],old=current.get(k),offset=11+4*record
  if(!(record>=0)||!Object.hasOwn(vk,old)||usb.indexOf(to)<0||b[offset-3]||b[offset-2]||b[offset-1])throw Error(k+' 包含不支持的特殊功能，拒绝覆盖')
  if(old===to)continue
  undo.set(k,old);changes.push(k+' · '+old+' → '+to)
  after[offset]=usb.indexOf(to)+4
 }
 const backup={version:1,undo:format(undo),expected:await hash(after),original:await hash(b)}
 return {after,backup,changes}
}
export async function apply(io,input,{save,confirm,restore}){
 const before=await io.read()
 const {changes,after,backup}=await prepare(before,restore?restore.undo:input)
 if(restore&&(restore.version!==1||restore.expected!==backup.original||restore.original!==backup.expected))throw Error('键位与上次写入不一致，已停止撤销')
 if(!changes.length)return {status:'unchanged',current:verify(before),changes}
 if(!await confirm(changes))throw Error('已取消，未写入')
 await delay(120)
 if(!equal(before,await io.read()))throw Error('读回不稳定或配置已变化，未写入')
 await save(backup)
 const frame=after.slice()
 frame.set([6,4,212,0,64,0,0,0])
 await delay(120)
 try{
  await io.write(frame)
  await delay(450)
  const result=await io.read()
  if(!equal(result,after))throw Error('键位表未完整匹配')
  return {status:'verified',current:verify(result),changes}
 }catch(e){throw Error('未能确认写入，勿重复提交。请重新读取核对。'+e.message)}
}
