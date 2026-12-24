"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { AccentTheme } from "@/lib/storage";

interface SonicOrbStageProps {
  enabled: boolean;
  accent: AccentTheme;
  isPlaying: boolean;
}

const ACCENT_COLORS: Record<AccentTheme, { primary: number; secondary: number }> = {
  mint: { primary: 0x1ed760, secondary: 0x2dd4bf },
  amber: { primary: 0xf59e0b, secondary: 0xfb7185 },
  sky: { primary: 0x38bdf8, secondary: 0x818cf8 },
};

const VERTEX_SHADER = `
  uniform float uTime;
  uniform float uIntensity;
  uniform vec2 uPointer;

  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying float vWave;

  void main() {
    vec3 pos = position;

    // Multi-harmonic organic acoustic wave displacement
    float w1 = sin(pos.x * 3.2 + uTime * 1.8) * cos(pos.y * 2.8 - uTime * 1.4);
    float w2 = sin(pos.z * 4.5 - uTime * 2.3) * 0.5;
    float w3 = cos((pos.x + pos.y + pos.z) * 2.4 + uTime * 1.1) * 0.35;
    float disp = (w1 + w2 + w3) * (0.09 + uIntensity * 0.09);

    pos += normal * disp;
    pos.x += uPointer.x * 0.08;
    pos.y += uPointer.y * 0.08;

    vWave = disp;
    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vViewPos = -mvPos.xyz;
    vNormal = normalize(normalMatrix * normal);

    gl_Position = projectionMatrix * mvPos;
  }
`;

const FRAGMENT_SHADER = `
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  uniform float uTime;
  uniform float uIntensity;

  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying float vWave;

  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewPos);

    // Smooth Fresnel edge glow + wave crest tinting
    float fresnel = pow(1.0 - max(dot(viewDir, normal), 0.0), 2.4);
    float crest = smoothstep(-0.12, 0.18, vWave);

    vec3 baseDark = vec3(0.05, 0.06, 0.09);
    vec3 glowMix = mix(uSecondary, uPrimary, crest * 0.75 + 0.25 * sin(uTime * 0.7));
    vec3 color = mix(baseDark, glowMix, fresnel * 0.92 + crest * (0.28 + uIntensity * 0.18));

    // Specular highlight band
    vec3 lightDir = normalize(vec3(0.6, 0.8, 0.5));
    vec3 halfDir = normalize(lightDir + viewDir);
    float spec = pow(max(dot(normal, halfDir), 0.0), 28.0);
    color += glowMix * spec * 0.55;

    gl_FragColor = vec4(color, 0.96);
  }
`;

export function SonicOrbStage({ enabled, accent, isPlaying }: SonicOrbStageProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const playingRef = useRef(isPlaying);

  useEffect(() => {
    playingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    const host = hostRef.current;
    if (!enabled || !host) return;

    const width = host.clientWidth || 320;
    const height = host.clientHeight || 280;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 50);
    camera.position.set(0, 0, 4.3);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    const palette = ACCENT_COLORS[accent];

    // Custom GLSL Shader Acoustic Orb
    const orbGeo = new THREE.IcosahedronGeometry(1.28, 48);
    const orbMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uIntensity: { value: 0 },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uPrimary: { value: new THREE.Color(palette.primary) },
        uSecondary: { value: new THREE.Color(palette.secondary) },
      },
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
    });
    const orbMesh = new THREE.Mesh(orbGeo, orbMat);
    scene.add(orbMesh);

    // Subtle orbiting frequency particles around the shader orb
    const count = 140;
    const pPositions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 1.65 + (i % 5) * 0.08;
      pPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pPositions[i * 3 + 2] = r * Math.cos(phi);
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
    const pMat = new THREE.PointsMaterial({
      color: palette.primary,
      size: 0.032,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    const pointer = { tx: 0, ty: 0, x: 0, y: 0 };
    const onPointerMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      pointer.tx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.ty = -((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    host.addEventListener("pointermove", onPointerMove, { passive: true });

    const onResize = () => {
      if (!host) return;
      const w = host.clientWidth || 320;
      const h = host.clientHeight || 280;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    const timer = typeof THREE.Timer === "function" ? new THREE.Timer() : null;
    const startMs = performance.now();
    let intensity = 0;

    renderer.setAnimationLoop(() => {
      let elapsed: number;
      if (timer) {
        timer.update();
        elapsed = timer.getElapsed();
      } else {
        elapsed = (performance.now() - startMs) / 1000;
      }

      pointer.x += (pointer.tx - pointer.x) * 0.08;
      pointer.y += (pointer.ty - pointer.y) * 0.08;

      const targetIntensity = playingRef.current ? 1.0 : 0.25;
      intensity += (targetIntensity - intensity) * 0.06;

      orbMat.uniforms.uTime.value = elapsed;
      orbMat.uniforms.uIntensity.value = intensity;
      orbMat.uniforms.uPointer.value.set(pointer.x, pointer.y);

      orbMesh.rotation.y = elapsed * 0.22 + pointer.x * 0.35;
      orbMesh.rotation.x = pointer.y * 0.25;

      particles.rotation.y = -elapsed * 0.14;
      particles.rotation.z = elapsed * 0.08;

      renderer.render(scene, camera);
    });

    return () => {
      renderer.setAnimationLoop(null);
      host.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      orbGeo.dispose();
      orbMat.dispose();
      pGeo.dispose();
      pMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [enabled, accent]);

  if (!enabled) {
    return (
      <div className="flex h-64 w-full items-center justify-center rounded-xl border border-white/10 bg-[var(--bg-well)]">
        <span className="font-mono-num text-xs text-[var(--text-muted)]">
          3D Shader Stage Paused
        </span>
      </div>
    );
  }

  return (
    <div
      ref={hostRef}
      aria-label="Interactive 3D GLSL acoustic shader orb"
      className="relative h-64 w-full sm:h-72 cursor-grab active:cursor-grabbing"
    />
  );
}
