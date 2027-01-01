// Simple durable memory: JSON file store, keyword/TF search. No database
// server, no embeddings key needed. Swap the store later if you outgrow it.
import fs from "node:fs/promises"; import path from "node:path"; import crypto from "node:crypto";
export class Memory {
  constructor({file="data/memory.json"}={}){ this.file=file; this.items=null; }
  async #load(){ if(this.items) return;
    try{ this.items=JSON.parse(await fs.readFile(this.file,"utf8")); }
    catch{ this.items=[]; } }
  async #save(){ await fs.mkdir(path.dirname(path.resolve(this.file)),{recursive:true});
    await fs.writeFile(this.file,JSON.stringify(this.items,null,2)); }
  async add({text,kind="fact",from=null,tags=[]}){
    await this.#load();
    const item={id:crypto.randomUUID(),text:String(text),kind,from,tags,at:new Date().toISOString()};
    this.items.push(item); await this.#save(); return item;
  }
  async search(query,{limit=5,kind=null}={}){
    await this.#load();
    const terms=tokenize(query); if(!terms.length) return [];
    return this.items.filter(i=>!kind||i.kind===kind)
      .map(i=>({item:i,score:score(i,terms)}))
      .filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,limit).map(x=>x.item);
  }
  async list({kind=null,limit=50}={}){ await this.#load();
    return this.items.filter(i=>!kind||i.kind===kind).slice(-limit).reverse(); }
  async forget(id){ await this.#load(); const n=this.items.length;
    this.items=this.items.filter(i=>i.id!==id); await this.#save(); return this.items.length<n; }
  // Tool definitions so the agent can remember/recall on purpose.
  tools(){ return [
    {name:"remember",description:"Save a fact/preference/person note to long-term memory",
     parameters:{type:"object",properties:{text:{type:"string"},kind:{type:"string"}},required:["text"]},
     run:async({text,kind="fact"},{from}={})=>({saved:(await this.add({text,kind,from})).id})},
    {name:"recall",description:"Search long-term memory",
     parameters:{type:"object",properties:{query:{type:"string"}},required:["query"]},
     run:async({query})=>({hits:(await this.search(query)).map(h=>({text:h.text,kind:h.kind,at:h.at}))})},
  ]; }
}
export function tokenize(s){ return String(s||"").toLowerCase().match(/[a-z0-9]{3,}/g)||[]; }
function score(item,terms){ const hay=tokenize(item.text+" "+(item.tags||[]).join(" "));
  const set=new Map(); for(const w of hay) set.set(w,(set.get(w)||0)+1);
  return terms.reduce((n,t)=>n+(set.get(t)||0),0); }
