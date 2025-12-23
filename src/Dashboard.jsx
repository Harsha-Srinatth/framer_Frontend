import { useState, useEffect, useRef } from 'react';
import { FaCloudRain, FaFlask, FaThermometerHalf, FaTint, FaSeedling, FaMapMarkerAlt, FaCalendarAlt, FaWater, FaLeaf, FaRuler, FaMountain } from 'react-icons/fa';
import Stepper from './components/Stepper';
import ExplainableAI from './components/ExplainableAI';
import { formatResponse, extractTopFactors } from './utils/formatResponse';
import { useGeolocation } from './hooks/useGeolocation';
import { useWeather } from './hooks/useWeather';
import { getRegionFromLocation, getCurrentSeason, storeLocationData } from './utils/locationUtils';

const Dashboard = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const { location } = useGeolocation();
  const { weather } = useWeather(location?.latitude, location?.longitude);

  const [formData, setFormData] = useState({
    rainfall: '',
    soilNitrogen: '',
    soilPH: '',
    temperature: '',
    humidity: '',
    soilType: '',
    region: '',
    season: '',
    waterAvailability: '',
    previousCrop: '',
    farmSize: '',
    elevation: ''
  });

  // Auto-fill region and season from location/weather
  useEffect(() => {
    if (weather?.location) {
      const region = getRegionFromLocation(weather.location);
      const season = getCurrentSeason();
      
      setFormData(prev => ({
        ...prev,
        region: prev.region || region,
        season: prev.season || season,
        temperature: prev.temperature || Math.round(weather.current.temp).toString(),
        humidity: prev.humidity || weather.current.humidity.toString()
      }));

      // Store location data
      storeLocationData(location, weather);
    }
  }, [weather, location]);

  const [response, setResponse] = useState(null);
  const [audioScript, setAudioScript] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const synthRef = useRef(null);

  const steps = [
    { label: 'Basic Info', fields: ['rainfall', 'soilNitrogen', 'soilPH', 'temperature', 'humidity'] },
    { label: 'Soil & Location', fields: ['soilType', 'region', 'season'] },
    { label: 'Additional', fields: ['waterAvailability', 'previousCrop', 'farmSize', 'elevation'] }
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Auto-advance stepper based on filled fields
    const allFieldsInStep = steps[currentStep - 1].fields;
    const filledFields = allFieldsInStep.filter(field => formData[field] || (name === field && value));
    if (filledFields.length === allFieldsInStep.length && currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResponse(null);

    try {
      const res = await fetch('http://localhost:5000/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ farmingData: formData }),
      });

      const data = await res.json();
      
      if (data.text) {
        setResponse(data.text);
        setAudioScript(data.audioScript || '');
      } else {
        setError(data.error || 'Failed to get response from server.');
      }
    } catch (error) {
      setError('Failed to connect to backend server. Make sure the server is running on port 5000.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({
      rainfall: '',
      soilNitrogen: '',
      soilPH: '',
      temperature: '',
      humidity: '',
      soilType: '',
      region: '',
      season: '',
      waterAvailability: '',
      previousCrop: '',
      farmSize: '',
      elevation: ''
    });
    setResponse(null);
    setAudioScript('');
    setError('');
    setCurrentStep(1);
    stopAudio();
  };

  // Audio playback functions
  const playAudio = () => {
    if (!audioScript) return;
    
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      
      let cleanScript = audioScript
        .replace(/\*\*/g, '')
        .replace(/\*/g, '')
        .replace(/#{1,6}\s/g, '')
        .replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1')
        .trim();
      
      const utterance = new SpeechSynthesisUtterance(cleanScript);
      utterance.lang = 'en';
      utterance.rate = 0.85;
      utterance.pitch = 1;
      utterance.volume = isMuted ? 0 : 1;
      
      utterance.onstart = () => setIsPlaying(true);
      utterance.onend = () => setIsPlaying(false);
      utterance.onerror = () => setIsPlaying(false);
      
      synthRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    }
  };

  const stopAudio = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const newMutedState = !isMuted;
    setIsMuted(newMutedState);
    
    if (isPlaying) {
      stopAudio();
      
      if (!newMutedState && audioScript) {
        setTimeout(() => {
          let cleanScript = audioScript
            .replace(/\*\*/g, '')
            .replace(/\*/g, '')
            .replace(/#{1,6}\s/g, '')
            .replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1')
            .trim();
          
          const utterance = new SpeechSynthesisUtterance(cleanScript);
          utterance.lang = 'en';
          utterance.rate = 0.85;
          utterance.pitch = 1;
          utterance.volume = 1;
          utterance.onstart = () => setIsPlaying(true);
          utterance.onend = () => setIsPlaying(false);
          utterance.onerror = () => setIsPlaying(false);
          synthRef.current = utterance;
          window.speechSynthesis.speak(utterance);
        }, 100);
      }
    }
  };
  // Validation function - returns true if current step fields are filled
  const isStepValid = (step) => {
    if (step === 1) {
      return formData.rainfall && formData.soilNitrogen && formData.soilPH && formData.temperature && formData.humidity;
    } else if (step === 2) {
      return formData.soilType && formData.season; // region is optional
    } else if (step === 3) {
      return true; // Step 3 fields are optional
    }
    return false;
  };

  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, []);

  const renderField = (name, label, type = 'text', icon, options = null) => {
    const IconComponent = icon;
    return (
      <div className="space-y-2">
        <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
          {IconComponent && <IconComponent className="text-green-600" />}
          {label} {type !== 'select' && <span className="text-red-500">*</span>}
        </label>
        {type === 'select' ? (
          <select
            name={name}
            value={formData[name]}
            onChange={handleChange}
            required={name !== 'region' && name !== 'waterAvailability' && name !== 'previousCrop' && name !== 'farmSize' && name !== 'elevation'}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all"
          >
            {options}
          </select>
        ) : (
          <input
            type={type}
            name={name}
            value={formData[name]}
            onChange={handleChange}
            required={name !== 'region' && name !== 'waterAvailability' && name !== 'previousCrop' && name !== 'farmSize' && name !== 'elevation'}
            step={type === 'number' && name === 'soilPH' ? '0.1' : undefined}
            min={type === 'number' ? (name === 'soilPH' ? '0' : name === 'humidity' ? '0' : undefined) : undefined}
            max={type === 'number' ? (name === 'soilPH' ? '14' : name === 'humidity' ? '100' : undefined) : undefined}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all"
            placeholder={`e.g., ${name === 'rainfall' ? '1200' : name === 'soilNitrogen' ? '150' : name === 'soilPH' ? '6.5' : name === 'temperature' ? '25' : name === 'humidity' ? '70' : name === 'farmSize' ? '5' : name === 'elevation' ? '200' : ''}`}
          />
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-green-50 to-blue-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-800 mb-2">
            🌾 Crop Detection & Recommendation System
          </h1>
          <p className="text-gray-600 text-lg">
            Get intelligent crop recommendations based on your farming conditions
          </p>
        </div>

        {/* Form Section */}
        <div className="bg-white rounded-xl shadow-lg p-6 sm:p-8 mb-8">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center gap-2">
              <FaSeedling className="text-green-600" />
              Get Expert Answers to Your Farming Questions
            </h2>
          
          <Stepper currentStep={currentStep} totalSteps={steps.length} steps={steps} />
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Step 1: Basic Info */}
            {currentStep === 1 && (
              <div className="space-y-4">
                {renderField('rainfall', 'Rainfall (mm/year)', 'number', FaCloudRain)}
                {renderField('soilNitrogen', 'Soil Nitrogen Level (kg/ha)', 'number', FaFlask)}
                {renderField('soilPH', 'Soil pH', 'number', FaFlask)}
                {renderField('temperature', 'Average Temperature (°C)', 'number', FaThermometerHalf)}
                {renderField('humidity', 'Humidity (%)', 'number', FaTint)}
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      if (isStepValid(1)) {
                        setCurrentStep(2);
                        setError('');
                      } else {
                        setError('Please fill in all required fields before proceeding');
                      }
                    }}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition duration-200"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}

            {/* Step 2: Soil & Location */}
            {currentStep === 2 && (
              <div className="space-y-4">
                {renderField('soilType', 'Soil Type', 'select', FaSeedling, (
                  <>
                    <option value="">Select soil type</option>
                    <option value="clay">Clay</option>
                    <option value="sandy">Sandy</option>
                    <option value="loamy">Loamy</option>
                    <option value="silt">Silt</option>
                    <option value="clay-loam">Clay-Loam</option>
                    <option value="sandy-loam">Sandy-Loam</option>
                  </>
                ))}
                {renderField('region', 'Region/Location', 'text', FaMapMarkerAlt)}
                {renderField('season', 'Season', 'select', FaCalendarAlt, (
                  <>
                    <option value="">Select season</option>
                    <option value="kharif">Kharif (Monsoon)</option>
                    <option value="rabi">Rabi (Winter)</option>
                    <option value="zaid">Zaid (Summer)</option>
                  </>
                ))}
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentStep(1);
                      setError('');
                    }}
                    className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-3 px-6 rounded-lg transition duration-200"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (isStepValid(2)) {
                        setCurrentStep(3);
                        setError('');
                      } else {
                        setError('Please fill in all required fields before proceeding');
                      }
                    }}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition duration-200"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Additional */}
            {currentStep === 3 && (
              <div className="space-y-4">
                {renderField('waterAvailability', 'Water Availability', 'select', FaWater, (
                  <>
                    <option value="">Select availability</option>
                    <option value="abundant">Abundant</option>
                    <option value="moderate">Moderate</option>
                    <option value="limited">Limited</option>
                    <option value="irrigation">Irrigation Available</option>
                  </>
                ))}
                {renderField('previousCrop', 'Previous Crop (for crop rotation)', 'text', FaLeaf)}
                {renderField('farmSize', 'Farm Size (acres/hectares)', 'number', FaRuler)}
                {renderField('elevation', 'Elevation (meters above sea level)', 'number', FaMountain)}
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setCurrentStep(2)}
                    className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-3 px-6 rounded-lg transition duration-200"
                  >
                    Previous
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <span className="flex items-center justify-center">
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Analyzing...
                      </span>
                    ) : (
                      'Get Crop Recommendation'
                    )}
                  </button>
                </div>
              </div>
            )}

            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={handleReset}
                className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-3 px-6 rounded-lg transition duration-200"
              >
                Reset Form
              </button>
            </div>
          </form>
        </div>

        {/* Response Section */}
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
              <p className="text-gray-600">Analyzing your farming conditions...</p>
            </div>
          </div>
        )}

        {response && !loading && (
          <div className="bg-white rounded-xl shadow-lg p-6 sm:p-8 space-y-4">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center gap-2">
              <FaSeedling className="text-green-600" />
              Recommendation & Analysis
            </h2>

            {/* Audio Player */}
            {audioScript && (
              <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                    🔊 Audio Explanation
                  </h3>
                  <div className="flex gap-2">
                    <button
                      onClick={isPlaying ? stopAudio : playAudio}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition duration-200 flex items-center gap-2"
                    >
                      {isPlaying ? (
                        <>
                          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                          </svg>
                          Stop
                        </>
                      ) : (
                        <>
                          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                          </svg>
                          Play
                        </>
                      )}
                    </button>
                    <button
                      onClick={toggleMute}
                      className={`px-4 py-2 rounded-lg transition duration-200 flex items-center gap-2 ${
                        isMuted 
                          ? 'bg-red-600 hover:bg-red-700 text-white' 
                          : 'bg-gray-200 hover:bg-gray-300 text-gray-800'
                      }`}
                    >
                      {isMuted ? 'Unmute' : 'Mute'}
                    </button>
                  </div>
                </div>
                <p className="text-sm text-gray-600">
                  Click Play to hear the recommendation explained in simple words
                </p>
              </div>
            )}
            
            {/* Explainable AI Section */}
            <ExplainableAI factors={extractTopFactors(response)} />

            {/* Text Response */}
            <div className="bg-green-50 border-l-4 border-green-500 p-6 rounded">
              <div 
                className="prose max-w-none"
                dangerouslySetInnerHTML={{ __html: formatResponse(response) }}
              />
            </div>
          </div>
        )}

        {!response && !loading && !error && (
          <div className="text-center py-12 text-gray-500 bg-white rounded-xl shadow-lg">
            <svg className="mx-auto h-16 w-16 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p>Fill in the form and submit to get crop recommendations</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
