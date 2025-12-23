// Utility to get region from weather location data
export const getRegionFromLocation = (weatherLocation) => {
  if (!weatherLocation) return '';
  
  // Map common region names to form-friendly values
  const regionMap = {
    'Telangana': 'Telangana',
    'Andhra Pradesh': 'Andhra Pradesh',
    'Punjab': 'Punjab',
    'Haryana': 'Haryana',
    'Uttar Pradesh': 'Uttar Pradesh',
    'Maharashtra': 'Maharashtra',
    'Karnataka': 'Karnataka',
    'Tamil Nadu': 'Tamil Nadu',
    'Gujarat': 'Gujarat',
    'Rajasthan': 'Rajasthan',
    'West Bengal': 'West Bengal',
    'Madhya Pradesh': 'Madhya Pradesh',
    'Bihar': 'Bihar',
    'Odisha': 'Odisha',
    'Assam': 'Assam'
  };

  // Try to match region
  const region = weatherLocation.region || '';
  return regionMap[region] || region || '';
};

// Get season based on current month
export const getCurrentSeason = () => {
  const month = new Date().getMonth() + 1; // 1-12
  
  if (month >= 6 && month <= 9) {
    return 'kharif'; // Monsoon
  } else if (month >= 10 || month <= 2) {
    return 'rabi'; // Winter
  } else {
    return 'zaid'; // Summer
  }
};

// Store location data in localStorage
export const storeLocationData = (location, weather) => {
  if (location) {
    localStorage.setItem('lat', location.latitude.toString());
    localStorage.setItem('lon', location.longitude.toString());
  }
  
  if (weather?.location) {
    localStorage.setItem('region', weather.location.region || '');
    localStorage.setItem('locationName', weather.location.name || '');
    localStorage.setItem('country', weather.location.country || '');
  }
};

// Get stored location data
export const getStoredLocationData = () => {
  return {
    lat: localStorage.getItem('lat'),
    lon: localStorage.getItem('lon'),
    region: localStorage.getItem('region'),
    locationName: localStorage.getItem('locationName'),
    country: localStorage.getItem('country')
  };
};

// Clear stored location data
export const clearStoredLocation = () => {
  localStorage.removeItem('lat');
  localStorage.removeItem('lon');
  localStorage.removeItem('region');
  localStorage.removeItem('locationName');
  localStorage.removeItem('country');
};

