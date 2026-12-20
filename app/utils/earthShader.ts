// The textures are sampled in display space for an illustrative dusk palette.
export const earthVertex = `
varying vec2 vUv;
varying vec3 vNormal;
void main(){
  vUv = uv;
  vNormal = normalMatrix * normal;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
}`;

export const earthFragment = `
uniform sampler2D dayMap, nightMap, clouds;
varying vec3 vNormal;
varying vec2 vUv;
void main(){
  vec3 n = normalize(vNormal);
  float light = dot(n, normalize(vec3(-.72,.69,-.32)));
  float day = smoothstep(-.23,.54,light);
  float edge = 1. - max(n.z,0.);
  vec3 land = texture2D(dayMap,vUv).rgb;
  float cloud = texture2D(clouds,vUv).r;
  vec3 city = texture2D(nightMap,vUv).rgb;
  vec3 surface = land * vec3(.67,.92,1.21) + vec3(.02,.10,.19);
  surface += cloud * .72;
  vec3 dark = vec3(.009,.027,.064) + land * vec3(.06,.12,.19) + cloud * .07;
  dark += pow(city.r,1.28) * vec3(2.4,1.45,.68);
  vec3 color = mix(dark,surface,day);
  float rim = pow(edge,3.) * (.26+.92*day);
  color += vec3(.18,.58,1.) * rim + vec3(.56,.85,1.)*pow(edge,9.)*(day+.24);
  gl_FragColor = vec4(color,1.);
}`;
