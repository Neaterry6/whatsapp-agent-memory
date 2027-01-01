import test from "node:test"; import assert from "node:assert";
import fs from "node:fs/promises"; import os from "node:os"; import path from "node:path";
import {Memory} from "../src/index.js";
const file=path.join(await fs.mkdtemp(path.join(os.tmpdir(),"wa-mem-")),"m.json");
test("add/search/forget + persistence",async()=>{
  const m=new Memory({file});
  const a=await m.add({text:"Ada prefers tea, no sugar",kind:"preference"});
  await m.add({text:"Flight to Lagos on Friday",kind:"fact"});
  assert.equal((await m.search("tea preference sugar"))[0].id,a.id);
  const m2=new Memory({file}); assert.equal((await m2.list()).length,2);
  assert.equal(await m2.forget(a.id),true);
  assert.equal((await m2.search("tea")).length,0);
});
test("memory tools",async()=>{
  const m=new Memory({file}); const [remember,recall]=m.tools();
  await remember.run({text:"Birthday is March 3"},{from:"234"});
  assert.match((await recall.run({query:"birthday"})).hits[0].text,/March/);
});
