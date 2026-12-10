// El estudio de foto del personaje (v2, docs/academia-personaje-comparativa.md): la luz, el reflejo del ambiente, el piso
// con su aro de luz y las brasas que suben detrás (el fuego del ministerio).
// - Luz como la de los vestidores de los juegos: una principal cálida con sombra suave, dos de contorno (una naranja a
//   la izquierda y una fría a la derecha) que despegan la figura del fondo, y un relleno suave.
// - El reflejo del ambiente es un cuarto propio con paneles de luz cálidos y fríos (los ojos y el metal brillan con ellos).
// - El aro y las brasas solo se ven donde se ve el piso; las brasas solo en la vista viva y nunca con «reducir movimiento».
import * as THREE from "three";

export type Estudio = {
  /** Cambia el piso y las brasas para el tema claro u oscuro. */
  oscuro(si: boolean): void;
  /** Muestra u oculta el piso (aro y luz del piso), según lo que se ve. */
  conPiso(si: boolean): void;
  actualizar(dt: number, camara: THREE.PerspectiveCamera, altoLienzo: number): void;
  dispose(): void;
};

// ---------------------------------------------------------------- el reflejo del ambiente

function cuartoDeLuz(r: THREE.WebGLRenderer): THREE.Texture {
  const pm = new THREE.PMREMGenerator(r);
  const sala = new THREE.Scene();
  const usados: { dispose(): void }[] = [];
  // las paredes: de un techo cálido a un suelo oscuro
  const cielo = new THREE.SphereGeometry(10, 32, 16);
  const pos = cielo.attributes.position as THREE.BufferAttribute;
  const col = new Float32Array(pos.count * 3);
  const techo = new THREE.Color("#fff2e2"), medio = new THREE.Color("#8d8177"), suelo = new THREE.Color("#2a221d");
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / 10;
    if (y >= 0) c.copy(medio).lerp(techo, Math.pow(y, 0.8));
    else c.copy(medio).lerp(suelo, Math.pow(-y, 0.6));
    col.set([c.r, c.g, c.b], i * 3);
  }
  cielo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const matCielo = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide });
  sala.add(new THREE.Mesh(cielo, matCielo));
  usados.push(cielo, matCielo);
  // los paneles de luz (como las cajas de luz de un estudio)
  const panel = (w: number, h: number, color: string, fuerza: number, x: number, y: number, z: number) => {
    const g = new THREE.PlaneGeometry(w, h);
    const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(fuerza), side: THREE.DoubleSide });
    const p = new THREE.Mesh(g, m);
    p.position.set(x, y, z);
    p.lookAt(0, 1, 0);
    sala.add(p);
    usados.push(g, m);
  };
  panel(5, 5, "#fff1dd", 6, 4, 5, 6);
  panel(2.5, 7, "#ff8a3d", 5, -6.5, 3, -4.5);
  panel(2.5, 7, "#86b3ff", 4, 6.5, 3, -4.5);
  panel(8, 2.5, "#ffe6cf", 1.4, 0, 1, 8);
  const tex = pm.fromScene(sala, 0.035).texture;
  pm.dispose();
  for (const u of usados) u.dispose();
  return tex;
}

// ---------------------------------------------------------------- texturas pequeñas (dibujadas una vez)

let manchaSombra: THREE.Texture | null = null;
let degradeAro: THREE.Texture | null = null;
let puntoBrasa: THREE.Texture | null = null;

function lienzo(n: number, dibujar: (g: CanvasRenderingContext2D) => void): THREE.Texture {
  const c = document.createElement("canvas");
  c.width = c.height = n;
  dibujar(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function texturaSombra() {
  return (manchaSombra ??= lienzo(128, (g) => {
    const rg = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    rg.addColorStop(0, "rgba(0,0,0,0.6)");
    rg.addColorStop(0.55, "rgba(0,0,0,0.22)");
    rg.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = rg;
    g.fillRect(0, 0, 128, 128);
  }));
}

/** El piso iluminado: un círculo de luz que se apaga hacia afuera, con un aro más brillante. */
function texturaAro() {
  return (degradeAro ??= lienzo(256, (g) => {
    const rg = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    rg.addColorStop(0, "rgba(255,255,255,0.55)");
    rg.addColorStop(0.62, "rgba(255,255,255,0.18)");
    rg.addColorStop(0.8, "rgba(255,255,255,0.95)");
    rg.addColorStop(0.86, "rgba(255,255,255,0.15)");
    rg.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = rg;
    g.fillRect(0, 0, 256, 256);
  }));
}

function texturaBrasa() {
  return (puntoBrasa ??= lienzo(64, (g) => {
    const rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    rg.addColorStop(0, "rgba(255,255,255,1)");
    rg.addColorStop(0.35, "rgba(255,255,255,0.65)");
    rg.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = rg;
    g.fillRect(0, 0, 64, 64);
  }));
}

// ---------------------------------------------------------------- las brasas

const N_BRASAS = 34;

function crearBrasas() {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(N_BRASAS * 3);
  const vida = new Float32Array(N_BRASAS);
  const tam = new Float32Array(N_BRASAS);
  const vel: { sube: number; lado: number; fase: number }[] = [];
  const nueva = (i: number, enCualquierAltura: boolean) => {
    const ang = Math.random() * Math.PI * 2;
    const r = 0.35 + Math.random() * 0.55;
    pos.set([Math.cos(ang) * r, enCualquierAltura ? Math.random() * 1.9 : 0.05, -Math.abs(Math.sin(ang)) * r * 0.9 - 0.12], i * 3);
    vida[i] = enCualquierAltura ? Math.random() : 0;
    tam[i] = 0.012 + Math.random() * 0.02;
    vel[i] = { sube: 0.16 + Math.random() * 0.22, lado: (Math.random() - 0.5) * 0.08, fase: Math.random() * 6.28 };
  };
  for (let i = 0; i < N_BRASAS; i++) nueva(i, true);
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("aVida", new THREE.BufferAttribute(vida, 1));
  geo.setAttribute("aTam", new THREE.BufferAttribute(tam, 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: { uMapa: { value: texturaBrasa() }, uEscala: { value: 800 }, uColor: { value: new THREE.Color("#ffb15e") }, uOpacidad: { value: 0.9 } },
    vertexShader: `attribute float aVida; attribute float aTam; uniform float uEscala; varying float vA;
      void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
        gl_PointSize = aTam * uEscala / max(0.1, -mv.z); vA = sin(3.14159 * clamp(aVida, 0.0, 1.0)); }`,
    fragmentShader: `uniform sampler2D uMapa; uniform vec3 uColor; uniform float uOpacidad; varying float vA;
      void main(){ float a = texture2D(uMapa, gl_PointCoord).a * vA * uOpacidad; if (a < 0.01) discard; gl_FragColor = vec4(uColor, a); }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const puntos = new THREE.Points(geo, mat);
  puntos.frustumCulled = false;
  puntos.renderOrder = -1;
  let t = 0;
  return {
    objeto: puntos,
    material: mat,
    geometria: geo,
    actualizar(dt: number) {
      t += dt;
      for (let i = 0; i < N_BRASAS; i++) {
        const v = vel[i];
        vida[i] += dt * v.sube * 0.45;
        if (vida[i] >= 1) {
          nueva(i, false);
          continue;
        }
        pos[i * 3] += (v.lado + Math.sin(t * 1.3 + v.fase) * 0.05) * dt;
        pos[i * 3 + 1] += v.sube * dt;
      }
      (geo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      (geo.attributes.aVida as THREE.BufferAttribute).needsUpdate = true;
    },
  };
}

// ---------------------------------------------------------------- el estudio

export function montarEstudio(r: THREE.WebGLRenderer, escena: THREE.Scene, op: { oscuro: boolean; sombra: number; brasas: boolean }): Estudio {
  escena.environment = cuartoDeLuz(r);
  escena.environmentIntensity = 0.62;
  escena.add(new THREE.HemisphereLight("#fff4e8", "#4a3b30", 0.55));
  const principal = new THREE.DirectionalLight("#fff1df", 2.6);
  principal.position.set(2.2, 4.0, 3.4);
  principal.castShadow = true;
  principal.shadow.mapSize.set(op.sombra, op.sombra);
  Object.assign(principal.shadow.camera, { left: -1.2, right: 1.2, top: 2.4, bottom: -0.2, near: 0.5, far: 12 });
  principal.shadow.bias = -0.0003;
  principal.shadow.normalBias = 0.02;
  principal.shadow.radius = 5;
  escena.add(principal);
  const calido = new THREE.DirectionalLight("#ffab66", 2.6);
  calido.position.set(-2.6, 2.8, -2.6);
  escena.add(calido);
  const frio = new THREE.DirectionalLight("#a9c9ff", 1.9);
  frio.position.set(2.8, 2.4, -2.8);
  escena.add(frio);
  const relleno = new THREE.DirectionalLight("#ffe7d2", 0.5);
  relleno.position.set(-3, 1.2, 2.6);
  escena.add(relleno);

  const pisoMat = new THREE.ShadowMaterial({ opacity: 0.3 });
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), pisoMat);
  piso.rotation.x = -Math.PI / 2;
  piso.receiveShadow = true;
  escena.add(piso);
  const contacto = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ map: texturaSombra(), transparent: true, depthWrite: false }));
  contacto.rotation.x = -Math.PI / 2;
  contacto.position.y = 0.002;
  escena.add(contacto);
  const aroMat = new THREE.MeshBasicMaterial({ map: texturaAro(), color: "#ff8a3d", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const aro = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), aroMat);
  aro.rotation.x = -Math.PI / 2;
  aro.position.y = 0.001;
  aro.renderOrder = -2;
  escena.add(aro);

  const brasas = op.brasas ? crearBrasas() : null;
  if (brasas) escena.add(brasas.objeto);

  const tema = (si: boolean) => {
    pisoMat.opacity = si ? 0.42 : 0.24;
    // (en claro el aro suma menos: sobre el fondo crema se vería lavado)
    aroMat.opacity = si ? 0.5 : 0.85;
    aroMat.blending = si ? THREE.AdditiveBlending : THREE.NormalBlending;
    aroMat.color.set(si ? "#ff8a3d" : "#f2a46a");
    aroMat.needsUpdate = true;
    if (brasas) {
      brasas.material.blending = si ? THREE.AdditiveBlending : THREE.NormalBlending;
      // (en claro, más suaves: sobre el fondo crema se veían como puntitos rojos)
      brasas.material.uniforms.uColor.value.set(si ? "#ffb15e" : "#f0a060");
      brasas.material.uniforms.uOpacidad.value = si ? 0.9 : 0.42;
      brasas.material.needsUpdate = true;
    }
  };
  tema(op.oscuro);

  return {
    oscuro: tema,
    conPiso(si) {
      aro.visible = si;
      if (brasas) brasas.objeto.visible = si;
    },
    actualizar(dt, camara, altoLienzo) {
      if (!brasas || !brasas.objeto.visible) return;
      brasas.material.uniforms.uEscala.value = altoLienzo / (2 * Math.tan(THREE.MathUtils.degToRad(camara.fov / 2)));
      if (dt > 0) brasas.actualizar(dt);
    },
    dispose() {
      escena.environment?.dispose();
      escena.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.isMesh || (o as THREE.Points).isPoints) {
          m.geometry.dispose();
          (m.material as THREE.Material).dispose();
        }
      });
    },
  };
}
