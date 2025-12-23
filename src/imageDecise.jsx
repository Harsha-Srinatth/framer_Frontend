import { useState, useEffect, useRef } from 'react';
import { FaImage, FaQuestionCircle, FaFileUpload, FaTimes } from 'react-icons/fa';
import { formatResponse } from './utils/formatResponse';

const ImageDecise = () => {
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [userPrompt, setUserPrompt] = useState('');
  const [response, setResponse] = useState(null);
  const [audioScript, setAudioScript] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const synthRef = useRef(null);

  // Handle image selection
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setError('Please select a valid image file');
        return;
      }
      
      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        setError('Image size should be less than 10MB');
        return;
      }
      
      setSelectedImage(file);
      setError('');
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedImage) {
      setError('Please select an image first');
      return;
    }

    setLoading(true);
    setError('');
    setResponse(null);
    setAudioScript('');

    try {
      const formData = new FormData();
      formData.append('image', selectedImage);
      if (userPrompt.trim()) {
        formData.append('user_prompt', userPrompt);
      }

      const res = await fetch('http://localhost:5000/api/image/disease/detection', {
        method: 'POST',
        body: formData,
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

  // Handle reset
  const handleReset = () => {
    setSelectedImage(null);
    setImagePreview(null);
    setUserPrompt('');
    setResponse(null);
    setAudioScript('');
    setError('');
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

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, []);

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-green-50 to-blue-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-800 mb-2">
            🌾 Crop Disease Detection
          </h1>
          <p className="text-gray-600 text-lg">
            Upload an image of your crop to detect diseases and get expert solutions
          </p>
        </div>

        {/* Form Section */}
        <div className="bg-white rounded-xl shadow-lg p-6 sm:p-8 mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center gap-2">
            <FaImage className="text-green-600" />
            Upload Crop Image
          </h2>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Image Upload */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <FaFileUpload className="text-green-600" />
                Crop Image <span className="text-red-500">*</span>
              </label>
              <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg hover:border-green-500 transition-colors">
                <div className="space-y-1 text-center w-full">
                  {imagePreview ? (
                    <div className="space-y-2">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="mx-auto h-64 w-auto rounded-lg object-contain shadow-md"
                      />
                      <p className="text-sm text-gray-600 font-medium">{selectedImage?.name}</p>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedImage(null);
                          setImagePreview(null);
                        }}
                        className="inline-flex items-center gap-2 text-sm text-red-600 hover:text-red-700 font-medium"
                      >
                        <FaTimes />
                        Remove Image
                      </button>
                    </div>
                  ) : (
                    <>
                      <FaImage className="mx-auto h-16 w-16 text-gray-400" />
                      <div className="flex text-sm text-gray-600 justify-center items-center gap-2">
                        <label
                          htmlFor="image-upload"
                          className="relative cursor-pointer bg-white rounded-md font-medium text-green-600 hover:text-green-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-green-500"
                        >
                          <span>Upload an image</span>
                          <input
                            id="image-upload"
                            name="image"
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                            className="sr-only"
                            required
                          />
                        </label>
                        <p>or drag and drop</p>
                      </div>
                      <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB</p>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* User Prompt (Optional) */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <FaQuestionCircle className="text-green-600" />
                Your Question or Concern (Optional)
              </label>
              <textarea
                value={userPrompt}
                onChange={(e) => setUserPrompt(e.target.value)}
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all"
                placeholder="e.g., I noticed yellow spots on the leaves. What should I do?"
              />
              <p className="mt-1 text-xs text-gray-500">
                Tell us about any specific concerns or questions about your crop
              </p>
            </div>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <button
                type="submit"
                disabled={loading || !selectedImage}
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
                    <FaImage />
                    Detect Disease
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
              <p className="text-gray-600">Analyzing your crop image...</p>
            </div>
          </div>
        )}

        {response && !loading && (
          <div className="bg-white rounded-xl shadow-lg p-6 sm:p-8 space-y-4">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center gap-2">
              <FaImage className="text-green-600" />
              Disease Analysis & Solution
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
                  Click Play to hear the disease analysis explained in simple words
                </p>
              </div>
            )}
            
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
            <FaImage className="mx-auto h-16 w-16 text-gray-400 mb-4" />
            <p>Upload a crop image to detect diseases and get solutions</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageDecise;
