import React, { useEffect, useRef } from "react";
import * as THREE from "three";

interface ProjectileMotionSimulationProps {
  velocity?: number;
  angle?: number;
  gravity?: number;
  mass?: number;
  airResistance?: number;
  height?: number;
  onCalculatedValues?: (values: Record<string, number>) => void; // <-- Add this
  onBallHitGround?: (values: { timeOfFlight: number; range: number; maxHeight: number }) => void;
}

const ProjectileMotionSimulation: React.FC<ProjectileMotionSimulationProps> = ({
  velocity = 160,
  angle = 45,
  gravity = 9.81,
  mass = 0.5,
  airResistance = 0.4,
  height = 0,
  onCalculatedValues,
  onBallHitGround
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number | null>(null);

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

    // Floor
    const planeGeometry = new THREE.PlaneGeometry(1000, 1000);
    const planeMaterial = new THREE.MeshBasicMaterial({ color: 0x222244, side: THREE.DoubleSide, transparent: true, opacity: 0.5 });
    const plane = new THREE.Mesh(planeGeometry, planeMaterial);
    plane.rotation.x = Math.PI / 2;
    plane.position.y = 0;
    scene.add(plane);

    // Ball
    const geometry = new THREE.SphereGeometry(2, 32, 32);
    const material1 = new THREE.MeshStandardMaterial({ color: 0xffff00 });
    const ball = new THREE.Mesh(geometry, material1);
    const ini_xpos = -100;
    const ini_ypos = height;
    ball.position.set(ini_xpos, ini_ypos, 0);
    scene.add(ball);

    // Camera position
    camera.position.z = 150;
    camera.position.y = 20;

    // Physics
    let clock = new THREE.Clock();
    let frict = airResistance;
    let g = gravity;
    let theta = (angle * Math.PI) / 180; // Convert to radians
    let velocity_x = velocity * Math.cos(theta);
    let velocity_y = velocity * Math.sin(theta);
    let acceleration_y = -g - (frict / mass) * velocity_y;
    let acceleration_x = -(frict / mass) * velocity_x;
    let stopped = false;
    let maxHeight = 0;

    function animate() {
      if (stopped) return;
      animationRef.current = requestAnimationFrame(animate);
      let dt = clock.getDelta();

      acceleration_y = -g - (frict / mass) * velocity_y;
      acceleration_x = -(frict / mass) * velocity_x;

      velocity_y += acceleration_y * dt;
      velocity_x += acceleration_x * dt;

      ball.position.y += velocity_y * dt;
      ball.position.x += velocity_x * dt;

      if (ball.position.y > maxHeight) {
        maxHeight = ball.position.y;
      }

      // Stop when ball hits the ground
      if (ball.position.y <= -0.1) {
        ball.position.y = 0;
        stopped = true;
        // Calculate time of flight and other values
        const timeOfFlight = clock.getElapsedTime();
        const range = ball.position.x - ini_xpos; // Since it started at -100
        if (onCalculatedValues) {
          onCalculatedValues({ timeOfFlight, maxHeight, range });
        }
        const results = {
          timeOfFlight,
          range,
          maxHeight,
        };
        if (onBallHitGround) {
          onBallHitGround(results);
        }
      }

      renderer.render(scene, camera);
    }

    animate();

    // Cleanup and stop animation on unmount or rerun
    return () => {
      stopped = true;
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      renderer.dispose();
      if (mountRef.current) {
        mountRef.current.removeChild(renderer.domElement);
      }
    };
  }, [velocity, angle, gravity, mass, airResistance, height]);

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
    <div className="mb-4 p-4 bg-yellow-50 rounded text-yellow-900">
      <h2 className="font-bold mb-2">Simulation Parameters</h2>
      <p>Velocity: {velocity} m/s</p>
      <p>Angle: {angle}°</p>
      <p>Gravity: {gravity} m/s²</p>
      <p>Mass: {mass} kg</p>
      <p>Air Resistance: {airResistance} N.kg.s/m</p>
      <p>Height: {height} m</p> {/* Show height */}
    </div>
  </div>
);
};

export default ProjectileMotionSimulation;