import React, { useRef, useEffect } from "react";
// filepath: /home/gagan45arora/Downloads/project backup/project/src/components/kinematicsGeneral.tsx
import * as THREE from 'three';

interface ForcedMotionProps {
  mass?: number;
  initialVelocityText?: string; // e.g. "0, 0, 0"
  forceFunctionText?: string;    // e.g. "2*t, 0.2*t**2, 0"
}

const ForcedMotion: React.FC<ForcedMotionProps> = ({
  mass = 0.08,
  initialVelocityText = "0, 0, 0",
  forceFunctionText = "2*t, 0.2*t**2, 0"
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number | null>(null);

  useEffect(() => {
    // Scene setup
    const scene = new THREE.Scene();
    const width = mountRef.current?.clientWidth || window.innerWidth;
    const height = mountRef.current?.clientHeight || window.innerHeight;

    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer();
    renderer.setSize(width, height);
    if (mountRef.current) {
      mountRef.current.appendChild(renderer.domElement);
    }

    // Lighting
    const light = new THREE.AmbientLight(0xffffff, 1);
    scene.add(light);

    // Sphere (ball)
    const geometry = new THREE.SphereGeometry(2, 32, 32);
    const material = new THREE.MeshStandardMaterial({ color: 0xffff00 });
    const ball = new THREE.Mesh(geometry, material);
    ball.position.set(0, 0, 0);
    scene.add(ball);

    camera.position.z = 100;

    // Motion parameters
    let clock = new THREE.Clock();
    let lastTime = 0;
    let vel = parseVector(initialVelocityText);

    // Animation control
    let stopped = false;

    function animate() {
      if (stopped) return;
      let t = clock.getElapsedTime();
      let dt = (t - lastTime) * 0.1;
      lastTime = t;

      let Force = getForce(t, vel, forceFunctionText);

      vel.add(Force.clone().multiplyScalar(dt / mass));
      ball.position.add(vel.clone().multiplyScalar(dt));
      renderer.render(scene, camera);
      animationRef.current = requestAnimationFrame(animate);
    }
    animate();

    // Cleanup and stop animation on unmount or rerun
    return () => {
      stopped = true;
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      renderer.dispose();
      if (mountRef.current && renderer.domElement.parentNode === mountRef.current) {
        mountRef.current.removeChild(renderer.domElement);
      }
    };
  }, [mass, initialVelocityText, forceFunctionText]);

  return (
    <div
      ref={mountRef}
      style={{
        width: "100%",
        height: "700px",
        maxWidth: "100%",
        overflow: "hidden",
      }}
    />
  );
};

export default ForcedMotion;
function parseVector(initialVelocityText: string) {
  // Expects a string like "1, 2, 3"
  const parts = initialVelocityText.split(',').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) {
    throw new Error("Invalid vector format. Expected 'x, y, z'");
  }
  return new THREE.Vector3(parts[0], parts[1], parts[2]);
}
function getForce(t: number, vel: THREE.Vector3, forceFunctionText: string) {
  // forceFunctionText is a string like "2*t, 0.2*t**2, 0"
  // Safely evaluate the force function for the given t and vel
  // Only allow math expressions with t and vel.x/y/z
  try {
    // Replace t and vel.x/y/z in the string
    const expr = forceFunctionText
      .replace(/t/g, t.toString())
      .replace(/vel\.x/g, vel.x.toString())
      .replace(/vel\.y/g, vel.y.toString())
      .replace(/vel\.z/g, vel.z.toString());
    const parts = expr.split(',').map(s => Number(eval(s)));
    if (parts.length !== 3 || parts.some(isNaN)) {
      throw new Error("Invalid force function format.");
    }
    return new THREE.Vector3(parts[0], parts[1], parts[2]);
  } catch {
    return new THREE.Vector3(0, 0, 0);
  }
}

