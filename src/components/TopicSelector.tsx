// =============================================================================
// TOPIC SELECTOR COMPONENT - Hierarchical topic selection interface
// =============================================================================
// This component handles the multi-level selection of physics topics.
// You can customize the styling and behavior here.

import React from 'react';
import * as LucideIcons from 'lucide-react';
import { Topic, SelectionState } from '../types/simulation';

interface TopicSelectorProps {
  topics: Topic[];
  selection: SelectionState;
  onSelectionChange: (selection: SelectionState) => void;
}

export const TopicSelector: React.FC<TopicSelectorProps> = ({
  topics,
  selection,
  onSelectionChange
}) => {
  // Find selected items based on current selection state
  const selectedTopic = topics.find(t => t.id === selection.topic);
  const selectedSubTopic = selectedTopic?.subTopics?.find(st => st.id === selection.subTopic);
  const selectedSubSubTopic = selectedSubTopic?.subSubTopics?.find(sst => sst.id === selection.subSubTopic);

  // Handler for topic selection - resets all lower level selections
  const handleTopicSelect = (topicId: string) => {
    onSelectionChange({
      topic: topicId,
      subTopic: null,
      subSubTopic: null,
      scenario: null
    });
  };

  // Handler for subtopic selection - resets lower level selections
  const handleSubTopicSelect = (subTopicId: string) => {
    onSelectionChange({
      ...selection,
      subTopic: subTopicId,
      subSubTopic: null,
      scenario: null
    });
  };

  // Handler for sub-subtopic selection - resets scenario selection
  const handleSubSubTopicSelect = (subSubTopicId: string) => {
    onSelectionChange({
      ...selection,
      subSubTopic: subSubTopicId,
      scenario: null
    });
  };

  // Handler for scenario selection
  const handleScenarioSelect = (scenarioId: string) => {
    onSelectionChange({
      ...selection,
      scenario: scenarioId
    });
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8 space-y-8 border border-gray-100">
      {/* Step 1: Topic Selection */}
      <div>
        <h3 className="text-xl font-semibold text-gray-800 mb-4">Step 1: Choose Topic</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {topics.map((topic) => {
            // Dynamic icon rendering from Lucide React
            const IconComponent = (LucideIcons as any)[topic.icon] || LucideIcons.Circle;
            
            return (
              <button
                key={topic.id}
                onClick={() => handleTopicSelect(topic.id)}
                className={`p-5 rounded-xl border-2 text-left transition-all duration-200 hover:shadow-lg ${
                  selection.topic === topic.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-blue-300'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <IconComponent className="w-6 h-6 text-blue-600" />
                  <div>
                    <h4 className="font-medium text-gray-800">{topic.name}</h4>
                    <p className="text-sm text-gray-600">{topic.description}</p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 2: Sub-Topic Selection (shown only if topic is selected) */}
      {selectedTopic && selectedTopic.subTopics && (
        <div>
          <h3 className="text-xl font-semibold text-gray-800 mb-4">Step 2: Choose Sub-Topic</h3>
          <div className="grid grid-cols-1 gap-3">
            {selectedTopic.subTopics.map((subTopic) => (
              <button
                key={subTopic.id}
                onClick={() => handleSubTopicSelect(subTopic.id)}
                className={`p-4 rounded-lg border text-left transition-all duration-200 ${
                  selection.subTopic === subTopic.id
                    ? 'border-green-500 bg-green-50'
                    : 'border-gray-200 hover:border-green-300'
                }`}
              >
                <h4 className="font-medium text-gray-800">{subTopic.name}</h4>
                <p className="text-sm text-gray-600">{subTopic.description}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 3: Sub-Sub-Topic Selection (shown only if sub-topic is selected) */}
      {selectedSubTopic && selectedSubTopic.subSubTopics && selectedSubTopic.subSubTopics.length > 0 && (
        <div>
          <h3 className="text-xl font-semibold text-gray-800 mb-4">Step 3: Choose Specific Area</h3>
          <div className="grid grid-cols-1 gap-3">
            {selectedSubTopic.subSubTopics.map((subSubTopic) => (
              <button
                key={subSubTopic.id}
                onClick={() => handleSubSubTopicSelect(subSubTopic.id)}
                className={`p-4 rounded-lg border text-left transition-all duration-200 ${
                  selection.subSubTopic === subSubTopic.id
                    ? 'border-purple-500 bg-purple-50'
                    : 'border-gray-200 hover:border-purple-300'
                }`}
              >
                <h4 className="font-medium text-gray-800">{subSubTopic.name}</h4>
                <p className="text-sm text-gray-600">{subSubTopic.description}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Show scenarios directly under subTopic if no subSubTopics */}
      {selectedSubTopic && (!selectedSubTopic.subSubTopics || selectedSubTopic.subSubTopics.length === 0) && selectedSubTopic.scenarios && selectedSubTopic.scenarios.length > 0 && (
        <div>
          <h3 className="text-xl font-semibold text-gray-800 mb-4">Step 3: Choose Scenario</h3>
          <div className="grid grid-cols-1 gap-3">
            {selectedSubTopic.scenarios.map((scenario) => (
              <button
                key={scenario.id}
                onClick={() => handleScenarioSelect(scenario.id)}
                className={`p-4 rounded-lg border text-left transition-all duration-200 ${
                  selection.scenario === scenario.id
                    ? 'border-orange-500 bg-orange-50'
                    : 'border-gray-200 hover:border-orange-300'
                }`}
              >
                <h4 className="font-medium text-gray-800">{scenario.name}</h4>
                <p className="text-sm text-gray-600">{scenario.description}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 4: Scenario Selection (shown only if sub-sub-topic is selected) */}
      {selectedSubSubTopic && selectedSubSubTopic.scenarios && (
        <div>
          <h3 className="text-xl font-semibold text-gray-800 mb-4">Step 4: Choose Scenario</h3>
          <div className="grid grid-cols-1 gap-3">
            {selectedSubSubTopic.scenarios.map((scenario) => (
              <button
                key={scenario.id}
                onClick={() => handleScenarioSelect(scenario.id)}
                className={`p-4 rounded-lg border text-left transition-all duration-200 ${
                  selection.scenario === scenario.id
                    ? 'border-orange-500 bg-orange-50'
                    : 'border-gray-200 hover:border-orange-300'
                }`}
              >
                <h4 className="font-medium text-gray-800">{scenario.name}</h4>
                <p className="text-sm text-gray-600">{scenario.description}</p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// =============================================================================
// CUSTOMIZATION GUIDE:
// =============================================================================
// 1. To modify selection behavior: Update the handler functions
// 2. To change styling: Modify the Tailwind classes in the JSX
// 3. To add icons: Update the topic data with different Lucide icon names
// 4. To change the selection flow: Modify the conditional rendering logic