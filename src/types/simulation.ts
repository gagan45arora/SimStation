// =============================================================================
// SIMULATION TYPES - Define the structure of your physics simulations
// =============================================================================
// This file defines all TypeScript interfaces for the simulation system.
// You can customize these types to match your specific simulation requirements.

export interface Parameter {
  id: string;
  name: string;
  value: number | string | number[]; // vector can be string
  min?: number;
  max?: number;
  step?: number;
  unit: string;
  description: string;
  isVector?: boolean; // If true, render as 3-component vector
}

export interface Simulation {
  id: string;
  name: string;
  description: string;
  parameters: Parameter[];
  // This will hold the actual simulation component/function
  // You can customize this to match your gowscript integration
  simulationComponent: string; // Path to simulation or component name
  defaultParams: Record<string, number | string | number[]>; // allow string for vectors
}

export interface Scenario {
  id: string;
  name: string;
  description: string;
  simulation: Simulation;
}

export interface SubSubTopic {
  id: string;
  name: string;
  description: string;
  scenarios: Scenario[];
}

export interface SubTopic {
  id: string;
  name: string;
  description: string;
  subSubTopics?: SubSubTopic[];
  scenarios?: Scenario[];
}

export interface Topic {
  id: string;
  name: string;
  description: string;
  icon: string; // Lucide icon name
  subTopics?: SubTopic[];
  scenarios?: Scenario[];
}

export interface SelectionState {
  topic: string | null;
  subTopic: string | null;
  subSubTopic: string | null;
  scenario: string | null;
}