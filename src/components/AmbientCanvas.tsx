"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { AccentTheme } from "@/lib/storage";

interface AmbientCanvasProps {
  enabled: boolean;
  accent: AccentTheme;
}

const ACCENT_HEX: Record<AccentTheme, { primary: number; secondary: number }> = {
  emerald: { primary: 0x1ed760, secondary: 0x38bdf8 },
  coral: { primary: 0xff6b4a, secondary: 0xfbbf24 },
  cyan: { primary: 0x38bdf8, secondary: 0x818cf8 },
};

export function AmbientCanvas({ enabled, accent }: AmbientCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!enabled || !container) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x06080c, 0.032);

    const camera = new THREE.PerspectiveCamera(
      55,
      window.innerWidth / window.innerHeight,
      0.1,
      100,
    );
    camera.position.set(0, 2.8, 10.5);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const palette = ACCENT_HEX[accent];

    // 1. Acoustic 3D Wave Ribbon Mesh (high-visibility wireframe + glowing crest points)
    const waveGeo = new THREE.PlaneGeometry(34, 22, 52, 34);
    waveGeo.rotateX(-Math.PI * 0.42);
    const basePos = waveGeo.attributes.position.array.slice() as Float32Array;

    const wireMat = new THREE.MeshBasicMaterial({
      color: palette.primary,
      wireframe: true,
      transparent: true,
      opacity: 0.24,
    });
    const waveMesh = new THREE.Mesh(waveGeo, wireMat);
    waveMesh.position.set(0, -1.6, -2);
    scene.add(waveMesh);

    const crestMat = new THREE.PointsMaterial({
      color: palette.secondary,
      size: 0.095,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
    });
    const crestPoints = new THREE.Points(waveGeo, crestMat);
    crestPoints.position.copy(waveMesh.position);
    scene.add(crestPoints);

    // 2. Floating Atmospheric Sound-Halo Rings
    const haloGroup = new THREE.Group();
    const halos: THREE.Mesh[] = [];
    [3.8, 5.4, 7.1].forEach((radius, idx) => {
      const ringGeo = new THREE.TorusGeometry(radius, 0.022, 12, 110);
      const ringMat = new THREE.MeshBasicMaterial({
        color: idx % 2 === 0 ? palette.primary : palette.secondary,
        transparent: true,
        opacity: 0.28 - idx * 0.05,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI * 0.36 + idx * 0.2;
      ring.rotation.y = idx * 0.35;
      haloGroup.add(ring);
      halos.push(ring);
    });
    haloGroup.position.set(2.5, 1.8, -5.5);
    scene.add(haloGroup);

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointerMove = (e: PointerEvent) => {
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 1.4;
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * 0.9;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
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

      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;

      const posAttr = waveGeo.getAttribute("position") as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < arr.length; i += 3) {
        const bx = basePos[i];
        const bz = basePos[i + 2];
        const h =
          Math.sin(bx * 0.35 + elapsed * 1.3) * 0.75 +
          Math.cos(bz * 0.45 + elapsed * 0.95) * 0.5;
        arr[i + 1] = basePos[i + 1] + h;
      }
      posAttr.needsUpdate = true;

      haloGroup.rotation.z = elapsed * 0.1 + pointer.x * 0.25;
      haloGroup.rotation.x = Math.sin(elapsed * 0.4) * 0.15 - pointer.y * 0.2;

      camera.position.x = pointer.x * 1.1;
      camera.position.y = 2.8 - pointer.y * 0.75;
      camera.lookAt(0, -0.3, -2);

      renderer.render(scene, camera);
    });

    return () => {
      renderer.setAnimationLoop(null);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      waveGeo.dispose();
      wireMat.dispose();
      crestMat.dispose();
      halos.forEach((m) => {
        m.geometry.dispose();
        (m.material as THREE.Material).dispose();
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [enabled, accent]);

  if (!enabled) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_at_top_right,var(--accent-soft),transparent_60%)]"
      />
    );
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    />
  );
}
