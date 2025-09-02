// =============================================================================
// SIMULATION DATA - Configure your physics simulations here
// =============================================================================
// This is the main configuration file where you define all your physics topics,
// simulations, and their parameters. Customize this file to add your own simulations.

import { Topic, Scenario } from '../types/simulation';

export interface SubTopic {
  id: string;
  name: string;
  description: string;
  scenarios?: Scenario[];
  subTopics?: SubTopic[];
  subSubTopics?: SubTopic[]; // Add this if you want to support subSubTopics as used below
}

export const physicsTopics: Topic[] = [
  {
    id: 'mechanics',
    name: 'Mechanics',
    description: 'Study of motion, forces, and energy',
    icon: 'Zap',
    subTopics: [
      {
        id: 'kinematics',
        name: 'Kinematics',
        description: 'Motion without considering forces',
        scenarios: [
          {
            id: 'general-kinematics',
            name: 'General Kinematics',
            description: 'Customizable kinematics simulation',
            simulation: {
                  id: 'general-kinematics',
                  name: 'general-kinematics',
                  description: 'Simulate projectile motion with initial velocity and angle',
                  simulationComponent: 'kinematicsGeneral',
                  defaultParams: {
                    mass: 1,
                    initialVelocityText: "0, 0, 0",
                    forceFunctionText: "0, 0, 0"
                  },
                  parameters: [
                    {
                      id: 'mass',
                      name: 'Mass',
                      value: 1,
                      min: 0.01,
                      max: 100,
                      step: 0.01,
                      unit: 'kg',
                      description: 'Mass of the object'
                    },
                    {
                      id: 'initialVelocityText',
                      name: 'Initial Velocity',
                      value: "0, 0, 0",
                      isVector: true,
                      unit: 'm/s',
                      description: 'Initial velocity (e.g. "10,0,0")'
                    },
                    {
                      id: 'forceFunctionText',
                      name: 'Force Function',
                      value: "0, 0, 0",
                      isVector: true,
                      unit: 'm/s^2',
                      description: 'Force as a function of t (e.g. "2*t,0,0")'
                    }
                  ]
                }
          }
        ]
      },
      {
        id: 'dynamics',
        name: 'Dynamics',
        description: 'Forces and their effects on motion',
        scenarios: [
          {
            id: 'projectile',
            name: 'Projectile',
            description: 'Projectile motion scenarios',
            simulation: {
                  id: 'projectile-sim',
                  name: 'Projectile Motion Simulation',
                  description: 'Simulate projectile motion with initial velocity and angle',
                  simulationComponent: 'ProjectileMotionSimulation',
                  defaultParams: {
                    velocity: 20,
                    angle: 45,
                    gravity: 9.81,
                    height: 0
                  },
                  parameters: [
                    {
                      id: 'velocity',
                      name: 'Initial Velocity',
                      value: 20,
                      min: 0,
                      max: 100,
                      step: 1,
                      unit: 'm/s',
                      description: 'Initial velocity of the projectile'
                    },
                    {
                      id: 'angle',
                      name: 'Launch Angle',
                      value: 45,
                      min: 0,
                      max: 90,
                      step: 1,
                      unit: '°',
                      description: 'Angle at which the projectile is launched'
                    },
                    {
                      id: 'gravity',
                      name: 'Gravitational Acceleration',
                      value: 9.81,
                      min: 0.1,
                      max: 50,
                      step: 0.1,
                      unit: 'm/s²',
                      description: 'Acceleration due to gravity'
                    },
                    {
                      id: 'height',
                      name: 'Initial Height',
                      value: 0,
                      min: 0,
                      max: 100,
                      step: 1,
                      unit: 'm',
                      description: 'Initial height of the projectile'
                    },
                    {
                      id: 'airResistance',
                      name: 'Air Resistance Coefficient',
                      value: 0,
                      min: 0,
                      max: 1,
                      step: 0.01,
                      unit: 'N.m-1.s',
                      description: 'Air resistance coefficient (0 = no air resistance)'
                    }
                  ]
                }
          }
        ]
      },
      {
        id: 'gravitation',
        name: 'Gravitation',
        description: 'Gravity and central force problems',
        scenarios: [
          {
            id: 'binary-star',
            name: 'Binary Star System',
            description: 'Simulate two stars orbiting each other under gravity',
            simulation: {
              id: 'binary-star-sim',
              name: 'Binary Star System',
              description: 'Simulate two stars orbiting their common center of mass',
              simulationComponent: 'BinaryStarSimulation',
              defaultParams: {
                mass1: 0.5,
                mass2: 0.2,
                distance: 1.0,
                angularMomentum: 0.5
              },
              parameters: [
                {
                  id: 'mass1',
                  name: 'Mass 1',
                  value: 0.5,
                  min: 0.1,
                  max: 3,
                  step: 0.01,
                  unit: 'units',
                  description: 'Mass of the first star'
                },
                {
                  id: 'mass2',
                  name: 'Mass 2',
                  value: 0.2,
                  min: 0.1,
                  max: 3,
                  step: 0.01,
                  unit: 'units',
                  description: 'Mass of the second star'
                },
                {
                  id: 'distance',
                  name: 'Distance from Center of Mass',
                  value: 1.0,
                  min: 2.5,
                  max: 10,
                  step: 0.01,
                  unit: 'units',
                  description: 'Distance from center of mass to each star'
                },
                {
                  id: 'angularMomentum',
                  name: 'Angular Momentum',
                  value: 0.5,
                  min: 0.1,
                  max: 10,
                  step: 0.01,
                  unit: 'units',
                  description: 'Total angular momentum about center of mass'
                }
              ]
            }
          },
          {
            id: 'central-force',
            name: 'Central Force Simulation',
            description: 'Simulate motion under a general central force law',
            simulation: {
              id: 'central-force-sim',
              name: 'Central Force Simulation',
              description: 'Simulate an object under a central force F = -k/r^n',
              simulationComponent: 'CentralForceSimulation',
              defaultParams: {
                mass: 0.5,
                initialRadius: 3,
                initialRadialVelocity: 0.3,
                initialAngularVelocity: 1,
                forceExponent: -2
              },
              parameters: [
                {
                  id: 'mass',
                  name: 'Mass',
                  value: 0.5,
                  min: 0.01,
                  max: 10,
                  step: 0.01,
                  unit: 'units',
                  description: 'Mass of the orbiting object'
                },
                {
                  id: 'initialRadius',
                  name: 'Initial Radius',
                  value: 3,
                  min: 0.1,
                  max: 10,
                  step: 0.01,
                  unit: 'units',
                  description: 'Initial distance from center'
                },
                {
                  id: 'initialRadialVelocity',
                  name: 'Initial Radial Velocity',
                  value: 0.3,
                  min: -3,
                  max: 3,
                  step: 0.01,
                  unit: 'units/s',
                  description: 'Initial velocity in radial direction'
                },
                // {
                //   id: 'initialAngularVelocity',
                //   name: 'Initial Angular Velocity',
                //   value: 1,
                //   min: 0.01,
                //   max: 2,
                //   step: 0.01,
                //   unit: 'rad/s',
                //   description: 'Initial angular velocity'
                // },
                {
                  id: 'forceExponent',
                  name: 'Force Exponent (n)',
                  value: -2,
                  min: -2,
                  max: 22,
                  step: 1,
                  unit: '',
                  description: 'Exponent n in central force law F ~ 1/r^n'
                }
              ]
            }
          }
        ]
      }
    ]
  },
  {
    id: 'relativity',
    name: 'Relativity',
    description: 'Special and General Relativity',
    icon: 'Clock',
    subTopics: [
      {
        id: 'special',
        name: 'Special Relativity',
        description: 'Physics at high speeds',
        scenarios: [
          // {
          //   id: 'special-relativity-sim',
          //   name: 'Special Relativity Simulation',
          //   description: 'Simulates special relativity scenarios',
          //   simulation: {
          //     // ...your special relativity simulation object here...
          //   }
          // }
        ]
      },
      // {
      //   id: 'general',
      //   name: 'General Relativity',
      //   description: 'Gravity as spacetime curvature',
      //   scenarios: [
      //     {
      //       id: 'general-relativity-sim',
      //       name: 'General Relativity Simulation',
      //       description: 'Simulates general relativity scenarios',
      //       simulation: {
      //         // ...your general relativity simulation object here...
      //       }
      //     }
      //   ]
      // }
    ]
  }
];

// =============================================================================
// CUSTOMIZATION GUIDE:
// =============================================================================
// 1. To add new topics: Add new objects to the physicsTopics array
// 2. To add new simulations: Add new scenarios to existing subSubTopics
// 3. To modify parameters: Update the parameters array for each simulation
// 4. To integrate your gowscript: Update the simulationComponent field with your component names
// 5. The structure is: Topic -> SubTopic -> SubSubTopic -> Scenario -> Simulation