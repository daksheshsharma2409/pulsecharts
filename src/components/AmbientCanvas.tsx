"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { AccentTheme } from "@/lib/storage";

interface AmbientCanvasProps {
  enabled: boolean;
  accent: AccentTheme;
}

const ACCENT_HEX: Record<AccentTheme, number> = {
  lime: 0xc8ff00,
  emerald: 0x1ed760,
  vermilion: 0xff5733,
};

export function AmbientCanvas({ enabled, accent }: AmbientCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!enabled || !container) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0b0b0d, 0.045);

    const camera = new THREE.PerspectiveCamera(
      52,
      window.innerWidth / window.innerHeight,
      0.1,
      100,
    );
    camera.position.set(0, 3.2, 11);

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

    const accentColor = ACCENT_HEX[accent];

    // 1. Sweeping 3D Acoustic Wireframe Terrain
    const terrainGeo = new THREE.PlaneGeometry(32, 22, 48, 32);
    terrainGeo.rotateX(-Math.PI * 0.44);
    const basePos = terrainGeo.attributes.position.array.slice() as Float32Array;

    const wireMat = new THREE.MeshBasicMaterial({
      color: accentColor,
      wireframe: true,
      transparent: true,
      opacity: 0.22,
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, wireMat);
    terrainMesh.position.set(0, -2.1, -1.5);
    scene.add(terrainMesh);

    // 2. Luminous crest particles riding the terrain vertices
    const pointsMat = new THREE.PointsMaterial({
      color: accentColor,
      size: 0.09,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
    });
    const terrainPoints = new THREE.Points(terrainGeo, pointsMat);
    terrainPoints.position.copy(terrainMesh.position);
    scene.add(terrainPoints);

    // 3. Elevated orbital resonance arcs
    const arcGroup = new THREE.Group();
    const arcMeshes: THREE.Mesh[] = [];
    [4.6, 6.2].forEach((radius, idx) => {
      const torusGeo = new THREE.TorusGeometry(radius, 0.018, 12, 120);
      const torusMat = new THREE.MeshBasicMaterial({
        color: idx === 0 ? accentColor : 0xf2efe9,
        transparent: true,
        opacity: idx === 0 ? 0.34 : 0.16,
      });
      const torus = new THREE.Mesh(torusGeo, torusMat);
      torus.rotation.x = Math.PI * 0.35 + idx * 0.22;
      torus.rotation.y = idx * 0.4;
      arcGroup.add(torus);
      arcMeshes.push(torus);
    });
    arcGroup.position.set(0, 1.4, -5.5);
    scene.add(arcGroup);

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

      const posAttr = terrainGeo.getAttribute("position") as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < arr.length; i += 3) {
        const bx = basePos[i];
        const bz = basePos[i + 2];
        const wave =
          Math.sin(bx * 0.38 + elapsed * 1.25) * 0.65 +
          Math.cos(bz * 0.45 + elapsed * 0.95) * 0.45;
        arr[i + 1] = basePos[i + 1] + wave;
      }
      posAttr.needsUpdate = true;

      arcGroup.rotation.z = elapsed * 0.09 + pointer.x * 0.2;
      arcGroup.rotation.x = Math.sin(elapsed * 0.35) * 0.14 - pointer.y * 0.2;

      camera.position.x = pointer.x * 1.1;
      camera.position.y = 3.2 - pointer.y * 0.7;
      camera.lookAt(0, -0.5, -2);

      renderer.render(scene, camera);
    });

    return () => {
      renderer.setAnimationLoop(null);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      terrainGeo.dispose();
      wireMat.dispose();
      pointsMat.dispose();
      arcMeshes.forEach((m) => {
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
        className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,var(--accent-soft),transparent_55%)]"
      />
    );
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    />
  );
}
