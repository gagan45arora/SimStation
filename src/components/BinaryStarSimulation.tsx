import React, { useRef, useEffect, useState } from "react";
import * as THREE from "three";

interface BinaryStarSimulationProps {
  mass1?: number;
  mass2?: number;
  distance?: number;
  angularMomentum?: number;
}

const BinaryStarSimulation: React.FC<BinaryStarSimulationProps> = ({
  mass1 = 0.5,
  mass2 = 0.2,
  distance = 1.0,
  angularMomentum = 0.5
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number | null>(null);
  const [collision, setCollision] = useState(false);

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

    // Spheres (stars) with different radii
    const radius1 = 0.7 * Math.cbrt(mass1 / (mass1 + mass2));
    const radius2 = 0.7 * Math.cbrt(mass2 / (mass1 + mass2));

    const geometry1 = new THREE.SphereGeometry(radius1, 32, 32);
    const geometry2 = new THREE.SphereGeometry(radius2, 32, 32);

    const material1 = new THREE.MeshStandardMaterial({ color: 0xffff00 });
    const material2 = new THREE.MeshStandardMaterial({ color: 0xff8800 });

    const star1 = new THREE.Mesh(geometry1, material1);
    const star2 = new THREE.Mesh(geometry2, material2);

    // Center of mass at origin
    const r1 = distance * mass2 / (mass1 + mass2);
    const r2 = distance * mass1 / (mass1 + mass2);

    star1.position.set(-r1, 0, 0);
    star2.position.set(r2, 0, 0);

    scene.add(star1);
    scene.add(star2);

    camera.position.z = 10;

    let clock = new THREE.Clock();

    const I = mass1 * r1 * r1 + mass2 * r2 * r2;
    let omega = angularMomentum / I;
    let vel1 = new THREE.Vector3(0, omega * r1, 0);
    let vel2 = new THREE.Vector3(0, -omega * r2, 0);

    const G = 150;
    let stopped = false;

    let minSeparation = Infinity;
    let maxSeparation = -Infinity;

    function updateSeparationStats(currentSeparation: number) {
      if (currentSeparation < minSeparation) minSeparation = currentSeparation;
      if (currentSeparation > maxSeparation) maxSeparation = currentSeparation;
      return { minSeparation, maxSeparation };
    }

    function animate() {
      if (stopped) return;
      animationRef.current = requestAnimationFrame(animate);

      let dt = clock.getDelta();

      let sep = new THREE.Vector3(
        star1.position.x - star2.position.x,
        star1.position.y - star2.position.y,
        0
      );
      let dist = sep.length();

      // Collision check
      if (dist < 1.2) {
        stopped = true;
        setCollision(true);
        return;
      }

      // Force between the two bodies
      const Force_on2 = sep.clone().normalize().multiplyScalar(G * mass1 * mass2 / Math.pow(dist, 3));

      // Acceleration of bodies
      const acc1 = Force_on2.clone().multiplyScalar(-1 / mass1);
      const acc2 = Force_on2.clone().multiplyScalar(1 / mass2);

      // Velocity of bodies
      vel1.add(acc1.clone().multiplyScalar(dt));
      vel2.add(acc2.clone().multiplyScalar(dt));

      // Update positions
      star1.position.add(vel1.clone().multiplyScalar(dt));
      star2.position.add(vel2.clone().multiplyScalar(dt));

      // Update stats and log
      const stats = updateSeparationStats(dist);
      const totalMass = mass1 + mass2;
      const comX = (mass1 * star1.position.x + mass2 * star2.position.x) / totalMass;
      const comY = (mass1 * star1.position.y + mass2 * star2.position.y) / totalMass;

      console.log(
        "Distance between bodies:", dist,
        "Min:", stats.minSeparation,
        "Max:", stats.maxSeparation,
        "COM location: (", comX, ",", comY, ")"
      );

      renderer.render(scene, camera);
    }

    animate();

    // Cleanup
    return () => {
      stopped = true;
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      renderer.dispose();
      if (mountRef.current) {
        mountRef.current.removeChild(renderer.domElement);
      }
      setCollision(false); // Reset collision state on unmount/restart
    };
  }, [mass1, mass2, distance, angularMomentum]);

  return (
    <div>
      {/* Guidance message always visible above simulation */}
      <div className="mb-4 p-3 bg-blue-50 border border-blue-300 rounded text-blue-900 font-medium">
        If the stars collide, try <b>increasing angular momentum</b> and/or <b>decreasing mass</b> to avoid collision.<br />
        If the stars fly off, do the opposite: <b>decrease angular momentum</b> and/or <b>increase mass</b>.
      </div>
      <div
        ref={mountRef}
        style={{
          width: "100%",
          height: "700px",
          maxWidth: "100%",
          overflow: "hidden"
        }}
      />
      <div className="mb-4 p-4 bg-yellow-50 rounded text-yellow-900">
        <h2 className="font-bold mb-2">Binary Star System Parameters</h2>
        <p>Mass 1: {mass1} units</p>
        <p>Mass 2: {mass2} units</p>
        <p>Distance from center of mass: {distance} units</p>
        <p>Angular Momentum: {angularMomentum} units</p>
        {collision && (
          <div className="mt-4 p-3 bg-red-100 border border-red-300 rounded text-red-900 font-bold">
            Collision occurred! Simulation stopped to avoid inaccuracies.
          </div>
        )}
      </div>
    </div>
  );
};

export default BinaryStarSimulation;