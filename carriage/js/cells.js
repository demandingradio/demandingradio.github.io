// Carriage: two small changes to three.js's lighting, made before anything is compiled, so a whole
// train of rooms can be lit without the lamps of one shining through the walls into another.
//  1. The sun lights nothing outside its shadow box (three.js would light it as if in open air): the
//     box follows you through the train, so far parts of a car aren't lit through the roof.
//  2. Your compartment is its own cell: its lamps light only it, and the train's other lamps (and the
//     fill light of the other cars) don't reach into it. A light outside the train (a tunnel lamp)
//     still reaches everything.
import * as THREE from '../vendor/three.module.js';

const C = THREE.ShaderChunk;
const before = [C.shadowmap_pars_fragment, C.lights_pars_begin, C.lights_fragment_begin];

C.shadowmap_pars_fragment = C.shadowmap_pars_fragment.replace(
  /(#if defined\( SHADOWMAP_TYPE_PCF \)\n\t\tfloat getShadow\([\s\S]*?)return mix\( 1\.0, shadow, shadowIntensity \);/,
  (m, a) => a + `float edgeK = smoothstep( 0.0, 0.035, min( min( shadowCoord.x, 1.0 - shadowCoord.x ), min( shadowCoord.y, 1.0 - shadowCoord.y ) ) );
			shadow *= edgeK;
			return mix( 1.0, shadow, shadowIntensity );`);

C.lights_pars_begin += `
bool inCompartment( vec3 pW ) { return pW.x > -1.34 && pW.x < 1.45 && abs( pW.z ) < 2.64; }
vec3 toWorld( vec3 v ) { return cameraPosition + transpose( mat3( viewMatrix ) ) * v; }
float cellMask( vec3 lightV, vec3 fragV ) {
	vec3 lW = toWorld( lightV );
	if ( lW.x < -2.45 || lW.x > 1.5 ) return 1.0;
	return inCompartment( lW ) == inCompartment( toWorld( fragV ) ) ? 1.0 : 0.0;
}
`;
C.lights_fragment_begin = C.lights_fragment_begin
  .replace('getPointLightInfo( pointLight, geometryPosition, directLight );', 'getPointLightInfo( pointLight, geometryPosition, directLight );\n\t\tdirectLight.color *= cellMask( pointLight.position, geometryPosition );')
  .replace('irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );', 'irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal ) * ( inCompartment( toWorld( geometryPosition ) ) ? 0.0 : 1.0 );');

const after = [C.shadowmap_pars_fragment, C.lights_pars_begin, C.lights_fragment_begin];
after.forEach((s, i) => { if (s === before[i]) console.warn('cells.js: a three.js chunk did not patch', i); });
if (!C.lights_fragment_begin.includes('cellMask') || !C.lights_fragment_begin.includes('inCompartment')) console.warn('cells.js: light loop not patched');
