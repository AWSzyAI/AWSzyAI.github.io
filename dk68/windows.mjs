import {spawn} from 'node:child_process'
import {createInterface} from 'node:readline'
import {fileURLToPath} from 'node:url'
import {mkdirSync,writeFileSync,readFileSync,renameSync} from 'node:fs'
import {join} from 'node:path'
import {homedir} from 'node:os'
import {apply,single,verify} from './board.mjs'
export async function device(action,input){
 if(process.platform!=='win32')throw Error('Use WebHID in Chrome or Edge on this platform')
 if(action==='--apply')single(input)
 const folder=join(process.env.LOCALAPPDATA||homedir(),'DK68-Web')
 const latest=join(folder,'undo.json')
 const restore=action==='--undo'?JSON.parse(readFileSync(latest,'utf8')):null
 const proc=spawn('pwsh.exe',['-NoProfile','-NonInteractive','-File',fileURLToPath(new URL('./windows.ps1',import.meta.url))],{windowsHide:true,stdio:['pipe','pipe','pipe']})
 let errors=''
 proc.stderr.on('data',d=>errors+=d)
 proc.on('error',e=>errors+=e.message)
 proc.stdin.on('error',()=>{})
 const lines=createInterface({input:proc.stdout})[Symbol.asyncIterator]()
 async function ask(request){
  proc.stdin.write(request+'\n')
  const line=await lines.next()
  if(line.done)throw Error(errors.trim()||'DK68 disconnected')
  return line.value
 }
 const io={
  async read(){return new Uint8Array(Buffer.from(await ask('read'),'base64'))},
  async write(frame){if(await ask('write '+Buffer.from(frame).toString('base64'))!=='ok')throw Error('Write not acknowledged')}
 }
 try{
  const result=action==='--read'?{status:'read',current:verify(await io.read())}:await apply(io,input,{
   restore,confirm:()=>true,save:backup=>{
    mkdirSync(folder,{recursive:true})
    const file=join(folder,Date.now()+'-'+process.pid+'.json')
    writeFileSync(file,JSON.stringify(backup),{flag:'wx',flush:true})
    writeFileSync(file+'.tmp',readFileSync(file),{flag:'wx',flush:true})
    renameSync(file+'.tmp',latest)
   }
  })
  const {current,...summary}=result
  console.log(JSON.stringify({...summary,diff:Object.fromEntries([...current].filter(([a,b])=>a!==b))}))
 }finally{proc.stdin.end()}
}
