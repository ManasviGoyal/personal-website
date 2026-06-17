// Reusable GLSL snippets and full shaders, kept as template strings so they can
// be used to build THREE.ShaderMaterial instances without extra loaders.

export const noiseChunk = /* glsl */ `
  // Simplex-ish 2D/3D noise utilities (Ashima-derived, trimmed)
  vec3 mod289(vec3 x){ return x - floor(x * (1.0/289.0)) * 289.0; }
  vec4 mod289(vec4 x){ return x - floor(x * (1.0/289.0)) * 289.0; }
  vec4 permute(vec4 x){ return mod289(((x*34.0)+1.0)*x); }
  vec4 taylorInvSqrt(vec4 r){ return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v){
    const vec2 C = vec2(1.0/6.0, 1.0/3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod289(i);
    vec4 p = permute(permute(permute(
              i.z + vec4(0.0, i1.z, i2.z, 1.0))
            + i.y + vec4(0.0, i1.y, i2.y, 1.0))
            + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 0.142857142857;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ *ns.x + ns.yyyy;
    vec4 y = y_ *ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0)*2.0 + 1.0;
    vec4 s1 = floor(b1)*2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
    p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
  }

  float fbm(vec3 p){
    float f = 0.0;
    float amp = 0.5;
    for(int i=0;i<5;i++){
      f += amp * snoise(p);
      p *= 2.02;
      amp *= 0.5;
    }
    return f;
  }
`;

// ---------------------------------------------------------------------------
// Accretion disk (black hole) - swirling hot plasma ring
// ---------------------------------------------------------------------------
export const accretionVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vPos;
  void main(){
    vUv = uv;
    vPos = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const accretionFragment = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  varying vec3 vPos;
  uniform float uTime;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorC;

  ${noiseChunk}

  void main(){
    vec2 c = vUv - 0.5;
    float r = length(c) * 2.0;
    float angle = atan(c.y, c.x);

    // Doppler-style brightness asymmetry (one side brighter)
    float doppler = 0.55 + 0.45 * cos(angle - 0.6);

    // Spiraling turbulence
    float swirl = angle * 3.0 + uTime * 1.4 - r * 6.0;
    float n = fbm(vec3(cos(swirl) * r * 2.2, sin(swirl) * r * 2.2, uTime * 0.25));
    n = n * 0.5 + 0.5;

    // Radial falloff: bright inner edge, fading outer
    float inner = smoothstep(0.34, 0.46, r);
    float outer = 1.0 - smoothstep(0.55, 1.0, r);
    float ring = inner * outer;

    float heat = pow(n, 1.6) * ring * doppler;

    vec3 col = mix(uColorB, uColorA, smoothstep(0.4, 0.95, r));
    col = mix(col, uColorC, pow(1.0 - r, 2.0));
    col *= heat * 2.6;
    col += uColorA * pow(ring, 3.0) * 0.6;

    float alpha = clamp(heat * 1.6, 0.0, 1.0) * ring;
    if(alpha < 0.01) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;

// ---------------------------------------------------------------------------
// Black hole core - event horizon with photon ring + lensed halo
// ---------------------------------------------------------------------------
export const blackholeVertex = /* glsl */ `
  varying vec2 vUv;
  void main(){
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const blackholeFragment = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec3 uColor;

  void main(){
    vec2 c = vUv - 0.5;
    float r = length(c) * 2.0;

    // Photon ring — thin bright lensed light ring only (no opaque fill)
    float ring = smoothstep(0.52, 0.56, r) - smoothstep(0.56, 0.68, r);
    ring = pow(ring, 0.55);
    float flicker = 0.85 + 0.15 * sin(uTime * 3.0 + r * 40.0);

    // Soft outer halo
    float halo = smoothstep(0.68, 0.58, r) * 0.25;

    float glow = ring + halo;
    if (glow < 0.02) discard;

    vec3 col = uColor * glow * 3.4 * flicker;
    float alpha = clamp(glow * 1.4, 0.0, 1.0);
    gl_FragColor = vec4(col, alpha);
  }
`;

// ---------------------------------------------------------------------------
// Wormhole tunnel - stretched stars and bending space
// ---------------------------------------------------------------------------
export const wormholeVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vPos;
  void main(){
    vUv = uv;
    vPos = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const wormholeFragment = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  varying vec3 vPos;
  uniform float uTime;
  uniform float uSpeed;
  uniform vec3 uColorA;
  uniform vec3 uColorB;

  ${noiseChunk}

  void main(){
    // cylindrical coords along the tunnel
    float angle = atan(vPos.y, vPos.x);
    float depth = vPos.z;

    float t = uTime * uSpeed;
    float streaks = fbm(vec3(angle * 3.0, depth * 0.12 + t * 3.0, t));
    streaks = pow(abs(streaks), 1.5);

    float rings = sin(depth * 0.6 - t * 8.0) * 0.5 + 0.5;
    rings = pow(rings, 4.0);

    float bands = fbm(vec3(angle * 6.0, depth * 0.4 - t * 4.0, t * 0.5));

    vec3 col = mix(uColorA, uColorB, bands * 0.5 + 0.5);
    col *= (streaks * 1.8 + rings * 1.2);

    // brighten toward the vanishing point
    float vanish = smoothstep(-60.0, 0.0, depth);
    col += uColorB * vanish * 1.4;

    float alpha = clamp(streaks + rings * 0.6, 0.0, 1.0);
    gl_FragColor = vec4(col, alpha);
  }
`;

// ---------------------------------------------------------------------------
// Energy sphere / star surface (Dyson core, suns, planets)
// ---------------------------------------------------------------------------
export const energyVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vPos;
  varying vec2 vUv;
  uniform float uTime;
  uniform float uDisplace;

  ${noiseChunk}

  void main(){
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    float n = fbm(position * 1.6 + uTime * 0.2);
    vec3 displaced = position + normal * n * uDisplace;
    vPos = displaced;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`;

export const energyFragment = /* glsl */ `
  precision highp float;
  varying vec3 vNormal;
  varying vec3 vPos;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec3 uColorA;
  uniform vec3 uColorB;

  ${noiseChunk}

  void main(){
    float n = fbm(vPos * 2.2 + uTime * 0.3);
    n = n * 0.5 + 0.5;
    float fres = pow(1.0 - max(dot(normalize(vNormal), vec3(0.0,0.0,1.0)), 0.0), 2.0);
    vec3 col = mix(uColorA, uColorB, n);
    col += uColorB * fres * 1.6;
    col *= 1.1 + n * 0.7;
    gl_FragColor = vec4(col, 1.0);
  }
`;
