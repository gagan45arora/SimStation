import React, { useRef, useEffect } from "react";
import * as THREE from "three";

interface CentralForceSimulationProps {
  mass?: number;
  initialRadius?: number;
  initialRadialVelocity?: number;
  // initialAngularVelocity?: number;
  forceExponent?: number;
}

const CentralForceSimulation: React.FC<CentralForceSimulationProps> = ({
  mass = 0.5,
  initialRadius = 3,
  initialRadialVelocity = 0.3,
  // initialAngularVelocity = 1,
  forceExponent = -2
}) => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const width = mountRef.current?.clientWidth || 800;
    const heightPx = mountRef.current?.clientHeight || 400;

    // Scene setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, width / heightPx, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer();
    renderer.setSize(width, heightPx);
    if (mountRef.current) {
      mountRef.current.appendChild(renderer.domElement);
    }

    // Lighting
    const light = new THREE.AmbientLight(0xffffff, 1);
    scene.add(light);

    // Central object (yellow)
    const geometryCentre = new THREE.SphereGeometry(0.05, 32, 32);
    const materialCentre = new THREE.MeshStandardMaterial({ color: 0xffff00 });
    const centre = new THREE.Mesh(geometryCentre, materialCentre);
    centre.position.set(0, 0, 0);
    scene.add(centre);

    // Orbiting object (orange)
    const geometryObject = new THREE.SphereGeometry(0.02, 32, 32);
    const materialObject = new THREE.MeshStandardMaterial({ color: 0xff8800 });
    const object = new THREE.Mesh(geometryObject, materialObject);

    // Initial position
    let xini = initialRadius;
    let yini = 0;
    object.position.set(xini, yini, 0);
    scene.add(object);

    // Camera position
    camera.position.set(0, 0, 5);
    camera.lookAt(0, 0, 0);

    // Ring at center with radius R
    const ringGeometry = new THREE.RingGeometry(initialRadius - 0.01, initialRadius + 0.01, 128);
    const ringMaterial = new THREE.MeshBasicMaterial({ color: 0x00ff00, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.position.set(0, 0, 0);
    scene.add(ring);

    // Physics setup
    let clock = new THREE.Clock();
    const M = mass;
    const R = initialRadius;
    let r = R;
    let theta = Math.acos(xini / r);
    const initialAngularVelocity = 1;
    let omega = initialAngularVelocity;
    let rdot = initialRadialVelocity;
    const angMom = M * omega * R ** 2;
    const n = forceExponent;

    function animate() {
      requestAnimationFrame(animate);
      let dt = clock.getDelta();

      // Central force law: F = -G * M / r^n
      // Here, rdotdot = omega^2 * (r - (r/R)^n * R)
      let rdotdot = omega ** 2 * (r - Math.pow(r / R, n) * R);
      rdot += rdotdot * dt;
      r += rdot * dt;

      omega = angMom / (M * r ** 2);
      theta += omega * dt;

      object.position.set(r * Math.cos(theta), r * Math.sin(theta), 0);

      renderer.render(scene, camera);
    }

    animate();

    // Cleanup
    return () => {
      renderer.dispose();
      if (mountRef.current) {
        mountRef.current.removeChild(renderer.domElement);
      }
    };
  }, [mass, initialRadius, initialRadialVelocity, forceExponent]);

  return (
    <div>
      <div
        ref={mountRef}
        style={{
          width: "100%",
          height: "700px",
          maxWidth: "100%",
          overflow: "hidden"
        }}
      />
      <div className="mb-4 p-4 bg-green-50 rounded text-green-900">
        <h2 className="font-bold mb-2">General Central Force Scenario</h2>
        <p>Mass: {mass} units</p>
        <p>Initial Radius: {initialRadius} units</p>
        <p>Initial Radial Velocity: {initialRadialVelocity} units</p>
        {/* <p>Initial Angular Velocity: {initialAngularVelocity} units</p> */}
        <p>Force Exponent (n): {forceExponent}</p>
      </div>
    </div>
  );
};

export default CentralForceSimulation;