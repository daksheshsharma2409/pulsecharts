"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { AccentTheme } from "@/lib/storage";

interface HeroVinylStageProps {
  enabled: boolean;
  accent: AccentTheme;
  isPlaying: boolean;
  labelText: string;
}

const ACCENT_HEX: Record<AccentTheme, { primary: number; secondary: number }> = {
  emerald: { primary: 0x1ed760, secondary: 0x38bdf8 },
  coral: { primary: 0xff6b4a, secondary: 0xfbbf24 },
  cyan: { primary: 0x38bdf8, secondary: 0x818cf8 },
};

export function HeroVinylStage({
  enabled,
  accent,
  isPlaying,
  labelText,
}: HeroVinylStageProps) {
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
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 50);
    camera.position.set(0, 2.3, 5.1);
    camera.lookAt(0, 0, 0);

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

    const palette = ACCENT_HEX[accent];

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(4, 6, 4);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(palette.primary, 4.5, 16);
    rimLight.position.set(-3, 2.5, 2.5);
    scene.add(rimLight);

    const fillLight = new THREE.PointLight(palette.secondary, 2.8, 16);
    fillLight.position.set(3, -1.5, 2.5);
    scene.add(fillLight);

    scene.add(new THREE.AmbientLight(0xffffff, 0.55));

    const turntable = new THREE.Group();
    turntable.rotation.x = 0.3;
    scene.add(turntable);

    const disposables: Array<{ dispose: () => void }> = [];

    const discGeo = new THREE.CylinderGeometry(1.62, 1.62, 0.06, 64);
    const discMat = new THREE.MeshStandardMaterial({
      color: 0x10141d,
      roughness: 0.25,
      metalness: 0.65,
    });
    const disc = new THREE.Mesh(discGeo, discMat);
    turntable.add(disc);
    disposables.push(discGeo, discMat);

    [0.82, 1.02, 1.22, 1.42].forEach((r) => {
      const grooveGeo = new THREE.RingGeometry(r, r + 0.014, 64);
      grooveGeo.rotateX(-Math.PI / 2);
      const grooveMat = new THREE.MeshBasicMaterial({
        color: 0x475569,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.7,
      });
      const groove = new THREE.Mesh(grooveGeo, grooveMat);
      groove.position.y = 0.032;
      turntable.add(groove);
      disposables.push(grooveGeo, grooveMat);
    });

    const labelGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.066, 48);
    const labelMat = new THREE.MeshStandardMaterial({
      color: palette.primary,
      roughness: 0.3,
      metalness: 0.25,
    });
    const label = new THREE.Mesh(labelGeo, labelMat);
    turntable.add(label);
    disposables.push(labelGeo, labelMat);

    const spindleGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.14, 24);
    const spindleMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      metalness: 0.9,
      roughness: 0.15,
    });
    const spindle = new THREE.Mesh(spindleGeo, spindleMat);
    spindle.position.y = 0.05;
    turntable.add(spindle);
    disposables.push(spindleGeo, spindleMat);

    const barCount = 28;
    const barsGroup = new THREE.Group();
    const bars: THREE.Mesh[] = [];
    const barGeo = new THREE.BoxGeometry(0.06, 0.34, 0.06);
    const barMat = new THREE.MeshStandardMaterial({
      color: palette.primary,
      emissive: palette.primary,
      emissiveIntensity: 0.55,
      roughness: 0.2,
    });
    disposables.push(barGeo, barMat);

    for (let i = 0; i < barCount; i++) {
      const angle = (i / barCount) * Math.PI * 2;
      const bar = new THREE.Mesh(barGeo, barMat);
      const radius = 1.98;
      bar.position.set(Math.cos(angle) * radius, 0.05, Math.sin(angle) * radius);
      bar.rotation.y = -angle;
      barsGroup.add(bar);
      bars.push(bar);
    }
    turntable.add(barsGroup);

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointerMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      pointer.tx = ((e.clientX - rect.left) / rect.width - 0.5) * 0.7;
      pointer.ty = ((e.clientY - rect.top) / rect.height - 0.5) * 0.5;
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

      const spinSpeed = playingRef.current ? 1.9 : 0.48;
      turntable.rotation.y = elapsed * spinSpeed;
      turntable.rotation.x = 0.34 - pointer.y * 0.45 + Math.sin(elapsed * 1.1) * 0.05;
      turntable.rotation.z = -pointer.x * 0.35;

      const amp = playingRef.current ? 1.65 : 0.85;
      bars.forEach((bar, i) => {
        const s = 0.45 + (Math.sin(elapsed * 4.2 + i * 0.65) + 1) * 0.65 * amp;
        bar.scale.y = s;
        bar.position.y = (s * 0.34) / 2 - 0.04;
      });

      renderer.render(scene, camera);
    });

    return () => {
      renderer.setAnimationLoop(null);
      host.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [enabled, accent]);

  if (!enabled) {
    return (
      <div className="flex h-60 w-full items-center justify-center rounded-xl border border-white/10 bg-black/30 p-6 text-center">
        <p className="font-mono-num text-xs text-[var(--text-muted)]">
          3D Turntable paused — {labelText}
        </p>
      </div>
    );
  }

  return (
    <div
      ref={hostRef}
      aria-label="Interactive 3D spinning vinyl turntable and equalizer"
      className="relative h-64 w-full sm:h-72 cursor-grab active:cursor-grabbing"
    />
  );
}
