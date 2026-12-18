// Pin and verify every runtime file before serving it from AnfiSkin.
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
const hashes={
  "vision_wasm_nosimd_internal.wasm": "3821ea9b1f7fb8c549ef2a064ef5c85750bf375c545a49fd6eea0df44a95f1f4",
  "vision_wasm_internal.wasm": "f00ec4731faa23b3e714d00e88d4d10e2df5c0a427d3a2b4ae6e3526fdd14ef7",
  "face.task": "64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff",
  "vision_wasm_nosimd_internal.js": "927def7b465c51b86e4b3060f93646aca4e27121f4b8fc0483786e407ea9cf1f",
  "vision_bundle.mjs": "3252b10e0fd26c4095e4b6ee545c1c898120b3a3813388ecd4876abe6f1399a9",
  "vision_wasm_internal.js": "4a97e2520ba506c680ecd6ba6acfb146888afa0e2746d57f205352bc6ebb82eb"
}
const dir='public/mp'
await mkdir(dir,{recursive:true})
const hash=b=>createHash('sha256').update(b).digest('hex')
await Promise.all(Object.entries(hashes).map(async ([name,expected])=>{
 const path=dir+'/'+name
 try { if(hash(await readFile(path))===expected)return } catch {}
 const url=name==='face.task'?'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task':'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304/'+(name.startsWith('vision_wasm')?'wasm/':'')+name
 for(let i=0;i<3;i++)try{
  const response=await fetch(url,{signal:AbortSignal.timeout(45000)})
  if(!response.ok)throw Error(name+' HTTP '+response.status)
  const bytes=Buffer.from(await response.arrayBuffer())
  if(hash(bytes)!==expected)throw Error('Asset integrity check failed for '+name)
  await writeFile(path,bytes)
  return
 }catch(e){if(i===2)throw e}
}))
