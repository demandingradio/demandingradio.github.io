const fs = require('fs');
module.exports = async () => (await WebAssembly.instantiate(fs.readFileSync(__dirname + '/../still.wasm'))).instance.exports;
