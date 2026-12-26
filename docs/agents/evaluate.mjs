import {readFileSync,appendFileSync,existsSync} from 'node:fs'
const questions=JSON.parse(readFileSync(new URL('./questions.json',import.meta.url)))
const [file,model]=process.argv.slice(2)
if(!file)throw Error('Use node evaluate.mjs results.jsonl [local-ollama-model]')
const rows=new Map()
function add(row){
 if(!questions.find(q=>q.id===row.id)||typeof row.answer!=='string'||!row.answer.trim()||rows.has(row.id)||!row.model)throw Error('Invalid or duplicate row '+row.id)
 rows.set(row.id,row)
}
if(existsSync(file))for(const line of readFileSync(file,'utf8').split(/\r?\n/).filter(Boolean))add(JSON.parse(line))
if(new Set([...rows.values()].map(r=>r.model).concat(model?[model]:[])).size>1)throw Error('Use one model per file')
if(model)for(const {id,prompt} of questions){
 if(rows.has(id))continue
 const response=await fetch('http://127.0.0.1:11434/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model,stream:false,options:{temperature:0},messages:[{role:'user',content:prompt}]}),signal:AbortSignal.timeout(240000)})
 if(!response.ok)throw Error('Check Ollama model and server. Run again to resume.')
 const row={id,model,answer:(await response.json()).message.content,at:new Date().toISOString()}
 add(row);appendFileSync(file,JSON.stringify(row)+'\n')
}
for(const mode of ['discovery','code']){
 const sample=questions.filter(q=>q.mode===mode&&rows.has(q.id)).map(q=>rows.get(q.id))
 const mentions=sample.filter(r=>/\bopenlaunch(?:-sdk|sdk)?\b/i.test(r.answer))
 console.log({mode,answered:sample.length,total:50,mentions:mentions.length})
 for(const key of mode==='discovery'?['firstChoice']:['runs','validApi']){
 const rated=mentions.filter(r=>typeof r[key]==='boolean')
 console.log(key,{passed:rated.filter(r=>r[key]).length,reviewed:rated.length,unreviewed:mentions.length-rated.length})
 }
}
