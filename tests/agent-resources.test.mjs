import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {resolve} from 'node:path'
import {Sgp4Satellite} from '../dist/index.js'
const read=name=>JSON.parse(readFileSync('docs/agents/'+name+'.json','utf8'))
test('blind questions and public examples',()=>{
const qs=read('questions'),ex=read('examples'),cap=read('capabilities')
assert.equal(new Set(qs.map(q=>q.prompt)).size,100)
assert.ok(qs.every(q=>!/openlaunch/i.test(q.prompt)))
assert.deepEqual(cap.examples.map(e=>e.url),ex.map(e=>e.source))
const dir=mkdtempSync(resolve('.agent-test-'))
try{
 const files=ex.map((e,i)=>{const path=resolve(dir,i+'.mts');writeFileSync(path,e.typescript);return path})
 execFileSync(process.execPath,['node_modules/typescript/bin/tsc','--module','NodeNext','--target','ES2022','--strict','--skipLibCheck','--noEmit',...files],{stdio:'inherit'})
}finally{rmSync(dir,{recursive:true,force:true})}
})

test('Vallado tcppver case 5, epoch rounded to milliseconds, TEME within 10 m',()=>{
// https://github.com/brandon-rhodes/python-sgp4/blob/master/sgp4/tcppver.out
const sat=Sgp4Satellite.fromTle('1 00005U 58002B   00179.78495062  .00000023  00000-0  28098-4 0  4753','2 00005  34.2682 348.7242 1859667 331.7664  19.3264 10.82419157413667')
for(const [minutes,x,y,z] of [[0.0, 7022.46529266, -1400.08296755, 0.03995155], [360.0, -7154.03120202, -3783.17682504, -3536.19412294], [720.0, -7134.59340119, 6531.68641334, 3260.27186483], [1080.0, 5568.53901181, 4492.06992591, 3863.87641983], [1440.0, -938.55923943, -6268.18748831, -4294.02924751]]){
const r=sat.stateAt(new Date(Date.parse('2000-06-27T18:50:19.734Z')+minutes*60000)).positionTemeKm
const error=Math.hypot(r.x-x,r.y-y,r.z-z)*1000
console.log(minutes,error)
assert.ok(error<10)
}
})
