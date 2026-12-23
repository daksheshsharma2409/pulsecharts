"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { AccentTheme } from "@/lib/storage";

interface AmbientCanvasProps {
  enabled: boolean;
  accent: AccentTheme;
}

const ACCENT_HEX: Record<AccentTheme, number> = {
  emerald: 0x1ed760,
  amber: 0xf4b942,
  cyan: 0x38bdf8,
};

export function AmbientCanvas({ enabled, accent }: AmbientCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!enabled || !container) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      55,
      window.innerWidth / window.innerHeight,
      0.1,
      100,
    );
    camera.position.set(0, 1.5, 9);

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

    // Acoustic wave particle field
    const cols = 44;
    const rows = 24;
    const count = cols * rows;
    const positions = new Float32Array(count * 3);
    const baseCoords: Array<{ x: number; z: number }> = [];

    let idx = 0;
    for (let ix = 0; ix < cols; ix++) {
      for (let iz = 0; iz < rows; iz++) {
        const x = (ix - cols / 2) * 0.45;
        const z = (iz - rows / 2) * 0.45;
        positions[idx * 3] = x;
        positions[idx * 3 + 1] = 0;
        positions[idx * 3 + 2] = z;
        baseCoords.push({ x, z });
        idx++;
      }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const accentColor = ACCENT_HEX[accent];
    const particleMaterial = new THREE.PointsMaterial({
      color: accentColor,
      size: 0.055,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geometry, particleMaterial);
    points.position.y = -2.2;
    scene.add(points);

    // Floating vinyl resonance rings
    const ringGroup = new THREE.Group();
    const ringMeshes: THREE.Mesh[] = [];
    const ringRadii = [2.4, 3.2, 4.1];

    ringRadii.forEach((radius, i) => {
      const ringGeo = new THREE.TorusGeometry(radius, 0.012, 12, 96);
      const ringMat = new THREE.MeshBasicMaterial({
        color: i === 1 ? 0xf4c95d : accentColor,
        transparent: true,
        opacity: 0.14 - i * 0.025,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI * 0.38 + i * 0.12;
      ring.rotation.y = i * 0.25;
      ringGroup.add(ring);
      ringMeshes.push(ring);
    });

    ringGroup.position.set(2.4, 0.8, -2.5);
    scene.add(ringGroup);

    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const handlePointerMove = (e: PointerEvent) => {
      pointer.targetX = (e.clientX / window.innerWidth - 0.5) * 0.8;
      pointer.targetY = (e.clientY / window.innerHeight - 0.5) * 0.5;
    };
    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", handleResize);

    // Use THREE.Timer (modern r183+ clock replacement, falls back cleanly if unavailable)
    const timer = typeof THREE.Timer === "function" ? new THREE.Timer() : null;
    const fallbackStart = performance.now();

    renderer.setAnimationLoop(() => {
      let elapsed: number;
      if (timer) {
        timer.update();
        elapsed = timer.getElapsed();
      } else {
        elapsed = (performance.now() - fallbackStart) / 1000;
      }

      pointer.x += (pointer.targetX - pointer.x) * 0.04;
      pointer.y += (pointer.targetY - pointer.y) * 0.04;

      const posAttr = geometry.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < count; i++) {
        const { x, z } = baseCoords[i];
        const wave1 = Math.sin(x * 0.45 + elapsed * 1.1) * 0.35;
        const wave2 = Math.cos(z * 0.5 + elapsed * 0.85) * 0.25;
        posAttr.setY(i, wave1 + wave2);
      }
      posAttr.needsUpdate = true;

      ringGroup.rotation.z = elapsed * 0.08 + pointer.x * 0.35;
      ringGroup.rotation.x = Math.sin(elapsed * 0.35) * 0.12 - pointer.y * 0.3;
      ringMeshes.forEach((ring, i) => {
        ring.rotation.y = elapsed * (0.06 + i * 0.025);
      });

      camera.position.x = pointer.x * 0.9;
      camera.position.y = 1.5 - pointer.y * 0.6;
      camera.lookAt(0, -0.3, 0);

      renderer.render(scene, camera);
    });

    return () => {
      renderer.setAnimationLoop(null);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("resize", handleResize);
      geometry.dispose();
      particleMaterial.dispose();
      ringMeshes.forEach((m) => {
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
        className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,var(--accent-soft),transparent_60%)]"
      />
    );
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden opacity-90"
    />
  );
}
