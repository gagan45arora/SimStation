// =============================================================================
// SIMULATION HELPER FUNCTIONS - Utility functions for simulation management
// =============================================================================
// This file contains helper functions for managing simulations and parameters.
// You can add your own utility functions here.

import { Topic, SelectionState, Simulation } from '../types/simulation';

/**
 * Find a simulation based on the current selection state
 * This function traverses the hierarchy to find the selected simulation
 */
export const findSelectedSimulation = (
  topics: Topic[], 
  selection: SelectionState
): Simulation | null => {
  if (!selection.topic || !selection.subTopic) {
    return null;
  }

  const topic = topics.find(t => t.id === selection.topic);
  if (!topic || !topic.subTopics) return null;

  const subTopic = topic.subTopics.find(st => st.id === selection.subTopic);
  if (!subTopic) return null;

  // If subSubTopic is selected and exists, use it
  if (selection.subSubTopic && subTopic.subSubTopics) {
    const subSubTopic = subTopic.subSubTopics.find(sst => sst.id === selection.subSubTopic);
    if (!subSubTopic) return null;
    if (selection.scenario && subSubTopic.scenarios) {
      const scenario = subSubTopic.scenarios.find(s => s.id === selection.scenario);
      return scenario ? scenario.simulation : null;
    }
    return null;
  }

  // Otherwise, look for scenario directly under subTopic
  if (selection.scenario && subTopic.scenarios) {
    const scenario = subTopic.scenarios.find(s => s.id === selection.scenario);
    return scenario ? scenario.simulation : null;
  }

  return null;
};

/**
 * Get the selection path as a readable string
 * Useful for breadcrumbs or debugging
 */
export const getSelectionPath = (
  topics: Topic[], 
  selection: SelectionState
): string => {
  const parts: string[] = [];

  const topic = topics.find(t => t.id === selection.topic);
  if (topic) {
    parts.push(topic.name);
    const subTopic = topic.subTopics?.find(st => st.id === selection.subTopic);
    if (subTopic) {
      parts.push(subTopic.name);
      // Try subSubTopics first
      if (subTopic.subSubTopics && selection.subSubTopic) {
        const subSubTopic = subTopic.subSubTopics.find(sst => sst.id === selection.subSubTopic);
        if (subSubTopic) {
          parts.push(subSubTopic.name);
          const scenario = subSubTopic.scenarios?.find(s => s.id === selection.scenario);
          if (scenario) {
            parts.push(scenario.name);
          }
        }
      } else if (subTopic.scenarios && selection.scenario) {
        // Or direct scenarios under subTopic
        const scenario = subTopic.scenarios.find(s => s.id === selection.scenario);
        if (scenario) {
          parts.push(scenario.name);
        }
      }
    }
  }

  return parts.join(' → ');
};

/**
 * Create parameter values object with default values
 * Useful for initializing parameter state
 */
export const createDefaultParameterValues = (simulation: Simulation): Record<string, string | number | number[]> => {
  const values: Record<string, string | number | number[]> = {};
  simulation.parameters.forEach(param => {
    // For vector parameters, keep as string if string, else array
    if (param.isVector) {
      if (typeof param.value === 'string') {
        values[param.id] = param.value;
      } else if (Array.isArray(param.value)) {
        values[param.id] = param.value.join(', ');
      } else {
        values[param.id] = "0, 0, 0";
      }
    } else {
      values[param.id] = param.value;
    }
  });
  return values;
};

/**
 * Validate parameter values against their constraints
 * Returns an object with validation results
 */
export const validateParameters = (
  simulation: Simulation,
  parameterValues: Record<string, string | number | number[]>
): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];
  simulation.parameters.forEach(param => {
    let value = parameterValues[param.id];
    if (value === undefined || value === null || value === '') {
      errors.push(`${param.name} is required`);
      return;
    }
    // For vector, skip min/max/step validation
    if (param.isVector) return;
    if (typeof value === 'string') value = Number(value);
    if (param.min !== undefined && typeof value === 'number' && value < param.min) {
      errors.push(`${param.name} must be at least ${param.min} ${param.unit}`);
    }
    if (param.max !== undefined && typeof value === 'number' && value > param.max) {
      errors.push(`${param.name} must be no more than ${param.max} ${param.unit}`);
    }
    if (param.min !== undefined && param.step !== undefined && typeof value === 'number') {
      const steps = (value - param.min) / param.step;
      if (Math.abs(steps - Math.round(steps)) > 0.001) {
        errors.push(`${param.name} must be in increments of ${param.step} ${param.unit}`);
      }
    }
  });
  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Export simulation configuration for sharing or saving
 * Returns a JSON-serializable object
 */
export const exportSimulationConfig = (
  selection: SelectionState,
  parameterValues: Record<string, number>
) => {
  return {
    version: '1.0',
    timestamp: new Date().toISOString(),
    selection,
    parameters: parameterValues
  };
};

/**
 * Import and validate simulation configuration
 * Returns validated selection and parameter values, or null if invalid
 */
export const importSimulationConfig = (
  configData: any,
  topics: Topic[]
): { selection: SelectionState; parameters: Record<string, number> } | null => {
  try {
    if (!configData || configData.version !== '1.0') {
      throw new Error('Invalid configuration version');
    }

    const { selection, parameters } = configData;

    // Validate selection exists in current topics
    const simulation = findSelectedSimulation(topics, selection);
    if (!simulation) {
      throw new Error('Selected simulation not found');
    }

    // Validate parameters
    const validation = validateParameters(simulation, parameters);
    if (!validation.isValid) {
      throw new Error(`Parameter validation failed: ${validation.errors.join(', ')}`);
    }

    return { selection, parameters };
  } catch (error) {
    console.error('Failed to import simulation configuration:', error);
    return null;
  }
};

/**
 * Calculate derived values from parameters
 * Add your own physics calculations here
 */
export const calculateDerivedValues = (
  simulation: Simulation,
  parameterValues: Record<string, number>
): Record<string, number> => {
  const derived: Record<string, number> = {};

  // Example calculations based on simulation type
  // You can customize these based on your physics simulations
  
  if (simulation.id === 'free-fall-sim') {
    const height = parameterValues.height || 0;
    const gravity = parameterValues.gravity || 9.81;
    
    // Calculate time to fall and final velocity
    derived.fallTime = Math.sqrt((2 * height) / gravity);
    derived.finalVelocity = gravity * derived.fallTime;
    derived.impact = 0.5 * (parameterValues.mass || 1) * Math.pow(derived.finalVelocity, 2);
  }
  
  if (simulation.id === 'projectile-sim') {
    // Only show derived values if they are experimentally calculated (i.e., provided by the simulation)
    const maxHeight = parameterValues.maxHeight;
    const range = parameterValues.range;
    const timeOfFlight = parameterValues.timeOfFlight;

    if (
      maxHeight !== undefined &&
      range !== undefined &&
      timeOfFlight !== undefined
    ) {
      derived.maxHeight = maxHeight;
      derived.range = range;
      derived.timeOfFlight = timeOfFlight;
    }
  }

  return derived;
};

// =============================================================================
// CUSTOMIZATION GUIDE:
// =============================================================================
// 1. Add new helper functions for your specific simulation needs
// 2. Extend calculateDerivedValues() with physics calculations for your simulations
// 3. Add validation rules specific to your physics domains
// 4. Create utility functions for data export/import if needed
// 5. Add functions for simulation state management if using complex simulations