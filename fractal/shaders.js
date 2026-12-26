/* Two passes. HEIGHT adds the fine octaves to the grid from field.js and writes
   height and climate to a float texture; PAINT turns that into a printed map. */

const MAXO = 16;

const VERT = `#version 300 es
void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;

const HEIGHT = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform sampler2D grid; uniform ivec2 gridN; uniform float gridStep;
uniform vec2 size; uniform float big;
uniform int n;
uniform ivec2 cell[${MAXO}]; uniform ivec2 smask[${MAXO}];   // seed, wrap mask
uniform vec3 at[${MAXO}];                                    // fraction, cells across the view
uniform vec4 par[${MAXO}];                                   // view height, limit, view limit, fade
uniform float relief[${MAXO}];
out vec4 o;

uint hash(int ix, int iy, int s){
  uint h = (uint(ix) * 0x9E3779B1u) ^ (uint(iy) * 0x85EBCA77u) ^ uint(s);
  h ^= h >> 15; h *= 0x2C1B3C6Du; h ^= h >> 12; h *= 0x297A2D39u;
  return h ^ (h >> 15);
}
float corner(int ix, int iy, int s, vec2 p){
  uint h = hash(ix, iy, s);
  return (float(h & 1023u) / 511.5 - 1.0) * 0.5
       + (float((h >> 10) & 2047u) / 1023.5 - 1.0) * p.x + (float(h >> 21) / 1023.5 - 1.0) * p.y;
}
float noise(ivec2 c, vec2 p, int s, int mask){
  vec2 f = floor(p); p -= f; c += ivec2(f);
  int x0 = c.x & mask, x1 = (c.x + 1) & mask;
  vec2 u = p * p * p * (p * (p * 6.0 - 15.0) + 10.0);
  return mix(mix(corner(x0, c.y, s, p), corner(x1, c.y, s, p - vec2(1, 0)), u.x),
             mix(corner(x0, c.y + 1, s, p - vec2(0, 1)), corner(x1, c.y + 1, s, p - vec2(1, 1)), u.x), u.y);
}
float limit(float v, float m){ float L = (v > 0.0 ? ${LAND.toFixed(3)} : ${SEA.toFixed(3)}) * m; return L * tanh(clamp(v / L, -9.0, 9.0)); }

vec4 cubic(vec4 a, vec4 b, vec4 c, vec4 d, float t){
  return b + 0.5 * t * (c - a + t * (2.0 * a - 5.0 * b + 4.0 * c - d + t * (3.0 * (b - c) + d - a)));
}
vec4 coarse(vec2 q){
  vec2 g = q / gridStep + 0.5 * vec2(gridN - 1), f = floor(g); ivec2 i = ivec2(f); g -= f;
  vec4 r[4];
  for (int j = 0; j < 4; j++) {
    int y = clamp(i.y + j - 1, 0, gridN.y - 1);
    vec4 s[4];
    for (int k = 0; k < 4; k++) s[k] = texelFetch(grid, ivec2(clamp(i.x + k - 1, 0, gridN.x - 1), y), 0);
    r[j] = cubic(s[0], s[1], s[2], s[3], g.x);
  }
  return cubic(r[0], r[1], r[2], r[3], g.y);
}
void main(){
  vec2 q = vec2(gl_FragCoord.x - 0.5 * size.x, 0.5 * size.y - gl_FragCoord.y) / big;
  vec4 c = coarse(q);
  float x = c.x, e = c.y;
  for (int i = 0; i < n; i++) {
    vec4 p = par[i];
    float v = ${AMP.toFixed(3)} * noise(cell[i], at[i].xy + q * at[i].z, smask[i].x, smask[i].y);
    x = limit(${G.toFixed(7)} * x, p.y) + v * p.w;
    e = limit(e, p.z);
    float rug = smoothstep(0.45, 1.3, e) * (1.0 - smoothstep(1.2, 2.6, p.x));
    e += p.x * relief[i] * mix(v, 0.8 - abs(v) * 1.7, rug);
  }
  o = vec4(x, e, c.z, c.w);
}`;

const PAINT = `#version 300 es
precision highp float; precision highp sampler2D;
uniform sampler2D h; uniform vec2 size; uniform float big, y0, w, dpr;
out vec4 o;

vec3 hex(int c){ return vec3(float((c >> 16) & 255), float((c >> 8) & 255), float(c & 255)) / 255.0; }
const int WET[7] = int[7](0x86b57c, 0xa3c488, 0xc3d196, 0xe0d99d, 0xe2c184, 0xc99a68, 0xa9775a);
const int DRY[7] = int[7](0xe3cf95, 0xecd9a0, 0xf0d694, 0xe9c17d, 0xdba86b, 0xc18a5a, 0x9f6c50);
const int ICE[7] = int[7](0xe4eef0, 0xeef5f6, 0xf6fafa, 0xfdfefe, 0xffffff, 0xf4f7f8, 0xe9eef1);
const int DEEP[8] = int[8](0xcfe8ee, 0xb4dae6, 0x97c9dd, 0x7ab5d1, 0x5f9fc3, 0x4789b2, 0x35739e, 0x285f88);

vec3 land(int i, float dry, float ice){
  i = clamp(i, 0, 6);
  return mix(mix(hex(WET[i]), hex(DRY[i]), dry), hex(ICE[i]), ice);
}
vec4 px(ivec2 p){ return texelFetch(h, clamp(p, ivec2(0), ivec2(size) - 1), 0); }

void main(){
  ivec2 p = ivec2(gl_FragCoord.xy);
  vec4 c = px(p), l = px(p - ivec2(1, 0)), r = px(p + ivec2(1, 0)), d = px(p - ivec2(0, 1)), u = px(p + ivec2(0, 1));
  vec2 gx = 0.5 * vec2(r.x - l.x, u.x - d.x), ge = 0.5 * vec2(r.y - l.y, u.y - d.y);
  float coast = c.x / max(length(gx), 1e-5);                 // pixels from the shoreline
  float shore = clamp(coast + 0.5, 0.0, 1.0);

  // relief, lit from the north-west; slope is kept in view units so it looks the same at any zoom
  vec2 s = ge * big * 0.055;
  float lit = dot(normalize(vec3(-s, 1.0)), normalize(vec3(-0.55, 0.6, 0.75))) / 0.7;

  float e = max(c.y, 0.0) * 3.7, fe = clamp(length(ge) * 3.7, 1e-3, 1.0), i = floor(e);
  float dry = smoothstep(0.02, 0.5, c.z + 0.06 * c.y), ice = smoothstep(0.02, 0.16, c.w + 0.10 * max(c.y, 0.0));
  float t = clamp((e - i) / fe, 0.0, 1.0);
  vec3 ground = mix(land(int(i) - 1, dry, ice), land(int(i), dry, ice), i < 1.0 ? 1.0 : t);
  ground *= mix(vec3(0.70, 0.72, 0.84), vec3(1.0), clamp(lit, 0.0, 1.0));
  ground = mix(ground, vec3(1.0, 0.995, 0.96), 0.55 * clamp(lit - 1.0, 0.0, 1.0));

  float k = max(-c.y, 0.0) * 4.2, fk = clamp(length(ge) * 4.2, 1e-3, 1.0), j = floor(k);
  t = clamp((k - j) / fk, 0.0, 1.0);
  int J = int(min(j, 7.0));
  vec3 water = mix(hex(DEEP[max(J - 1, 0)]), hex(DEEP[J]), j < 1.0 || j > 7.0 ? 1.0 : t);
  water *= mix(1.0, clamp(lit, 0.8, 1.1), 0.22);

  vec3 col = mix(water, ground, shore);
  col = mix(col, vec3(0.10, 0.30, 0.44), 0.72 * clamp(0.55 * dpr + 0.4 - abs(coast), 0.0, 1.0));

  // the edge of the sheet
  float y = y0 + (0.5 * size.y - gl_FragCoord.y) / big * w, pxw = w / big;
  float edge = min(y, 0.5 - y) / pxw;
  col = mix(vec3(1.0), col, clamp(edge + 0.5, 0.0, 1.0));
  col = mix(col, vec3(0.07, 0.19, 0.29), clamp(1.0 * dpr - abs(edge) + 0.5, 0.0, 1.0));
  o = vec4(col, 1.0);
}`;
