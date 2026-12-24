import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const clamp = THREE.MathUtils.clamp;
const lerp = THREE.MathUtils.lerp;
const smooth = (min, max, n) => THREE.MathUtils.smoothstep(n, min, max);

function radialShadow(scene, glass) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const context = canvas.getContext('2d');
  const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 63);
  gradient.addColorStop(0, glass ? 'rgba(43,18,50,.36)' : 'rgba(20,4,30,.4)');
  gradient.addColorStop(0.5, 'rgba(20,4,30,.22)');
  gradient.addColorStop(1, 'rgba(20,4,30,0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  const material = new THREE.MeshBasicMaterial({
    map: new THREE.CanvasTexture(canvas),
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.8), material);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = glass ? -1.395 : -1.53;
  if (glass) shadow.scale.set(0.69, 0.78, 1);
  scene.add(shadow);
}

function pouchFace(side) {
  const rows = 40,
    columns = 34,
    vertices = [],
    uv = [],
    indices = [];
  for (let row = 0; row <= rows; row++) {
    const v = row / rows;
    for (let col = 0; col <= columns; col++) {
      const u = col / columns,
        x = u * 2 - 1;
      const edge = Math.pow(Math.abs(x), 8);
      const top = Math.pow(v, 18);
      const bottom = Math.pow(1 - v, 16);
      const width = lerp(0.86, 1.02, v) - 0.075 * (top + bottom) * edge;
      const y = lerp(-1.36, 1.36, v) + (0.09 * bottom - 0.12 * top) * edge;
      const bulge =
        (1 - Math.pow(Math.abs(x), 2.6)) *
        (0.74 * Math.sin(Math.PI * v) ** 0.7 + 0.22 * (1 - v));
      const creases =
        0.031 * Math.sin(x * 26 + v * 19) * edge * Math.sin(Math.PI * v);
      const zip = 0.018 * Math.exp(-Math.pow((v - 0.82) / 0.014, 2));
      vertices.push(
        x * width,
        y,
        side * (0.018 + bulge * 0.27 + creases + zip),
      );
      uv.push(u, v);
      if (row < rows && col < columns) {
        const i = row * (columns + 1) + col;
        if (side > 0)
          indices.push(
            i,
            i + 1,
            i + columns + 1,
            i + 1,
            i + columns + 2,
            i + columns + 1,
          );
        else
          indices.push(
            i,
            i + columns + 1,
            i + 1,
            i + 1,
            i + columns + 1,
            i + columns + 2,
          );
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(vertices, 3),
  );
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function backTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 768;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createLinearGradient(0, 0, 512, 768);
  gradient.addColorStop(0, '#e9d5f5');
  gradient.addColorStop(0.56, '#c7a0df');
  gradient.addColorStop(1, '#f2e2f8');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 512, 768);
  ctx.strokeStyle = '#f3eafa';
  ctx.lineWidth = 15;
  ctx.strokeRect(12, 12, 488, 744);
  ctx.fillStyle = '#4d1b66';
  ctx.textAlign = 'center';
  ctx.font = '900 70px Arial';
  ctx.fillText('UBEBA', 256, 285);
  ctx.font = '600 21px Arial';
  ctx.fillText('100% Natural Ube Powder', 256, 323);
  ctx.fillRect(111, 373, 290, 2);
  ctx.font = '18px Arial';
  ctx.fillText('Grown in the Philippines', 256, 423);
  ctx.fillText('Packed in Scotland', 256, 454);
  ctx.fillText('100 g', 256, 534);
  return new THREE.CanvasTexture(canvas);
}

async function makePouch(renderer, root) {
  const front = await new THREE.TextureLoader().loadAsync(
    '/assets/pouch-front.webp',
  );
  const back = backTexture();
  for (const texture of [front, back]) {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  }
  for (const [side, texture] of [
    [1, front],
    [-1, back],
  ]) {
    root.add(
      new THREE.Mesh(
        pouchFace(side),
        new THREE.MeshPhysicalMaterial({
          map: texture,
          roughness: 0.72,
          metalness: 0.04,
          clearcoat: 0.19,
          clearcoatRoughness: 0.58,
          side: THREE.DoubleSide,
        }),
      ),
    );
  }
  return () => {};
}

function lathe(profile, segments = 56) {
  return new THREE.LatheGeometry(
    profile.map(([x, y]) => new THREE.Vector2(x, y)),
    segments,
  );
}

const materialNoise = `
float latteHash(vec3 p) {
  p = fract(p * vec3(.1031, .1030, .0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.x + p.y) * p.z);
}
float latteNoise(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  vec2 s = vec2(0.0, 1.0);
  return mix(
    mix(mix(latteHash(i+s.xxx),latteHash(i+s.yxx),f.x),mix(latteHash(i+s.xyx),latteHash(i+s.yyx),f.x),f.y),
    mix(mix(latteHash(i+s.xxy),latteHash(i+s.yxy),f.x),mix(latteHash(i+s.xyy),latteHash(i+s.yyy),f.x),f.y),f.z);
}
float latteFbm(vec3 p) {
  return latteNoise(p) * .58 + latteNoise(p * 2.02 + 4.7) * .28 + latteNoise(p * 4.07 + 11.3) * .14;
}
`;

function glassMaterial(capture) {
  const uniforms = {
    backdrop: { value: capture.texture },
    pixelSize: { value: new THREE.Vector2() },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    vertexShader: `
      varying vec3 viewNormal, viewRay, wall;
      void main() {
        wall = position;
        viewNormal = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        viewRay = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform sampler2D backdrop;
      uniform vec2 pixelSize;
      varying vec3 viewNormal, viewRay, wall;
      void main() {
        vec3 n = normalize(viewNormal), v=normalize(viewRay);
        vec2 uv = gl_FragCoord.xy * pixelSize;
        float facing = clamp(dot(n,v),0.0,1.0);
        float fresnel = .035 + .965*pow(1.0-facing,5.0);
        float base = 1.0-smoothstep(-1.365,-1.195,wall.y);
        float lip = smoothstep(1.024,1.070,wall.y);
        vec3 refraction = refract(-v,n,1.0/1.48);
        vec2 distortion = (refraction.xy + v.xy) * (.032 + .061*base + .033*lip);
        vec3 refracted = texture2D(backdrop,clamp(uv+distortion,.001,.999)).rgb;
        vec3 reflection = reflect(-v,n);
        float softbox = exp(-pow((reflection.x+.57)*9.4,2.0)-pow((reflection.y-.26)*1.7,2.0));
        float kicker = exp(-pow((reflection.x-.78)*16.0,2.0)-pow((reflection.y-.56)*1.85,2.0));
        float vertical = exp(-pow((reflection.x+.17)*40.0,2.0)-pow((reflection.y+.25)*1.4,2.0));
        float darkEdge = smoothstep(.26,.87,fresnel)*(.37+.23*base);
        float internal = (softbox*.43 + kicker*.57 + vertical*.12 + lip*.14 + base*.07);
        vec3 tint=vec3(.97,.94,.985);
        vec3 color = refracted*tint*(1.0-darkEdge) + vec3(1.0,.97,1.0)*internal;
        gl_FragColor=vec4(color,1.0);
        #include <colorspace_fragment>
      }
    `,
  });
  return { material, uniforms };
}

function studioBackdrop(scene, hero) {
  const material = new THREE.ShaderMaterial({
    toneMapped: false,
    uniforms: {
      paper: { value: new THREE.Color(hero ? '#f6ebff' : '#f4e7f7') },
      light: { value: new THREE.Color('#fff6ef') },
      shade: { value: new THREE.Color('#d8bbdf') },
    },
    vertexShader: `
      varying vec2 studioPoint;
      void main() {
        studioPoint = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 studioPoint;
      uniform vec3 paper, light, shade;
      void main() {
        float key = exp(-length((studioPoint-vec2(-1.85,1.8))*vec2(.48,.39))*1.5);
        float sweep = smoothstep(-1.6,3.4,studioPoint.x-studioPoint.y*.34);
        float heel = exp(-pow((studioPoint.y+1.53)*1.18,2.0))*.21;
        vec3 color = mix(mix(paper,shade,sweep*.51+heel),light,key*.66);
        gl_FragColor = vec4(color,1.0);
        #include <colorspace_fragment>
      }
    `,
  });
  const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), material);
  backdrop.position.set(0, 0, -3.8);
  scene.add(backdrop);
}

function milkMaterial() {
  const uniforms = {
    lattePour: { value: 0 },
    latteMix: { value: 0 },
    latteTime: { value: 0 },
    latteStir: { value: 0 },
    milkTone: { value: new THREE.Color('#fff8f0') },
    ubeTone: { value: new THREE.Color('#9741ba') },
    ubeDeep: { value: new THREE.Color('#4c1966') },
  };
  const material = new THREE.MeshPhysicalMaterial({
    roughness: 0.3,
    clearcoat: 0.22,
    clearcoatRoughness: 0.24,
    sheen: 0.29,
    sheenColor: '#dca9e8',
    sheenRoughness: 0.8,
  });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 lattePoint;
        uniform float latteTime, latteStir;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        lattePoint = position;
        float radial = length(position.xz);
        float wave = sin(radial * 17.0 - latteTime * 5.5) * .009
          + sin(position.x * 8.0 + position.z * 7.0 - latteTime * 3.1) * .005;
        transformed.y += wave * latteStir * (1.0 - smoothstep(.58,.75,radial))
          * smoothstep(.88, .98, position.y);`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 lattePoint;
        uniform float lattePour, latteTime, latteMix;
        uniform vec3 milkTone, ubeTone, ubeDeep;
        ${materialNoise}`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec3 q = lattePoint;
        float theta = (1.0-q.y)*1.55 + latteTime*.18;
        mat2 twist=mat2(cos(theta),-sin(theta),sin(theta),cos(theta));
        q.xz=twist*q.xz;
        vec3 p = q * vec3(5.2, 6.8, 5.2);
        vec3 warp = vec3(latteFbm(p*.59+vec3(1.,-.19*latteTime,3.)),
          latteFbm(p*.74+vec3(9.,-.12*latteTime,11.)),
          latteFbm(p*.68+vec3(13.,-.16*latteTime,5.)));
        float curl = latteFbm(p + 3.4*(warp-.5));
        float ribbon = smoothstep(.41,.69,curl);
        float front = q.y+(warp.x-.48)*.64+(ribbon-.45)*.26;
        float concentrated = smoothstep(.87-.54*lattePour,.99-.49*lattePour,front);
        float veins = smoothstep(.57,.65,curl + sin(p.y*1.9 + warp.z*8.)*.061);
        float diluted = .58 + .21*ribbon + .16*smoothstep(.0,.9,q.y);
        float purple = lattePour*mix(
          clamp(concentrated*(.81 + .16*ribbon) + veins*.22*smoothstep(.11,.75,front),0.,1.),
          diluted, latteMix);
        vec3 ube = mix(ubeTone, ubeDeep, smoothstep(.32,.78,warp.y)*.59);
        diffuseColor.rgb *= mix(milkTone, ube, purple);`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        totalEmissiveRadiance += diffuseColor.rgb * (.13 + .13 * (1.0 - lattePour));`,
      );
  };
  return { material, uniforms };
}

function irregularCube() {
  const geometry = new RoundedBoxGeometry(0.48, 0.45, 0.47, 5, 0.045);
  const positions = geometry.attributes.position;
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    const y = positions.getY(i);
    const z = positions.getZ(i);
    const wobble = Math.sin(x * 18 + z * 20) * Math.sin(y * 17 - z * 9) * 0.012;
    positions.setXYZ(
      i,
      x * (1 + y * 0.4) + wobble,
      y + wobble * 0.8,
      z * (1 - y * 0.32) + wobble,
    );
  }
  return geometry;
}

function iceMaterial(capture) {
  return new THREE.ShaderMaterial({
    uniforms: {
      iceBackdrop: { value: capture.texture },
      icePixel: { value: new THREE.Vector2() },
    },
    vertexShader: `
      varying vec3 icePoint, iceNormal, iceView;
      void main() {
        icePoint = position;
        iceNormal = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        iceView = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform sampler2D iceBackdrop;
      uniform vec2 icePixel;
      varying vec3 icePoint, iceNormal, iceView;
      ${materialNoise}
      void main() {
        vec3 p=icePoint;
        vec3 v=normalize(iceView);
        vec3 raw=normalize(iceNormal);
        float textureScale=latteNoise(p*83.0);
        float fault=latteFbm(p*vec3(22.0,28.0,25.0) + 1.4*latteNoise(p*9.0));
        vec3 slope=vec3(latteNoise(p*42.0),latteNoise(p*46.0+5.0),latteNoise(p*38.0+7.0))-.5;
        vec3 n=normalize(raw+slope*.095);
        float edge=pow(1.0-clamp(dot(n,v),0.0,1.0),3.1);
        vec3 through=refract(-v,n,1.0/1.31);
        vec2 uv=gl_FragCoord.xy*icePixel;
        vec2 shift=(through.xy+v.xy)*(.15+fault*.042);
        vec3 seen=texture2D(iceBackdrop,clamp(uv+shift,.002,.998)).rgb;
        vec3 reflected=reflect(-v,n);
        float softbox=exp(-pow((reflected.x+.58)*6.4,2.0)-pow((reflected.y-.64)*1.8,2.0));
        float kicker=exp(-pow((reflected.x-.79)*11.5,2.0)-pow((reflected.y-.36)*1.9,2.0));
        float crack=(1.0-smoothstep(.008,.047,abs(fault-.47)))*smoothstep(.47,.76,textureScale);
        vec3 cells=p*61.0;
        float air=(1.0-smoothstep(.024,.055,length(fract(cells)-.5)))
          *step(.74,latteHash(floor(cells)));
        float cloudy=smoothstep(.49,.82,latteFbm(p*13.0))*mix(.12,.36,(1.0-smoothstep(0.0,.15,length(p))));
        vec3 tint=vec3(.87,.78,.94);
        vec3 edgeColor=vec3(.28,.17,.34);
        vec3 color=mix(seen*tint,edgeColor,edge*.47);
        color=mix(color,vec3(.93,.89,.95),cloudy);
        color+=(softbox*.36+kicker*.54+crack*.23+air*.35)*vec3(1.0,.97,1.0);
        gl_FragColor=vec4(color,1.0);
        #include <colorspace_fragment>
      }
    `,
  });
}

function condensation(root) {
  const count = 156;
  const mesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(1, 7, 5),
    new THREE.MeshPhysicalMaterial({
      color: '#fcf3ff',
      roughness: 0.08,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.65,
      transparent: true,
      opacity: 0.3,
      depthWrite: false,
    }),
    count,
  );
  const drop = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const angle = i * 2.399963 + Math.sin(i * 12.41) * 0.47;
    const random = Math.sin(i * 12.9898 + 5.7) * 43758.5453;
    const height = -0.98 + (random - Math.floor(random)) * 1.89;
    const radius = 0.708 + (height + 1.18) * 0.056;
    const size = 0.004 + Math.pow((i * 0.29823) % 1, 3) * 0.018;
    drop.position.set(
      Math.sin(angle) * radius,
      height,
      Math.cos(angle) * radius,
    );
    drop.rotation.set(0, angle, Math.sin(i * 11) * 0.13);
    drop.scale.set(size, size * 1.17, size * 0.4);
    drop.updateMatrix();
    mesh.setMatrixAt(i, drop.matrix);
  }
  mesh.renderOrder = 5;
  root.add(mesh);
}

function makeStream(color, x, z) {
  const points = Array.from({ length: 11 }, (_, i) => {
    const t = i / 10;
    return new THREE.Vector3(
      0.37 * t * t + 0.028 * Math.sin(t * 5),
      t,
      -0.15 * t * t,
    );
  });
  const mesh = new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(points),
      36,
      0.032,
      10,
      false,
    ),
    new THREE.MeshPhysicalMaterial({ color, roughness: 0.24, clearcoat: 0.52 }),
  );
  mesh.position.set(x, 0, z);
  return mesh;
}

function makeLatte(root, hero, capture, iceCapture) {
  const glassOptics = glassMaterial(capture);
  // The closed lathe profile includes the inside wall, rolled lip and thick heel.
  const glass = new THREE.Mesh(
    lathe(
      [
        [0, -1.387],
        [0.42, -1.387],
        [0.6, -1.383],
        [0.648, -1.368],
        [0.674, -1.342],
        [0.687, -1.309],
        [0.699, -1.237],
        [0.707, -1.18],
        [0.755, -0.36],
        [0.799, 0.45],
        [0.826, 0.97],
        [0.829, 1.034],
        [0.828, 1.053],
        [0.82, 1.069],
        [0.806, 1.073],
        [0.793, 1.064],
        [0.786, 1.046],
        [0.784, 1.008],
        [0.756, 0.45],
        [0.714, -0.38],
        [0.666, -1.13],
        [0.65, -1.197],
        [0.625, -1.229],
        [0.585, -1.244],
        [0.51, -1.25],
        [0.32, -1.25],
        [0, -1.25],
      ],
      96,
    ),
    glassOptics.material,
  );
  glass.renderOrder = 4;
  root.add(glass);
  const milk = milkMaterial();
  const drink = new THREE.Mesh(
    lathe(
      [
        [0, 0],
        [0.615, 0],
        [0.642, 0.016],
        [0.657, 0.043],
        [0.679, 0.22],
        [0.701, 0.44],
        [0.732, 0.71],
        [0.764, 0.985],
        [0.76, 0.998],
        [0.746, 1.003],
        [0.69, 1.0],
        [0.53, 0.994],
        [0.34, 0.994],
        [0.15, 0.994],
        [0, 0.994],
      ],
      84,
    ),
    milk.material,
  );
  drink.position.y = -1.243;
  root.add(drink);

  const ice = iceMaterial(iceCapture);
  const iceGroup = new THREE.Group();
  root.add(iceGroup);
  const iceGeometry = irregularCube();
  const positions = [
    [-0.3, -0.04, 0.16],
    [0.24, 0.02, 0.1],
    [-0.02, 0.14, -0.26],
    [0.23, -0.22, -0.26],
    [-0.26, -0.23, -0.19],
    [0.07, -0.33, 0.31],
  ];
  const cubes = positions.map((_, i) => {
    const mesh = new THREE.Mesh(iceGeometry, ice);
    mesh.rotation.set(0.42 + i * 0.49, -0.34 + i * 0.78, 0.57 - i * 0.37);
    mesh.scale.set(
      1.05 + (i % 3) * 0.06,
      0.84 + (i % 2) * 0.11,
      1.07 - (i % 3) * 0.08,
    );
    mesh.renderOrder = 2;
    iceGroup.add(mesh);
    return mesh;
  });
  condensation(root);
  const milkStream = makeStream('#fff0e0', 0.12, 0.04);
  const ubeStream = makeStream('#621d82', -0.21, 0.04);
  root.add(milkStream, ubeStream);

  const animate = (progress, time) => {
    const fill = smooth(0.18, 0.96, progress);
    const pour = smooth(1.12, 1.96, progress);
    const mix = smooth(2.09, 2.96, progress) * (hero ? 0.27 : 0.86);
    const surface = lerp(-1.23, 0.84, fill);
    const milkFlow =
      smooth(0.1, 0.32, progress) * (1 - smooth(0.8, 1.0, progress));
    const ubeFlow =
      smooth(1.06, 1.31, progress) * (1 - smooth(1.81, 2.04, progress));
    const stir = smooth(2, 2.28, progress) * (1 - smooth(2.79, 3.02, progress));
    drink.visible = fill > 0.008;
    drink.scale.y = Math.max(0.025, surface + 1.243);
    drink.scale.x = drink.scale.z = lerp(0.865, 1, fill);
    milk.uniforms.latteTime.value = time + progress * 1.2;
    milk.uniforms.lattePour.value = pour;
    milk.uniforms.latteMix.value = mix;
    milk.uniforms.latteStir.value =
      0.18 + 0.62 * Math.max(milkFlow, ubeFlow, stir);
    for (let i = 0; i < cubes.length; i++) {
      const cube = cubes[i];
      const [x, y, z] = positions[i];
      const resting =
        i === 2 ? -0.69 : i === 3 ? -0.76 : -1.0 + (i % 3) * 0.065;
      const start = i * 0.114;
      const intro = hero ? 1 : smooth(start, start + 0.49, time);
      const dropHeight = 1.56 + (i % 2) * 0.12;
      cube.visible = hero || time >= start || fill > 0.02;
      const buoyant =
        surface + y - 0.1 + Math.sin(time * 1.22 + i * 1.56) * 0.016;
      const settle = lerp(dropHeight, resting, intro);
      const lift = smooth(0.12, 0.79, fill);
      cube.position.set(x, lerp(settle, buoyant, lift), z);
      cube.rotation.z =
        0.57 -
        i * 0.37 +
        0.23 * (1 - intro) +
        Math.sin(time * 0.91 + i) * 0.024;
    }
    for (const [stream, flow, phase] of [
      [milkStream, milkFlow, 0],
      [ubeStream, ubeFlow, 1],
    ]) {
      stream.visible = !hero && flow > 0.01;
      stream.position.y = surface - 0.013;
      stream.scale.set(0.55 + flow * 0.45, 2.06 - surface, 0.56 + flow * 0.44);
      stream.rotation.y = -0.16 + Math.sin(time * 4.1 + phase) * 0.11;
    }
  };
  return { animate, glass, glassOptics, iceGroup, ice };
}

export async function mountScene(element, kind) {
  const hero = kind === 'hero-latte';
  const pouch = kind === 'pouch';
  const mount = element.querySelector('.scene-mount');
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const context = canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  });
  if (!context) return null;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: true,
  });
  const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
  renderer.setPixelRatio(ratio);
  renderer.transmissionResolutionScale = 0.78;
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  const scene = new THREE.Scene();
  if (!pouch) {
    scene.background = new THREE.Color(hero ? '#f6ebff' : '#f1e5f5');
    studioBackdrop(scene, hero);
  }
  const room = new RoomEnvironment(),
    generator = new THREE.PMREMGenerator(renderer);
  const environment = generator.fromScene(room, 0.075, { size: 128 });
  scene.environment = environment.texture;
  scene.environmentIntensity = pouch ? 0.66 : 1.12;
  room.dispose();
  generator.dispose();
  const root = new THREE.Group();
  scene.add(root);
  scene.add(
    new THREE.HemisphereLight(
      pouch ? '#faf0ff' : '#fff9f2',
      pouch ? '#a785c4' : '#cab6cf',
      pouch ? 1.7 : 0.72,
    ),
  );
  const key = new THREE.DirectionalLight(
    pouch ? '#fff3ff' : '#fff4eb',
    pouch ? 2.35 : 1.85,
  );
  key.position.set(-3, 5, 6);
  scene.add(key);
  const fill = new THREE.DirectionalLight(
    pouch ? '#d8b5fa' : '#ede4ff',
    pouch ? 1.65 : 1.25,
  );
  fill.position.set(4, 3, -3);
  scene.add(fill);
  radialShadow(scene, !pouch);
  const capture = pouch
    ? null
    : new THREE.WebGLRenderTarget(1, 1, {
        samples: 2,
        type: THREE.HalfFloatType,
      });
  const iceCapture = pouch
    ? null
    : new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType });
  let latte;
  let animateModel;
  try {
    if (pouch) animateModel = await makePouch(renderer, root);
    else {
      latte = makeLatte(root, hero, capture, iceCapture);
      animateModel = latte.animate;
    }
  } catch (error) {
    capture?.dispose();
    iceCapture?.dispose();
    environment.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    throw error;
  }
  const camera = new THREE.PerspectiveCamera(hero ? 30 : 32, 1, 0.1, 30);
  camera.position.set(
    0,
    hero ? 1.8 : pouch ? 1.1 : 1.72,
    hero ? 6.7 : pouch ? 6.1 : 6.7,
  );
  camera.lookAt(0, hero ? 0.13 : pouch ? 0 : 0.17, 0);
  const resize = () => {
    if (!element.clientWidth || !element.clientHeight) return;
    renderer.setSize(element.clientWidth, element.clientHeight, false);
    if (latte) {
      const resolution = renderer.getDrawingBufferSize(new THREE.Vector2());
      capture.setSize(resolution.x, resolution.y);
      iceCapture.setSize(resolution.x, resolution.y);
      latte.ice.uniforms.icePixel.value.set(1 / resolution.x, 1 / resolution.y);
      latte.glassOptics.uniforms.pixelSize.value.set(
        1 / resolution.x,
        1 / resolution.y,
      );
    }
    camera.aspect = element.clientWidth / element.clientHeight;
    if (!pouch) camera.zoom = Math.min(1, camera.aspect / 0.83);
    camera.updateProjectionMatrix();
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(element);
  resize();

  let frame = 0,
    targetProgress = hero ? 3 : 0,
    progress = targetProgress,
    elapsed = 0,
    last = 0,
    visible = false,
    disposed = false;
  let pointer = null,
    dragX = 0,
    dragY = 0,
    cameraX = 0,
    cameraY = 0,
    sceneSpin = 0;
  const events = new AbortController();
  const eventOptions = { signal: events.signal };
  mount.append(canvas);
  mount.tabIndex = 0;
  mount.setAttribute('role', 'group');
  mount.setAttribute(
    'aria-label',
    kind === 'pouch'
      ? 'Rotatable ube pouch. Use left and right arrow keys.'
      : 'Rotatable latte glass. Use left and right arrow keys.',
  );
  mount.addEventListener(
    'keydown',
    (event) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      dragX += event.key === 'ArrowLeft' ? -0.28 : 0.28;
    },
    eventOptions,
  );
  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
  };
  const resume = () => {
    if (visible && !document.hidden && !disposed && !frame)
      frame = requestAnimationFrame(draw);
  };
  function draw(now) {
    frame = 0;
    if (disposed || !visible || document.hidden) {
      last = 0;
      return;
    }
    const delta = last ? Math.min(0.2, (now - last) * 0.001) : 0;
    last = now;
    elapsed += delta;
    const ease = 1 - Math.exp(-delta * 8);
    progress = lerp(progress, targetProgress, ease);
    cameraX = lerp(cameraX, dragX, ease);
    cameraY = lerp(cameraY, dragY, ease);
    sceneSpin = lerp(
      sceneSpin,
      kind === 'pouch' ? Math.max(0, progress) * 0.54 : 0,
      ease,
    );
    root.rotation.set(
      (pouch ? -0.075 : hero ? -0.045 : 0) + cameraY,
      (pouch ? -0.27 : hero ? -0.18 : -0.06) +
        Math.sin(elapsed * 0.56) * (pouch ? 0.14 : 0.1) +
        cameraX +
        sceneSpin +
        (hero ? 0 : progress * 0.1),
      (pouch ? -0.1 : hero ? -0.1 : 0) +
        Math.sin(elapsed * 0.73) * (pouch ? 0.032 : hero ? 0.026 : 0),
    );
    root.position.y = pouch
      ? 0.05 + Math.sin(elapsed * 1.13) * 0.075
      : hero
        ? Math.sin(elapsed * 1.07) * 0.04
        : 0;
    animateModel(progress, elapsed * (hero ? 0.69 : 1));
    if (latte) {
      latte.glass.visible = false;
      latte.iceGroup.visible = false;
      renderer.setRenderTarget(iceCapture);
      renderer.render(scene, camera);
      latte.iceGroup.visible = true;
      renderer.setRenderTarget(capture);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      latte.glass.visible = true;
    }
    renderer.render(scene, camera);
    element.classList.add('is-live');
    resume();
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) resume();
    else stop();
  });
  observer.observe(element);
  document.addEventListener(
    'visibilitychange',
    () => (document.hidden ? stop() : resume()),
    eventOptions,
  );
  mount.addEventListener(
    'pointerdown',
    (event) => {
      if (event.button !== 0) return;
      pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
      mount.setPointerCapture(event.pointerId);
    },
    eventOptions,
  );
  mount.addEventListener(
    'pointermove',
    (event) => {
      if (pointer?.id !== event.pointerId) return;
      dragX += (event.clientX - pointer.x) * 0.014;
      dragY = clamp(dragY + (event.clientY - pointer.y) * 0.007, -0.65, 0.65);
      pointer.x = event.clientX;
      pointer.y = event.clientY;
    },
    eventOptions,
  );
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    mount.addEventListener(
      name,
      () => {
        pointer = null;
      },
      eventOptions,
    );
  }
  canvas.addEventListener(
    'webglcontextlost',
    (event) => {
      event.preventDefault();
      stop();
      element.classList.remove('is-live');
    },
    eventOptions,
  );
  canvas.addEventListener('webglcontextrestored', resume, eventOptions);

  return {
    setProgress: (value) => {
      targetProgress = value;
    },
    destroy: () => {
      disposed = true;
      events.abort();
      observer.disconnect();
      resizeObserver.disconnect();
      stop();
      element.classList.remove('is-live');
      canvas.remove();
      mount.removeAttribute('tabindex');
      mount.removeAttribute('role');
      mount.removeAttribute('aria-label');
      const materials = new Set(),
        geometries = new Set();
      scene.traverse((object) => {
        if (object.material) materials.add(object.material);
        if (object.geometry) geometries.add(object.geometry);
      });
      materials.forEach((material) => {
        material.map?.dispose();
        material.dispose();
      });
      geometries.forEach((geometry) => geometry.dispose());
      capture?.dispose();
      iceCapture?.dispose();
      environment.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
