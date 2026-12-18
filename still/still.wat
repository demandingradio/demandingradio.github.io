;; Still: a brass plate, bowed, with sand on it.
;;
;; Everything that decides what happens is here, written by hand in WebAssembly text.
;; The JavaScript beside it only draws, plays sound and passes on the mouse.
;;
;; The plate is a free square of brass, 15 cm, 2 mm thick (half-width 1 in the units below).
;; Its shapes of vibration are found the way Ritz did in 1909: build every shape out of
;; products of free-free beam functions u_a(x) u_b(y), work out the bending energy of each
;; pair, and solve the eigenproblem. Square symmetry splits it into classes by parity
;; (even/odd in x, even/odd in y), so each is a 25x25 symmetric problem solved by Jacobi
;; rotations. No table of answers is used: the beam roots, the integrals, the frequencies
;; and the shapes are all computed at start-up.
;;
;; Bowing at an edge point drives every mode in proportion to its shape there. A fingertip
;; resting on the plate damps whatever moves under it, which couples the modes, so the
;; steady response is a small complex linear solve. Sand hops wherever the plate's
;; acceleration beats gravity and lies still where it doesn't: that is the whole figure.
;;
;; WebAssembly has no sin, cos or exp, so they're written here too.

(module
  (memory (export "mem") 96)

  ;; ---- where things live in memory (bytes) ----
  (global $OK   i32 (i32.const 0))        ;; beam roots k_p          f64[10]
  (global $OCF  i32 (i32.const 128))      ;; 1/cos k or 1/sin k      f64[10]
  (global $OHF  i32 (i32.const 256))      ;; 1/cosh k or 1/sinh k    f64[10]
  (global $ONRM i32 (i32.const 384))      ;; normalisation           f64[10]
  (global $OA   i32 (i32.const 512))      ;; int u_p'' u_q''         f64[10x10]
  (global $OB   i32 (i32.const 1408))     ;; int u_p' u_q'
  (global $OC   i32 (i32.const 2304))     ;; int u_p'' u_q
  (global $OG   i32 (i32.const 3200))     ;; int u_p u_q (should be identity)
  (global $OKM  i32 (i32.const 4096))     ;; class stiffness         f64[25x25]
  (global $OV   i32 (i32.const 10240))    ;; eigenvectors            f64[25x25]
  (global $OMOM i32 (i32.const 16384))    ;; mode omega              f64[64]
  (global $OMCL i32 (i32.const 16896))    ;; mode class              i32[64]
  (global $OMFA i32 (i32.const 17152))    ;; mode family             i32[64]
  (global $OMCO i32 (i32.const 17408))    ;; mode coefficients       f64[64][25]
  (global $OFRP i32 (i32.const 32768))    ;; family -> rep mode      i32[64]
  (global $OFTW i32 (i32.const 33024))    ;; family -> twin mode/-1  i32[64]
  (global $OFOM i32 (i32.const 33280))    ;; family omega            f64[64]
  (global $OQR  i32 (i32.const 34816))    ;; response, real          f64[64]
  (global $OQI  i32 (i32.const 35328))    ;; response, imaginary     f64[64]
  (global $OPB  i32 (i32.const 35840))    ;; mode shape at the bow   f64[64]
  (global $OPF0 i32 (i32.const 36352))    ;; ... at fingertip 0
  (global $OPF1 i32 (i32.const 36864))    ;; ... at fingertip 1
  (global $OZ   i32 (i32.const 40960))    ;; linear system           f64[128x129]
  (global $OUG  i32 (i32.const 196608))   ;; beam functions on grid  f64[10x128]
  (global $OT   i32 (i32.const 262144))   ;; quadrature tables       f64[3][10][2001]
  (global $OWR  i32 (i32.const 786432))   ;; plate field, real       f32[128x128]
  (global $OWI  i32 (i32.const 851968))   ;; plate field, imaginary
  (global $OAB  i32 (i32.const 917504))   ;; acceleration / g at full bow
  (global $OWA  i32 (i32.const 983040))   ;; |field|
  (global $OGX  i32 (i32.const 1048576))  ;; grain x                 f32[16384]
  (global $OGY  i32 (i32.const 1114112))  ;; grain y
  (global $OGL  i32 (i32.const 1179648))  ;; grain height in the air, 0..1  f32[16384]
  (global $OMF  i32 (i32.const 1310720))  ;; mode fields             f32[64][128x128]

  (global $NQ i32 (i32.const 2000))       ;; Simpson intervals across the plate
  (global $PI f64 (f64.const 3.141592653589793))

  ;; ---- state ----
  (global $nu      (mut f64) (f64.const 0.33))   ;; brass
  (global $nModes  (mut i32) (i32.const 0))
  (global $nFam    (mut i32) (i32.const 0))
  (global $hzPer   (mut f64) (f64.const 0))
  (global $om      (mut f64) (f64.const 4))      ;; the frequency the plate is actually singing at
  (global $omDial  (mut f64) (f64.const 4))      ;; where the player is aiming
  (global $capt    (mut i32) (i32.const -1))     ;; the mode the bow has locked onto, or -1
  (global $capW    (mut f64) (f64.const 0.035))  ;; how far (as a fraction of pitch) a bow can be pulled
  (global $bx      (mut f64) (f64.const 1))
  (global $by      (mut f64) (f64.const 0))
  (global $f0x (mut f64) (f64.const 0)) (global $f0y (mut f64) (f64.const 0)) (global $f0on (mut i32) (i32.const 0))
  (global $f1x (mut f64) (f64.const 0)) (global $f1y (mut f64) (f64.const 0)) (global $f1on (mut i32) (i32.const 0))
  (global $zeta    (mut f64) (f64.const 0.0015))  ;; modal damping ratio
  (global $cf      (mut f64) (f64.const 150))   ;; how much a fingertip damps
  (global $g0      (mut f64) (f64.const 0.09))   ;; drive strength -> acceleration in g
  (global $hopLen  (mut f64) (f64.const 0.022))
  (global $env     (mut f64) (f64.const 0))      ;; how far the bowing has built up, 0..1
  (global $maxW    (mut f64) (f64.const 0))
  (global $domFam  (mut i32) (i32.const -1))
  (global $share   (mut f64) (f64.const 0))
  (global $foundT  (mut f64) (f64.const 0))
  (global $nodeFrac (mut f64) (f64.const 0))
  (global $status  (mut i32) (i32.const 0))
  (global $probe   (mut i32) (i32.const 0))
  (global $target  (mut i32) (i32.const -1)) ;; the figure the player is trying to make  ;; set while hints try things out: skip the field  ;; 0 quiet, 1 forming, 2 twins mixed, 3 voices mixed, 4 scratching
  (global $seed    (mut i32) (i32.const 0x2545F491))
  (global $nGrains (mut i32) (i32.const 0))
  (global $hbx (mut f64) (f64.const 0)) (global $hby (mut f64) (f64.const 0))
  (global $hfx (mut f64) (f64.const 0)) (global $hfy (mut f64) (f64.const 0))
  (global $hfUse (mut i32) (i32.const 0))

  ;; ---- small helpers ----
  (func $ix (param $base i32) (param $i i32) (result i32)
    (i32.add (local.get $base) (i32.shl (local.get $i) (i32.const 3))))
  (func $ixf (param $base i32) (param $i i32) (result i32)
    (i32.add (local.get $base) (i32.shl (local.get $i) (i32.const 2))))
  (func $get (param $base i32) (param $i i32) (result f64)
    (f64.load (call $ix (local.get $base) (local.get $i))))
  (func $set (param $base i32) (param $i i32) (param $v f64)
    (f64.store (call $ix (local.get $base) (local.get $i)) (local.get $v)))
  (func $geti (param $base i32) (param $i i32) (result i32)
    (i32.load (call $ixf (local.get $base) (local.get $i))))
  (func $seti (param $base i32) (param $i i32) (param $v i32)
    (i32.store (call $ixf (local.get $base) (local.get $i)) (local.get $v)))
  (func $getf (param $base i32) (param $i i32) (result f64)
    (f64.promote_f32 (f32.load (call $ixf (local.get $base) (local.get $i)))))
  (func $setf (param $base i32) (param $i i32) (param $v f64)
    (f32.store (call $ixf (local.get $base) (local.get $i)) (f32.demote_f64 (local.get $v))))

  ;; ---- the maths WebAssembly doesn't have ----

  ;; e^x: split off whole powers of two, Taylor series for the rest, then put the powers back
  ;; by writing the exponent bits directly.
  (func $exp (export "exp") (param $x f64) (result f64)
    (local $n f64) (local $r f64) (local $p f64) (local $k f64)
    (if (f64.gt (local.get $x) (f64.const 700)) (then (return (f64.const 1e300))))
    (if (f64.lt (local.get $x) (f64.const -700)) (then (return (f64.const 0))))
    (local.set $n (f64.nearest (f64.mul (local.get $x) (f64.const 1.4426950408889634))))
    (local.set $r (f64.sub (local.get $x) (f64.mul (local.get $n) (f64.const 0.6931471805599453))))
    (local.set $r (f64.sub (local.get $r) (f64.mul (local.get $n) (f64.const 2.3190468138462996e-17))))
    (local.set $p (f64.const 1))
    (local.set $k (f64.const 14))
    (block $done (loop $more
      (local.set $p (f64.add (f64.const 1) (f64.div (f64.mul (local.get $r) (local.get $p)) (local.get $k))))
      (local.set $k (f64.sub (local.get $k) (f64.const 1)))
      (br_if $more (f64.ge (local.get $k) (f64.const 1)))))
    (f64.mul (local.get $p)
      (f64.reinterpret_i64 (i64.shl (i64.add (i64.trunc_f64_s (local.get $n)) (i64.const 1023)) (i64.const 52)))))

  ;; bring an angle into [-pi, pi]
  (func $wrap (param $x f64) (result f64)
    (f64.sub (local.get $x)
      (f64.mul (f64.nearest (f64.div (local.get $x) (f64.const 6.283185307179586))) (f64.const 6.283185307179586))))

  ;; sin by Taylor series in nested (Horner) form, enough terms for full precision on [-pi, pi]
  (func $sin (export "sin") (param $x f64) (result f64)
    (local $x2 f64) (local $s f64) (local $k f64)
    (local.set $x (call $wrap (local.get $x)))
    (local.set $x2 (f64.mul (local.get $x) (local.get $x)))
    (local.set $s (f64.const 1))
    (local.set $k (f64.const 15))
    (block $done (loop $more
      (local.set $s (f64.sub (f64.const 1)
        (f64.div (f64.mul (local.get $x2) (local.get $s))
                 (f64.mul (f64.mul (f64.const 2) (local.get $k)) (f64.add (f64.mul (f64.const 2) (local.get $k)) (f64.const 1))))))
      (local.set $k (f64.sub (local.get $k) (f64.const 1)))
      (br_if $more (f64.ge (local.get $k) (f64.const 1)))))
    (f64.mul (local.get $x) (local.get $s)))

  (func $cos (export "cos") (param $x f64) (result f64)
    (local $x2 f64) (local $s f64) (local $k f64)
    (local.set $x (call $wrap (local.get $x)))
    (local.set $x2 (f64.mul (local.get $x) (local.get $x)))
    (local.set $s (f64.const 1))
    (local.set $k (f64.const 15))
    (block $done (loop $more
      (local.set $s (f64.sub (f64.const 1)
        (f64.div (f64.mul (local.get $x2) (local.get $s))
                 (f64.mul (f64.sub (f64.mul (f64.const 2) (local.get $k)) (f64.const 1)) (f64.mul (f64.const 2) (local.get $k))))))
      (local.set $k (f64.sub (local.get $k) (f64.const 1)))
      (br_if $more (f64.ge (local.get $k) (f64.const 1)))))
    (local.get $s))

  (func $cosh (param $x f64) (result f64) (local $e f64)
    (local.set $e (call $exp (local.get $x)))
    (f64.mul (f64.const 0.5) (f64.add (local.get $e) (f64.div (f64.const 1) (local.get $e)))))
  (func $sinh (param $x f64) (result f64) (local $e f64)
    (local.set $e (call $exp (local.get $x)))
    (f64.mul (f64.const 0.5) (f64.sub (local.get $e) (f64.div (f64.const 1) (local.get $e)))))
  (func $tanh (param $x f64) (result f64)
    (f64.div (call $sinh (local.get $x)) (call $cosh (local.get $x))))

  ;; random numbers: xorshift
  (func $rnd (result f64) (local $s i32)
    (local.set $s (global.get $seed))
    (local.set $s (i32.xor (local.get $s) (i32.shl (local.get $s) (i32.const 13))))
    (local.set $s (i32.xor (local.get $s) (i32.shr_u (local.get $s) (i32.const 17))))
    (local.set $s (i32.xor (local.get $s) (i32.shl (local.get $s) (i32.const 5))))
    (global.set $seed (local.get $s))
    (f64.div (f64.convert_i32_u (i32.shr_u (local.get $s) (i32.const 8))) (f64.const 16777216)))

  ;; ---- free-free beams ----
  ;; On [-1, 1] a free beam bends as  cos(kx)/cos k + cosh(kx)/cosh k  (even, tan k = -tanh k)
  ;; or  sin(kx)/sin k + sinh(kx)/sinh k  (odd, tan k = tanh k).  Both have zero bending moment
  ;; and zero shear at the ends. Index p: 0 = still (1), 1 = tilt (x), then even/odd alternate.

  (func $root (param $k f64) (param $odd i32) (result f64)
    (local $i i32) (local $s f64) (local $c f64) (local $t f64) (local $f f64) (local $df f64)
    (block $done (loop $more
      (local.set $s (call $sin (local.get $k)))
      (local.set $c (call $cos (local.get $k)))
      (local.set $t (call $tanh (local.get $k)))
      (if (local.get $odd)
        (then
          (local.set $f (f64.sub (local.get $s) (f64.mul (local.get $c) (local.get $t))))
          (local.set $df (f64.sub (f64.add (local.get $c) (f64.mul (local.get $s) (local.get $t)))
                                  (f64.mul (local.get $c) (f64.sub (f64.const 1) (f64.mul (local.get $t) (local.get $t)))))))
        (else
          (local.set $f (f64.add (local.get $s) (f64.mul (local.get $c) (local.get $t))))
          (local.set $df (f64.add (f64.sub (local.get $c) (f64.mul (local.get $s) (local.get $t)))
                                  (f64.mul (local.get $c) (f64.sub (f64.const 1) (f64.mul (local.get $t) (local.get $t))))))))
      (local.set $k (f64.sub (local.get $k) (f64.div (local.get $f) (local.get $df))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br_if $more (i32.lt_s (local.get $i) (i32.const 40)))))
    (local.get $k))

  ;; the d-th derivative of beam p at x, before normalising
  (func $beamraw (param $p i32) (param $x f64) (param $d i32) (result f64)
    (local $k f64) (local $kx f64) (local $e f64) (local $ch f64) (local $sh f64)
    (local $c0 f64) (local $h0 f64) (local $sn f64) (local $cs f64)
    (if (i32.eqz (local.get $p)) (then (return (select (f64.const 1) (f64.const 0) (i32.eqz (local.get $d))))))
    (if (i32.eq (local.get $p) (i32.const 1)) (then
      (if (i32.eqz (local.get $d)) (then (return (local.get $x))))
      (return (select (f64.const 1) (f64.const 0) (i32.eq (local.get $d) (i32.const 1))))))
    (local.set $k (call $get (global.get $OK) (local.get $p)))
    (local.set $c0 (call $get (global.get $OCF) (local.get $p)))
    (local.set $h0 (call $get (global.get $OHF) (local.get $p)))
    (local.set $kx (f64.mul (local.get $k) (local.get $x)))
    (local.set $e (call $exp (local.get $kx)))
    (local.set $ch (f64.mul (f64.const 0.5) (f64.add (local.get $e) (f64.div (f64.const 1) (local.get $e)))))
    (local.set $sh (f64.mul (f64.const 0.5) (f64.sub (local.get $e) (f64.div (f64.const 1) (local.get $e)))))
    (local.set $sn (call $sin (local.get $kx)))
    (local.set $cs (call $cos (local.get $kx)))
    (if (i32.eqz (i32.and (local.get $p) (i32.const 1)))
      (then
        (if (i32.eqz (local.get $d)) (then
          (return (f64.add (f64.mul (local.get $cs) (local.get $c0)) (f64.mul (local.get $ch) (local.get $h0))))))
        (if (i32.eq (local.get $d) (i32.const 1)) (then
          (return (f64.mul (local.get $k)
            (f64.add (f64.neg (f64.mul (local.get $sn) (local.get $c0))) (f64.mul (local.get $sh) (local.get $h0)))))))
        (return (f64.mul (f64.mul (local.get $k) (local.get $k))
          (f64.add (f64.neg (f64.mul (local.get $cs) (local.get $c0))) (f64.mul (local.get $ch) (local.get $h0)))))))
    (if (i32.eqz (local.get $d)) (then
      (return (f64.add (f64.mul (local.get $sn) (local.get $c0)) (f64.mul (local.get $sh) (local.get $h0))))))
    (if (i32.eq (local.get $d) (i32.const 1)) (then
      (return (f64.mul (local.get $k)
        (f64.add (f64.mul (local.get $cs) (local.get $c0)) (f64.mul (local.get $ch) (local.get $h0)))))))
    (f64.mul (f64.mul (local.get $k) (local.get $k))
      (f64.add (f64.neg (f64.mul (local.get $sn) (local.get $c0))) (f64.mul (local.get $sh) (local.get $h0)))))

  (func $beam (param $p i32) (param $x f64) (param $d i32) (result f64)
    (f64.mul (call $beamraw (local.get $p) (local.get $x) (local.get $d))
             (call $get (global.get $ONRM) (local.get $p))))

  ;; quadrature table index: T[d][p][i]
  (func $tix (param $d i32) (param $p i32) (param $i i32) (result i32)
    (call $ix (global.get $OT)
      (i32.add (i32.mul (i32.add (i32.mul (local.get $d) (i32.const 10)) (local.get $p)) (i32.const 2001)) (local.get $i))))

  ;; Simpson's weight for point i
  (func $sw (param $i i32) (result f64) (local $w f64)
    (local.set $w (f64.const 2))
    (if (i32.and (local.get $i) (i32.const 1)) (then (local.set $w (f64.const 4))))
    (if (i32.or (i32.eqz (local.get $i)) (i32.eq (local.get $i) (global.get $NQ))) (then (local.set $w (f64.const 1))))
    (f64.mul (local.get $w) (f64.div (f64.div (f64.const 2) (f64.convert_i32_s (global.get $NQ))) (f64.const 3))))

  ;; integral over [-1, 1] of table row (d1,p) times row (d2,q)
  (func $integ (param $d1 i32) (param $p i32) (param $d2 i32) (param $q i32) (result f64)
    (local $i i32) (local $s f64)
    (block $done (loop $more
      (br_if $done (i32.gt_s (local.get $i) (global.get $NQ)))
      (local.set $s (f64.add (local.get $s)
        (f64.mul (call $sw (local.get $i))
          (f64.mul (f64.load (call $tix (local.get $d1) (local.get $p) (local.get $i)))
                   (f64.load (call $tix (local.get $d2) (local.get $q) (local.get $i)))))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $more)))
    (local.get $s))

  ;; ---- Jacobi rotations: diagonalise KM (n x n), eigenvectors into V ----
  (func $jacobi (param $n i32)
    (local $sweep i32) (local $p i32) (local $q i32) (local $k i32)
    (local $apq f64) (local $app f64) (local $aqq f64) (local $th f64) (local $t f64) (local $c f64) (local $s f64)
    (local $a1 f64) (local $a2 f64) (local $off f64) (local $diag f64)
    ;; V = identity
    (local.set $p (i32.const 0))
    (block $d0 (loop $l0
      (br_if $d0 (i32.ge_s (local.get $p) (i32.mul (local.get $n) (local.get $n))))
      (call $set (global.get $OV) (local.get $p) (f64.const 0))
      (local.set $p (i32.add (local.get $p) (i32.const 1))) (br $l0)))
    (local.set $p (i32.const 0))
    (block $d1 (loop $l1
      (br_if $d1 (i32.ge_s (local.get $p) (local.get $n)))
      (call $set (global.get $OV) (i32.add (i32.mul (local.get $p) (local.get $n)) (local.get $p)) (f64.const 1))
      (local.set $p (i32.add (local.get $p) (i32.const 1))) (br $l1)))
    (block $converged (loop $sweeps
      ;; how much is left off the diagonal?
      (local.set $off (f64.const 0)) (local.set $diag (f64.const 0))
      (local.set $p (i32.const 0))
      (block $e1 (loop $m1
        (br_if $e1 (i32.ge_s (local.get $p) (local.get $n)))
        (local.set $q (i32.const 0))
        (block $e2 (loop $m2
          (br_if $e2 (i32.ge_s (local.get $q) (local.get $n)))
          (local.set $a1 (call $get (global.get $OKM) (i32.add (i32.mul (local.get $p) (local.get $n)) (local.get $q))))
          (if (i32.eq (local.get $p) (local.get $q))
            (then (local.set $diag (f64.add (local.get $diag) (f64.mul (local.get $a1) (local.get $a1)))))
            (else (local.set $off (f64.add (local.get $off) (f64.mul (local.get $a1) (local.get $a1))))))
          (local.set $q (i32.add (local.get $q) (i32.const 1))) (br $m2)))
        (local.set $p (i32.add (local.get $p) (i32.const 1))) (br $m1)))
      (br_if $converged (f64.le (local.get $off) (f64.mul (local.get $diag) (f64.const 1e-26))))
      (br_if $converged (i32.ge_s (local.get $sweep) (i32.const 60)))
      (local.set $sweep (i32.add (local.get $sweep) (i32.const 1)))
      (local.set $p (i32.const 0))
      (block $ep (loop $mp
        (br_if $ep (i32.ge_s (local.get $p) (local.get $n)))
        (local.set $q (i32.add (local.get $p) (i32.const 1)))
        (block $eq (loop $mq
          (br_if $eq (i32.ge_s (local.get $q) (local.get $n)))
          (local.set $apq (call $get (global.get $OKM) (i32.add (i32.mul (local.get $p) (local.get $n)) (local.get $q))))
          (if (f64.gt (f64.abs (local.get $apq)) (f64.const 1e-300)) (then
            (local.set $app (call $get (global.get $OKM) (i32.add (i32.mul (local.get $p) (local.get $n)) (local.get $p))))
            (local.set $aqq (call $get (global.get $OKM) (i32.add (i32.mul (local.get $q) (local.get $n)) (local.get $q))))
            (local.set $th (f64.div (f64.sub (local.get $aqq) (local.get $app)) (f64.mul (f64.const 2) (local.get $apq))))
            (local.set $t (f64.div (f64.copysign (f64.const 1) (local.get $th))
              (f64.add (f64.abs (local.get $th)) (f64.sqrt (f64.add (f64.mul (local.get $th) (local.get $th)) (f64.const 1))))))
            (local.set $c (f64.div (f64.const 1) (f64.sqrt (f64.add (f64.mul (local.get $t) (local.get $t)) (f64.const 1)))))
            (local.set $s (f64.mul (local.get $t) (local.get $c)))
            ;; columns p, q of KM and V
            (local.set $k (i32.const 0))
            (block $ek (loop $mk
              (br_if $ek (i32.ge_s (local.get $k) (local.get $n)))
              (local.set $a1 (call $get (global.get $OKM) (i32.add (i32.mul (local.get $k) (local.get $n)) (local.get $p))))
              (local.set $a2 (call $get (global.get $OKM) (i32.add (i32.mul (local.get $k) (local.get $n)) (local.get $q))))
              (call $set (global.get $OKM) (i32.add (i32.mul (local.get $k) (local.get $n)) (local.get $p))
                (f64.sub (f64.mul (local.get $c) (local.get $a1)) (f64.mul (local.get $s) (local.get $a2))))
              (call $set (global.get $OKM) (i32.add (i32.mul (local.get $k) (local.get $n)) (local.get $q))
                (f64.add (f64.mul (local.get $s) (local.get $a1)) (f64.mul (local.get $c) (local.get $a2))))
              (local.set $a1 (call $get (global.get $OV) (i32.add (i32.mul (local.get $k) (local.get $n)) (local.get $p))))
              (local.set $a2 (call $get (global.get $OV) (i32.add (i32.mul (local.get $k) (local.get $n)) (local.get $q))))
              (call $set (global.get $OV) (i32.add (i32.mul (local.get $k) (local.get $n)) (local.get $p))
                (f64.sub (f64.mul (local.get $c) (local.get $a1)) (f64.mul (local.get $s) (local.get $a2))))
              (call $set (global.get $OV) (i32.add (i32.mul (local.get $k) (local.get $n)) (local.get $q))
                (f64.add (f64.mul (local.get $s) (local.get $a1)) (f64.mul (local.get $c) (local.get $a2))))
              (local.set $k (i32.add (local.get $k) (i32.const 1))) (br $mk)))
            ;; rows p, q of KM
            (local.set $k (i32.const 0))
            (block $er (loop $mr
              (br_if $er (i32.ge_s (local.get $k) (local.get $n)))
              (local.set $a1 (call $get (global.get $OKM) (i32.add (i32.mul (local.get $p) (local.get $n)) (local.get $k))))
              (local.set $a2 (call $get (global.get $OKM) (i32.add (i32.mul (local.get $q) (local.get $n)) (local.get $k))))
              (call $set (global.get $OKM) (i32.add (i32.mul (local.get $p) (local.get $n)) (local.get $k))
                (f64.sub (f64.mul (local.get $c) (local.get $a1)) (f64.mul (local.get $s) (local.get $a2))))
              (call $set (global.get $OKM) (i32.add (i32.mul (local.get $q) (local.get $n)) (local.get $k))
                (f64.add (f64.mul (local.get $s) (local.get $a1)) (f64.mul (local.get $c) (local.get $a2))))
              (local.set $k (i32.add (local.get $k) (i32.const 1))) (br $mr)))))
          (local.set $q (i32.add (local.get $q) (i32.const 1))) (br $mq)))
        (local.set $p (i32.add (local.get $p) (i32.const 1))) (br $mp)))
      (br $sweeps))))

  ;; one symmetry class: px, py = parity of x and y (0 even, 1 odd)
  (func $class (param $px i32) (param $py i32) (param $cls i32) (param $omax f64)
    (local $r i32) (local $c i32) (local $a i32) (local $b i32) (local $cc i32) (local $d i32)
    (local $v f64) (local $i i32) (local $j i32) (local $e f64) (local $rank i32) (local $m i32)
    (local.set $r (i32.const 0))
    (block $er (loop $mr
      (br_if $er (i32.ge_s (local.get $r) (i32.const 25)))
      (local.set $a (i32.add (local.get $px) (i32.mul (i32.const 2) (i32.div_s (local.get $r) (i32.const 5)))))
      (local.set $b (i32.add (local.get $py) (i32.mul (i32.const 2) (i32.rem_s (local.get $r) (i32.const 5)))))
      (local.set $c (i32.const 0))
      (block $ec (loop $mc
        (br_if $ec (i32.ge_s (local.get $c) (i32.const 25)))
        (local.set $cc (i32.add (local.get $px) (i32.mul (i32.const 2) (i32.div_s (local.get $c) (i32.const 5)))))
        (local.set $d (i32.add (local.get $py) (i32.mul (i32.const 2) (i32.rem_s (local.get $c) (i32.const 5)))))
        ;; bending energy of the pair: w_xx^2 + w_yy^2 + 2 nu w_xx w_yy + 2 (1 - nu) w_xy^2
        (local.set $v (f64.add
          (f64.add
            (f64.mul (call $get (global.get $OA) (i32.add (i32.mul (local.get $a) (i32.const 10)) (local.get $cc)))
                     (call $get (global.get $OG) (i32.add (i32.mul (local.get $b) (i32.const 10)) (local.get $d))))
            (f64.mul (call $get (global.get $OG) (i32.add (i32.mul (local.get $a) (i32.const 10)) (local.get $cc)))
                     (call $get (global.get $OA) (i32.add (i32.mul (local.get $b) (i32.const 10)) (local.get $d)))))
          (f64.add
            (f64.mul (global.get $nu)
              (f64.add
                (f64.mul (call $get (global.get $OC) (i32.add (i32.mul (local.get $a) (i32.const 10)) (local.get $cc)))
                         (call $get (global.get $OC) (i32.add (i32.mul (local.get $d) (i32.const 10)) (local.get $b))))
                (f64.mul (call $get (global.get $OC) (i32.add (i32.mul (local.get $cc) (i32.const 10)) (local.get $a)))
                         (call $get (global.get $OC) (i32.add (i32.mul (local.get $b) (i32.const 10)) (local.get $d))))))
            (f64.mul (f64.mul (f64.const 2) (f64.sub (f64.const 1) (global.get $nu)))
              (f64.mul (call $get (global.get $OB) (i32.add (i32.mul (local.get $a) (i32.const 10)) (local.get $cc)))
                       (call $get (global.get $OB) (i32.add (i32.mul (local.get $b) (i32.const 10)) (local.get $d))))))))
        (call $set (global.get $OKM) (i32.add (i32.mul (local.get $r) (i32.const 25)) (local.get $c)) (local.get $v))
        (local.set $c (i32.add (local.get $c) (i32.const 1))) (br $mc)))
      (local.set $r (i32.add (local.get $r) (i32.const 1))) (br $mr)))
    (call $jacobi (i32.const 25))
    ;; keep the lower half of each class (the Ritz answers are accurate there), skip rigid motion
    (local.set $i (i32.const 0))
    (block $ei (loop $mi
      (br_if $ei (i32.ge_s (local.get $i) (i32.const 25)))
      (local.set $e (call $get (global.get $OKM) (i32.add (i32.mul (local.get $i) (i32.const 25)) (local.get $i))))
      (local.set $rank (i32.const 0))
      (local.set $j (i32.const 0))
      (block $ej (loop $mj
        (br_if $ej (i32.ge_s (local.get $j) (i32.const 25)))
        (local.set $v (call $get (global.get $OKM) (i32.add (i32.mul (local.get $j) (i32.const 25)) (local.get $j))))
        (if (i32.and (f64.gt (local.get $v) (f64.const 1e-6)) (f64.lt (local.get $v) (local.get $e)))
          (then (local.set $rank (i32.add (local.get $rank) (i32.const 1)))))
        (local.set $j (i32.add (local.get $j) (i32.const 1))) (br $mj)))
      (if (i32.and (i32.and (f64.gt (local.get $e) (f64.const 1e-6)) (f64.lt (f64.sqrt (local.get $e)) (local.get $omax)))
                   (i32.and (i32.lt_s (local.get $rank) (i32.const 12)) (i32.lt_s (global.get $nModes) (i32.const 62))))
        (then
          (call $addmode (local.get $i) (f64.sqrt (local.get $e)) (local.get $cls))
          (if (i32.eq (local.get $cls) (i32.const 2))
            (then (call $addmode (local.get $i) (f64.sqrt (local.get $e)) (i32.const 3))))))
      (local.set $i (i32.add (local.get $i) (i32.const 1))) (br $mi))))

  (func $addmode (param $col i32) (param $w f64) (param $cls i32)
    (local $m i32) (local $r i32)
    (local.set $m (global.get $nModes))
    (call $set (global.get $OMOM) (local.get $m) (local.get $w))
    (call $seti (global.get $OMCL) (local.get $m) (local.get $cls))
    (block $e (loop $l
      (br_if $e (i32.ge_s (local.get $r) (i32.const 25)))
      (call $set (global.get $OMCO) (i32.add (i32.mul (local.get $m) (i32.const 25)) (local.get $r))
        (call $get (global.get $OV) (i32.add (i32.mul (local.get $r) (i32.const 25)) (local.get $col))))
      (local.set $r (i32.add (local.get $r) (i32.const 1))) (br $l)))
    (global.set $nModes (i32.add (local.get $m) (i32.const 1))))

  ;; parity of a mode's x and y parts, and whether its axes are swapped
  (func $px (param $m i32) (result i32) (local $c i32)
    (local.set $c (call $geti (global.get $OMCL) (local.get $m)))
    (select (i32.const 1) (i32.const 0) (i32.eq (local.get $c) (i32.const 1))))
  (func $py (param $m i32) (result i32) (local $c i32)
    (local.set $c (call $geti (global.get $OMCL) (local.get $m)))
    (select (i32.const 0) (i32.const 1) (i32.eqz (local.get $c))))
  (func $swapped (param $m i32) (result i32)
    (i32.eq (call $geti (global.get $OMCL) (local.get $m)) (i32.const 3)))

  ;; a mode's height at a point
  (func $phi (export "phi") (param $m i32) (param $x f64) (param $y f64) (result f64)
    (local $t f64) (local $px i32) (local $py i32) (local $ia i32) (local $ib i32) (local $s f64)
    (local $ua0 f64) (local $ua1 f64) (local $ua2 f64) (local $ua3 f64) (local $ua4 f64)
    (local $ub f64) (local $row f64)
    (if (call $swapped (local.get $m)) (then
      (local.set $t (local.get $x)) (local.set $x (local.get $y)) (local.set $y (local.get $t))))
    (local.set $px (call $px (local.get $m)))
    (local.set $py (call $py (local.get $m)))
    (local.set $ua0 (call $beam (local.get $px) (local.get $x) (i32.const 0)))
    (local.set $ua1 (call $beam (i32.add (local.get $px) (i32.const 2)) (local.get $x) (i32.const 0)))
    (local.set $ua2 (call $beam (i32.add (local.get $px) (i32.const 4)) (local.get $x) (i32.const 0)))
    (local.set $ua3 (call $beam (i32.add (local.get $px) (i32.const 6)) (local.get $x) (i32.const 0)))
    (local.set $ua4 (call $beam (i32.add (local.get $px) (i32.const 8)) (local.get $x) (i32.const 0)))
    (local.set $ib (i32.const 0))
    (block $e (loop $l
      (br_if $e (i32.ge_s (local.get $ib) (i32.const 5)))
      (local.set $ub (call $beam (i32.add (local.get $py) (i32.mul (i32.const 2) (local.get $ib))) (local.get $y) (i32.const 0)))
      (local.set $row (f64.add (f64.add (f64.add (f64.add
        (f64.mul (local.get $ua0) (call $co (local.get $m) (i32.const 0) (local.get $ib)))
        (f64.mul (local.get $ua1) (call $co (local.get $m) (i32.const 1) (local.get $ib))))
        (f64.mul (local.get $ua2) (call $co (local.get $m) (i32.const 2) (local.get $ib))))
        (f64.mul (local.get $ua3) (call $co (local.get $m) (i32.const 3) (local.get $ib))))
        (f64.mul (local.get $ua4) (call $co (local.get $m) (i32.const 4) (local.get $ib)))))
      (local.set $s (f64.add (local.get $s) (f64.mul (local.get $ub) (local.get $row))))
      (local.set $ib (i32.add (local.get $ib) (i32.const 1))) (br $l)))
    (local.get $s))

  (func $co (param $m i32) (param $ia i32) (param $ib i32) (result f64)
    (call $get (global.get $OMCO)
      (i32.add (i32.mul (local.get $m) (i32.const 25)) (i32.add (i32.mul (local.get $ia) (i32.const 5)) (local.get $ib)))))

  ;; ---- start-up: find the plate's voices ----
  (func $init (export "init") (param $omax f64) (result i32)
    (local $j i32) (local $p i32) (local $q i32) (local $d i32) (local $i i32) (local $k f64) (local $s f64)
    (local $x f64) (local $m i32) (local $f i32) (local $g i32) (local $t i32) (local $tw i32) (local $w f64)
    (local $ia i32) (local $ib i32) (local $a i32) (local $b i32) (local $v f64) (local $xi i32) (local $yj i32)
    (local $D f64)
    ;; beam roots by Newton, starting from the textbook approximations
    (call $set (global.get $OK) (i32.const 0) (f64.const 0))
    (call $set (global.get $OK) (i32.const 1) (f64.const 0))
    (local.set $j (i32.const 1))
    (block $e1 (loop $l1
      (br_if $e1 (i32.gt_s (local.get $j) (i32.const 4)))
      (call $set (global.get $OK) (i32.mul (i32.const 2) (local.get $j))
        (call $root (f64.mul (f64.sub (f64.mul (f64.const 4) (f64.convert_i32_s (local.get $j))) (f64.const 1)) (f64.div (global.get $PI) (f64.const 4))) (i32.const 0)))
      (call $set (global.get $OK) (i32.add (i32.mul (i32.const 2) (local.get $j)) (i32.const 1))
        (call $root (f64.mul (f64.add (f64.mul (f64.const 4) (f64.convert_i32_s (local.get $j))) (f64.const 1)) (f64.div (global.get $PI) (f64.const 4))) (i32.const 1)))
      (local.set $j (i32.add (local.get $j) (i32.const 1))) (br $l1)))
    (local.set $p (i32.const 0))
    (block $e2 (loop $l2
      (br_if $e2 (i32.ge_s (local.get $p) (i32.const 10)))
      (call $set (global.get $ONRM) (local.get $p) (f64.const 1))
      (if (i32.ge_s (local.get $p) (i32.const 2)) (then
        (local.set $k (call $get (global.get $OK) (local.get $p)))
        (if (i32.and (local.get $p) (i32.const 1))
          (then
            (call $set (global.get $OCF) (local.get $p) (f64.div (f64.const 1) (call $sin (local.get $k))))
            (call $set (global.get $OHF) (local.get $p) (f64.div (f64.const 1) (call $sinh (local.get $k)))))
          (else
            (call $set (global.get $OCF) (local.get $p) (f64.div (f64.const 1) (call $cos (local.get $k))))
            (call $set (global.get $OHF) (local.get $p) (f64.div (f64.const 1) (call $cosh (local.get $k))))))))
      (local.set $p (i32.add (local.get $p) (i32.const 1))) (br $l2)))
    ;; tabulate every beam and its first two derivatives across the plate
    (local.set $d (i32.const 0))
    (block $e3 (loop $l3
      (br_if $e3 (i32.ge_s (local.get $d) (i32.const 3)))
      (local.set $p (i32.const 0))
      (block $e4 (loop $l4
        (br_if $e4 (i32.ge_s (local.get $p) (i32.const 10)))
        (local.set $i (i32.const 0))
        (block $e5 (loop $l5
          (br_if $e5 (i32.gt_s (local.get $i) (global.get $NQ)))
          (local.set $x (f64.add (f64.const -1) (f64.div (f64.mul (f64.const 2) (f64.convert_i32_s (local.get $i))) (f64.convert_i32_s (global.get $NQ)))))
          (f64.store (call $tix (local.get $d) (local.get $p) (local.get $i)) (call $beamraw (local.get $p) (local.get $x) (local.get $d)))
          (local.set $i (i32.add (local.get $i) (i32.const 1))) (br $l5)))
        (local.set $p (i32.add (local.get $p) (i32.const 1))) (br $l4)))
      (local.set $d (i32.add (local.get $d) (i32.const 1))) (br $l3)))
    ;; normalise each beam so that the integral of its square is 1
    (local.set $p (i32.const 0))
    (block $e6 (loop $l6
      (br_if $e6 (i32.ge_s (local.get $p) (i32.const 10)))
      (local.set $s (f64.div (f64.const 1) (f64.sqrt (call $integ (i32.const 0) (local.get $p) (i32.const 0) (local.get $p)))))
      (call $set (global.get $ONRM) (local.get $p) (local.get $s))
      (local.set $d (i32.const 0))
      (block $e7 (loop $l7
        (br_if $e7 (i32.ge_s (local.get $d) (i32.const 3)))
        (local.set $i (i32.const 0))
        (block $e8 (loop $l8
          (br_if $e8 (i32.gt_s (local.get $i) (global.get $NQ)))
          (f64.store (call $tix (local.get $d) (local.get $p) (local.get $i))
            (f64.mul (local.get $s) (f64.load (call $tix (local.get $d) (local.get $p) (local.get $i)))))
          (local.set $i (i32.add (local.get $i) (i32.const 1))) (br $l8)))
        (local.set $d (i32.add (local.get $d) (i32.const 1))) (br $l7)))
      (local.set $p (i32.add (local.get $p) (i32.const 1))) (br $l6)))
    ;; the four integrals the bending energy is made of
    (local.set $p (i32.const 0))
    (block $e9 (loop $l9
      (br_if $e9 (i32.ge_s (local.get $p) (i32.const 10)))
      (local.set $q (i32.const 0))
      (block $e10 (loop $l10
        (br_if $e10 (i32.ge_s (local.get $q) (i32.const 10)))
        (local.set $j (i32.add (i32.mul (local.get $p) (i32.const 10)) (local.get $q)))
        (call $set (global.get $OA) (local.get $j) (call $integ (i32.const 2) (local.get $p) (i32.const 2) (local.get $q)))
        (call $set (global.get $OB) (local.get $j) (call $integ (i32.const 1) (local.get $p) (i32.const 1) (local.get $q)))
        (call $set (global.get $OC) (local.get $j) (call $integ (i32.const 2) (local.get $p) (i32.const 0) (local.get $q)))
        (call $set (global.get $OG) (local.get $j) (call $integ (i32.const 0) (local.get $p) (i32.const 0) (local.get $q)))
        (local.set $q (i32.add (local.get $q) (i32.const 1))) (br $l10)))
      (local.set $p (i32.add (local.get $p) (i32.const 1))) (br $l9)))
    ;; the plate's modes, class by class
    (global.set $nModes (i32.const 0))
    (call $class (i32.const 0) (i32.const 0) (i32.const 0) (local.get $omax))
    (call $class (i32.const 1) (i32.const 1) (i32.const 1) (local.get $omax))
    (call $class (i32.const 0) (i32.const 1) (i32.const 2) (local.get $omax))
    ;; families: one per mode, except a mode and its quarter-turn twin share one
    (global.set $nFam (i32.const 0))
    (local.set $m (i32.const 0))
    (block $e11 (loop $l11
      (br_if $e11 (i32.ge_s (local.get $m) (global.get $nModes)))
      (if (i32.ne (call $geti (global.get $OMCL) (local.get $m)) (i32.const 3)) (then
        (local.set $f (global.get $nFam))
        (call $seti (global.get $OFRP) (local.get $f) (local.get $m))
        (call $seti (global.get $OFTW) (local.get $f)
          (select (i32.add (local.get $m) (i32.const 1)) (i32.const -1) (i32.eq (call $geti (global.get $OMCL) (local.get $m)) (i32.const 2))))
        (call $set (global.get $OFOM) (local.get $f) (call $get (global.get $OMOM) (local.get $m)))
        (global.set $nFam (i32.add (local.get $f) (i32.const 1)))))
      (local.set $m (i32.add (local.get $m) (i32.const 1))) (br $l11)))
    ;; sort families by pitch (insertion sort)
    (local.set $f (i32.const 1))
    (block $e12 (loop $l12
      (br_if $e12 (i32.ge_s (local.get $f) (global.get $nFam)))
      (local.set $g (local.get $f))
      (block $e13 (loop $l13
        (br_if $e13 (i32.le_s (local.get $g) (i32.const 0)))
        (br_if $e13 (f64.le (call $get (global.get $OFOM) (i32.sub (local.get $g) (i32.const 1))) (call $get (global.get $OFOM) (local.get $g))))
        (local.set $w (call $get (global.get $OFOM) (local.get $g)))
        (call $set (global.get $OFOM) (local.get $g) (call $get (global.get $OFOM) (i32.sub (local.get $g) (i32.const 1))))
        (call $set (global.get $OFOM) (i32.sub (local.get $g) (i32.const 1)) (local.get $w))
        (local.set $t (call $geti (global.get $OFRP) (local.get $g)))
        (call $seti (global.get $OFRP) (local.get $g) (call $geti (global.get $OFRP) (i32.sub (local.get $g) (i32.const 1))))
        (call $seti (global.get $OFRP) (i32.sub (local.get $g) (i32.const 1)) (local.get $t))
        (local.set $tw (call $geti (global.get $OFTW) (local.get $g)))
        (call $seti (global.get $OFTW) (local.get $g) (call $geti (global.get $OFTW) (i32.sub (local.get $g) (i32.const 1))))
        (call $seti (global.get $OFTW) (i32.sub (local.get $g) (i32.const 1)) (local.get $tw))
        (local.set $g (i32.sub (local.get $g) (i32.const 1))) (br $l13)))
      (local.set $f (i32.add (local.get $f) (i32.const 1))) (br $l12)))
    (local.set $f (i32.const 0))
    (block $e14 (loop $l14
      (br_if $e14 (i32.ge_s (local.get $f) (global.get $nFam)))
      (call $seti (global.get $OMFA) (call $geti (global.get $OFRP) (local.get $f)) (local.get $f))
      (local.set $t (call $geti (global.get $OFTW) (local.get $f)))
      (if (i32.ge_s (local.get $t) (i32.const 0)) (then (call $seti (global.get $OMFA) (local.get $t) (local.get $f))))
      (local.set $f (i32.add (local.get $f) (i32.const 1))) (br $l14)))
    ;; beams on the 128 x 128 grid, then every mode's shape on it
    (local.set $p (i32.const 0))
    (block $e15 (loop $l15
      (br_if $e15 (i32.ge_s (local.get $p) (i32.const 10)))
      (local.set $i (i32.const 0))
      (block $e16 (loop $l16
        (br_if $e16 (i32.ge_s (local.get $i) (i32.const 128)))
        (call $set (global.get $OUG) (i32.add (i32.mul (local.get $p) (i32.const 128)) (local.get $i))
          (call $beam (local.get $p) (call $gx (local.get $i)) (i32.const 0)))
        (local.set $i (i32.add (local.get $i) (i32.const 1))) (br $l16)))
      (local.set $p (i32.add (local.get $p) (i32.const 1))) (br $l15)))
    (local.set $m (i32.const 0))
    (block $e17 (loop $l17
      (br_if $e17 (i32.ge_s (local.get $m) (global.get $nModes)))
      (local.set $yj (i32.const 0))
      (block $e18 (loop $l18
        (br_if $e18 (i32.ge_s (local.get $yj) (i32.const 128)))
        (local.set $xi (i32.const 0))
        (block $e19 (loop $l19
          (br_if $e19 (i32.ge_s (local.get $xi) (i32.const 128)))
          (local.set $v (f64.const 0))
          (local.set $ia (i32.const 0))
          (block $e20 (loop $l20
            (br_if $e20 (i32.ge_s (local.get $ia) (i32.const 5)))
            (local.set $ib (i32.const 0))
            (block $e21 (loop $l21
              (br_if $e21 (i32.ge_s (local.get $ib) (i32.const 5)))
              (local.set $a (i32.add (call $px (local.get $m)) (i32.mul (i32.const 2) (local.get $ia))))
              (local.set $b (i32.add (call $py (local.get $m)) (i32.mul (i32.const 2) (local.get $ib))))
              (if (call $swapped (local.get $m))
                (then (local.set $w (f64.mul
                  (call $get (global.get $OUG) (i32.add (i32.mul (local.get $a) (i32.const 128)) (local.get $yj)))
                  (call $get (global.get $OUG) (i32.add (i32.mul (local.get $b) (i32.const 128)) (local.get $xi))))))
                (else (local.set $w (f64.mul
                  (call $get (global.get $OUG) (i32.add (i32.mul (local.get $a) (i32.const 128)) (local.get $xi)))
                  (call $get (global.get $OUG) (i32.add (i32.mul (local.get $b) (i32.const 128)) (local.get $yj)))))))
              (local.set $v (f64.add (local.get $v) (f64.mul (local.get $w) (call $co (local.get $m) (local.get $ia) (local.get $ib)))))
              (local.set $ib (i32.add (local.get $ib) (i32.const 1))) (br $l21)))
            (local.set $ia (i32.add (local.get $ia) (i32.const 1))) (br $l20)))
          (call $setf (call $mfield (local.get $m)) (i32.add (i32.mul (local.get $yj) (i32.const 128)) (local.get $xi)) (local.get $v))
          (local.set $xi (i32.add (local.get $xi) (i32.const 1))) (br $l19)))
        (local.set $yj (i32.add (local.get $yj) (i32.const 1))) (br $l18)))
      (local.set $m (i32.add (local.get $m) (i32.const 1))) (br $l17)))
    ;; Hz per plate unit, for brass 15 cm square and 2 mm thick:
    ;; omega = w * sqrt(D / rho h) / (a/2)^2,  D = E h^3 / 12 (1 - nu^2)
    (local.set $D (f64.div (f64.mul (f64.const 100e9) (f64.const 8e-9))
      (f64.mul (f64.const 12) (f64.sub (f64.const 1) (f64.mul (global.get $nu) (global.get $nu))))))
    (global.set $hzPer (f64.div (f64.div (f64.sqrt (f64.div (local.get $D) (f64.mul (f64.const 8500) (f64.const 0.002))))
      (f64.mul (f64.const 0.075) (f64.const 0.075))) (f64.mul (f64.const 2) (global.get $PI))))
    (call $sprinkle (i32.const 9000))
    (global.get $nFam))

  (func $gx (param $i i32) (result f64)
    (f64.add (f64.const -1) (f64.div (f64.add (f64.convert_i32_s (local.get $i)) (f64.const 0.5)) (f64.const 64))))
  (func $mfield (export "mode_field") (param $m i32) (result i32)
    (i32.add (global.get $OMF) (i32.shl (local.get $m) (i32.const 16))))

  ;; ---- bowing: the steady response ----
  ;; For each mode k:  (w_k^2 - W^2 + i 2 zeta w_k W) q_k + i W cf sum_f phi_k(f) phi_j(f) q_j = phi_k(bow)
  ;; solve the plate; with a target, first ask quietly whether the target would sing from this
  ;; bow spot at exactly its own pitch (so guidance can say "aim" or "move the bow")
  (global $tgtHere (mut i32) (i32.const 0))
  (func $solve (export "solve") (local $sd f64) (local $tf i32)
    (if (i32.ge_s (global.get $target) (i32.const 0)) (then
      (local.set $tf (i32.shr_s (global.get $target) (i32.const 1)))
      (local.set $sd (global.get $omDial))
      (global.set $probe (i32.const 1))
      (global.set $omDial (call $get (global.get $OFOM) (local.get $tf)))
      (call $solveCore)
      (global.set $tgtHere (i32.and (i32.ge_s (global.get $capt) (i32.const 0))
        (i32.and (i32.eq (call $geti (global.get $OMFA) (global.get $capt)) (local.get $tf)) (f64.gt (global.get $share) (f64.const 0.9)))))
      (global.set $omDial (local.get $sd))
      (global.set $probe (i32.const 0))))
    (call $solveCore))
  (func $solveCore
    (local $n i32) (local $n2 i32) (local $st i32) (local $r i32) (local $c i32) (local $wr f64) (local $zr f64) (local $zi f64)
    (local $m i32) (local $g i32) (local $qr f64) (local $qi f64) (local $tot f64) (local $fe f64) (local $f i32) (local $t i32)
    (local $best f64) (local $W f64) (local $mx f64) (local $fld i32) (local $a f64) (local $b f64)
    (local.set $n (global.get $nModes))
    (local.set $n2 (i32.mul (local.get $n) (i32.const 2)))
    (local.set $st (i32.add (local.get $n2) (i32.const 1)))
    (local.set $m (i32.const 0))
    (block $e0 (loop $l0
      (br_if $e0 (i32.ge_s (local.get $m) (local.get $n)))
      (call $set (global.get $OPB) (local.get $m) (call $phi (local.get $m) (global.get $bx) (global.get $by)))
      (call $set (global.get $OPF0) (local.get $m)
        (select (call $phi (local.get $m) (global.get $f0x) (global.get $f0y)) (f64.const 0) (global.get $f0on)))
      (call $set (global.get $OPF1) (local.get $m)
        (select (call $phi (local.get $m) (global.get $f1x) (global.get $f1y)) (f64.const 0) (global.get $f1on)))
      (local.set $m (i32.add (local.get $m) (i32.const 1))) (br $l0)))
    (call $capture)
    (local.set $W (global.get $om))
    (local.set $r (i32.const 0))
    (block $e1 (loop $l1
      (br_if $e1 (i32.ge_s (local.get $r) (local.get $n)))
      (local.set $wr (call $get (global.get $OMOM) (local.get $r)))
      (local.set $c (i32.const 0))
      (block $e2 (loop $l2
        (br_if $e2 (i32.ge_s (local.get $c) (local.get $n)))
        (local.set $zr (f64.const 0)) (local.set $zi (f64.const 0))
        (if (i32.eq (local.get $r) (local.get $c)) (then
          (local.set $zr (f64.sub (f64.mul (local.get $wr) (local.get $wr)) (f64.mul (local.get $W) (local.get $W))))
          (local.set $zi (f64.mul (f64.mul (f64.const 2) (global.get $zeta)) (f64.mul (local.get $wr) (local.get $W))))))
        (local.set $zi (f64.add (local.get $zi) (f64.mul (f64.mul (local.get $W) (global.get $cf))
          (f64.add
            (f64.mul (call $get (global.get $OPF0) (local.get $r)) (call $get (global.get $OPF0) (local.get $c)))
            (f64.mul (call $get (global.get $OPF1) (local.get $r)) (call $get (global.get $OPF1) (local.get $c)))))))
        (call $zset (local.get $r) (local.get $c) (local.get $st) (local.get $zr))
        (call $zset (local.get $r) (i32.add (local.get $c) (local.get $n)) (local.get $st) (f64.neg (local.get $zi)))
        (call $zset (i32.add (local.get $r) (local.get $n)) (local.get $c) (local.get $st) (local.get $zi))
        (call $zset (i32.add (local.get $r) (local.get $n)) (i32.add (local.get $c) (local.get $n)) (local.get $st) (local.get $zr))
        (local.set $c (i32.add (local.get $c) (i32.const 1))) (br $l2)))
      (call $zset (local.get $r) (local.get $n2) (local.get $st) (call $get (global.get $OPB) (local.get $r)))
      (call $zset (i32.add (local.get $r) (local.get $n)) (local.get $n2) (local.get $st) (f64.const 0))
      (local.set $r (i32.add (local.get $r) (i32.const 1))) (br $l1)))
    (call $gauss (local.get $n2))
    (local.set $m (i32.const 0))
    (block $e3 (loop $l3
      (br_if $e3 (i32.ge_s (local.get $m) (local.get $n)))
      (call $set (global.get $OQR) (local.get $m) (call $zget (local.get $m) (local.get $n2) (local.get $st)))
      (call $set (global.get $OQI) (local.get $m) (call $zget (i32.add (local.get $m) (local.get $n)) (local.get $n2) (local.get $st)))
      (local.set $m (i32.add (local.get $m) (i32.const 1))) (br $l3)))
    ;; the plate's motion everywhere
    (local.set $g (i32.const 0))
    (if (global.get $probe) (then (local.set $g (i32.const 16384))))
    (block $e4 (loop $l4
      (br_if $e4 (i32.ge_s (local.get $g) (i32.const 16384)))
      (local.set $a (f64.const 0)) (local.set $b (f64.const 0))
      (local.set $m (i32.const 0))
      (block $e5 (loop $l5
        (br_if $e5 (i32.ge_s (local.get $m) (local.get $n)))
        (local.set $wr (call $getf (call $mfield (local.get $m)) (local.get $g)))
        (local.set $a (f64.add (local.get $a) (f64.mul (local.get $wr) (call $get (global.get $OQR) (local.get $m)))))
        (local.set $b (f64.add (local.get $b) (f64.mul (local.get $wr) (call $get (global.get $OQI) (local.get $m)))))
        (local.set $m (i32.add (local.get $m) (i32.const 1))) (br $l5)))
      (call $setf (global.get $OWR) (local.get $g) (local.get $a))
      (call $setf (global.get $OWI) (local.get $g) (local.get $b))
      (local.set $a (f64.sqrt (f64.add (f64.mul (local.get $a) (local.get $a)) (f64.mul (local.get $b) (local.get $b)))))
      (call $setf (global.get $OWA) (local.get $g) (local.get $a))
      (call $setf (global.get $OAB) (local.get $g) (f64.mul (local.get $a) (f64.mul (global.get $g0) (f64.mul (local.get $W) (local.get $W)))))
      (if (f64.gt (local.get $a) (local.get $mx)) (then (local.set $mx (local.get $a))))
      (local.set $g (i32.add (local.get $g) (i32.const 1))) (br $l4)))
    (if (i32.eqz (global.get $probe)) (then (global.set $maxW (local.get $mx))))
    ;; whose voice is it? share of the motion by family
    (local.set $tot (f64.const 1e-300))
    (local.set $m (i32.const 0))
    (block $e6 (loop $l6
      (br_if $e6 (i32.ge_s (local.get $m) (local.get $n)))
      (local.set $tot (f64.add (local.get $tot) (call $qq (local.get $m))))
      (local.set $m (i32.add (local.get $m) (i32.const 1))) (br $l6)))
    (global.set $domFam (i32.const -1))
    (local.set $best (f64.const 0))
    (local.set $f (i32.const 0))
    (block $e7 (loop $l7
      (br_if $e7 (i32.ge_s (local.get $f) (global.get $nFam)))
      (local.set $fe (call $qq (call $geti (global.get $OFRP) (local.get $f))))
      (local.set $t (call $geti (global.get $OFTW) (local.get $f)))
      (if (i32.ge_s (local.get $t) (i32.const 0)) (then (local.set $fe (f64.add (local.get $fe) (call $qq (local.get $t))))))
      (if (f64.gt (local.get $fe) (local.get $best)) (then (local.set $best (local.get $fe)) (global.set $domFam (local.get $f))))
      (local.set $f (i32.add (local.get $f) (i32.const 1))) (br $l7)))
    (global.set $share (f64.div (local.get $best) (local.get $tot))))

  ;; A bow doesn't force a pitch: stick-slip friction locks onto one of the plate's own voices,
  ;; whichever near where it's aimed answers best. A voice answers well if the bow sits where it
  ;; moves and no fingertip sits where it moves (a fingertip there drinks its energy).
  ;; Nothing near enough: the bow just scratches at the aimed pitch.
  (func $capture
    (local $k i32) (local $w f64) (local $damp f64) (local $d f64) (local $sc f64) (local $best f64) (local $a f64)
    (global.set $capt (i32.const -1))
    (local.set $best (f64.const 0))
    (block $e (loop $l
      (br_if $e (i32.ge_s (local.get $k) (global.get $nModes)))
      (local.set $w (call $get (global.get $OMOM) (local.get $k)))
      (local.set $d (f64.div (f64.sub (local.get $w) (global.get $omDial)) (f64.mul (global.get $capW) (global.get $omDial))))
      (if (f64.lt (f64.abs (local.get $d)) (f64.const 1.1)) (then
        (local.set $a (call $get (global.get $OPF0) (local.get $k)))
        (local.set $damp (f64.mul (f64.mul (f64.const 2) (global.get $zeta)) (local.get $w)))
        (local.set $damp (f64.add (local.get $damp) (f64.mul (global.get $cf) (f64.mul (local.get $a) (local.get $a)))))
        (local.set $a (call $get (global.get $OPF1) (local.get $k)))
        (local.set $damp (f64.add (local.get $damp) (f64.mul (global.get $cf) (f64.mul (local.get $a) (local.get $a)))))
        (local.set $sc (f64.div (f64.mul (f64.abs (call $get (global.get $OPB) (local.get $k))) (local.get $w)) (local.get $damp)))
        (local.set $sc (f64.mul (local.get $sc) (call $exp (f64.neg (f64.mul (local.get $d) (local.get $d))))))
        (if (f64.gt (local.get $sc) (local.get $best)) (then (local.set $best (local.get $sc)) (global.set $capt (local.get $k))))))
      (local.set $k (i32.add (local.get $k) (i32.const 1))) (br $l)))
    (if (i32.ge_s (global.get $capt) (i32.const 0))
      (then (global.set $om (call $get (global.get $OMOM) (global.get $capt))))
      (else (global.set $om (global.get $omDial)))))

  (func $qq (param $m i32) (result f64) (local $a f64) (local $b f64)
    (local.set $a (call $get (global.get $OQR) (local.get $m)))
    (local.set $b (call $get (global.get $OQI) (local.get $m)))
    (f64.add (f64.mul (local.get $a) (local.get $a)) (f64.mul (local.get $b) (local.get $b))))

  (func $zix (param $r i32) (param $c i32) (param $st i32) (result i32)
    (call $ix (global.get $OZ) (i32.add (i32.mul (local.get $r) (local.get $st)) (local.get $c))))
  (func $zget (param $r i32) (param $c i32) (param $st i32) (result f64)
    (f64.load (call $zix (local.get $r) (local.get $c) (local.get $st))))
  (func $zset (param $r i32) (param $c i32) (param $st i32) (param $v f64)
    (f64.store (call $zix (local.get $r) (local.get $c) (local.get $st)) (local.get $v)))

  ;; Gaussian elimination with partial pivoting on Z (n x n+1); the answer ends in column n
  (func $gauss (param $n i32)
    (local $st i32) (local $i i32) (local $j i32) (local $k i32) (local $piv i32) (local $big f64) (local $v f64) (local $f f64)
    (local.set $st (i32.add (local.get $n) (i32.const 1)))
    (local.set $i (i32.const 0))
    (block $e1 (loop $l1
      (br_if $e1 (i32.ge_s (local.get $i) (local.get $n)))
      (local.set $piv (local.get $i)) (local.set $big (f64.const 0))
      (local.set $j (local.get $i))
      (block $e2 (loop $l2
        (br_if $e2 (i32.ge_s (local.get $j) (local.get $n)))
        (local.set $v (f64.abs (call $zget (local.get $j) (local.get $i) (local.get $st))))
        (if (f64.gt (local.get $v) (local.get $big)) (then (local.set $big (local.get $v)) (local.set $piv (local.get $j))))
        (local.set $j (i32.add (local.get $j) (i32.const 1))) (br $l2)))
      (if (i32.ne (local.get $piv) (local.get $i)) (then
        (local.set $k (i32.const 0))
        (block $e3 (loop $l3
          (br_if $e3 (i32.gt_s (local.get $k) (local.get $n)))
          (local.set $v (call $zget (local.get $i) (local.get $k) (local.get $st)))
          (call $zset (local.get $i) (local.get $k) (local.get $st) (call $zget (local.get $piv) (local.get $k) (local.get $st)))
          (call $zset (local.get $piv) (local.get $k) (local.get $st) (local.get $v))
          (local.set $k (i32.add (local.get $k) (i32.const 1))) (br $l3)))))
      (local.set $v (call $zget (local.get $i) (local.get $i) (local.get $st)))
      (if (f64.lt (f64.abs (local.get $v)) (f64.const 1e-300)) (then (local.set $v (f64.const 1e-300))))
      (local.set $j (i32.add (local.get $i) (i32.const 1)))
      (block $e4 (loop $l4
        (br_if $e4 (i32.ge_s (local.get $j) (local.get $n)))
        (local.set $f (f64.div (call $zget (local.get $j) (local.get $i) (local.get $st)) (local.get $v)))
        (if (f64.ne (local.get $f) (f64.const 0)) (then
          (local.set $k (local.get $i))
          (block $e5 (loop $l5
            (br_if $e5 (i32.gt_s (local.get $k) (local.get $n)))
            (call $zset (local.get $j) (local.get $k) (local.get $st)
              (f64.sub (call $zget (local.get $j) (local.get $k) (local.get $st))
                       (f64.mul (local.get $f) (call $zget (local.get $i) (local.get $k) (local.get $st)))))
            (local.set $k (i32.add (local.get $k) (i32.const 1))) (br $l5)))))
        (local.set $j (i32.add (local.get $j) (i32.const 1))) (br $l4)))
      (local.set $i (i32.add (local.get $i) (i32.const 1))) (br $l1)))
    ;; back substitution
    (local.set $i (i32.sub (local.get $n) (i32.const 1)))
    (block $e6 (loop $l6
      (br_if $e6 (i32.lt_s (local.get $i) (i32.const 0)))
      (local.set $v (call $zget (local.get $i) (local.get $n) (local.get $st)))
      (local.set $j (i32.add (local.get $i) (i32.const 1)))
      (block $e7 (loop $l7
        (br_if $e7 (i32.ge_s (local.get $j) (local.get $n)))
        (local.set $v (f64.sub (local.get $v)
          (f64.mul (call $zget (local.get $i) (local.get $j) (local.get $st)) (call $zget (local.get $j) (local.get $n) (local.get $st)))))
        (local.set $j (i32.add (local.get $j) (i32.const 1))) (br $l7)))
      (local.set $f (call $zget (local.get $i) (local.get $i) (local.get $st)))
      (if (f64.lt (f64.abs (local.get $f)) (f64.const 1e-300)) (then (local.set $f (f64.const 1e-300))))
      (call $zset (local.get $i) (local.get $n) (local.get $st) (f64.div (local.get $v) (local.get $f)))
      (local.set $i (i32.sub (local.get $i) (i32.const 1))) (br $l6))))

  ;; ---- sand ----

  ;; read a grid at a point on the plate, smoothly
  (func $samp (export "samp") (param $base i32) (param $x f64) (param $y f64) (result f64)
    (local $fx f64) (local $fy f64) (local $i i32) (local $j i32) (local $tx f64) (local $ty f64) (local $i1 i32) (local $j1 i32)
    (local.set $fx (f64.sub (f64.mul (f64.add (local.get $x) (f64.const 1)) (f64.const 64)) (f64.const 0.5)))
    (local.set $fy (f64.sub (f64.mul (f64.add (local.get $y) (f64.const 1)) (f64.const 64)) (f64.const 0.5)))
    (local.set $fx (f64.min (f64.max (local.get $fx) (f64.const 0)) (f64.const 126.999)))
    (local.set $fy (f64.min (f64.max (local.get $fy) (f64.const 0)) (f64.const 126.999)))
    (local.set $i (i32.trunc_f64_s (local.get $fx)))
    (local.set $j (i32.trunc_f64_s (local.get $fy)))
    (local.set $tx (f64.sub (local.get $fx) (f64.convert_i32_s (local.get $i))))
    (local.set $ty (f64.sub (local.get $fy) (f64.convert_i32_s (local.get $j))))
    (local.set $i1 (i32.add (local.get $i) (i32.const 1)))
    (local.set $j1 (i32.add (local.get $j) (i32.const 1)))
    (f64.add
      (f64.mul (f64.sub (f64.const 1) (local.get $ty))
        (f64.add (f64.mul (f64.sub (f64.const 1) (local.get $tx)) (call $getf (local.get $base) (i32.add (i32.mul (local.get $j) (i32.const 128)) (local.get $i))))
                 (f64.mul (local.get $tx) (call $getf (local.get $base) (i32.add (i32.mul (local.get $j) (i32.const 128)) (local.get $i1))))))
      (f64.mul (local.get $ty)
        (f64.add (f64.mul (f64.sub (f64.const 1) (local.get $tx)) (call $getf (local.get $base) (i32.add (i32.mul (local.get $j1) (i32.const 128)) (local.get $i))))
                 (f64.mul (local.get $tx) (call $getf (local.get $base) (i32.add (i32.mul (local.get $j1) (i32.const 128)) (local.get $i1))))))))

  (func $sprinkle (export "sprinkle") (param $n i32)
    (local $i i32)
    (if (i32.gt_s (local.get $n) (i32.const 16384)) (then (local.set $n (i32.const 16384))))
    (global.set $nGrains (local.get $n))
    (block $e (loop $l
      (br_if $e (i32.ge_s (local.get $i) (local.get $n)))
      (call $setf (global.get $OGX) (local.get $i) (f64.sub (f64.mul (call $rnd) (f64.const 1.96)) (f64.const 0.98)))
      (call $setf (global.get $OGY) (local.get $i) (f64.sub (f64.mul (call $rnd) (f64.const 1.96)) (f64.const 0.98)))
      (local.set $i (i32.add (local.get $i) (i32.const 1))) (br $l)))
    (global.set $foundT (f64.const 0)))

  ;; one tick. Bowing builds the motion up; letting go lets it die away.
  ;; A grain where the plate's acceleration is more than g is thrown: it lands somewhere
  ;; random nearby, a little more likely downhill in shaking. Where it's less than g it stays.
  (func $step (export "step") (param $dt f64) (param $bowing i32) (result i32)
    (local $i i32) (local $x f64) (local $y f64) (local $a f64) (local $L f64) (local $u f64) (local $v f64) (local $s f64)
    (local $gx f64) (local $gy f64) (local $gl f64) (local $hops i32) (local $sc f64) (local $pk f64)
    (if (local.get $bowing)
      (then (global.set $env (f64.add (global.get $env)
        (f64.mul (f64.sub (f64.const 1) (global.get $env)) (f64.sub (f64.const 1) (call $exp (f64.div (f64.neg (local.get $dt)) (f64.const 0.35))))))))
      (else (global.set $env (f64.mul (global.get $env) (call $exp (f64.div (f64.neg (local.get $dt)) (f64.const 0.45)))))))
    (local.set $sc (f64.mul (local.get $dt) (f64.const 60)))
    (local.set $pk (f64.max (call $peak) (f64.const 1)))
    (block $e (loop $l
      (br_if $e (i32.ge_s (local.get $i) (global.get $nGrains)))
      (local.set $x (call $getf (global.get $OGX) (local.get $i)))
      (local.set $y (call $getf (global.get $OGY) (local.get $i)))
      (local.set $a (f64.mul (global.get $env) (call $samp (global.get $OAB) (local.get $x) (local.get $y))))
      (call $setf (global.get $OGL) (local.get $i) (f64.const 0))
      (if (f64.gt (local.get $a) (f64.const 1)) (then
        (call $setf (global.get $OGL) (local.get $i)
          (f64.mul (call $rnd) (f64.min (f64.const 1) (f64.div (f64.sub (local.get $a) (f64.const 1)) (f64.mul (f64.const 0.25) (local.get $pk))))))
        (local.set $hops (i32.add (local.get $hops) (i32.const 1)))
        ;; a grain thrown harder flies further; near a still line the throw shrinks with the
        ;; shaking, so it closes in on the line instead of jumping over it
        (local.set $L (f64.mul (f64.mul (global.get $hopLen) (local.get $sc))
          (f64.mul (f64.min (f64.const 1) (f64.div (f64.sub (local.get $a) (f64.const 1)) (f64.mul (f64.const 0.25) (local.get $pk)))) (call $rnd))))
        ;; a random direction (pick a point in the unit disc)
        (block $ok (loop $again
          (local.set $u (f64.sub (f64.mul (f64.const 2) (call $rnd)) (f64.const 1)))
          (local.set $v (f64.sub (f64.mul (f64.const 2) (call $rnd)) (f64.const 1)))
          (local.set $s (f64.add (f64.mul (local.get $u) (local.get $u)) (f64.mul (local.get $v) (local.get $v))))
          (br_if $again (i32.or (f64.ge (local.get $s) (f64.const 1)) (f64.lt (local.get $s) (f64.const 1e-4))))))
        (local.set $s (f64.sqrt (local.get $s)))
        (local.set $u (f64.div (local.get $u) (local.get $s)))
        (local.set $v (f64.div (local.get $v) (local.get $s)))
        ;; which way is calmer?
        (local.set $gx (f64.sub (call $samp (global.get $OAB) (f64.add (local.get $x) (f64.const 0.02)) (local.get $y))
                                (call $samp (global.get $OAB) (f64.sub (local.get $x) (f64.const 0.02)) (local.get $y))))
        (local.set $gy (f64.sub (call $samp (global.get $OAB) (local.get $x) (f64.add (local.get $y) (f64.const 0.02)))
                                (call $samp (global.get $OAB) (local.get $x) (f64.sub (local.get $y) (f64.const 0.02)))))
        (local.set $gl (f64.sqrt (f64.add (f64.add (f64.mul (local.get $gx) (local.get $gx)) (f64.mul (local.get $gy) (local.get $gy))) (f64.const 1e-12))))
        (local.set $x (f64.add (local.get $x) (f64.mul (local.get $L)
          (f64.sub (local.get $u) (f64.mul (f64.const 0.45) (f64.div (local.get $gx) (local.get $gl)))))))
        (local.set $y (f64.add (local.get $y) (f64.mul (local.get $L)
          (f64.sub (local.get $v) (f64.mul (f64.const 0.45) (f64.div (local.get $gy) (local.get $gl)))))))
        ;; the plate's edge: bounce back on
        (if (f64.gt (local.get $x) (f64.const 0.995)) (then (local.set $x (f64.sub (f64.const 1.99) (local.get $x)))))
        (if (f64.lt (local.get $x) (f64.const -0.995)) (then (local.set $x (f64.sub (f64.const -1.99) (local.get $x)))))
        (if (f64.gt (local.get $y) (f64.const 0.995)) (then (local.set $y (f64.sub (f64.const 1.99) (local.get $y)))))
        (if (f64.lt (local.get $y) (f64.const -0.995)) (then (local.set $y (f64.sub (f64.const -1.99) (local.get $y)))))
        (call $setf (global.get $OGX) (local.get $i) (local.get $x))
        (call $setf (global.get $OGY) (local.get $i) (local.get $y))))
      (local.set $i (i32.add (local.get $i) (i32.const 1))) (br $l)))
    (local.get $hops))

  ;; has a figure formed? One voice must dominate, the sand must be moving, and most of it
  ;; must already lie on that voice's still lines. Then hold that for a moment.
  (func $check (export "check") (param $dt f64) (result i32)
    (local $i i32) (local $c i32) (local $thr f64) (local $ok i32) (local $fig i32)
    ;; a grain counts as settled where the shaking under it is below 1.5 g
    (local.set $thr (f64.div (f64.const 1.5) (f64.max (f64.const 1e-9) (f64.mul (global.get $env) (f64.mul (global.get $g0) (f64.mul (global.get $om) (global.get $om)))))))
    ;; ...or lies in the quietest part of the plate, where a broad calm patch holds it
    (local.set $thr (f64.max (local.get $thr) (f64.mul (f64.const 0.08) (global.get $maxW))))
    (block $e (loop $l
      (br_if $e (i32.ge_s (local.get $i) (global.get $nGrains)))
      (if (f64.lt (call $samp (global.get $OWA) (call $getf (global.get $OGX) (local.get $i)) (call $getf (global.get $OGY) (local.get $i))) (local.get $thr))
        (then (local.set $c (i32.add (local.get $c) (i32.const 1)))))
      (local.set $i (i32.add (local.get $i) (i32.const 1))) (br $l)))
    (global.set $nodeFrac (f64.div (f64.convert_i32_s (local.get $c)) (f64.convert_i32_s (i32.add (global.get $nGrains) (i32.const 1)))))
    (local.set $ok (i32.and
      (i32.and (f64.gt (global.get $env) (f64.const 0.8)) (f64.gt (global.get $share) (f64.const 0.9)))
      (i32.and (f64.gt (call $peak) (f64.const 2)) (f64.gt (global.get $nodeFrac) (f64.const 0.72)))))
    ;; which figure would this be? A twin voice makes two: straight (one twin alone) and
    ;; diagonal (both twins equally). Anything between is a lopsided blend, not a figure.
    (local.set $fig (call $figure))
    (global.set $status (i32.const 0))
    (if (f64.gt (global.get $env) (f64.const 0.3)) (then
      (global.set $status (i32.const 1))
      (if (i32.lt_s (global.get $capt) (i32.const 0)) (then (global.set $status (i32.const 4))))
      (if (i32.and (i32.ge_s (global.get $capt) (i32.const 0)) (f64.le (global.get $share) (f64.const 0.9))) (then (global.set $status (i32.const 3))))
      (if (i32.and (i32.eq (global.get $status) (i32.const 1)) (i32.eq (local.get $fig) (i32.const -2))) (then (global.set $status (i32.const 2))))))
    (local.set $ok (i32.and (local.get $ok) (i32.ge_s (local.get $fig) (i32.const 0))))
    (local.set $ok (i32.and (local.get $ok) (i32.ge_s (global.get $capt) (i32.const 0))))
    (if (local.get $ok)
      (then (global.set $foundT (f64.add (global.get $foundT) (local.get $dt))))
      (else (global.set $foundT (f64.max (f64.const 0) (f64.sub (global.get $foundT) (f64.mul (f64.const 2) (local.get $dt)))))))
    (if (f64.ge (global.get $foundT) (f64.const 1.6)) (then (return (local.get $fig))))
    (i32.const -1))

  ;; figure number = family * 2 + (0 straight, 1 diagonal); -2 = twins in a lopsided blend
  (func $figure (export "figure") (result i32) (local $f i32) (local $t i32) (local $a f64) (local $b f64) (local $r f64)
    (local.set $f (global.get $domFam))
    (if (i32.lt_s (local.get $f) (i32.const 0)) (then (return (i32.const -1))))
    (local.set $t (call $geti (global.get $OFTW) (local.get $f)))
    (if (i32.lt_s (local.get $t) (i32.const 0)) (then (return (i32.mul (local.get $f) (i32.const 2)))))
    (local.set $a (f64.sqrt (call $qq (call $geti (global.get $OFRP) (local.get $f)))))
    (local.set $b (f64.sqrt (call $qq (local.get $t))))
    (local.set $r (f64.div (f64.min (local.get $a) (local.get $b)) (f64.max (f64.max (local.get $a) (local.get $b)) (f64.const 1e-300))))
    (if (f64.lt (local.get $r) (f64.const 0.18)) (then (return (i32.mul (local.get $f) (i32.const 2)))))
    (if (f64.gt (local.get $r) (f64.const 0.82)) (then (return (i32.add (i32.mul (local.get $f) (i32.const 2)) (i32.const 1)))))
    (i32.const -2))

  ;; ---- guidance: what to change to make the target figure ----
  ;;  0 quiet                     4 scratching, the target is near this pitch
  ;; 10 another voice: aim higher  11 another voice: aim lower
  ;; 20 scratching: aim higher     21 scratching: aim lower
  ;; 12 right voice: bow nearer a corner (the diagonal blend)
  ;; 13 right voice: bow nearer the middle of a side (one twin alone)
  ;; 14 right voice, but a rival sings along: rest a fingertip
  ;; 15 right: hold the bow while the sand settles
  ;; 16 the target's note is in reach, but from this bow spot another voice answers louder
  ;; with no target, the plain status codes (1-4) are returned
  (func $guide (export "guide") (result i32) (local $tf i32) (local $w f64) (local $fig i32)
    (if (f64.lt (global.get $env) (f64.const 0.3)) (then (return (i32.const 0))))
    (if (i32.lt_s (global.get $target) (i32.const 0)) (then (return (global.get $status))))
    (local.set $tf (i32.shr_s (global.get $target) (i32.const 1)))
    (local.set $w (call $get (global.get $OFOM) (local.get $tf)))
    (if (i32.lt_s (global.get $capt) (i32.const 0)) (then
      ;; nothing caught: is the target within the bow's reach of this pitch?
      (if (f64.lt (f64.abs (f64.sub (local.get $w) (global.get $omDial))) (f64.mul (global.get $capW) (global.get $omDial)))
        (then (return (i32.const 4))))
      (return (select (i32.const 20) (i32.const 21) (f64.gt (local.get $w) (global.get $omDial))))))
    (if (i32.ne (call $geti (global.get $OMFA) (global.get $capt)) (local.get $tf)) (then
      (if (i32.and (i32.eqz (global.get $tgtHere))
            (f64.lt (f64.abs (f64.sub (local.get $w) (global.get $omDial))) (f64.mul (global.get $capW) (global.get $omDial))))
        (then (return (i32.const 16))))
      (return (select (i32.const 10) (i32.const 11) (f64.gt (local.get $w) (global.get $om))))))
    (if (f64.le (global.get $share) (f64.const 0.9)) (then (return (i32.const 14))))
    (local.set $fig (call $figure))
    (if (i32.eq (local.get $fig) (global.get $target)) (then (return (i32.const 15))))
    (select (i32.const 12) (i32.const 13) (i32.and (global.get $target) (i32.const 1))))
  (func (export "set_target") (param $t i32) (global.set $target (local.get $t)))

  ;; the strongest shaking on the plate right now, in g
  (func $peak (export "peak") (result f64)
    (f64.mul (global.get $env) (f64.mul (global.get $maxW) (f64.mul (global.get $g0) (f64.mul (global.get $om) (global.get $om))))))

  ;; ---- hints: where to bow a family, and where a finger would quiet its nearest rival ----
  (func $hint (export "hint") (param $fig i32)
    (local $sbx f64) (local $sby f64) (local $sd f64) (local $s0 i32) (local $s1 i32) (local $s f64) (local $x f64) (local $y f64)
    (local $best f64) (local $sc f64) (local $f i32) (local $tw i32) (local $hit i32)
    (local.set $sbx (global.get $bx)) (local.set $sby (global.get $by)) (local.set $sd (global.get $omDial))
    (local.set $s0 (global.get $f0on)) (local.set $s1 (global.get $f1on))
    (local.set $f (i32.shr_s (local.get $fig) (i32.const 1)))
    (local.set $tw (call $geti (global.get $OFTW) (local.get $f)))
    (global.set $f0on (i32.const 0)) (global.set $f1on (i32.const 0))
    (global.set $omDial (call $get (global.get $OFOM) (local.get $f)))
    (global.set $probe (i32.const 1))
    (local.set $best (f64.const -1))
    (block $e (loop $l
      (br_if $e (f64.ge (local.get $s) (f64.const 4)))
      (call $rim (local.get $s))
      (local.set $x (global.get $hfx)) (local.set $y (global.get $hfy))
      (global.set $bx (local.get $x)) (global.set $by (local.get $y))
      (call $solveCore)
      (if (i32.and (i32.eq (call $figure) (local.get $fig)) (f64.gt (global.get $share) (f64.const 0.93))) (then
        (local.set $sc (f64.abs (call $get (global.get $OPB) (call $geti (global.get $OFRP) (local.get $f)))))
        (if (i32.ge_s (local.get $tw) (i32.const 0)) (then
          (local.set $sc (f64.add (local.get $sc) (f64.abs (call $get (global.get $OPB) (local.get $tw)))))))
        (if (f64.gt (local.get $sc) (local.get $best)) (then
          (local.set $best (local.get $sc)) (global.set $hbx (local.get $x)) (global.set $hby (local.get $y))))))
      (local.set $s (f64.add (local.get $s) (f64.const 0.025))) (br $l)))
    (global.set $probe (i32.const 0))
    (global.set $bx (local.get $sbx)) (global.set $by (local.get $sby)) (global.set $omDial (local.get $sd))
    (global.set $f0on (local.get $s0)) (global.set $f1on (local.get $s1))
    (if (f64.ge (local.get $best) (f64.const 0))
      (then (global.set $hfUse (i32.const 0)))
      (else (call $hintGuess (local.get $fig)) (global.set $hfUse (i32.const 1))))
    ;; put the real plate back exactly as it was: trying things out must leave no trace
    (call $solve))

  ;; no bare bow spot works: guess a bow spot, and a fingertip to quiet the nearest rival
  (func $hintGuess (param $fig i32)
    (local $m i32) (local $mc i32) (local $g i32) (local $best f64) (local $d f64) (local $s f64) (local $x f64) (local $y f64)
    (local $sc f64) (local $w f64) (local $i i32) (local $j i32) (local $mm f64) (local $mcm f64) (local $a f64) (local $b f64)
    (local $fc i32) (local $f i32) (local $var i32) (local $tw i32) (local $pr f64) (local $pt f64)
    (local.set $f (i32.shr_s (local.get $fig) (i32.const 1)))
    (local.set $var (i32.and (local.get $fig) (i32.const 1)))
    (local.set $tw (call $geti (global.get $OFTW) (local.get $f)))
    (local.set $m (call $geti (global.get $OFRP) (local.get $f)))
    ;; nearest rival in pitch
    (local.set $w (call $get (global.get $OFOM) (local.get $f)))
    (local.set $best (f64.const 1e9)) (local.set $mc (local.get $m))
    (block $e1 (loop $l1
      (br_if $e1 (i32.ge_s (local.get $g) (global.get $nFam)))
      (if (i32.ne (local.get $g) (local.get $f)) (then
        (local.set $d (f64.abs (f64.sub (call $get (global.get $OFOM) (local.get $g)) (local.get $w))))
        (if (f64.lt (local.get $d) (local.get $best)) (then
          (local.set $best (local.get $d)) (local.set $fc (local.get $g)) (local.set $mc (call $geti (global.get $OFRP) (local.get $g)))))))
      (local.set $g (i32.add (local.get $g) (i32.const 1))) (br $l1)))
    ;; bow: walk the rim
    (local.set $best (f64.const -1e9))
    (local.set $s (f64.const 0))
    (block $e2 (loop $l2
      (br_if $e2 (f64.ge (local.get $s) (f64.const 4)))
      (call $rim (local.get $s))
      (local.set $x (global.get $hfx)) (local.set $y (global.get $hfy))
      (local.set $pr (f64.abs (call $phi (local.get $m) (local.get $x) (local.get $y))))
      (local.set $pt (f64.const 0))
      (if (i32.ge_s (local.get $tw) (i32.const 0)) (then (local.set $pt (f64.abs (call $phi (local.get $tw) (local.get $x) (local.get $y))))))
      (if (local.get $var)
        (then (local.set $sc (f64.sub (f64.min (local.get $pr) (local.get $pt)) (f64.abs (f64.sub (local.get $pr) (local.get $pt))))))
        (else (local.set $sc (f64.sub (f64.max (local.get $pr) (local.get $pt)) (f64.mul (f64.const 2) (f64.min (local.get $pr) (local.get $pt)))))))
      (local.set $sc (f64.sub (local.get $sc) (f64.mul (f64.const 0.8) (call $famabs (local.get $fc) (local.get $x) (local.get $y)))))
      (if (f64.gt (local.get $sc) (local.get $best)) (then
        (local.set $best (local.get $sc)) (global.set $hbx (local.get $x)) (global.set $hby (local.get $y))))
      (local.set $s (f64.add (local.get $s) (f64.const 0.01))) (br $l2)))
    ;; finger: a still place of this voice that is loud for its rival
    (local.set $mm (f64.const 1e-9)) (local.set $mcm (f64.const 1e-9))
    (local.set $g (i32.const 0))
    (block $e3 (loop $l3
      (br_if $e3 (i32.ge_s (local.get $g) (i32.const 16384)))
      (local.set $mm (f64.max (local.get $mm) (f64.abs (call $getf (call $mfield (local.get $m)) (local.get $g)))))
      (local.set $mcm (f64.max (local.get $mcm) (call $famgrid (local.get $fc) (local.get $g) (global.get $hbx) (global.get $hby))))
      (local.set $g (i32.add (local.get $g) (i32.const 1))) (br $l3)))
    (local.set $best (f64.const -1e9))
    (local.set $j (i32.const 4))
    (block $e4 (loop $l4
      (br_if $e4 (i32.ge_s (local.get $j) (i32.const 124)))
      (local.set $i (i32.const 4))
      (block $e5 (loop $l5
        (br_if $e5 (i32.ge_s (local.get $i) (i32.const 124)))
        (local.set $g (i32.add (i32.mul (local.get $j) (i32.const 128)) (local.get $i)))
        (local.set $a (f64.div (f64.abs (call $getf (call $mfield (local.get $m)) (local.get $g))) (local.get $mm)))
        (local.set $b (f64.div (call $famgrid (local.get $fc) (local.get $g) (global.get $hbx) (global.get $hby)) (local.get $mcm)))
        (local.set $sc (f64.sub (local.get $b) (f64.mul (f64.const 3) (local.get $a))))
        (if (f64.gt (local.get $sc) (local.get $best)) (then
          (local.set $best (local.get $sc)) (local.set $x (call $gx (local.get $i))) (local.set $y (call $gx (local.get $j)))))
        (local.set $i (i32.add (local.get $i) (i32.const 2))) (br $l5)))
      (local.set $j (i32.add (local.get $j) (i32.const 2))) (br $l4)))
    (global.set $hfx (local.get $x)) (global.set $hfy (local.get $y)))

  ;; how much a family moves at a point (the larger of a figure and its quarter-turn twin)
  (func $famabs (param $f i32) (param $x f64) (param $y f64) (result f64) (local $t i32) (local $v f64)
    (local.set $v (f64.abs (call $phi (call $geti (global.get $OFRP) (local.get $f)) (local.get $x) (local.get $y))))
    (local.set $t (call $geti (global.get $OFTW) (local.get $f)))
    (if (i32.ge_s (local.get $t) (i32.const 0)) (then
      (local.set $v (f64.max (local.get $v) (f64.abs (call $phi (local.get $t) (local.get $x) (local.get $y)))))))
    (local.get $v))
  ;; the shape a family takes when bowed at (bx, by): a figure and its twin, mixed as the bow mixes them
  (func $famgrid (param $f i32) (param $g i32) (param $bx f64) (param $by f64) (result f64) (local $t i32) (local $r i32) (local $v f64)
    (local.set $r (call $geti (global.get $OFRP) (local.get $f)))
    (local.set $v (f64.mul (call $phi (local.get $r) (local.get $bx) (local.get $by)) (call $getf (call $mfield (local.get $r)) (local.get $g))))
    (local.set $t (call $geti (global.get $OFTW) (local.get $f)))
    (if (i32.ge_s (local.get $t) (i32.const 0)) (then
      (local.set $v (f64.add (local.get $v)
        (f64.mul (call $phi (local.get $t) (local.get $bx) (local.get $by)) (call $getf (call $mfield (local.get $t)) (local.get $g)))))))
    (f64.abs (local.get $v)))

  ;; a point on the rim from s in [0, 4): bottom, right, top, left (y grows downward on screen)
  (func $rim (param $s f64)
    (if (f64.lt (local.get $s) (f64.const 1)) (then
      (global.set $hfx (f64.add (f64.const -1) (f64.mul (f64.const 2) (local.get $s)))) (global.set $hfy (f64.const 1)) (return)))
    (if (f64.lt (local.get $s) (f64.const 2)) (then
      (global.set $hfx (f64.const 1)) (global.set $hfy (f64.sub (f64.const 1) (f64.mul (f64.const 2) (f64.sub (local.get $s) (f64.const 1))))) (return)))
    (if (f64.lt (local.get $s) (f64.const 3)) (then
      (global.set $hfx (f64.sub (f64.const 1) (f64.mul (f64.const 2) (f64.sub (local.get $s) (f64.const 2))))) (global.set $hfy (f64.const -1)) (return)))
    (global.set $hfx (f64.const -1)) (global.set $hfy (f64.add (f64.const -1) (f64.mul (f64.const 2) (f64.sub (local.get $s) (f64.const 3))))))

  ;; ---- the doors JavaScript knocks on ----
  (func (export "set_pitch") (param $w f64) (global.set $omDial (local.get $w)))
  (func (export "singing") (result f64) (global.get $om))
  (func (export "captured") (result i32) (global.get $capt))
  (func (export "set_bow") (param $x f64) (param $y f64) (global.set $bx (local.get $x)) (global.set $by (local.get $y)))
  (func (export "set_finger") (param $i i32) (param $x f64) (param $y f64) (param $on i32)
    (if (i32.eqz (local.get $i))
      (then (global.set $f0x (local.get $x)) (global.set $f0y (local.get $y)) (global.set $f0on (local.get $on)))
      (else (global.set $f1x (local.get $x)) (global.set $f1y (local.get $y)) (global.set $f1on (local.get $on)))))
  (func (export "set_params") (param $zeta f64) (param $cf f64) (param $g0 f64) (param $hop f64)
    (global.set $zeta (local.get $zeta)) (global.set $cf (local.get $cf)) (global.set $g0 (local.get $g0)) (global.set $hopLen (local.get $hop)))
  (func (export "seed") (param $s i32) (global.set $seed (i32.or (local.get $s) (i32.const 1))))
  (func (export "fam_count") (result i32) (global.get $nFam))
  (func (export "fam_omega") (param $f i32) (result f64) (call $get (global.get $OFOM) (local.get $f)))
  (func (export "fam_rep") (param $f i32) (result i32) (call $geti (global.get $OFRP) (local.get $f)))
  (func (export "fam_twin") (param $f i32) (result i32) (call $geti (global.get $OFTW) (local.get $f)))
  (func (export "mode_count") (result i32) (global.get $nModes))
  (func (export "mode_omega") (param $m i32) (result f64) (call $get (global.get $OMOM) (local.get $m)))
  (func (export "mode_class") (param $m i32) (result i32) (call $geti (global.get $OMCL) (local.get $m)))
  (func (export "mode_family") (param $m i32) (result i32) (call $geti (global.get $OMFA) (local.get $m)))
  (func (export "q_re") (param $m i32) (result f64) (call $get (global.get $OQR) (local.get $m)))
  (func (export "q_im") (param $m i32) (result f64) (call $get (global.get $OQI) (local.get $m)))
  (func (export "hz_per") (result f64) (global.get $hzPer))
  (func (export "env") (result f64) (global.get $env))
  (func (export "set_env") (param $e f64) (global.set $env (local.get $e)))
  (func (export "dom_fam") (result i32) (global.get $domFam))
  (func (export "share") (result f64) (global.get $share))
  (func (export "node_frac") (result f64) (global.get $nodeFrac))
  (func (export "progress") (result f64) (f64.min (f64.const 1) (f64.div (global.get $foundT) (f64.const 1.6))))
  (func (export "reset_found") (global.set $foundT (f64.const 0)))
  (func (export "grains_x") (result i32) (global.get $OGX))
  (func (export "grains_y") (result i32) (global.get $OGY))
  (func (export "grains_lift") (result i32) (global.get $OGL))
  (func (export "grain_count") (result i32) (global.get $nGrains))
  (func (export "field_abs") (result i32) (global.get $OWA))
  (func (export "field_re") (result i32) (global.get $OWR))
  (func (export "field_im") (result i32) (global.get $OWI))
  (func (export "max_w") (result f64) (global.get $maxW))
  (func (export "beam_k") (param $p i32) (result f64) (call $get (global.get $OK) (local.get $p)))
  (func (export "gram") (param $p i32) (param $q i32) (result f64) (call $get (global.get $OG) (i32.add (i32.mul (local.get $p) (i32.const 10)) (local.get $q))))
  (func (export "hint_bx") (result f64) (global.get $hbx))
  (func (export "hint_by") (result f64) (global.get $hby))
  (func (export "hint_fx") (result f64) (global.get $hfx))
  (func (export "hint_fy") (result f64) (global.get $hfy))
  (func (export "hint_finger") (result i32) (global.get $hfUse))
  (func (export "status") (result i32) (global.get $status))
)
