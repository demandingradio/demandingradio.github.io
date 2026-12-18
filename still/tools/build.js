// Assemble still.wat into still.wasm. wabt only translates text to binary; nothing is generated.
const fs = require('fs'), path = __dirname + '/../';
require('wabt')().then(w => {
  const src = fs.readFileSync(path + 'still.wat', 'utf8');
  const m = w.parseWat('still.wat', src);
  m.validate();
  const { buffer } = m.toBinary({});
  fs.writeFileSync(path + 'still.wasm', Buffer.from(buffer));
  console.log('still.wasm', buffer.length, 'bytes');
}).catch(e => { console.error(String(e.message || e).slice(0, 3000)); process.exit(1); });
