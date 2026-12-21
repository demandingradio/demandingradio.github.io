# The games car's console

- `heavenbreak.exe`: HEAVENBREAK, a fighting game written for the original PlayStation (MIPS R3000, 2 MB RAM,
  1 MB video memory, no floating point). It is built with PSn00bSDK; the source and tools live outside this site,
  in `C:/Users/oscil/heavenbreak-dev`.
- `ejs/`: EmulatorJS 4.2.3 (https://github.com/EmulatorJS/EmulatorJS, GPL-3.0), with its PlayStation core,
  pcsx_rearmed (https://github.com/libretro/pcsx_rearmed, GPL-2.0), kept here so the train needs nothing from
  elsewhere. `js/ps1.js` loads it the first time you come near the games car and copies its picture onto the TV.
