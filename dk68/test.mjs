import assert from 'node:assert/strict'
import {parse,example,keymapper,format,patchProfile,slots,keys,decode,readBoard} from './core.mjs'
const m=parse(example)
assert.equal(format(m),'AltLeft+ArrowLeft=Home,AltRight+ArrowRight=End')
assert.equal(keys.length,68)
for (const s of ['Fn=A','Alt+Left=Home','LAlt+Left=Home,Left=A','A=B,A=C','Q=foo','Z=Enter=','A+B=X'])assert.throws(()=>parse(s))
assert.throws(()=>keymapper(m,''))
const conf=keymapper(m,'HID\\VID_258A&PID_0049&MI_00\\A&1&0&0000')
assert.ok(conf.includes('AltLeft{ArrowLeft} >> Home')&&conf.includes('AltRight{ArrowRight} >> End')&&conf.includes('device-id=/^HID\\\\'))
const d=new Uint8Array(684720)
slots.forEach((slot,i)=>{d[624+i*88]=160;d[644+i*88]=slot;d[627+i*88]=2;d[700+i*88]=[21,35,22,23,24,25,26,27,28,29,30,31,32,33,34,77,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,98,63,64,65,66,67,68,69,70,71,72,73,74,76,84,85,86,87,88,89,90,91,92,93,94,95,96,105,106,107,110,113,114,115,116,117,119][i]})
const copy=patchProfile(d,parse('PgUp=Home,PgDn=End'))
assert.deepEqual([...d.keys()].filter(i=>d[i]!==copy[i]),[1944,1973,3352,3381])
assert.equal(copy[1973],36);assert.equal(copy[3381],35)
assert.throws(()=>patchProfile(d,m))
d[644]=15;assert.throws(()=>patchProfile(d,parse('Q=X')))
const b=new Uint8Array(1032)
b.set([6,132,212,0,132])
for(const [slot,type,v] of [[59,32,0],[87,2,29],[88,2,30],[17,6,226],[53,6,230],[71,2,18],[89,2,19],[76,2,16],[77,2,17],[161,0,74],[162,0,77]])b.set([type,0,0,v],8+slot*4)
const endpoint=(reportId,reportCount)=>({vendorId:0x258a,productId:73,collections:[{usagePage:65280,featureReports:[{reportId,items:[{reportSize:8,reportCount}]}]}],async open(){this.opened=true},async close(){this.opened=false}})
const tx=endpoint(5,5),rx=endpoint(6,1031)
tx.sendFeatureReport=async(id,data)=>assert.deepEqual([id,...data],[5,132,212,0,0,0])
rx.receiveFeatureReport=async id=>{assert.equal(id,6);return new DataView(b.buffer)}
assert.equal((await readBoard([tx,rx])).get('PageUp'),'Home')
assert.equal(decode(b.subarray(1)).get('PageDown'),'End')
assert.ok(!tx.opened&&!rx.opened)
await assert.rejects(readBoard([tx,rx,rx]))
b[8+59*4]=0;assert.throws(()=>decode(b))
console.log('DK68 checks passed')

import {apply,verify} from './board.mjs'
import {withBoard} from './core.mjs'
const indices=[147,85,164,165,166,167,168,169,170,171,172,173,174,175,163,161,156,176,152,177,178,132,133,134,157,158,159,140,141,137,160,162,3,154,153,21,27,179,39,45,51,57,63,69,81,-1,10,16,22,28,34,40,46,52,58,64,-1,148,-1,-1,-1,35,-1,-1,-1,150,149,151]
b[8+59*4]=32
indices.forEach((r,i)=>{if(r>=132)b.set([2,0,0,r-132],8+4*slots[i])})
b[11+4*161]=75
b[11+4*162]=78
const original=b.slice()
let snapshot,writes=0
const opts={save:record=>{snapshot=record},confirm:()=>true}
rx.sendFeatureReport=async(id,data)=>{
 assert.ok(snapshot)
 assert.equal(id,6)
 assert.equal(data.length,1031)
 assert.deepEqual([...data.slice(0,7)],[4,212,0,64,0,0,0])
 writes++
 b.set(data.slice(7),8)
}
const run=(input,options=opts)=>withBoard([tx,rx],io=>apply(io,input,options))
assert.equal((await run('PgUp=Home,PgDn=End')).status,'verified')
assert.deepEqual([...b.keys()].filter(i=>b[i]!==original[i]),[655,659])
assert.equal((await run('PgUp=Home')).status,'unchanged')
await assert.rejects(run(example))
await assert.rejects(run('PgUp=End',{...opts,confirm:()=>false}))
assert.equal(writes,1)
assert.equal((await run('',{...opts,restore:snapshot})).status,'verified')
assert.deepEqual(original,b)
assert.equal(writes,2)
const fake={read:async()=>b.slice(),write:async()=>{}}
await assert.rejects(apply(fake,'PgUp=Home',opts),/未能确认/)
let reads=0
await assert.rejects(apply({...fake,read:async()=>++reads===1?b:new Uint8Array(1032)},'PgUp=Home',opts),/未写入/)
b[8+slots[15]*4+3]=31
assert.throws(()=>verify(b))
console.log('Write / undo / stale data / mismatch / cancellation checks passed')
