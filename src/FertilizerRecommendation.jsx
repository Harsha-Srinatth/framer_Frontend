import { useState } from 'react';
import { FaFlask, FaSeedling, FaChartLine, FaCheckCircle, FaInfoCircle } from 'react-icons/fa';

const FertilizerRecommendation = () => {
  const [formData, setFormData] = useState({
    crop: '',
    soilNitrogen: '',
    soilPhosphorus: '',
    soilPotassium: '',
    soilPH: '',
    soilType: ''
  });
  const [recommendation, setRecommendation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const commonCrops = [
    'Rice', 'Wheat', 'Maize', 'Cotton', 'Sugarcane', 'Potato', 'Tomato',
    'Onion', 'Chilli', 'Brinjal', 'Cabbage', 'Cauliflower', 'Pulses',
    'Soybean', 'Groundnut', 'Sunflower', 'Mustard', 'Barley', 'Oats'
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.crop) {
      setError('Please select a crop');
      return;
    }

    setLoading(true);
    setError('');
    setRecommendation(null);

    try {
      const res = await fetch('http://localhost:5000/api/fertilizer-recommendation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ farmingData: formData }),
      });

      const data = await res.json();
      
      if (data.fertilizers) {
        setRecommendation(data);
      } else {
        setError(data.error || 'Failed to get recommendation.');
      }
    } catch (error) {
      setError('Failed to connect to backend server. Make sure the server is running on port 5000.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({
      crop: '',
      soilNitrogen: '',
      soilPhosphorus: '',
      soilPotassium: '',
      soilPH: '',
      soilType: ''
    });
    setRecommendation(null);
    setError('');
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-green-50 to-blue-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-800 mb-2 flex items-center justify-center gap-3">
            <FaFlask className="text-green-600" />
            Fertilizer Recommendation
          </h1>
          <p className="text-gray-600 text-lg">
            Get personalized fertilizer recommendations based on your crop and soil nutrients
          </p>
        </div>

        {/* Form Section */}
        <div className="bg-white rounded-xl shadow-lg p-6 sm:p-8 mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center gap-2">
            <FaSeedling className="text-green-600" />
            Crop & Soil Information
          </h2>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Crop Selection */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <FaSeedling className="text-green-600" />
                Select Crop <span className="text-red-500">*</span>
              </label>
              <select
                name="crop"
                value={formData.crop}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all"
              >
                <option value="">Select a crop</option>
                {commonCrops.map(crop => (
                  <option key={crop} value={crop}>{crop}</option>
                ))}
              </select>
            </div>

            {/* Soil Nutrients */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Soil Nitrogen (kg/ha)
                </label>
                <input
                  type="number"
                  name="soilNitrogen"
                  value={formData.soilNitrogen}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
                  placeholder="e.g., 150"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Soil Phosphorus (kg/ha)
                </label>
                <input
                  type="number"
                  name="soilPhosphorus"
                  value={formData.soilPhosphorus}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
                  placeholder="e.g., 25"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Soil Potassium (kg/ha)
                </label>
                <input
                  type="number"
                  name="soilPotassium"
                  value={formData.soilPotassium}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
                  placeholder="e.g., 200"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Soil pH
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="14"
                  name="soilPH"
                  value={formData.soilPH}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
                  placeholder="e.g., 6.5"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Soil Type
                </label>
                <select
                  name="soilType"
                  value={formData.soilType}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
                >
                  <option value="">Select soil type</option>
                  <option value="clay">Clay</option>
                  <option value="sandy">Sandy</option>
                  <option value="loamy">Loamy</option>
                  <option value="silt">Silt</option>
                </select>
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Analyzing...
                  </>
                ) : (
                  <>
                    <FaFlask />
                    Get Fertilizer Recommendation
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-3 px-6 rounded-lg transition duration-200"
              >
                Reset
              </button>
            </div>
          </form>
        </div>

        {/* Results Section */}
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-4 rounded">
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {loading && (
          <div className="flex items-center justify-center py-12 bg-white rounded-xl shadow-lg">
            <div className="text-center">
              <svg className="animate-spin h-12 w-12 text-green-600 mx-auto mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <p className="text-gray-600">Analyzing fertilizer needs...</p>
            </div>
          </div>
        )}

        {recommendation && !loading && (
          <div className="bg-white rounded-xl shadow-lg p-6 sm:p-8 space-y-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center gap-2">
              <FaFlask className="text-green-600" />
              Fertilizer Recommendations for {formData.crop}
            </h2>

            {/* Fertilizer List */}
            {recommendation.fertilizers && recommendation.fertilizers.length > 0 && (
              <div className="space-y-4">
                {recommendation.fertilizers.map((fertilizer, index) => (
                  <div key={index} className="bg-green-50 border-l-4 border-green-500 p-6 rounded-lg">
                    <div className="flex items-start gap-4">
                      <FaFlask className="text-green-600 text-2xl mt-1" />
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-green-700 mb-2">{fertilizer.name}</h3>
                        <div className="space-y-2 mb-4">
                          <p className="text-gray-700"><strong>Dosage:</strong> {fertilizer.dosage}</p>
                          <p className="text-gray-700"><strong>When to Apply:</strong> {fertilizer.whenToApply}</p>
                          {fertilizer.method && (
                            <p className="text-gray-700"><strong>Method:</strong> {fertilizer.method}</p>
                          )}
                        </div>
                        <div className="bg-white rounded-lg p-4">
                          <p className="text-gray-700"><strong className="text-green-700">How it Helps:</strong></p>
                          <p className="text-gray-600 mt-2">{fertilizer.howItHelps}</p>
                        </div>
                        {fertilizer.nutrients && (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {fertilizer.nutrients.map((nutrient, idx) => (
                              <span key={idx} className="px-3 py-1 bg-green-200 text-green-800 rounded-full text-sm font-medium">
                                {nutrient}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Additional Tips */}
            {recommendation.tips && recommendation.tips.length > 0 && (
              <div className="bg-blue-50 border-l-4 border-blue-500 p-6 rounded-lg">
                <h3 className="text-xl font-bold text-blue-700 mb-4 flex items-center gap-2">
                  <FaInfoCircle className="text-blue-600" />
                  Additional Tips
                </h3>
                <ul className="space-y-2">
                  {recommendation.tips.map((tip, index) => (
                    <li key={index} className="flex items-start gap-2 text-gray-700">
                      <FaCheckCircle className="text-blue-600 mt-1" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Soil Health Summary */}
            {recommendation.soilHealth && (
              <div className="bg-yellow-50 border-l-4 border-yellow-500 p-6 rounded-lg">
                <h3 className="text-xl font-bold text-yellow-700 mb-4 flex items-center gap-2">
                  <FaChartLine className="text-yellow-600" />
                  Soil Health Summary
                </h3>
                <p className="text-gray-700">{recommendation.soilHealth}</p>
              </div>
            )}
          </div>
        )}

        {!recommendation && !loading && !error && (
          <div className="text-center py-12 text-gray-500 bg-white rounded-xl shadow-lg">
            <FaFlask className="mx-auto h-16 w-16 text-gray-400 mb-4" />
            <p>Fill in the form to get fertilizer recommendations</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default FertilizerRecommendation;

