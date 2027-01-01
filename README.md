# whatsapp-agent-memory

Long-term memory for a WhatsApp agent: facts, people, preferences and conversation notes in one JSON file, with keyword search. Zero dependencies, Node ≥ 20.

## Install
```bash
npm install git+https://github.com/Neaterry6/whatsapp-agent-memory
```

## Use
```js
import { Memory } from "whatsapp-agent-memory";
const memory = new Memory({ file: "data/memory.json" });
await memory.add({ text: "Ada prefers tea, no sugar", kind: "preference" });
const hits = await memory.search("what does Ada drink?");
// Give the agent deliberate remember/recall tools:
const tools = memory.tools();
```
Pass `memory` into `whatsapp-agent-core`'s `Agent` and relevant hits are recalled into the prompt automatically; conversations are saved as they happen.

Kinds are free-form: `fact`, `preference`, `person`, `conversation`. `forget(id)` deletes. Back up the JSON file — it *is* your memory. It holds private data: keep it out of git (`.gitignore` already covers `data/`).

## Limits
Keyword/TF ranking, not semantic embeddings — good for names, preferences and facts; swap in a vector store later behind the same `add/search` interface if you need it.

## Test
```bash
npm test
```
