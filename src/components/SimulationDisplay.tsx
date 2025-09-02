// =============================================================================
// SIMULATION DISPLAY COMPONENT - Main simulation visualization area
// =============================================================================
// This component handles the display of physics simulations.
// You'll need to integrate your gowscript simulations here.
// import FreeFallSimulation from "./FreeFallSimulation";
import ProjectileMotionSimulation from "./ProjectileMotionSimulation";
import KinematicsGeneral from './kinematicsGeneral';
import BinaryStarSimulation from './BinaryStarSimulation';
import CentralForceSimulation from './CentralForceSimulation';
import React, { useState, useEffect } from 'react';
import { Simulation } from '../types/simulation';
import { Play, Pause, Square, RefreshCw } from 'lucide-react';
// import * as THREE from 'three';

interface SimulationDisplayProps {
  simulation: Simulation;
  parameters: Record<string, number>;
}

export const SimulationDisplay: React.FC<SimulationDisplayProps> = ({
  simulation,
  parameters
}) => {
  // Simulation state management
  const [isRunning, setIsRunning] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [simulationData, setSimulationData] = useState<any>(null);
  const [calculatedValues, setCalculatedValues] = useState<null | {
    timeOfFlight: number;
    range: number;
    maxHeight: number;
  }>(null);

  // Reset simulation when parameters change
  useEffect(() => {
    setIsRunning(false);
    setSimulationData(null);
  }, [parameters, simulation]);

  // Stop simulation and clear calculated values whenever parameters or simulation change
  useEffect(() => {
    handleStop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [parameters, simulation]);

  // =============================================================================
  // SIMULATION INTEGRATION POINT - Replace this with your gowscript integration
  // =============================================================================
  const loadSimulation = async () => {
    setIsLoading(true);
    try {
      // TODO: Replace this with your actual gowscript integration
      // Example integration patterns:
      
      // Option 1: Dynamic import of gowscript modules
      // const simulationModule = await import(`../simulations/${simulation.simulationComponent}`);
      // const simulationInstance = new simulationModule.default(parameters);
      
      // Option 2: API call to gowscript server
      // const response = await fetch('/api/simulations', {
      //   method: 'POST',
      //   body: JSON.stringify({
      //     component: simulation.simulationComponent,
      //     parameters: parameters
      //   })
      // });
      // const simulationData = await response.json();
      
      // Option 3: Direct gowscript integration
      // if (window.gowscript) {
      //   const sim = window.gowscript.createSimulation(simulation.simulationComponent, parameters);
      //   setSimulationData(sim);
      // }

      // Placeholder simulation data for demonstration
      setTimeout(() => {
        setSimulationData({
          component: simulation.simulationComponent,
          parameters: parameters,
          timestamp: Date.now()
        });
        setIsLoading(false);
      }, 1000);
      
    } catch (error) {
      console.error('Failed to load simulation:', error);
      setIsLoading(false);
    }
  };

  // Simulation control handlers
  const handlePlay = () => {
    if (!simulationData) {
      loadSimulation();
    }
    setIsRunning(true);
    setCalculatedValues(null); // Clear values on play
    
    // TODO: Start your gowscript simulation here
    // Example: simulationData.start();
  };

  const handleStop = () => {
    setIsRunning(false);
    setSimulationData(null);
    setCalculatedValues(null); // Clear values on stop
    // Optionally: Add any cleanup logic for your simulation here
  };

  const handlePause = () => {
    setIsRunning(false);
    
    // TODO: Pause your gowscript simulation here
    // Example: simulationData.pause();
  };

  // Removed unused handleStop function to fix compile error.

  const handleReset = () => {
    setIsRunning(false);
    setSimulationData(null);
    setCalculatedValues(null); // Clear values on reset
    loadSimulation();
    
    // TODO: Reset your gowscript simulation here
    // Example: simulationData.reset(parameters);
  };

  // Handler to receive calculated values from ProjectileMotionSimulation
  const handleBallHitGround = (values: { timeOfFlight: number; range: number; maxHeight: number }) => {
    setCalculatedValues(values);
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
      {/* Simulation Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-8 rounded-t-2xl">
        <h2 className="text-2xl font-bold">{simulation.name}</h2>
        <p className="text-blue-100 mt-2">{simulation.description}</p>
      </div>

      {/* Simulation Controls */}
      <div className="border-b border-gray-200 p-6 bg-gray-50">
        {/* Show warning if calculatedValues exist but simulation is not stopped/reset */}
        {simulation.simulationComponent === "ProjectileMotionSimulation" &&
          calculatedValues &&
          !isLoading &&
          isRunning && (
            <div className="mb-4 p-3 bg-orange-100 border border-orange-300 rounded text-orange-900 font-medium">
              Please press <span className="font-bold">Stop</span> or <span className="font-bold">Reset</span> before adjusting parameters. The simulation restarts everytime parameters change.
            </div>
        )}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {/* Play/Pause Button */}
<button
  onClick={handleStop}
  disabled={isLoading || !isRunning}
  className="flex items-center space-x-2 px-4 py-2 rounded-lg font-medium bg-red-500 hover:bg-red-600 text-white transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
>
  <Square className="w-5 h-5" />
  <span>Stop</span>
</button>
<button
  onClick={isRunning ? handlePause : handlePlay}
  disabled={isLoading}
  className="flex items-center space-x-2 px-4 py-2 rounded-lg font-medium bg-blue-500 hover:bg-blue-600 text-white transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
>
  {isRunning ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
  <span>{isRunning ? "Pause" : "Play"}</span>
</button>
            {/* Reset Button */}
<button
  onClick={handleReset}
  disabled={isLoading}
  className="flex items-center space-x-2 px-4 py-2 rounded-lg font-medium bg-gray-300 hover:bg-gray-400 text-gray-800 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
>
  <RefreshCw className="w-5 h-5" />
  <span>Reset</span>
</button>
          </div>
        </div>
</div>
{/* Simulation Display Area */}
<div className="p-8 bg-gradient-to-br from-blue-50 to-purple-50 min-h-[600px] flex items-center justify-center">
  {isLoading ? (
    <div
      className="text-center flex items-center justify-center"
      style={{ height: "600px" }} // <-- Update here
    >
      <div>
        <RefreshCw className="w-8 h-8 text-blue-500 animate-spin mx-auto mb-4" />
        <p className="text-gray-600">Loading simulation...</p>
      </div>
    </div>
  ) : isRunning ? (
    <div className="text-center w-full">
      <div className="bg-gradient-to-br from-blue-100 to-purple-100 rounded-lg p-6 mb-4">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          {simulation.simulationComponent}
        </h3>
        {simulation.simulationComponent === "kinematicsGeneral" ? (
          <KinematicsGeneral
            key={simulation.simulationComponent + JSON.stringify(parameters)}
            mass={parameters.mass}
            initialVelocityText={
              typeof parameters.initialVelocityText === 'string'
                ? parameters.initialVelocityText
                : Array.isArray(parameters.initialVelocityText)
                  ? parameters.initialVelocityText.join(', ')
                  : "0, 0, 0"
            }
            forceFunctionText={
              typeof parameters.forceFunctionText === 'string'
                ? parameters.forceFunctionText
                : Array.isArray(parameters.forceFunctionText)
                  ? parameters.forceFunctionText.join(', ')
                  : "0, 0, 0"
            }
          />
        ) : simulation.simulationComponent === "ProjectileMotionSimulation" ? (
            <ProjectileMotionSimulation
            key={simulation.simulationComponent + JSON.stringify(parameters)}
            velocity={parameters.velocity}
            angle={parameters.angle}
            gravity={parameters.gravity}
            mass={parameters.mass}
            airResistance={parameters.airResistance}
            height={parameters.height}
            onBallHitGround={handleBallHitGround}
          />
        ) : simulation.simulationComponent === "BinaryStarSimulation" ? (
          <BinaryStarSimulation
            key={simulation.simulationComponent + JSON.stringify(parameters)}
            mass1={parameters.mass1}
            mass2={parameters.mass2}
            distance={parameters.distance}
            angularMomentum={parameters.angularMomentum}
          />
        ) : simulation.simulationComponent === "CentralForceSimulation" ? (
          <CentralForceSimulation
            key={simulation.simulationComponent + JSON.stringify(parameters)}
            mass={parameters.mass}
            initialRadius={parameters.initialRadius}
            initialRadialVelocity={parameters.initialRadialVelocity}
            // initialAngularVelocity={parameters.initialAngularVelocity}
            forceExponent={parameters.forceExponent}
          />
        ) : (
          <div className="text-center">
            <div className="text-6xl mb-4">🎯</div>
            <p className="text-gray-600 mb-2">Simulation: {simulation.simulationComponent}</p>
            <p className="text-sm text-gray-500">Status: Ready</p>
          </div>
        )}
        {/* Show calculated values when available */}
        {calculatedValues && (
          <div className="mt-6 bg-white rounded-lg shadow p-4 text-left">
            <h4 className="font-semibold mb-2">Results:</h4>
            <ul className="text-gray-700">
              <li>Time of Flight: {calculatedValues.timeOfFlight.toFixed(2)} s</li>
              <li>Range: {calculatedValues.range.toFixed(2)} m</li>
              <li>Max Height: {calculatedValues.maxHeight.toFixed(2)} m</li>
            </ul>
          </div>
        )}
        {/* ...explanation... */}
      </div>
    </div>
  ) : (
    <div
      className="text-center flex items-center justify-center"
      style={{ height: "600px" }} // <-- Update here
    >
      <div>
        <div className="text-6xl mb-4">🎯</div>
        <p className="text-gray-600 mb-2">Simulation: {simulation.simulationComponent}</p>
        <p className="text-sm text-gray-500">Status: Ready</p>
      </div>
    </div>
  )}
</div>

  {/* 
    =============================================================================
    CUSTOMIZATION GUIDE:
    =============================================================================
    1. MAIN INTEGRATION POINT: Replace the placeholder simulation display with your gowscript integration
    2. Update the loadSimulation() function to load your actual simulations
    3. Modify the control handlers (handlePlay, handlePause, etc.) to control your simulations
    4. Customize the simulation display area to match your visualization needs
    5. Add error handling for simulation loading and execution
    6. Consider adding simulation export/save functionality
  */}
    </div>
  );
};