import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ShapeGraphic, ShapeKind } from './GameArt';

interface Shape3DPreviewProps {
  kind: ShapeKind;
  colorHex: string;
  reducedMotion: boolean;
  size?: number;
}

/**
 * Lightweight, super-clean Three.js 3D showcase for geometric solids.
 * Uses proper disposal on unmount, pauses rotation when reducedMotion is on,
 * and gracefully falls back to crisp SVG if WebGL is unavailable.
 */
export const Shape3DPreview: React.FC<Shape3DPreviewProps> = ({
  kind,
  colorHex,
  reducedMotion,
  size = 112,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || webglFailed) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let rafId = 0;

    try {
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
      camera.position.set(0, 0.35, 3.6);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(size, size);
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      const ambient = new THREE.AmbientLight(0xffffff, 0.9);
      scene.add(ambient);
      const key = new THREE.DirectionalLight(0xffffff, 0.95);
      key.position.set(3, 5, 4);
      scene.add(key);
      const fill = new THREE.DirectionalLight(0xfff5d6, 0.4);
      fill.position.set(-3, -2, 2);
      scene.add(fill);

      let geometry: THREE.BufferGeometry;
      if (kind === 'cube') {
        geometry = new THREE.BoxGeometry(1.45, 1.45, 1.45);
      } else if (kind === 'sphere' || kind === 'circle') {
        geometry = new THREE.SphereGeometry(0.95, 28, 28);
      } else if (kind === 'pyramid' || kind === 'triangle') {
        geometry = new THREE.ConeGeometry(1.0, 1.65, kind === 'pyramid' ? 4 : 3);
      } else if (kind === 'cylinder') {
        geometry = new THREE.CylinderGeometry(0.76, 0.76, 1.55, 28);
      } else if (kind === 'star') {
        const starShape = new THREE.Shape();
        for (let i = 0; i < 10; i++) {
          const r = i % 2 === 0 ? 1.05 : 0.48;
          const a = (i * Math.PI) / 5 - Math.PI / 2;
          const x = Math.cos(a) * r;
          const y = Math.sin(a) * r;
          if (i === 0) starShape.moveTo(x, y);
          else starShape.lineTo(x, y);
        }
        starShape.closePath();
        geometry = new THREE.ExtrudeGeometry(starShape, {
          depth: 0.42,
          bevelEnabled: true,
          bevelThickness: 0.1,
          bevelSize: 0.08,
          bevelSegments: 2,
        });
        geometry.center();
      } else {
        // Heart
        const heart = new THREE.Shape();
        heart.moveTo(0, -0.75);
        heart.bezierCurveTo(-0.95, -0.1, -1.0, 0.75, -0.45, 0.9);
        heart.bezierCurveTo(-0.15, 0.98, 0, 0.7, 0, 0.55);
        heart.bezierCurveTo(0, 0.7, 0.15, 0.98, 0.45, 0.9);
        heart.bezierCurveTo(1.0, 0.75, 0.95, -0.1, 0, -0.75);
        geometry = new THREE.ExtrudeGeometry(heart, {
          depth: 0.4,
          bevelEnabled: true,
          bevelThickness: 0.1,
          bevelSize: 0.08,
          bevelSegments: 2,
        });
        geometry.center();
      }

      const material = new THREE.MeshStandardMaterial({
        color: new THREE.Color(colorHex),
        roughness: 0.35,
        metalness: 0.05,
      });

      const mesh = new THREE.Mesh(geometry, material);
      mesh.rotation.x = 0.28;
      mesh.rotation.y = 0.45;
      scene.add(mesh);

      const renderFrame = () => {
        if (!renderer) return;
        if (!reducedMotion) {
          mesh.rotation.y += 0.012;
        }
        renderer.render(scene, camera);
        if (!reducedMotion) {
          rafId = window.requestAnimationFrame(renderFrame);
        }
      };

      renderFrame();

      return () => {
        if (rafId) window.cancelAnimationFrame(rafId);
        geometry.dispose();
        material.dispose();
        renderer?.dispose();
        if (container) container.innerHTML = '';
      };
    } catch {
      setWebglFailed(true);
    }
  }, [kind, colorHex, reducedMotion, size, webglFailed]);

  if (webglFailed) {
    return <ShapeGraphic kind={kind} color={colorHex} size={size} />;
  }

  return (
    <div
      ref={mountRef}
      style={{ width: size, height: size }}
      className="flex items-center justify-center shrink-0"
      aria-hidden="true"
    />
  );
};
