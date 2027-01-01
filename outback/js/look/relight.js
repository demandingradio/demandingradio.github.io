// Outback: the light over a whole place, worked out dot by dot on the graphics card from the picture and what everything in it’s made of (stuff.js). Flat ground in plain light comes out exactly the colour it always was; everything else is lit by which way it faces, how shiny it is, whether it’s wet.
// K.relight gives true if it could. If not, whoever asked does it the old way.
P.parts.look.relight = (light) => {
  const { K, stuffSheet } = light;

  const LAMPS = 14;

  const SUMS = `
precision highp float;
uniform sampler2D paint, stuff, map;
uniform vec2 size, corner, eye;
uniform vec4 day;        // the colour of the air, and how much of it’s the sun
uniform vec3 sunAt, sunHue, sky;
uniform vec4 weather;    // how wet, how hard it’s raining, lightning, whether there’s a map of the lamps
uniform vec4 inside;     // indoors: left, right, where the floor starts, where it ends. Ends at 0: it’s outdoors, and the third’s the horizon, if you can see it
uniform vec3 shade;      // what a shadow does to the ground
uniform vec4 field;      // where there’s opal in the dirt
uniform float gloss, time;
uniform vec4 at[${LAMPS}];   // lamps: x, y, how high, how far it reaches
uniform vec4 hue[${LAMPS}];  // its colour, and how wide it is

vec4 made(vec2 p) { return texture2D(stuff, (floor(p) + .5) / size); }
vec3 paintAt(vec2 p) { return texture2D(paint, (floor(p) + .5) / size).rgb; }
float lum(vec3 c) { return dot(c, vec3(.3, .59, .11)); }
float hash(vec2 p) { p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float soft(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y);
}
// how high a dot stands. Nobody says for the ground, so there it’s by how light it’s painted, smoothed over, with the shadows taken off
float high(vec2 p) {
  vec4 m = made(p);
  if (m.a > .6) return m.r;
  vec3 c = texture2D(paint, (floor(p) + 1.) / size).rgb;
  if (m.a > .1 && m.a < .4) c /= shade;
  return .34 + (lum(c) - .5) * .2;
}
// the 4 by 4 pattern the whole game’s drawn with
float dots(vec2 p) {
  vec2 a = mod(floor(p), 2.), b = mod(floor(p / 2.), 2.);
  float q = mod(a.x * 2. + a.y * 3., 4.), r = mod(b.x * 2. + b.y * 3., 4.);
  return (q * 4. + r + .5) / 16.;
}
// the shine of one light on one dot. N which way the dot faces, L which way the light is, V which way you are: over the middle of the picture, so what’s shiny catches it as you go past
float glint(vec3 N, vec3 L, vec3 V, float rough) {
  float nl = max(dot(N, L), 0.);
  vec3 h = normalize(L + V);
  float nh = max(dot(N, h), 0.), a = rough * rough, a2 = a * a, d = nh * nh * (a2 - 1.) + 1.;
  return min(a2 / (d * d), 12.) * nl / (4. * mix(max(nl, .1), 1., a) * max(N.z, .1));
}
vec3 lightAt(vec2 p) {
  if (weather.w < .5) return day.rgb * day.rgb;
  vec3 k = texture2D(map, (floor(p) + .5) / size).rgb * 2.;
  k *= k;
  // (a strong light keeps its colour)
  float much = max(max(k.r, k.g), k.b), top = inside.w > 0. ? 1.18 : 1.6;
  return much > top ? k * top / much : k;
}
bool water(vec2 p) {
  vec4 m = made(p);
  if (m.a > .6) return abs(m.b - .843) < .01;
  vec3 c = paintAt(p);
  if (m.a > .1 && m.a < .4) c /= shade; // (a shadow’s bluish, and would make a river of a road)
  return inside.w < .5 && c.b - c.r * .97 > .05 && c.b > c.g * .8;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y), w = floor(p) + corner;
  vec4 m = made(p);
  vec3 c = paintAt(p), A = day.rgb * day.rgb, all1 = lightAt(p), plain = c * c * all1, o;
  c *= c;
  float dither = dots(w), wet = weather.x;
  bool thing = m.a > .6, shady = !thing && m.a > .1 && m.a < .4, matte = !thing && m.a >= .4, out1 = inside.w < .5,
    floor1 = !out1 && !thing && p.y > inside.z && p.y < inside.w && p.x > inside.x && p.x < inside.y,
    room1 = out1 ? thing || p.y > inside.z : (p.x > inside.x && p.x < inside.y && p.y < inside.w && p.y > inside.z - 64.);
  if (!room1 || (thing && m.b > .98)) {
    o = thing ? max(plain, c * .8) : plain;
  } else {
    float rough = thing ? m.g : .93, metal = thing && m.b < .8 ? m.b * 1.275 : 0.,
      pool = 0., streak = 0.; // how much it’s a mirror, and how long a lamp’s streak in it is
    bool lake = water(p);
    float l = high(p - vec2(1., 0.)), r = high(p + vec2(1., 0.)), u = high(p - vec2(0., 1.)), d = high(p + vec2(0., 1.)), me = high(p);
    float deep = thing ? 4.2 : 3.;
    vec3 N = vec3(clamp(l - r, -.3, .3) * deep, clamp(u - d, -.3, .3) * deep, 1.), V = normalize(vec3((size * .5 - p) / size.x * vec2(1.3, .9), 1.));
    float open = 1. - clamp(((l + r + u + d + high(p - 2.) + high(p + 2.) + high(p + vec2(2., -2.)) + high(p + vec2(-2., 2.))) / 8. - me) * 2., 0., .5);
    if (lake) {
      // ripples, going over slowly
      float a = sin(w.x * .21 + time * 1.3 + sin(w.y * .33 + time * .7) * 2.), b = sin(w.y * .9 - time * 1.1 + w.x * .06);
      N = vec3(a * .05, b * .12, 1.);
      open = 1.;
      rough = .16;
      pool = .55 - .36 * smoothstep(.02, .12, c.r - c.b); // (you can’t see much in a flood, it’s mostly dirt)
    } else if (!thing && !matte && out1 && wet > .3) {
      // puddles: where the ground’s low, and more of them the wetter it is
      vec2 q = w * vec2(.030, .055);
      float n = soft(q) * .62 + soft(q * 2.3 + 7.) * .28 + soft(q * 6. + 3.) * .1, e = .78 - wet * .15,
        green = smoothstep(.0, .03, c.g - c.r);
      float k = smoothstep(e, e + .035, n - green * .22);
      if (k > dither * .8 + .1) {
        pool = .42;
        rough = .14;
        N = vec3(0., 0., 1.);
        c *= .6;
        open = 1.;
        // a ring where each drop lands
        if (weather.y > .05) {
          vec2 cell = floor(w / 13.), in1 = fract(w / 13.) - .5;
          float t = time * 1.5 + hash(cell) * 9.;
          vec2 o1 = (vec2(hash(cell + floor(t)), hash(cell.yx + floor(t) + 4.)) - .5) * .5;
          float rr = length((in1 - o1) * vec2(1., 1.5)), ring = smoothstep(.09, .0, abs(rr - fract(t) * .42)) * (1. - fract(t));
          N.xy += normalize(in1 - o1 + .001) * ring * .8 * step(hash(cell + 2.), weather.y);
        }
      } else if (k > .0) c *= .78;
    }
    if (out1 && !lake && pool == 0.) {
      rough = mix(rough, min(rough, .42), wet * .8);
      if (!thing) streak = wet * .07 * (1. - smoothstep(.0, .03, c.g - c.r) * .7);
    }
    if (floor1) {
      float g1 = matte ? 0. : gloss;
      rough = mix(.9, .3, g1);
      pool = g1 * .4;
    }
    if (pool > 0.) streak = pool;
    N = normalize(N);

    // ---------- the sun and the sky (or the moon), against what a flat bit of ground gets
    float sun = shady ? 0. : day.w, facing = clamp(dot(N, sunAt) / sunAt.z, 0., 2.2), up = 1. - N.y * .35;
    vec3 body = c * (1. - metal * .5), shine = mix(vec3(.05), c * 1.1 + .02, metal);
    vec3 main1 = A * mix(up, facing, sun) * open, extra = max(all1 - A, 0.);
    if (weather.z > 0.) main1 += vec3(.5, .56, .75) * weather.z * clamp(dot(N, normalize(vec3(.6, -.5, .45))) / .5, 0., 2.);
    o = body * main1;
    float glass = thing ? smoothstep(.2, .15, rough) : 0.;
    // what a shiny thing sees: the sky above it, the dirt in front of it
    vec3 seen = mix(A * vec3(.42, .25, .17), sky * A, smoothstep(-.32, .3, -N.y + .08));
    o += shine * seen * (metal * .6 + (1. - rough) * .3) * open;
    // the sky going over the glass as you go past it
    if (glass > 0.) o += sky * A * glass * (.05 + .3 * smoothstep(.55, .95, sin((w.x + w.y * .7) * .045 + p.x * .035)));
    if (rough > .94 && thing) o += c * A * (1. - N.z) * .5;
    o += shine * sunHue * glint(N, sunAt, V, rough) * sun * A * (thing ? 1.5 : .5);

    // ---------- lamps, windows, fires, headlights
    float sum = 0., face = 0.;
    vec3 spark = vec3(0.);
    for (int i = 0; i < ${LAMPS}; i++) {
      if (at[i].w <= 0.) continue;
      vec2 to = at[i].xy - p;
      float k = clamp(1. - length(to * vec2(1., 1.2)) / at[i].w, 0., 1.);
      if (k > 0.) {
        vec3 L = normalize(vec3(to, at[i].z));
        sum += k;
        face += k * min(max(dot(N, L), 0.) / L.z, 3.);
        spark += hue[i].rgb * glint(N, L, V, rough) * k * k;
      }
      // and the long streak a light leaves in water
      if (streak > 0. && to.y < 0.) {
        float y = -to.y, x = (to.x + sin(w.y * .9 + time * 2.) * (lake ? 1.6 : .8) * (floor1 ? 0. : 1.)) / (hue[i].w + y * .05),
          s = exp(-x * x * 1.4) * smoothstep(0., 5., y) * clamp(1. - y / (at[i].w * 1.1), 0., 1.);
        if (lake) s *= .45 + .55 * step(.35, fract(w.y * .31 + sin(w.x * .2 + time) * .2));
        spark += hue[i].rgb * s * streak * 26. * (floor1 ? .2 : 1.);
      }
    }
    o += body * extra * (sum > 0. ? mix(1., face / sum, .85) : 1.) * mix(1., open, .7) + shine * spark;

    // ---------- what’s standing over it, upside down
    if (pool > 0.) {
      vec3 back = lake ? mix(sky * A * .8, c * all1 * 1.1, .6) : out1 ? mix(sky * A * .7, c * all1, .35) : vec3(0.);
      float foot = -1., step1 = 3.;
      vec2 q;
      for (int i = 1; i < 23; i++) {
        q = p - vec2(0., float(i) * step1);
        if (q.y < 0.) break;
        vec4 k = made(q);
        if (k.a > .6 && abs(k.b - .843) > .01) { foot = float(i) * step1; break; }
        if (floor1 && q.y < inside.z) { foot = p.y - inside.z; break; }
      }
      float much = pool;
      if (foot > 0.) {
        float bend = lake ? sin(w.y * .8 + time * 1.7) * (1. + foot * .04) : floor1 ? (dither - .5) * foot * .12 : 0.;
        q = p - vec2(bend, foot * 2.);
        vec4 k = made(q);
        bool wall = floor1 && p.y - foot <= inside.z + .5;
        if (q.y > 0. && (k.a > .6 || wall)) {
          vec3 s = paintAt(q);
          back = s * s * lightAt(q) * (k.b > .98 ? 2. : 1.);
          much *= clamp(1. - foot / 70., 0., 1.);
        } else if (floor1) much = 0.;
      } else if (floor1) much = 0.;
      o = mix(o, floor1 ? o * .75 + back * .8 : back, much);
    }
    // the sun breaking up on the water
    if (lake && !shady) {
      vec2 z = floor(w / vec2(3., 1.));
      float s = sin(z.x * .8 + time * 1.1 + sin(z.y * .5 + time * .6) * 3.) * sin(z.y * 1.7 - time * 1.4 + z.x * .13) + (hash(z + floor(time * 3.)) - .5) * .5;
      o += sunHue * A * step(1.08 - day.w * .28, s) * day.w * 1.5;
    }
    // salt, and white dirt from down a shaft: it glitters
    if (out1 && !thing && !lake && min(min(c.r, c.g), c.b) > .5) {
      float h = hash(w + 3.);
      o += sunHue * A * step(.985, h) * smoothstep(.75, .95, sin((w.x - eye.x) * .11 + (w.y - eye.y) * .07 + h * 900.)) * day.w * (1. - wet) * 1.6;
    }
    // opal: chips of it in the pale dirt, that wink as you go past
    if (field.z > 0. && !thing && w.x > field.x && w.x < field.z && w.y > field.y && w.y < field.w) {
      vec2 z = floor(w / 7.), in2 = floor(mod(w, 7.));
      float h = hash(z + 11.);
      if (h > .86 && in2.x == floor(hash(z + 5.) * 6.) && in2.y == floor(hash(z + 8.) * 6.)) {
        float t = fract(h * 91. + (w.x - eye.x) * .012 + (w.y - eye.y) * .017);
        vec3 f = clamp(abs(fract(t + vec3(0., .67, .33)) * 6. - 3.) - 1., 0., 1.);
        o += (f * .9 + .08) * smoothstep(.5, .9, sin((w.x - eye.x) * .09 + (w.y - eye.y) * .06 + h * 60.)) * max(lum(all1), .12) * 1.4;
      }
    }
  }
  // soft at the top, and in steps against what it’d be if it were flat
  float top = max(max(o.r, o.g), o.b);
  if (top > .75) o *= (.75 + (top - .75) / (1. + (top - .75) * 1.6)) / top;
  float was = lum(plain) + .0006, k = sqrt((lum(o) + .0006) / was), e1 = k - 1., q1 = 1. + sign(e1) * floor(max(abs(e1) * 20. - .5, 0.) + dither * .9) / 20.;
  o *= k > 0. ? (q1 * q1) / (k * k) : 1.;
  gl_FragColor = vec4(sqrt(clamp(o, 0., 1.)), 1.);
}`;

  let on, // undefined before it’s been tried, then the card, or null if this computer can’t (or it’s been lost)
    kept = [0, 0];

  K.lightable = () => {
    if (on === undefined)
      on = K.card({
        say: 'the light',
        sums: SUMS,
        pictures: ['paint*', 'stuff', 'map'],
        names: ['size', 'corner', 'eye', 'day', 'sunAt', 'sunHue', 'sky', 'weather', 'inside', 'shade', 'field', 'gloss', 'time', 'at', 'hue'],
      });
    if (on && on.lost()) on = null;
    return !!on;
  };

  // the slow part, once, while the game’s loading: making the sums ready, and doing them on a picture of nothing
  K.warm = () => {
    if (!K.lightable()) return;
    const c = document.createElement('canvas');
    c.width = c.height = 16;
    K.fresh(16, 16);
    K.relight(c.getContext('2d'), 16, 16, { air: [0, 0, 0], sun: [1, 1, 0, [0, 0, 0]], sky: [0, 0, 0], map: c, lamps: [] });
  };

  const send = (gl, n, im) => {
      gl.activeTexture(gl.TEXTURE0 + n);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
    },
    unit = (x, y, z) => {
      const n = Math.hypot(x, y, z);
      return [x / n, y / n, z / n];
    },
    lin = (c) => c.map((v) => (v / 255) ** 2);

  // o.air: the colour of the light, 0 to 255. o.sun: [lean, long, how much of the light is the sun’s, its colour]. o.sky: the colour of the sky. o.map: the lamps, as a picture at half brightness, or null. o.lamps: [x, y, how high, reach, colour, how bright, how wide], on the screen
  K.relight = (g, vw, vh, o) => {
    if (!K.solid || K.mute || !K.lightable()) return false;
    const { card, gl, where } = on,
      c = g.canvas;
    if (c.width !== vw || c.height !== vh || stuffSheet.width !== vw || stuffSheet.height !== vh) return false;
    if (kept[0] !== vw || kept[1] !== vh) {
      card.width = vw;
      card.height = vh;
      gl.viewport(0, 0, vw, vh);
      gl.uniform2f(where.size, vw, vh);
      kept = [vw, vh];
    }
    send(gl, 0, c);
    send(gl, 1, stuffSheet);
    if (o.map) send(gl, 2, o.map);
    const t = g.getTransform(),
      [lean, long, much, hue] = o.sun,
      L = o.lamps
        .map((q) => [q, q[5] * q[3] * (1 - Math.min(1, Math.hypot(q[0] - vw / 2, (q[1] - vh / 2) * 1.4) / (vw * 0.9)))])
        .filter((q) => q[1] > 0)
        .sort((a, b) => b[1] - a[1])
        .slice(0, LAMPS)
        .map((q) => q[0]),
      at = new Float32Array(LAMPS * 4),
      col = new Float32Array(LAMPS * 4);
    L.forEach(([x, y, z, r, k, b, wide = 2], i) => {
      at.set([x + t.e, y + t.f, z, r], i * 4);
      col.set([...lin(k).map((v) => v * b), wide], i * 4);
    });
    gl.uniform2f(where.corner, (o.cx || 0) - t.e, (o.cy || 0) - t.f);
    gl.uniform2fv(where.eye, o.eye || [0, 0]);
    gl.uniform4f(where.day, ...o.air.map((v) => v / 255), much);
    gl.uniform3f(where.sunAt, ...unit(-lean, -0.1 - long, 0.95)); // (lean below nought: it’s on the right)
    gl.uniform3fv(where.sunHue, lin(hue));
    gl.uniform3fv(where.sky, lin(o.sky));
    gl.uniform4f(where.weather, o.wet || 0, o.rain || 0, o.flash || 0, o.map ? 1 : 0);
    gl.uniform4fv(where.inside, o.inside || [0, 0, 0, 0]);
    gl.uniform3fv(where.shade, o.shade || [1, 1, 1]);
    gl.uniform4fv(where.field, o.field || [0, 0, 0, 0]);
    gl.uniform1f(where.gloss, o.gloss || 0);
    gl.uniform1f(where.time, (o.time || 0) % 900);
    gl.uniform4fv(where.at, at);
    gl.uniform4fv(where.hue, col);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (on.lost()) return false; // (taken away while it was at it)
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    g.drawImage(card, 0, 0);
    g.restore();
    return true;
  };
};
