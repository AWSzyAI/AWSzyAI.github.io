import {parse,format,keymapper,patchProfile} from './core.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
try{
 const [s,action,input,out]=process.argv.slice(2)
 if(['--apply','--read','--undo'].includes(s)){
  if(process.argv.length!==(s==='--apply'?4:3))throw Error('Usage: --apply "PgUp=Home,PgDn=End" | --read | --undo')
  const {device}=await import('./windows.mjs')
  await device(s,action)
 }else{
 const rules=parse(s)
 if(!rules.size)throw Error('Expected mappings')
 if(!action)console.log('https://awszyai.github.io/dk68/#map='+encodeURIComponent(format(rules)))
 else if(action==='--device')process.stdout.write(keymapper(rules,input))
 else if(action==='--profile'&&out)writeFileSync(out,patchProfile(new Uint8Array(readFileSync(input)),rules),{flag:'wx'})
 else throw Error('See llms.txt')
 }
}catch(e){console.error(e.message);process.exitCode=1}
