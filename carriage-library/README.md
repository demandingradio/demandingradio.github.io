# The Carriage Library

The books on the shelves of the library car in *Carriage* (mondayjeffrey.com/carriage/): 600 works in 618 volumes.

- `catalogue.json` lists every work: title, authors, translators, year, genres, word count, and its volumes, each with its file, words, pages and spine thickness in millimetres.
- `books/<id>.bin` holds one volume each. It's a plain-text format, brotli-compressed (the files are named .bin so no server re-encodes them). The game decodes them in the browser and sets the pages.

`books/robin.bin` is *Robin* by Hollis Wrenfield, a short novel. It is not one of the 600 and is not in the public domain.

The other texts are from [Standard Ebooks](https://standardebooks.org), whose editions are dedicated to the public domain (CC0). Every author and translator here died in 1955 or earlier, so each work is in the public domain in Australia as well as the United States.
