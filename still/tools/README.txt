still.wat is the game: hand-written WebAssembly text. JavaScript (js/) only draws, plays sound and passes on input.

build.js  assembles still.wat into still.wasm (needs: npm i wabt). wabt only turns text into binary.
figs.js   for every figure, asks the game's own hint where to bow (and rest a finger), bows there
          in simulation, and checks the sand forms that figure.
