import React from 'react';
import { FaCloudRain, FaFlask, FaThermometerHalf, FaTint, FaMapMarkerAlt, FaCalendarAlt, FaWater, FaLeaf, FaRuler, FaMountain, FaSeedling } from 'react-icons/fa';

const FarmingInputFields = ({ formData, handleChange, showAll = false }) => {
  const renderField = (name, label, type = 'text', icon, options = null, required = false) => {
    const IconComponent = icon;
    return (
      <div className="space-y-2">
        <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
          {IconComponent && <IconComponent className="text-green-600" />}
          {label} {required && <span className="text-red-500">*</span>}
        </label>
        {type === 'select' ? (
          <select
            name={name}
            value={formData[name] || ''}
            onChange={handleChange}
            required={required}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all"
          >
            {options}
          </select>
        ) : (
          <input
            type={type}
            name={name}
            value={formData[name] || ''}
            onChange={handleChange}
            required={required}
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
    <div className="space-y-4">
      {showAll ? (
        <>
          {renderField('rainfall', 'Rainfall (mm/year)', 'number', FaCloudRain, null, true)}
          {renderField('soilNitrogen', 'Soil Nitrogen Level (kg/ha)', 'number', FaFlask, null, true)}
          {renderField('soilPH', 'Soil pH', 'number', FaFlask, null, true)}
          {renderField('temperature', 'Average Temperature (°C)', 'number', FaThermometerHalf, null, true)}
          {renderField('humidity', 'Humidity (%)', 'number', FaTint, null, true)}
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
          ), true)}
          {renderField('region', 'Region/Location', 'text', FaMapMarkerAlt)}
          {renderField('season', 'Season', 'select', FaCalendarAlt, (
            <>
              <option value="">Select season</option>
              <option value="kharif">Kharif (Monsoon)</option>
              <option value="rabi">Rabi (Winter)</option>
              <option value="zaid">Zaid (Summer)</option>
            </>
          ), true)}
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
        </>
      ) : (
        <>
          {/* Quick fields for Loss Prevention */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {renderField('rainfall', 'Rainfall (mm/year)', 'number', FaCloudRain)}
            {renderField('temperature', 'Temperature (°C)', 'number', FaThermometerHalf)}
            {renderField('humidity', 'Humidity (%)', 'number', FaTint)}
            {renderField('season', 'Season', 'select', FaCalendarAlt, (
              <>
                <option value="">Select season</option>
                <option value="kharif">Kharif (Monsoon)</option>
                <option value="rabi">Rabi (Winter)</option>
                <option value="zaid">Zaid (Summer)</option>
              </>
            ))}
            {renderField('soilType', 'Soil Type', 'select', FaSeedling, (
              <>
                <option value="">Select soil type</option>
                <option value="clay">Clay</option>
                <option value="sandy">Sandy</option>
                <option value="loamy">Loamy</option>
                <option value="silt">Silt</option>
              </>
            ))}
            {renderField('waterAvailability', 'Water Availability', 'select', FaWater, (
              <>
                <option value="">Select availability</option>
                <option value="abundant">Abundant</option>
                <option value="moderate">Moderate</option>
                <option value="limited">Limited</option>
              </>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default FarmingInputFields;

