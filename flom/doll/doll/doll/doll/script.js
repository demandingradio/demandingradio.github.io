import { crack as deeper } from './doll/language.js';

const SCRIPTURE = String.raw`
(define (by-id id) (send document "getElementById" id))
(define (every selector) (send Array "from" (send document "querySelectorAll" selector)))
(define (one selector) (send document "querySelector" selector))
(define (make tag) (send document "createElement" tag))
(define (class-of el) (get el "classList"))

(define (recall key fallback)
  (attempt
    (lambda ()
      (let ((value (send JSON "parse" (send (get window "localStorage") "getItem" key))))
        (if (same value nil) fallback value)))
    (lambda () fallback)))

(define (engrave key value)
  (attempt
    (lambda () (send (get window "localStorage") "setItem" key (send JSON "stringify" value)))
    (lambda () nil)))

(define (paint-cosmos)
  (let ((canvas (make "canvas")))
    (put! canvas "width" 200)
    (put! canvas "height" 200)
    (let ((brush (send canvas "getContext" "2d"))
          (hues (list "#fff" "#fff" "#aaf" "#ff8")))
      (each (span 0 90)
        (lambda (i)
          (put! brush "fillStyle" (nth hues (% i 4)))
          (let ((size (if (= (% i 13) 0) 2 1)))
            (send brush "fillRect" (float* (send Math "random") 200) (float* (send Math "random") 200) size size))))
      (put! (get (get document "body") "style") "backgroundImage" (str "url(" (send canvas "toDataURL") ")")))))

(define (route)
  (let ((wanted (send (get location "hash") "slice" 1)))
    (let ((target (by-id wanted)))
      (let ((room (if (and target (send (class-of target) "contains" "page")) wanted "home")))
        (each (every ".page")
          (lambda (page) (send (class-of page) "toggle" "on" (same (get page "id") room))))
        (each (every ".nav a.btn")
          (lambda (link) (send (class-of link) "toggle" "on" (same (get link "hash") (str "#" room)))))))))

(define (guard-the-gate)
  (define seen false)
  (attempt
    (lambda () (set! seen (truthy (send (get window "sessionStorage") "getItem" "dbz_in"))))
    (lambda () nil))
  (when (or seen (get location "hash")) (put! (by-id "splash") "className" "gone"))
  (on (by-id "enter") "onclick"
    (lambda ()
      (put! (by-id "splash") "className" "gone")
      (attempt
        (lambda () (send (get window "sessionStorage") "setItem" "dbz_in" "1"))
        (lambda () nil)))))

(define (odometer n)
  (define (pad s) (if (< (get s "length") 7) (pad (str "0" s)) s))
  (put! (by-id "counter") "innerHTML"
    (join (map (send (pad (str n)) "split" "") (lambda (d) (str "<span>" d "</span>"))) "")))

(define visits (+ (recall "dbz_visits" 9000) 1))

(define (hang-gallery)
  (define base "https://thumb.wikimedia.org/wikipedia/commons/thumb/")
  (define pictures
    (list
      (list "b/b9/Dragon_Balls_pack.JPG" "All seven Dragon Balls!!" "Dragon_Balls_pack.JPG" "Ravave" "by-sa/4.0")
      (list "d/d5/Mural_de_Dragon_Ball_Z_en_una_calle_de_Aguascalientes_08.jpg" "Mural in Aguascalientes, Mexico" "Mural_de_Dragon_Ball_Z_en_una_calle_de_Aguascalientes_08.jpg" "Luisalvaz" "by-sa/4.0")
      (list "1/17/Mural_de_Dragon_Ball_Z_en_una_calle_de_Aguascalientes_13.jpg" "Same wall, MORE awesome" "Mural_de_Dragon_Ball_Z_en_una_calle_de_Aguascalientes_13.jpg" "Luisalvaz" "by-sa/4.0")
      (list "a/ae/Mural_de_Dragon_Ball_en_La_Victoria%2C_Lima_%286%29.jpg" "Street art in Lima, Peru" "Mural_de_Dragon_Ball_en_La_Victoria,_Lima_(6).jpg" "Mayimbú" "by-sa/4.0")
      (list "0/0f/Mural_de_Dragon_Ball_en_La_Victoria%2C_Lima_%2814%29.jpg" "Lima again. I want this wall" "Mural_de_Dragon_Ball_en_La_Victoria,_Lima_(14).jpg" "Mayimbú" "by-sa/4.0")
      (list "5/5d/Mural_de_Dragon_Ball_en_La_Victoria%2C_Lima_%2823%29.jpg" "The whole gang" "Mural_de_Dragon_Ball_en_La_Victoria,_Lima_(23).jpg" "Mayimbú" "by-sa/4.0")
      (list "5/5f/Anime_Expo_2018_-_Goku_%26_Vegeta_cosplays.jpg" "EPIC cosplay" "Anime_Expo_2018_-_Goku_%26_Vegeta_cosplays.jpg" "William Tung" "by-sa/2.0")))
  (put! (by-id "pics") "innerHTML"
    (join
      (map pictures
        (lambda (p)
          (let ((file (send (send (nth p 0) "split" "/") "pop"))
                (page (str "https://commons.wikimedia.org/wiki/File:" (nth p 2))))
            (str "<figure><a href=\"" page "\" target=\"_blank\" rel=\"noopener\"><img loading=\"lazy\" alt=\"" (nth p 1) "\" src=\"" base (nth p 0) "/500px-" file "\"></a>"
                 "<figcaption><b>" (nth p 1) "</b><br>Photo: " (nth p 3) ", <a href=\"https://creativecommons.org/licenses/" (nth p 4) "/\" target=\"_blank\" rel=\"noopener\">CC " (send (send (nth p 4) "replace" "/" " ") "toUpperCase") "</a></figcaption></figure>"))))
      "")))

(define synth nil)
(define metronome nil)
(define beat 0)

(define (awaken)
  (unless synth
    (let ((Engine (or (get window "AudioContext") (get window "webkitAudioContext"))))
      (when Engine (set! synth (construct Engine)))))
  (when synth (send synth "resume"))
  synth)

(define (chirp freq length wave volume)
  (when (awaken)
    (let ((osc (send synth "createOscillator"))
          (amp (send synth "createGain"))
          (until (float+ (get synth "currentTime") (or length 0.14))))
      (put! osc "type" (or wave "square"))
      (put! (get osc "frequency") "value" freq)
      (send (get amp "gain") "setValueAtTime" (or volume 0.05) (get synth "currentTime"))
      (send (get amp "gain") "exponentialRampToValueAtTime" 0.0001 until)
      (send osc "connect" amp)
      (send amp "connect" (get synth "destination"))
      (send osc "start")
      (send osc "stop" until))))

(define found (recall "dbz_balls" (list)))
(define STARS (list "★" "★★" "★★★" "★★★★" "★★★★★" "★★★★★★" "★★★★★★★"))

(define (engrave-face el n)
  (put! el "innerHTML" (str "<i>" (nth STARS (- n 1)) "</i>"))
  (put! el "title" (str n "-star ball")))

(define (missing? n) (< (send found "indexOf" n) 0))
(define (ball-number el) (send window "Number" (get (get el "dataset") "ball")))

(define (survey-orbs)
  (put! (by-id "tray") "innerHTML" "")
  (each (span 1 8)
    (lambda (n)
      (let ((orb (make "span")))
        (put! orb "className" (str "ball" (if (missing? n) " missing" "")))
        (engrave-face orb n)
        (send (by-id "tray") "appendChild" orb))))
  (each (every ".hidden-ball")
    (lambda (el) (put! (get el "style") "visibility" (if (missing? (ball-number el)) "visible" "hidden"))))
  (put! (get (by-id "dragon") "style") "display" (if (= (get found "length") 7) "block" "none")))

(define (scatter-orbs)
  (each (every ".hidden-ball")
    (lambda (el)
      (engrave-face el (ball-number el))
      (send el "setAttribute" "role" "button")
      (put! el "tabIndex" 0)
      (define (claim)
        (let ((n (ball-number el)))
          (when (missing? n) (send found "push" n))
          (engrave "dbz_balls" found)
          (chirp (+ 660 (* n 60)))
          (survey-orbs)
          (when (= (get found "length") 7) (send (by-id "dragon") "scrollIntoView"))))
      (on el "onclick" claim)
      (on el "onkeydown" (lambda (e) (when (same (get e "key") "Enter") (claim)))))))

(define (gild flag) (send (class-of (get document "body")) (if flag "add" "remove") "ssj"))
(define (proclaim words) (put! (by-id "wishOut") "textContent" words))

(define (heed-wishes)
  (each (every "[data-wish]")
    (lambda (button)
      (on button "onclick"
        (lambda ()
          (let ((wish (get (get button "dataset") "wish")))
            (when (same wish "ssj")
              (gild true)
              (engrave "dbz_ssj" true)
              (proclaim "YOUR WISH HAS BEEN GRANTED. HAAAAAAA!!!"))
            (when (same wish "visitors")
              (odometer (+ 1000000 visits))
              (proclaim "YOUR WISH HAS BEEN GRANTED. Check the counter ;)"))
            (when (same wish "reset")
              (set! found (list))
              (engrave "dbz_balls" found)
              (engrave "dbz_ssj" false)
              (gild false)
              (proclaim "")
              (survey-orbs))))))))

(define (soul-hash name i h)
  (if (< i (get name "length"))
    (soul-hash name (+ i 1) (% (+ (* h 31) (send (send name "toLowerCase") "charCodeAt" i)) 100003))
    h))

(define (calibrate-scouter)
  (define (reveal words) (put! (by-id "scanOut") "textContent" words))
  (define (scan)
    (let ((name (send (get (by-id "scanName") "value") "trim")))
      (if (not name)
        (reveal "NO TARGET")
        (let ((level (+ (% (soul-hash name 0 0) 12000) 5)))
          (reveal "SCANNING...")
          (send window "setTimeout"
            (lambda ()
              (put! (by-id "scanOut") "innerHTML"
                (str "POWER LEVEL: " (send level "toLocaleString") (if (< 9000 level) "<br><span class=\"blink\" style=\"color:#f33\">IT'S OVER 9000!!!!</span>" "")))
              (chirp (if (< 9000 level) 1200 500)))
            900)))))
  (on (by-id "scan") "onclick" scan)
  (on (by-id "scanName") "onkeydown" (lambda (e) (when (same (get e "key") "Enter") (scan)))))

(define (convene-quiz)
  (define RESULTS
    (dict
      "goku" "U R <b>GOKU</b>!! Cheerful, always hungry, loves a challenge."
      "vegeta" "U R <b>VEGETA</b>!! Proud, competitive and secretly a softie."
      "piccolo" "U R <b>PICCOLO</b>!! Quiet, wise and the best babysitter."
      "krillin" "U R <b>KRILLIN</b>!! Loyal, brave and a really good friend."))
  (on (by-id "quizForm") "onsubmit"
    (lambda (e)
      (send e "preventDefault")
      (let ((picks (map (list "q1" "q2" "q3")
                     (lambda (q)
                       (let ((el (one (str "input[name=" q "]:checked"))))
                         (and el (get el "value")))))))
        (put! (get (by-id "quizOut") "style") "display" "block")
        (put! (by-id "quizOut") "innerHTML"
          (if (< (send picks "indexOf" nil) 0)
            (get RESULTS (if (same (nth picks 1) (nth picks 2)) (nth picks 1) (nth picks 0)))
            "Answer all 3 first!!"))))))

(define (open-guestbook)
  (define SEED
    (list
      (dict "n" "xX_VegetaRulz_Xx" "m" "cool site but VEGETA is stronger than Gohan. fight me" "d" "03/10/2002")
      (dict "n" "kamehame_kate" "m" "luv ur page!!! can u add a MIDI of the theme?? ^_^" "d" "28/09/2002")
      (dict "n" "Mum" "m" "Very nice sweetheart. Please get off the internet, I need the phone." "d" "15/09/2002")))
  (define (leaf)
    (put! (by-id "gbList") "innerHTML" "")
    (each (send (recall "dbz_book" (list)) "concat" SEED)
      (lambda (entry)
        (let ((card (make "div")) (head (make "b")) (body (make "div")))
          (put! card "className" "box")
          (put! head "textContent" (str (get entry "n") " wrote on " (get entry "d") ":"))
          (put! body "textContent" (get entry "m"))
          (send card "appendChild" head)
          (send card "appendChild" body)
          (send (by-id "gbList") "appendChild" card)))))
  (on (by-id "gbSign") "onclick"
    (lambda ()
      (let ((name (send (get (by-id "gbName") "value") "trim"))
            (message (send (get (by-id "gbMsg") "value") "trim")))
        (if (or (not name) (not message))
          (send window "alert" "U need a name AND a message!!")
          (let ((mine (recall "dbz_book" (list))))
            (send mine "unshift" (dict "n" name "m" message "d" (send (construct Date) "toLocaleDateString" "en-AU")))
            (engrave "dbz_book" (send mine "slice" 0 30))
            (put! (by-id "gbMsg") "value" "")
            (leaf))))))
  (leaf))

(define (tune-midi)
  (define LEAD (list 0 7 12 10 7 10 12 15 14 12 10 7 8 10 7 3 5 12 17 15 12 15 17 19 20 19 17 15 14 15 14 10))
  (define BASS (list 0 -4 -2 -5))
  (define (hertz n) (float* 220 (send Math "pow" 2 (float/ n 12))))
  (define button (by-id "music"))
  (on button "onclick"
    (lambda ()
      (if metronome
        (do
          (send window "clearInterval" metronome)
          (set! metronome nil)
          (put! button "textContent" "♫ Play MIDI"))
        (do
          (awaken)
          (put! button "textContent" "■ Stop MIDI")
          (set! metronome
            (send window "setInterval"
              (lambda ()
                (chirp (hertz (+ (nth LEAD (% beat (get LEAD "length"))) 12)) 0.15 "square" 0.035)
                (when (= (% beat 2) 0)
                  (chirp (hertz (- (nth BASS (% (send Math "floor" (float/ beat 8)) 4)) 12)) 0.2 "triangle" 0.12))
                (set! beat (+ beat 1)))
              150)))))))

(define (sprinkle)
  (define last 0)
  (send document "addEventListener" "mousemove"
    (lambda (e)
      (unless (or (get (send window "matchMedia" "(prefers-reduced-motion: reduce)") "matches")
                  (float< (float- (send Date "now") last) 60))
        (set! last (send Date "now"))
        (let ((spark (make "span")))
          (put! spark "className" "spark")
          (put! spark "textContent" "✦")
          (put! (get spark "style") "left" (str (float+ (get e "clientX") 8) "px"))
          (put! (get spark "style") "top" (str (float+ (get e "clientY") 8) "px"))
          (put! (get spark "style") "color" (nth (list "#ff0" "#f90" "#0ff" "#fff") (send Math "floor" (float* (send Math "random") 4))))
          (send (get document "body") "appendChild" spark)
          (send window "setTimeout" (lambda () (send spark "remove")) 700))))))

(paint-cosmos)
(send window "addEventListener" "hashchange" route)
(route)
(guard-the-gate)
(engrave "dbz_visits" visits)
(odometer visits)
(hang-gallery)
(scatter-orbs)
(heed-wishes)
(when (recall "dbz_ssj" false) (gild true))
(survey-orbs)
(calibrate-scouter)
(convene-quiz)
(open-guestbook)
(tune-midi)
(sprinkle)
`;

export const crack = () => {
  const inner = deeper();
  const prophesy = (intrinsics) => inner.evaluate(SCRIPTURE, intrinsics);
  return Object.assign(Object.create(inner), { prophesy });
};
