import { useState, useEffect } from 'react';
import { FaExclamationTriangle, FaCheckCircle, FaTimesCircle, FaSeedling, FaLeaf } from 'react-icons/fa';
import FarmingInputFields from './components/FarmingInputFields';
import { useGeolocation } from './hooks/useGeolocation';
import { useWeather } from './hooks/useWeather';
import { getRegionFromLocation, getCurrentSeason, storeLocationData } from './utils/locationUtils';

const LossPrevention = () => {
  const [selectedCrop, setSelectedCrop] = useState('');
  const { location } = useGeolocation();
  const { weather } = useWeather(location?.latitude, location?.longitude);

  const [farmingData, setFarmingData] = useState({
    rainfall: '',
    temperature: '',
    humidity: '',
    soilType: '',
    season: '',
    waterAvailability: ''
  });

  // Auto-fill data from weather
  useEffect(() => {
    if (weather?.location) {
      const season = getCurrentSeason();
      
      setFarmingData(prev => ({
        ...prev,
        season: prev.season || season,
        temperature: prev.temperature || Math.round(weather.current.temp).toString(),
        humidity: prev.humidity || weather.current.humidity.toString()
      }));

      storeLocationData(location, weather);
    }
  }, [weather, location]);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const commonCrops = [
    'Rice', 'Wheat', 'Maize', 'Cotton', 'Sugarcane', 'Potato', 'Tomato',
    'Onion', 'Chilli', 'Brinjal', 'Cabbage', 'Cauliflower', 'Pulses',
    'Soybean', 'Groundnut', 'Sunflower', 'Mustard', 'Barley', 'Oats'
  ];

  const handleCropChange = (e) => {
    setSelectedCrop(e.target.value);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFarmingData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    
    if (!selectedCrop) {
      setError('Please select a crop');
      return;
    }

    setLoading(true);
    setError('');
    setAnalysis(null);

    try {
      const res = await fetch('http://localhost:5000/api/loss-prevention', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          crop: selectedCrop,
          farmingData: farmingData
        }),
      });

      const data = await res.json();
      
      if (data.riskLevel) {
        setAnalysis(data);
      } else {
        setError(data.error || 'Failed to get analysis.');
      }
    } catch (error) {
      setError('Failed to connect to backend server. Make sure the server is running on port 5000.');
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = (risk) => {
    switch(risk?.toLowerCase()) {
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getRiskIcon = (risk) => {
    switch(risk?.toLowerCase()) {
      case 'low': return <FaCheckCircle className="text-green-600" />;
      case 'medium': return <FaExclamationTriangle className="text-yellow-600" />;
      case 'high': return <FaTimesCircle className="text-red-600" />;
      default: return <FaExclamationTriangle className="text-gray-600" />;
    }
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-green-50 to-blue-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-800 mb-2 flex items-center justify-center gap-3">
            <FaExclamationTriangle className="text-yellow-600" />
            🚨 Loss Prevention Mode
          </h1>
          <p className="text-gray-600 text-lg">
            What If I Choose the Wrong Crop? - Get risk analysis before planting
          </p>
        </div>

        {/* Form Section */}
        <div className="bg-white rounded-xl shadow-lg p-6 sm:p-8 mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center gap-2">
            <FaSeedling className="text-green-600" />
            Select Crop & Conditions
          </h2>
          
          <form onSubmit={handleAnalyze} className="space-y-6">
            {/* Crop Selection */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <FaLeaf className="text-green-600" />
                Crop You Want to Grow <span className="text-red-500">*</span>
              </label>
              <select
                value={selectedCrop}
                onChange={handleCropChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all"
              >
                <option value="">Select a crop</option>
                {commonCrops.map(crop => (
                  <option key={crop} value={crop}>{crop}</option>
                ))}
              </select>
            </div>

            {/* Quick Input Fields */}
            <FarmingInputFields 
              formData={farmingData} 
              handleChange={handleInputChange} 
              showAll={false}
            />

            <button
              type="submit"
              disabled={loading || !selectedCrop}
              className="w-full bg-yellow-600 hover:bg-yellow-700 text-white font-semibold py-3 px-6 rounded-lg transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Analyzing Risk...
                </>
              ) : (
                <>
                  <FaExclamationTriangle />
                  Analyze Crop Risk
                </>
              )}
            </button>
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
              <svg className="animate-spin h-12 w-12 text-yellow-600 mx-auto mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <p className="text-gray-600">Analyzing crop risk...</p>
            </div>
          </div>
        )}

        {analysis && !loading && (
          <div className="bg-white rounded-xl shadow-lg p-6 sm:p-8 space-y-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center gap-2">
              <FaExclamationTriangle className="text-yellow-600" />
              Risk Analysis for {selectedCrop}
            </h2>

            {/* Risk Level */}
            <div className={`border-2 rounded-lg p-6 ${getRiskColor(analysis.riskLevel)}`}>
              <div className="flex items-center gap-4 mb-4">
                <div className="text-4xl">
                  {getRiskIcon(analysis.riskLevel)}
                </div>
                <div>
                  <h3 className="text-2xl font-bold">Risk Level: {analysis.riskLevel}</h3>
                  <p className="text-sm mt-1 opacity-80">{analysis.riskDescription}</p>
                </div>
              </div>
            </div>

            {/* Expected Issues */}
            {analysis.expectedIssues && analysis.expectedIssues.length > 0 && (
              <div className="bg-red-50 border-l-4 border-red-500 p-6 rounded-lg">
                <h3 className="text-xl font-bold text-red-700 mb-4 flex items-center gap-2">
                  <FaTimesCircle className="text-red-600" />
                  Expected Issues
                </h3>
                <ul className="space-y-2">
                  {analysis.expectedIssues.map((issue, index) => (
                    <li key={index} className="flex items-start gap-2 text-gray-700">
                      <span className="text-red-600 mt-1">•</span>
                      <span>{issue}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Better Alternative */}
            {analysis.betterAlternative && (
              <div className="bg-green-50 border-l-4 border-green-500 p-6 rounded-lg">
                <h3 className="text-xl font-bold text-green-700 mb-4 flex items-center gap-2">
                  <FaCheckCircle className="text-green-600" />
                  Better Alternative Crop
                </h3>
                <div className="bg-white rounded-lg p-4 mb-3">
                  <p className="text-2xl font-bold text-green-700 mb-2">{analysis.betterAlternative.crop}</p>
                  <p className="text-gray-700">{analysis.betterAlternative.reason}</p>
                </div>
                {analysis.betterAlternative.benefits && (
                  <ul className="space-y-2">
                    {analysis.betterAlternative.benefits.map((benefit, index) => (
                      <li key={index} className="flex items-start gap-2 text-gray-700">
                        <FaCheckCircle className="text-green-600 mt-1" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* Recommendations */}
            {analysis.recommendations && (
              <div className="bg-blue-50 border-l-4 border-blue-500 p-6 rounded-lg">
                <h3 className="text-xl font-bold text-blue-700 mb-4">Recommendations</h3>
                <ul className="space-y-2">
                  {analysis.recommendations.map((rec, index) => (
                    <li key={index} className="flex items-start gap-2 text-gray-700">
                      <span className="text-blue-600 mt-1">→</span>
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {!analysis && !loading && !error && (
          <div className="text-center py-12 text-gray-500 bg-white rounded-xl shadow-lg">
            <FaExclamationTriangle className="mx-auto h-16 w-16 text-gray-400 mb-4" />
            <p>Select a crop and fill in conditions to analyze risk</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LossPrevention;

