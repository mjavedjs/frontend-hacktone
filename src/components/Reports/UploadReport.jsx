import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { reportsAPI } from '../../services/api';
import { Upload, X, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react'; // Removed FileText

const UploadReport = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    reportType: 'blood_test',
    date: new Date().toISOString().split('T')[0]
  });
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [apiResponse, setApiResponse] = useState(null);

  const { user } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      // Check file type
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
      if (!allowedTypes.includes(selectedFile.type)) {
        setError('Please upload a PDF or image file (JPEG, PNG)');
        return;
      }
      
      // Check file size (max 10MB)
      if (selectedFile.size > 10 * 1024 * 1024) {
        setError('File size must be less than 10MB');
        return;
      }
      
      setFile(selectedFile);
      setError('');
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
      
      if (!allowedTypes.includes(droppedFile.type)) {
        setError('Please upload a PDF or image file (JPEG, PNG)');
        return;
      }
      
      if (droppedFile.size > 10 * 1024 * 1024) {
        setError('File size must be less than 10MB');
        return;
      }
      
      setFile(droppedFile);
      setError('');
    }
  };

  const removeFile = () => {
    setFile(null);
    setError('');
  };

  // Test upload API
  const testUploadAPI = async () => {
    try {
      console.log('🧪 Testing Upload API endpoint...');
      
      const testFormData = new FormData();
      testFormData.append('test', 'true');
      
      const response = await fetch('/api/reports/upload', {
        method: 'POST',
        body: testFormData
      });
      
      console.log('📤 Upload API Test Result:', {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok
      });
      
      return response;
    } catch (err) {
      console.error('❌ Upload API Test Failed:', err);
      throw err;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setApiResponse(null);

    if (!file) {
      setError('Please select a file to upload');
      return;
    }

    if (!formData.title.trim()) {
      setError('Please enter a report title');
      return;
    }

    setLoading(true);

    try {
      console.log('🚀 Starting upload process...');
      console.log('📁 File details:', {
        name: file.name,
        size: file.size,
        type: file.type
      });
      console.log('📊 Form data:', formData);

      const uploadData = new FormData();
      uploadData.append('file', file);
      uploadData.append('title', formData.title);
      uploadData.append('description', formData.description);
      uploadData.append('reportType', formData.reportType);
      uploadData.append('date', formData.date);
      uploadData.append('userId', user?.id || 'unknown');

      // Log FormData contents for debugging
      console.log('📦 FormData contents:');
      for (let [key, value] of uploadData.entries()) {
        console.log(`  ${key}:`, value);
      }

      const startTime = Date.now();
      const response = await reportsAPI.upload(uploadData);
      const endTime = Date.now();
      
      console.log('✅ Upload successful!', {
        responseTime: `${endTime - startTime}ms`,
        responseData: response.data,
        responseStatus: response.status
      });

      setApiResponse(response.data);
      
      // Validate response structure
      if (!response.data) {
        throw new Error('No response data received from server');
      }

      // Check if we have a report ID in the response
      const reportId = response.data._id || response.data.id || response.data.report?._id || response.data.report?.id;
      
      if (!reportId) {
        console.warn('⚠️ No report ID in response. Redirecting to reports list.');
        setSuccess('Report uploaded successfully! AI analysis will begin shortly. Redirecting...');
        
        setTimeout(() => {
          navigate('/reports');
        }, 2000);
      } else {
        console.log('📝 Report created with ID:', reportId);
        setSuccess('Report uploaded successfully! Redirecting...');
        
        // Redirect to reports list instead of details to avoid "Failed to load report details"
        setTimeout(() => {
          navigate('/reports');
        }, 2000);
      }

    } catch (error) {
      console.error('❌ Upload error:', error);
      
      // Enhanced error handling
      if (error.code === 'ERR_NETWORK' || error.message.includes('Network Error')) {
        setError('Cannot connect to server. Please check if the backend is running.');
      } else if (error.response?.status === 400) {
        setError(`Bad request: ${error.response?.data?.message || 'Invalid data provided'}`);
      } else if (error.response?.status === 413) {
        setError('File too large. Please select a smaller file.');
      } else if (error.response?.status === 415) {
        setError('Unsupported file type. Please upload PDF, JPEG, or PNG files only.');
      } else if (error.response?.status === 500) {
        setError('Server error. Please try again later or contact support.');
      } else if (error.response?.data?.message) {
        setError(`Upload failed: ${error.response.data.message}`);
      } else if (error.message) {
        setError(`Upload failed: ${error.message}`);
      } else {
        setError('Upload failed. Please try again.');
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
              <h1 className="text-3xl font-bold text-gray-900">Upload Medical Report</h1>
              <p className="mt-2 text-gray-600">Upload your medical reports for AI analysis and storage</p>
            </div>
            <button
              onClick={() => navigate('/reports')}
              className="flex items-center px-4 py-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <X className="h-5 w-5 mr-2" />
              Back to Reports
            </button>
          </div>
        </div>

        {/* API Debug Panel */}
        <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <AlertCircle className="h-5 w-5 text-yellow-600 mr-2" />
              <span className="text-sm font-medium text-yellow-800">Troubleshooting Tools</span>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={testUploadAPI}
                className="text-xs bg-yellow-100 text-yellow-700 px-3 py-1 rounded hover:bg-yellow-200 flex items-center"
              >
                <RefreshCw className="h-3 w-3 mr-1" />
                Test Upload API
              </button>
              <button
                onClick={() => console.log('Current state:', { formData, file, user })}
                className="text-xs bg-gray-100 text-gray-700 px-3 py-1 rounded hover:bg-gray-200"
              >
                Log State
              </button>
            </div>
          </div>
          {apiResponse && (
            <div className="mt-2 p-2 bg-green-50 rounded text-xs">
              <strong>Last API Response:</strong> {JSON.stringify(apiResponse)}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Upload Form */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Report Details</h2>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md text-sm flex items-center">
                  <AlertCircle className="h-4 w-4 mr-2" />
                  <div>
                    <strong>Upload Error:</strong> {error}
                    <br />
                    <span className="text-xs">Check browser console for details</span>
                  </div>
                </div>
              )}
              
              {success && (
                <div className="bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded-md text-sm flex items-center">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  {success}
                </div>
              )}

              <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                  Report Title *
                </label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  required
                  value={formData.title}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., Blood Test Results, X-Ray Report"
                />
              </div>

              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  rows={3}
                  value={formData.description}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Additional notes about this report..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="reportType" className="block text-sm font-medium text-gray-700 mb-2">
                    Report Type
                  </label>
                  <select
                    id="reportType"
                    name="reportType"
                    value={formData.reportType}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="blood_test">Blood Test</option>
                    <option value="xray">X-Ray</option>
                    <option value="ultrasound">Ultrasound</option>
                    <option value="mri">MRI</option>
                    <option value="prescription">Prescription</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-2">
                    Report Date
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
              </div>

              {/* File Upload Area */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Upload File *
                </label>
                <div
                  className={`relative border-2 border-dashed rounded-lg p-6 transition-colors ${
                    dragActive
                      ? 'border-blue-400 bg-blue-50'
                      : file
                      ? 'border-green-400 bg-green-50'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                >
                  <input
                    type="file"
                    onChange={handleFileChange}
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  
                  <div className="text-center">
                    {file ? (
                      <div className="flex items-center justify-center">
                        <CheckCircle className="h-8 w-8 text-green-500 mr-3" />
                        <div>
                          <p className="text-sm font-medium text-gray-900">{file.name}</p>
                          <p className="text-xs text-gray-500">
                            {(file.size / 1024 / 1024).toFixed(2)} MB • {file.type}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={removeFile}
                          className="ml-3 p-1 text-gray-400 hover:text-red-500"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <div>
                        <Upload className="mx-auto h-8 w-8 text-gray-400" />
                        <p className="mt-2 text-sm text-gray-600">
                          <span className="font-medium text-blue-600 hover:text-blue-500">
                            Click to upload
                          </span>{' '}
                          or drag and drop
                        </p>
                        <p className="text-xs text-gray-500">PDF, PNG, JPG up to 10MB</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !file}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Uploading...
                  </div>
                ) : (
                  'Upload Report'
                )}
              </button>
            </form>
          </div>

          {/* Upload Guidelines */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Upload Guidelines</h2>
            
            <div className="space-y-4">
              <div className="flex items-start">
                <CheckCircle className="h-5 w-5 text-green-500 mr-3 mt-0.5" />
                <div>
                  <h3 className="font-medium text-gray-900">Supported Formats</h3>
                  <p className="text-sm text-gray-600">PDF documents and image files (JPEG, PNG)</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <CheckCircle className="h-5 w-5 text-green-500 mr-3 mt-0.5" />
                <div>
                  <h3 className="font-medium text-gray-900">File Size Limit</h3>
                  <p className="text-sm text-gray-600">Maximum 10MB per file</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <CheckCircle className="h-5 w-5 text-green-500 mr-3 mt-0.5" />
                <div>
                  <h3 className="font-medium text-gray-900">AI Analysis</h3>
                  <p className="text-sm text-gray-600">Reports will be analyzed for key health insights</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <CheckCircle className="h-5 w-5 text-green-500 mr-3 mt-0.5" />
                <div>
                  <h3 className="font-medium text-gray-900">Secure Storage</h3>
                  <p className="text-sm text-gray-600">All files are encrypted and stored securely</p>
                </div>
              </div>
            </div>

            {/* Debug Info */}
            <div className="mt-8 p-4 bg-gray-50 rounded-lg">
              <h3 className="font-medium text-gray-900 mb-2">Debug Information</h3>
              <div className="text-xs text-gray-600 space-y-1">
                <p><strong>User:</strong> {user?.id || 'Not logged in'}</p>
                <p><strong>File:</strong> {file ? `${file.name} (${file.type})` : 'No file selected'}</p>
                <p><strong>Form Data:</strong> {JSON.stringify(formData)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UploadReport;