// Outback: the light in the shed, worked out dot by dot on the graphics card: two lamps, the door, the flap, the sun through the joins in the iron. The same sums any 3D game uses for rough and shiny, wood and metal (they call it PBR), then stepped back down to this game’s own grain. If a computer can’t, relight gives back null and the shed’s drawn the old way.
P.parts.shedDraw.light = (picture) => {
  const { FL, H, HH, LK, pic, W } = picture;

  const w = W + 20,
    h = HH + 24,
    LIGHTS = 4,
    JOINS = [40, 82, 124, 216, 270]; // where the sun gets in

  const SUMS = `
precision highp float;
uniform sampler2D paint, stuff;
uniform vec3 air, sky;
uniform float sun;
uniform vec4 at[${LIGHTS}];
uniform vec3 colour[${LIGHTS}];
const vec2 size = vec2(${w}., ${h}.);

float high(vec2 p) { return texture2D(stuff, vec2(p.x, size.y - p.y) / size).r; }

// the 4 by 4 pattern the whole game’s drawn with
float dots(vec2 p) {
  vec2 a = mod(floor(p), 2.), b = mod(floor(p / 2.), 2.);
  float q = mod(a.x * 2. + a.y * 3. , 4.), r = mod(b.x * 2. + b.y * 3., 4.);
  return (q * 4. + r + .5) / 16.;
}

// one light on one dot. N which way the dot faces, L which way the light is. The eye’s straight above the paper
vec3 lit(vec3 N, vec3 L, vec3 skin, vec3 shine, float rough) {
  float nl = max(dot(N, L), 0.);
  if (nl <= 0.) return vec3(0.);
  vec3 half1 = normalize(L + vec3(0., 0., 1.));
  float nv = max(N.z, .08), nh = max(dot(N, half1), 0.), vh = max(half1.z, 0.),
    a = rough * rough, a2 = a * a,
    d = nh * nh * (a2 - 1.) + 1.,
    D = a2 / (3.1416 * d * d),
    k = (rough + 1.) * (rough + 1.) / 8.,
    G = nl / (nl * (1. - k) + k) * nv / (nv * (1. - k) + k);
  vec3 F = shine + (1. - shine) * pow(1. - vh, 5.);
  return (skin * (1. - F) + F * min(D * G / (4. * nl * nv) * 3.1416, 6.)) * nl;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y), q = p - vec2(10., 12.);
  vec4 m = texture2D(stuff, gl_FragCoord.xy / size);
  vec3 c = pow(texture2D(paint, gl_FragCoord.xy / size).rgb, vec3(2.2)), o;
  float me = m.r, rough = clamp(m.g, .2, 1.), metal = clamp(m.b * 1.275, 0., 1.), dither = dots(p);
  if (m.b > .98) o = c * (sky * 1.15 + .12 * air);
  else {
    float l = high(p - vec2(1., 0.)), r = high(p + vec2(1., 0.)), u = high(p - vec2(0., 1.)), d = high(p + vec2(0., 1.));
    vec3 N = normalize(vec3(clamp(l - r, -.3, .3) * 3.2, clamp(u - d, -.3, .3) * 3.2, 1.));
    // what’s sunk between its neighbours gets less of everything
    float round1 = (l + r + u + d + high(p + vec2(2., 2.)) + high(p + vec2(-2., 2.)) + high(p + vec2(2., -2.)) + high(p - 2.)) / 8.,
      open = 1. - clamp((round1 - me) * 2.4, 0., .7);
    vec3 skin = c * (1. - metal), shine = mix(vec3(.045) * smoothstep(.01, .06, c.r), c * 1.25, metal);
    // the air in the room, a bit brighter from above, and what a shiny thing sees in it
    float up = .5 - N.y * .5;
    o = skin * air * mix(.72, 1.18, up) * open;
    float glance = pow(1. - N.z, 4.) * (1. - rough) + .0;
    vec3 seen = mix(air * vec3(.5, .36, .26), air * 1.1 + sky * .5, smoothstep(.25, .75, mix(up, .5, rough * .5)));
    o += (shine * mix(1., metal, rough * .9) + glance) * seen * open;
    if (rough > .94) o += c * air * (1. - N.z) * .7;
    // daylight from nowhere in particular, but mostly from up and to the left, like everywhere else in the game
    o += lit(N, normalize(vec3(-.62, -.6, .5)), skin, shine, max(rough, .5)) * sky * .42 * open;
    for (int i = 0; i < ${LIGHTS}; i++) {
      vec3 to = vec3(at[i].xy - q, at[i].z);
      float far = length(vec3(to.x, to.y * 1.15, 0.)) / at[i].w, fall = clamp(1. - far * far, 0., 1.);
      if (fall > 0.) o += lit(N, normalize(to), skin, shine, rough) * colour[i] * fall * fall / (1. + far * far * 2.) * mix(1., open, .6);
    }
    // the sun, in stripes, where it gets through
    if (sun > 0. && q.y > ${FL}. && q.y < 166. && q.x > 0. && q.x < ${W}.) {
      float in1 = 0.;
      ${JOINS.map((x) => `{ float a = (q.x - ${x}. - (q.y - 8.) * .36) / (3. + (q.y - 8.) * .13); if (a > 0. && a < 1.) in1 = max(in1, smoothstep(0., .25, a) * smoothstep(1., .75, a)); }`).join('\n      ')}
      o += lit(N, normalize(vec3(-.5, -.62, .6)), skin, shine, rough) * vec3(1., .74, .44) * sun * step(.25 + dither * .5, in1) * (1. - q.y / 260.);
    }
  }
  // back to the game’s colours: soft at the top, and in steps
  o = o / (1. + max(max(o.r, o.g), o.b) * .28) * 1.12;
  o = pow(o, vec3(1. / 2.2));
  float b = max(max(o.r, o.g), o.b), steps = 32.;
  o *= b > .004 ? (floor(b * steps + dither) + .35) / steps / b : 1.;
  gl_FragColor = vec4(o, 1.);
}`;

  let on; // undefined before it’s been tried, then the card, or null if this computer can’t (or it’s been lost)

  // the two pictures it’s worked out from, drawn fresh each time
  const sheets = [0, 1].map(() => pic(w, h, () => {}).getContext('2d')),
    can = () => {
      if (on === undefined)
        on = LK.card({ say: 'the shed’s light', sums: SUMS, pictures: ['paint', 'stuff'], names: ['air', 'sky', 'sun', 'at', 'colour'], flip: 1, w, h });
      if (on && on.lost()) on = null;
      return !!on;
    };

  // air, sky: colours. sun: how strong. lamps: [x, y, how far off the floor, how far it reaches, [r, g, b]]
  const relight = ({ air, sky, sun, lamps }) => {
    const { card, gl, where } = on;
    sheets.forEach((g, n) => {
      gl.activeTexture(gl.TEXTURE0 + n);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, g.canvas);
    });
    gl.uniform3fv(where.air, air);
    gl.uniform3fv(where.sky, sky);
    gl.uniform1f(where.sun, sun);
    gl.uniform4fv(
      where.at,
      lamps.flatMap((q) => q.slice(0, 4)),
    );
    gl.uniform3fv(
      where.colour,
      lamps.flatMap((q) => q[4]),
    );
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return on.lost() ? sheets[0].canvas : card; // (taken away while it was at it: just the paint, this once)
  };

  Object.assign(picture, { JOINS, lightSheets: sheets, lightable: can, relight });
};
