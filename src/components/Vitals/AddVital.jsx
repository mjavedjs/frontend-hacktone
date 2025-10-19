import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { vitalsAPI } from '../../services/api';
import { Activity, Heart, Thermometer, Droplets, Scale, Calendar, CheckCircle, AlertCircle } from 'lucide-react';

const AddVital = () => {
  const [formData, setFormData] = useState({
    bloodPressure: { systolic: '', diastolic: '' },
    heartRate: '',
    temperature: '',
    weight: '',
    height: '',
    bloodSugar: '',
    oxygenSaturation: '',
    notes: '',
    date: new Date().toISOString().split('T')[0],
    time: new Date().toTimeString().slice(0, 5)
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const { user } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'systolic' || name === 'diastolic') {
      setFormData({
        ...formData,
        bloodPressure: {
          ...formData.bloodPressure,
          [name]: value
        }
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Basic validation
    if (!formData.bloodPressure.systolic || !formData.bloodPressure.diastolic) {
      setError('Please enter both systolic and diastolic blood pressure values');
      return;
    }

    if (!formData.heartRate) {
      setError('Please enter heart rate');
      return;
    }

    setLoading(true);

    try {
      const vitalData = {
        ...formData,
        bloodPressure: `${formData.bloodPressure.systolic}/${formData.bloodPressure.diastolic}`,
        userId: user.id
      };

      const response = await vitalsAPI.add(vitalData);
      
      setSuccess('Vital signs recorded successfully! Redirecting to dashboard...');
      
      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);

    } catch (error) {
      console.error('Vital recording error:', error);
      
      if (error.code === 'ERR_NETWORK' || error.message.includes('Network Error')) {
        setError('Cannot connect to server. Please make sure the backend server is running.');
      } else if (error.response?.status === 400) {
        setError(error.response?.data?.message || 'Invalid vital signs data provided');
      } else if (error.response?.status === 500) {
        setError('Server error. Please try again later.');
      } else {
        setError(error.response?.data?.message || 'Failed to record vital signs');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Record Vital Signs</h1>
              <p className="mt-2 text-gray-600">Track your health metrics and vital signs</p>
            </div>
            <button
              onClick={() => navigate('/dashboard')}
              className="flex items-center px-4 py-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Form */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Vital Signs</h2>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md text-sm flex items-center">
                  <AlertCircle className="h-4 w-4 mr-2" />
                  {error}
                </div>
              )}
              
              {success && (
                <div className="bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded-md text-sm flex items-center">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  {success}
                </div>
              )}

              {/* Blood Pressure */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Heart className="inline h-4 w-4 mr-1" />
                  Blood Pressure (mmHg) *
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <input
                      type="number"
                      name="systolic"
                      placeholder="Systolic"
                      value={formData.bloodPressure.systolic}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      min="50"
                      max="250"
                    />
                    <p className="text-xs text-gray-500 mt-1">Systolic</p>
                  </div>
                  <div>
                    <input
                      type="number"
                      name="diastolic"
                      placeholder="Diastolic"
                      value={formData.bloodPressure.diastolic}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      min="30"
                      max="150"
                    />
                    <p className="text-xs text-gray-500 mt-1">Diastolic</p>
                  </div>
                </div>
              </div>

              {/* Heart Rate */}
              <div>
                <label htmlFor="heartRate" className="block text-sm font-medium text-gray-700 mb-2">
                  <Activity className="inline h-4 w-4 mr-1" />
                  Heart Rate (BPM) *
                </label>
                <input
                  type="number"
                  id="heartRate"
                  name="heartRate"
                  placeholder="e.g., 72"
                  value={formData.heartRate}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  min="30"
                  max="200"
                />
              </div>

              {/* Temperature */}
              <div>
                <label htmlFor="temperature" className="block text-sm font-medium text-gray-700 mb-2">
                  <Thermometer className="inline h-4 w-4 mr-1" />
                  Temperature (°F)
                </label>
                <input
                  type="number"
                  id="temperature"
                  name="temperature"
                  placeholder="e.g., 98.6"
                  value={formData.temperature}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  min="90"
                  max="110"
                  step="0.1"
                />
              </div>

              {/* Weight and Height */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="weight" className="block text-sm font-medium text-gray-700 mb-2">
                    <Scale className="inline h-4 w-4 mr-1" />
                    Weight (lbs)
                  </label>
                  <input
                    type="number"
                    id="weight"
                    name="weight"
                    placeholder="e.g., 150"
                    value={formData.weight}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    min="50"
                    max="500"
                    step="0.1"
                  />
                </div>
                <div>
                  <label htmlFor="height" className="block text-sm font-medium text-gray-700 mb-2">
                    Height (inches)
                  </label>
                  <input
                    type="number"
                    id="height"
                    name="height"
                    placeholder="e.g., 65"
                    value={formData.height}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    min="36"
                    max="84"
                    step="0.1"
                  />
                </div>
              </div>

              {/* Blood Sugar and Oxygen */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="bloodSugar" className="block text-sm font-medium text-gray-700 mb-2">
                    <Droplets className="inline h-4 w-4 mr-1" />
                    Blood Sugar (mg/dL)
                  </label>
                  <input
                    type="number"
                    id="bloodSugar"
                    name="bloodSugar"
                    placeholder="e.g., 100"
                    value={formData.bloodSugar}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    min="50"
                    max="500"
                  />
                </div>
                <div>
                  <label htmlFor="oxygenSaturation" className="block text-sm font-medium text-gray-700 mb-2">
                    Oxygen Saturation (%)
                  </label>
                  <input
                    type="number"
                    id="oxygenSaturation"
                    name="oxygenSaturation"
                    placeholder="e.g., 98"
                    value={formData.oxygenSaturation}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    min="70"
                    max="100"
                  />
                </div>
              </div>

              {/* Date and Time */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-2">
                    <Calendar className="inline h-4 w-4 mr-1" />
                    Date
                  </label>
                  <input
                    type="date"
                    id="date"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label htmlFor="time" className="block text-sm font-medium text-gray-700 mb-2">
                    Time
                  </label>
                  <input
                    type="time"
                    id="time"
                    name="time"
                    value={formData.time}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Notes */}
              <div>
                <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-2">
                  Notes
                </label>
                <textarea
                  id="notes"
                  name="notes"
                  rows={3}
                  value={formData.notes}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Any additional notes about your vital signs..."
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Recording...
                  </div>
                ) : (
                  'Record Vital Signs'
                )}
              </button>
            </form>
          </div>

          {/* Guidelines */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Normal Ranges</h2>
            
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <h3 className="font-medium text-blue-900 mb-2">Blood Pressure</h3>
                <p className="text-sm text-blue-800">Normal: Less than 120/80 mmHg</p>
                <p className="text-sm text-blue-800">High: 140/90 mmHg or higher</p>
              </div>
              
              <div className="p-4 bg-green-50 rounded-lg">
                <h3 className="font-medium text-green-900 mb-2">Heart Rate</h3>
                <p className="text-sm text-green-800">Normal: 60-100 BPM (adults)</p>
                <p className="text-sm text-green-800">Resting: 40-60 BPM (athletes)</p>
              </div>
              
              <div className="p-4 bg-yellow-50 rounded-lg">
                <h3 className="font-medium text-yellow-900 mb-2">Temperature</h3>
                <p className="text-sm text-yellow-800">Normal: 97.8-99.1°F (36.5-37.3°C)</p>
                <p className="text-sm text-yellow-800">Fever: Above 100.4°F (38°C)</p>
              </div>
              
              <div className="p-4 bg-purple-50 rounded-lg">
                <h3 className="font-medium text-purple-900 mb-2">Blood Sugar</h3>
                <p className="text-sm text-purple-800">Normal (fasting): 70-100 mg/dL</p>
                <p className="text-sm text-purple-800">Normal (after meal): Less than 140 mg/dL</p>
              </div>
              
              <div className="p-4 bg-gray-50 rounded-lg">
                <h3 className="font-medium text-gray-900 mb-2">Oxygen Saturation</h3>
                <p className="text-sm text-gray-800">Normal: 95-100%</p>
                <p className="text-sm text-gray-800">Concerning: Below 90%</p>
              </div>
            </div>

            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <h3 className="font-medium text-blue-900 mb-2">Tips for Accurate Readings</h3>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Take readings at the same time each day</li>
                <li>• Rest for 5 minutes before measuring</li>
                <li>• Use proper technique for each measurement</li>
                <li>• Record any symptoms you're experiencing</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddVital;
