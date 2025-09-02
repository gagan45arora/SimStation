import React from 'react';
import type { Parameter } from '../types/simulation';
import { Settings, RotateCcw } from 'lucide-react';

type ParameterPanelProps = {
  parameters: Parameter[];
  values: Record<string, string | number | number[]>;
  onParameterChange: (parameterId: string, value: string | number | number[]) => void;
  onReset: () => void;
};


export const ParameterPanel: React.FC<ParameterPanelProps> = ({
  parameters,
  values,
  onParameterChange,
  onReset
}) => {
  // Handler for slider input changes (number only)
  const handleSliderChange = (parameterId: string, value: string) => {
    const numericValue = parseFloat(value);
    onParameterChange(parameterId, numericValue);
  };

  // Handler for text input changes (string or number)
  const handleTextChange = (parameterId: string, value: string) => {
    const param = parameters.find((p: Parameter) => p.id === parameterId);
    if (param && typeof param.value === 'number') {
      const numericValue = parseFloat(value);
      if (!isNaN(numericValue)) {
        onParameterChange(parameterId, numericValue);
      }
    } else {
      onParameterChange(parameterId, value);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
      {/* Panel Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-3">
          <Settings className="w-6 h-6 text-blue-600" />
          <h3 className="text-xl font-semibold text-gray-800">Simulation Parameters</h3>
        </div>
        {/* Reset button to restore default values */}
        <button
          onClick={onReset}
          className="flex items-center space-x-2 px-4 py-2 text-sm bg-gray-100 hover:bg-blue-100 rounded-lg transition-colors duration-200 shadow"
        >
          <RotateCcw className="w-5 h-5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Parameters List */}
      <div className="space-y-8">
        {parameters.map((parameter: Parameter) => {
          if (parameter.isVector) {
            // Parse current value into array of strings for text boxes
            let vectorValue: string[] =
              typeof values[parameter.id] === 'string'
                ? (values[parameter.id] as string).split(',').map(v => v.trim())
                : Array.isArray(values[parameter.id])
                  ? (values[parameter.id] as number[]).map(v => String(v))
                  : typeof parameter.value === 'string'
                    ? (parameter.value as string).split(',').map(v => v.trim())
                    : Array.isArray(parameter.value)
                      ? (parameter.value as number[]).map(v => String(v))
                      : ["0", "0", "0"];

            // Handler for text box change
            const handleVectorTextChange = (parameterId: string, index: number, value: string) => {
              const newVector = [...vectorValue];
              newVector[index] = value;
              const vectorString = newVector.join(', ');
              onParameterChange(parameterId, vectorString);
            };

            return (
              <div key={parameter.id} className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-700">
                    {parameter.name}
                  </label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="text"
                      value={vectorValue[0]}
                      onChange={e => handleVectorTextChange(parameter.id, 0, e.target.value)}
                      className="w-20 px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="x (e.g. 2*t)"
                    />
                    <input
                      type="text"
                      value={vectorValue[1]}
                      onChange={e => handleVectorTextChange(parameter.id, 1, e.target.value)}
                      className="w-20 px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="y (e.g. 2*t**2)"
                    />
                    <input
                      type="text"
                      value={vectorValue[2]}
                      onChange={e => handleVectorTextChange(parameter.id, 2, e.target.value)}
                      className="w-20 px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="z (e.g. 0)"
                    />
                    <span className="text-sm text-gray-500 min-w-0">{parameter.unit}</span>
                  </div>
                </div>
                <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
                  {parameter.description}
                </p>
              </div>
            );
          }

          let currentValue = values[parameter.id] ?? parameter.value;
          const isNumber = typeof parameter.value === 'number' && typeof currentValue === 'number';
          const isString = typeof parameter.value === 'string' || typeof currentValue === 'string';

          // Prevent NaN in number inputs/sliders
          if (isNumber && (currentValue === undefined || currentValue === null || (typeof currentValue === 'number' && isNaN(currentValue)))) {
            currentValue = '';
          }

          // Only pass scalar values to inputs/sliders
          const scalarValue = Array.isArray(currentValue) ? '' : currentValue;

          return (
            <div key={parameter.id} className="space-y-3">
              {/* Parameter Label and Current Value */}
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-gray-700">
                  {parameter.name}
                </label>
                <div className="flex items-center space-x-2">
                  {/* Render text input for string parameters */}
                  {isString ? (
                    <input
                      type="text"
                      value={scalarValue as string}
                      onChange={(e) => handleTextChange(parameter.id, e.target.value)}
                      className="w-32 px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  ) : (
                    <input
                      type="number"
                      value={scalarValue}
                      onChange={(e) => handleTextChange(parameter.id, e.target.value)}
                      min={parameter.min}
                      max={parameter.max}
                      step={parameter.step}
                      className="w-20 px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  )}
                  <span className="text-sm text-gray-500 min-w-0">
                    {parameter.unit}
                  </span>
                </div>
              </div>

              {/* Render slider only for number parameters */}
              {isNumber && (
                <div className="px-2">
                  <input
                    type="range"
                    min={parameter.min}
                    max={parameter.max}
                    step={parameter.step}
                    value={scalarValue === '' ? parameter.min : scalarValue}
                    onChange={(e) => handleSliderChange(parameter.id, e.target.value)}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                  />
                  {/* Min/Max labels */}
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>{parameter.min}</span>
                    <span>{parameter.max}</span>
                  </div>
                </div>
              )}

              {/* Parameter Description */}
              <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
                {parameter.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Parameter Summary (useful for debugging) */}
      <div className="mt-8 p-4 bg-gray-50 rounded-lg shadow">
        <h4 className="text-sm font-medium text-gray-700 mb-2">Current Values:</h4>
        <div className="text-xs text-gray-600 space-y-1">
          {parameters.map((param: Parameter) => (
            <div key={param.id} className="flex justify-between">
              <span>{param.name}:</span>
              <span>{values[param.id] || param.value} {param.unit}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// =============================================================================
// CUSTOMIZATION GUIDE:
// =============================================================================
// 1. To modify parameter controls: Update the input elements and their handlers
// 2. To change parameter display: Modify the parameter rendering section
// 3. To add new control types: Create new input components and integrate them
// 4. To customize styling: Update the Tailwind classes
// 5. The values prop contains the current parameter values managed by the parent component