Films for the cinema in Carriage's picture car
==============================================

The list and the posters are in this folder. The films themselves are big, so they have a space of their own on GitHub:
the repository carriage-films, which is at /carriage-films/ on the website.

To add one:

1. Put the video in the carriage-films repository. It should be an .mp4 (H.264 picture, AAC sound) or a .webm, 720 lines high is plenty, and under 100 MB,
   because the website won't take a bigger file. This makes one from almost anything:

     ffmpeg -i "your film.mkv" -vf "scale=-2:720" -c:v libx264 -crf 26 -preset slow -pix_fmt yuv420p -c:a aac -b:a 96k -ac 2 -movflags +faststart "my-film.mp4"

   If it comes out over 100 MB, raise the 26 (28, 30) or lower the 720 (540).

2. Add a line for it to films.json, with a comma after the one before:

     { "file": "/carriage-films/my-film.mp4", "title": "My Film", "by": "who made it", "year": "1931", "length": "70 minutes", "note": "a few words for its poster", "poster": "my-film.jpg" }

   Only "file" and "title" are needed. "poster" is a picture in this folder (carriage/films); without it the poster's just the words.

The first six on the list have their posters in the corridor. All of them are on the rack in the booth.
Anything in either place is on the internet for anyone to take, so only films that are yours, or free for anyone to use.
Others can still be watched aboard: choose "One of your own" from the rack, and it plays from your own computer.
