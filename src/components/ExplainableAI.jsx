import React from 'react';
import { FaThermometerHalf, FaTint, FaCloudRain, FaSeedling, FaFlask, FaSun, FaWater, FaLeaf } from 'react-icons/fa';

const ExplainableAI = ({ factors }) => {
  if (!factors || factors.length === 0) return null;

  const getIcon = (factor) => {
    const lowerFactor = factor.toLowerCase();
    if (lowerFactor.includes('temperature') || lowerFactor.includes('temp') || lowerFactor.includes('weather')) {
      return <FaThermometerHalf className="text-red-600" />;
    } else if (lowerFactor.includes('water') || lowerFactor.includes('rainfall') || lowerFactor.includes('rain')) {
      return <FaCloudRain className="text-blue-600" />;
    } else if (lowerFactor.includes('soil') || lowerFactor.includes('nitrogen') || lowerFactor.includes('nutrient')) {
      return <FaFlask className="text-green-600" />;
    } else if (lowerFactor.includes('humidity') || lowerFactor.includes('moisture')) {
      return <FaTint className="text-blue-500" />;
    } else if (lowerFactor.includes('season') || lowerFactor.includes('time')) {
      return <FaSun className="text-yellow-600" />;
    } else if (lowerFactor.includes('crop') || lowerFactor.includes('plant')) {
      return <FaSeedling className="text-green-600" />;
    } else {
      return <FaLeaf className="text-green-600" />;
    }
  };

  return (
    <div className="bg-blue-50 border-l-4 border-blue-500 p-6 rounded-lg my-4">
      <h3 className="text-xl font-bold text-blue-700 mb-4 flex items-center gap-2">
        <FaLeaf className="text-blue-600" />
        Why This Crop? (Top 3 Reasons)
      </h3>
      <div className="space-y-3">
        {factors.slice(0, 3).map((factor, index) => (
          <div key={index} className="flex items-start gap-3 bg-white rounded-lg p-4 shadow-sm">
            <div className="text-2xl mt-1">
              {getIcon(factor)}
            </div>
            <div className="flex-1">
              <p className="text-gray-800 font-medium">
                <span className="text-blue-600 font-bold">Reason {index + 1}:</span> {factor}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ExplainableAI;

