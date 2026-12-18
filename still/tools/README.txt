still.wat is the game: hand-written WebAssembly text. JavaScript (js/) only draws, plays sound and passes on input.

build.js  assembles still.wat into still.wasm (needs: npm i wabt). wabt only turns text into binary.
figs.js   for every figure, asks the game's own hint where to bow (and rest a finger), bows there
          in simulation, and checks the sand forms that figure.
follow.js a player who only does what the plate's words say (aim higher/lower, bow at a corner or
          mid-side, use the marks when another voice is louder). Starting from 330 Hz they must
          make all 25 figures.
