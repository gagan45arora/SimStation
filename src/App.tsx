// =============================================================================
// MAIN APPLICATION COMPONENT - Physics Simulation Platform
// =============================================================================
// This is the main application component that orchestrates all the different parts.
// The app manages the overall state and coordinates between components.

import { useState, useEffect } from 'react';
import { TopicSelector } from './components/TopicSelector';
import { ParameterPanel } from './components/ParameterPanel';
import { SimulationDisplay } from './components/SimulationDisplay';
import { physicsTopics } from './data/simulationsData';
import { SelectionState } from './types/simulation';
import {
  findSelectedSimulation,
  getSelectionPath,
  createDefaultParameterValues,
  validateParameters,
  calculateDerivedValues
} from './utils/simulationHelpers';
import { Atom, ChevronRight } from 'lucide-react';

function App() {
  // =============================================================================
  // STATE MANAGEMENT - Core application state
  // =============================================================================
  
  // Selection state manages which topic/subtopic/scenario is currently selected
  const [selection, setSelection] = useState<SelectionState>({
    topic: null,
    subTopic: null,
    subSubTopic: null,
    scenario: null
  });

  // Parameter values for the currently selected simulation
  const [parameterValues, setParameterValues] = useState<Record<string, string | number | number[]>>({});

  // Derived values calculated from current parameters
  const [derivedValues, setDerivedValues] = useState<Record<string, number>>({});

  // Find the currently selected simulation
  const selectedSimulation = findSelectedSimulation(physicsTopics, selection);

  // =============================================================================
  // EFFECTS - Handle state changes and updates
  // =============================================================================

  // Reset parameters when simulation changes
  useEffect(() => {
    if (selectedSimulation) {
      const defaultValues = createDefaultParameterValues(selectedSimulation);
      setParameterValues(defaultValues);
    } else {
      setParameterValues({});
    }
  }, [selectedSimulation]);

  // Calculate derived values when parameters change
  useEffect(() => {
    if (selectedSimulation && Object.keys(parameterValues).length > 0) {
      const numericParameterValues = Object.fromEntries(
        Object.entries(parameterValues).map(([key, value]) => {
  if (typeof value === 'number' || Array.isArray(value)) return [key, value];
  const num = Number(value);
  return [key, isNaN(num) ? value : num];
})
      );
      const derived = calculateDerivedValues(selectedSimulation, numericParameterValues);
      setDerivedValues(derived);
    } else {
      setDerivedValues({});
    }
  }, [selectedSimulation, parameterValues]);

  // =============================================================================
  // EVENT HANDLERS - User interaction handlers
  // =============================================================================

  // Handle selection changes from TopicSelector
  const handleSelectionChange = (newSelection: SelectionState) => {
    setSelection(newSelection);
  };

  // Handle parameter value changes from ParameterPanel
  const handleParameterChange = (parameterId: string, value: string | number | number[]) => {
    setParameterValues(prev => ({
      ...prev,
      [parameterId]: value
    }));
  };

  // Reset parameters to default values
  const handleParameterReset = () => {
    if (selectedSimulation) {
      const defaultValues = createDefaultParameterValues(selectedSimulation);
      setParameterValues(defaultValues);
    }
  };

  // =============================================================================
  // COMPUTED VALUES - Derived state for UI display
  // =============================================================================

  // Get the readable selection path for breadcrumbs
  const selectionPath = getSelectionPath(physicsTopics, selection);
  
  // Validate current parameters
  const parameterValidation = selectedSimulation 
    ? validateParameters(
        selectedSimulation,
        Object.fromEntries(
          Object.entries(parameterValues).map(([key, value]) => {
  if (typeof value === 'number' || Array.isArray(value)) return [key, value];
  const num = Number(value);
  return [key, isNaN(num) ? value : num];
})
        )
      )
    : { isValid: true, errors: [] };

  // =============================================================================
  // RENDER - Main application UI
  // =============================================================================

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-blue-50 to-purple-100">
      {/* Application Header */}
      <header className="bg-white shadow-lg border-b sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo and Title */}
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl shadow-lg">
                <Atom className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Physics Simulation Platform</h1>
                <p className="text-sm text-gray-500">Interactive Physics Learning</p>
              </div>
            </div>
            {/* Selection Breadcrumbs */}
            {selectionPath && (
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <span className="font-medium">Current:</span>
                <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded shadow">{selectionPath}</span>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          
          {/* Left Column: Instructions above Topic Selection */}
          <div className="lg:col-span-1">
            {/* Instructions/Welcome panel always on top of left column */}
            <div className="bg-white rounded-lg shadow-lg p-8 text-center w-full mb-8">
              <div className="text-6xl mb-4">🎯</div>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                Welcome to Physics Simulations
              </h2>
              <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
                Select a physics topic from the left panel to get started. 
                You'll be able to adjust parameters and run interactive simulations 
                to explore different physics phenomena.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
                <div className="text-left">
                  <h3 className="font-semibold text-gray-800 mb-3">How to Use:</h3>
                  <ol className="text-gray-600 space-y-2 text-sm">
                    <li className="flex items-start space-x-2">
                      <span className="bg-blue-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center flex-shrink-0 mt-0.5">1</span>
                      <span>Choose a physics topic (e.g., Mechanics)</span>
                    </li>
                    <li className="flex items-start space-x-2">
                      <span className="bg-blue-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center flex-shrink-0 mt-0.5">2</span>
                      <span>Select a sub-topic (e.g., Dynamics)</span>
                    </li>
                    <li className="flex items-start space-x-2">
                      <span className="bg-blue-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center flex-shrink-0 mt-0.5">3</span>
                      <span>Choose specific scenario (e.g., Projectile Motion)</span>
                    </li>
                  </ol>
                </div>
                <div className="text-left">
                  <h3 className="font-semibold text-gray-800 mb-3">Features:</h3>
                  <ul className="text-gray-600 space-y-2 text-sm">
                    <li className="flex items-center space-x-2">
                      <ChevronRight className="w-4 h-4 text-blue-500" />
                      <span>Interactive parameter adjustment</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <ChevronRight className="w-4 h-4 text-blue-500" />
                      <span>Automatic calculations</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <ChevronRight className="w-4 h-4 text-blue-500" />
                      <span>Visual feedback and controls</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
            {/* Topic Selection */}
            <TopicSelector
              topics={physicsTopics}
              selection={selection}
              onSelectionChange={handleSelectionChange}
            />
            {/* Derived Values Display */}
            {Object.keys(derivedValues).length > 0 && (
              <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                <h4 className="font-medium text-green-800 mb-2">Calculated Values:</h4>
                <div className="text-sm text-green-700 space-y-1">
                  {Object.entries(derivedValues).map(([key, value]) => (
                    <div key={key} className="flex justify-between">
                      <span className="capitalize">{key.replace(/([A-Z])/g, ' $1').toLowerCase()}:</span>
                      <span className="font-mono">{typeof value === 'number' ? value.toFixed(3) : value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          {/* Right Columns: Parameters and Simulation */}
          <div className="lg:col-span-2 space-y-10">
            
            {/* Canvas/ball info message */}
            {/* Only show for Projectile Motion Simulation */}
            {selectedSimulation?.id === 'projectile-motion' && (
              <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded text-blue-900 font-medium">
                The simulation canvas is 220m x 140m. The ball starts at the origin. Simulation is not real time.
              </div>
            )}

            {/* Parameter Panel (only shown when simulation is selected) */}
            {selectedSimulation && (
              <ParameterPanel
                parameters={selectedSimulation.parameters}
                values={parameterValues}
                onParameterChange={handleParameterChange}
                onReset={handleParameterReset}
              />
            )}
          </div>
        </div>

        {/* SimulationDisplay or Welcome/Instructions */}
        {selectedSimulation ? (
          <div className="w-full">
            <SimulationDisplay
              simulation={selectedSimulation}
              parameters={Object.fromEntries(
                Object.entries(parameterValues).map(([key, value]) => {
                  if (typeof value === 'number' || Array.isArray(value)) return [key, value];
                  const num = Number(value);
                  return [key, isNaN(num) ? value : num];
                })
              )}
            />
          </div>
        ) : (
          // Remove the repeated instructions panel here
          <></>
        )
        }
      </main>

      {/* Footer with customization info */}
      <footer className="bg-gradient-to-r from-blue-100 to-purple-100 border-t mt-16 shadow-inner">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-sm text-gray-600">
            <p className="mb-2 font-semibold">Physics Simulation Platform - Built for Interactive Learning</p>
            <p>
              Customize simulations in <code className="bg-gray-200 px-2 py-1 rounded font-mono">src/data/simulationsData.ts</code>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;

// =============================================================================
// CUSTOMIZATION GUIDE:
// =============================================================================
// 1. MAIN CUSTOMIZATION FILES:
//    - src/data/simulationsData.ts: Add/modify physics topics and simulations
//    - src/components/SimulationDisplay.tsx: Integrate your gowscript simulations
//    - src/utils/simulationHelpers.ts: Add custom physics calculations
//
// 2. TO ADD NEW SIMULATIONS:
//    - Add new entries to physicsTopics in simulationsData.ts
//    - Create corresponding simulation components
//    - Update the SimulationDisplay component to handle new simulations
//
// 3. TO CUSTOMIZE STYLING:
//    - Modify Tailwind classes throughout the components
//    - Update the color scheme and layout as needed
//
// 4. TO ADD NEW FEATURES:
//    - Extend the state management in this file
//    - Add new components in the components/ folder
//    - Update type definitions in types/simulation.ts