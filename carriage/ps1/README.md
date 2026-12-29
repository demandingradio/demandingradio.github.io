# The games car's console

- `longway-3.7z`: Long way, a remake of the Game Boy RPG The Long Way Round as a PlayStation CD (a 7z of a cue sheet and
  its raw 2352-byte disc image, which EmulatorJS unpacks; the error-correction bytes are left empty, so it packs to about
  half the size). Every place in it is painted, and it reads them off the disc as you go. Built with
  PSn00bSDK and mkpsxiso in a separate project folder; a new file name for each release keeps caches honest.
- `gusto.zip`: GUSTO, a sailing kart racer for the PlayStation, the same kind of CD image, made with the same tools
  on Long way's engine in a separate project folder. Its card file (BASCUS-94998GUSTO, 3 blocks) holds the cups won,
  best times, a ghost for each course and the options.
- `broadside.zip`: BROADSIDE, cannon duels between two sailing boats, made from GUSTO in a separate project folder. It keeps
  nothing on the memory card.
- The memory card is shared by all the games and kept in this browser (localStorage `carriage-ps1-card1`).

- `heavenbreak-2.exe`: HEAVENBREAK, a fighting game written for the original PlayStation (MIPS R3000, 2 MB RAM,
  1 MB video memory, no floating point). It is built with PSn00bSDK; the source and tools live outside this site,
  in a separate project folder.
- `ejs/`: EmulatorJS 4.2.3 (https://github.com/EmulatorJS/EmulatorJS, GPL-3.0), with its PlayStation core,
  pcsx_rearmed (https://github.com/libretro/pcsx_rearmed, GPL-2.0), kept here so the train needs nothing from
  elsewhere. `js/ps1.js` loads it the first time you come near the games car and copies its picture onto the TV.
- `player.html`: the page it runs in, behind the train. Each disc gets a fresh one.

## Stage photographs

Each stage's backdrop is made from real photographs, shrunk to PlayStation size and 256 colours, as 1990s
fighters did it. Each floor is a design of its own laid over a Poly Haven texture (CC0: marble_tiles, dark_wooden_planks, large_sandstone_blocks_01,
cobblestone_large_01, mossy_cobblestone, sparse_grass). The photographs, all from Wikimedia Commons:

- Mount Olympus: "Temple of Zeus Olympian, Athens, Greece" by Jebulon (CC0); "Breaking Line" by Valiant Art (CC BY 3.0)
- The Longhall: "Reconstructed Viking hall interior at Lofotr, Norway" by Jon Olav Eikenes (CC BY 2.0)
- Temple of the Nile: "Luxor Temple, Luxor, Egypt" and "Luxor, Egypt, River Nile sunset" by Vyacheslav Argenberg (CC BY 4.0)
- The Ziggurat at Night: "Chogha Zanbil, Iran (46916337235)" by Carole Raddato (CC BY-SA 2.0), darkened for night
- Pyramid of the Plumed Serpent: "Building in Tikal 2023-04-02 02" by the Office of the President, Taiwan (CC BY 2.0);
  "Jungles of Tikal (Guatemala)" by Sasha India (CC BY 2.0)
- The Stones in the Mist: "Callanish Stones - 20180411085238" by Andrew Gray (CC BY-SA 4.0)

The pictures made from the two CC BY-SA photographs are shared under the same licence. Each file is on
commons.wikimedia.org under its title.
