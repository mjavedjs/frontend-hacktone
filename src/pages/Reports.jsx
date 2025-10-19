import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { reportsAPI } from '../services/api';
import { FileText, Upload, Calendar, Eye, Trash2, RefreshCw, AlertCircle } from 'lucide-react';

const Reports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [apiStatus, setApiStatus] = useState('pending'); // pending, success, error
  const [apiResponseTime, setApiResponseTime] = useState(null);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      setError(null);
      setApiStatus('pending');
      const startTime = Date.now();

      // Add timeout to prevent hanging
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Request timeout after 10 seconds')), 10000)
      );

      const response = await Promise.race([reportsAPI.getAll(), timeoutPromise]);
      const endTime = Date.now();
      setApiResponseTime(endTime - startTime);
      
      setReports(response.data?.reports || response.data || []);
      setApiStatus('success');
      
      // Log API response for debugging
      console.log('📊 API Response:', response.data);
      console.log('⏱️ Response Time:', `${endTime - startTime}ms`);
      console.log('📝 Reports Count:', response.data?.reports?.length || response.data?.length || 0);

    } catch (error) {
      console.error('❌ Failed to fetch reports:', error);
      setError(error.message);
      setApiStatus('error');
      setReports([]);
      
      // Auto-retry after 5 seconds
      setTimeout(() => {
        fetchReports();
      }, 5000);
    } finally {
      setLoading(false);
    }
  };

  // Quick API Test Function
  const testAPIQuick = async () => {
    try {
      console.log('🧪 Testing API endpoint...');
      const startTime = Date.now();
      const response = await fetch('/api/reports'); // Replace with your actual endpoint
      const endTime = Date.now();
      
      console.log('✅ API Test Result:', {
        status: response.status,
        statusText: response.statusText,
        responseTime: `${endTime - startTime}ms`,
        headers: Object.fromEntries(response.headers.entries())
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log('📦 API Data:', data);
        return data;
      } else {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
    } catch (err) {
      console.error('❌ API Test Failed:', err);
      throw err;
    }
  };

  const getReportTypeColor = (type) => {
    const colors = {
      blood_test: 'bg-blue-100 text-blue-800',
      xray: 'bg-green-100 text-green-800',
      ultrasound: 'bg-purple-100 text-purple-800',
      mri: 'bg-orange-100 text-orange-800',
      prescription: 'bg-red-100 text-red-800',
      other: 'bg-gray-100 text-gray-800'
    };
    return colors[type] || colors.other;
  };

  const getReportTypeName = (type) => {
    const types = {
      blood_test: 'Blood Test',
      xray: 'X-Ray',
      ultrasound: 'Ultrasound',
      mri: 'MRI',
      prescription: 'Prescription',
      other: 'Other'
    };
    return types[type] || type;
  };

  // API Status Indicator
  const getApiStatusColor = () => {
    switch (apiStatus) {
      case 'success': return 'bg-green-500';
      case 'error': return 'bg-red-500';
      case 'pending': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };

  const getApiStatusText = () => {
    switch (apiStatus) {
      case 'success': return `API Connected (${apiResponseTime}ms)`;
      case 'error': return 'API Connection Failed';
      case 'pending': return 'Connecting to API...';
      default: return 'Checking API...';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* API Status Bar */}
          <div className="flex items-center justify-between mb-8 p-4 bg-white rounded-lg shadow border">
            <div className="flex items-center space-x-3">
              <div className={`h-3 w-3 rounded-full animate-pulse ${getApiStatusColor()}`}></div>
              <span className="text-sm font-medium text-gray-700">{getApiStatusText()}</span>
            </div>
            <button 
              onClick={testAPIQuick}
              className="text-sm bg-gray-100 px-3 py-1 rounded hover:bg-gray-200"
            >
              Test API
            </button>
          </div>

          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Medical Reports</h1>
              <p className="mt-2 text-gray-600">Loading your medical reports...</p>
            </div>
          </div>

          {/* Enhanced Loading Skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="bg-white rounded-lg shadow border p-6 animate-pulse">
                <div className="flex items-center justify-between mb-4">
                  <div className="h-8 w-8 bg-gray-200 rounded"></div>
                  <div className="h-6 w-20 bg-gray-200 rounded-full"></div>
                </div>
                <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
                <div className="flex space-x-2">
                  <div className="h-10 bg-gray-200 rounded flex-1"></div>
                  <div className="h-10 bg-gray-200 rounded flex-1"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* API Status Bar */}
        <div className="flex items-center justify-between mb-6 p-4 bg-white rounded-lg shadow border">
          <div className="flex items-center space-x-3">
            <div className={`h-3 w-3 rounded-full ${getApiStatusColor()}`}></div>
            <span className="text-sm font-medium text-gray-700">{getApiStatusText()}</span>
            {apiResponseTime && (
              <span className="text-xs text-gray-500">
                Response time: {apiResponseTime}ms
              </span>
            )}
          </div>
          <div className="flex space-x-2">
            <button 
              onClick={testAPIQuick}
              className="text-sm bg-blue-100 text-blue-700 px-3 py-1 rounded hover:bg-blue-200"
            >
              Quick Test API
            </button>
            <button 
              onClick={fetchReports}
              className="flex items-center text-sm bg-gray-100 px-3 py-1 rounded hover:bg-gray-200"
            >
              <RefreshCw className="h-3 w-3 mr-1" />
              Refresh
            </button>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
            <div className="flex items-center">
              <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
              <h3 className="text-red-800 font-medium">Error loading reports</h3>
            </div>
            <p className="text-red-700 text-sm mt-1">{error}</p>
            <p className="text-red-600 text-xs mt-2">Auto-retrying in 5 seconds...</p>
            <button 
              onClick={fetchReports}
              className="mt-3 bg-red-600 text-white px-4 py-2 rounded text-sm hover:bg-red-700"
            >
              Retry Now
            </button>
          </div>
        )}

        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Medical Reports</h1>
            <p className="mt-2 text-gray-600">
              {reports.length > 0 
                ? `Showing ${reports.length} medical report${reports.length !== 1 ? 's' : ''}` 
                : 'Manage and view your medical reports'
              }
            </p>
          </div>
          <Link
            to="/reports/upload"
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center"
          >
            <Upload className="h-4 w-4 mr-2" />
            Upload Report
          </Link>
        </div>

        {reports.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reports.map((report, index) => (
              <div key={report._id || report.id || index} className="bg-white rounded-lg shadow border hover:shadow-md transition-shadow">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <FileText className="h-8 w-8 text-blue-600" />
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getReportTypeColor(report.reportType)}`}>
                      {getReportTypeName(report.reportType)}
                    </span>
                  </div>
                  
                  <h3 className="text-lg font-semibold text-gray-900 mb-2 truncate">
                    {report.originalName || report.fileName || 'Unnamed Report'}
                  </h3>
                  
                  <div className="flex items-center text-sm text-gray-500 mb-4">
                    <Calendar className="h-4 w-4 mr-1" />
                    {report.reportDate ? new Date(report.reportDate).toLocaleDateString() : 'No date'}
                  </div>

                  <div className="flex space-x-2">
                    <Link
                      to={`/reports/${report._id || report.id}`}
                      className="flex-1 bg-blue-600 text-white px-3 py-2 rounded text-sm text-center hover:bg-blue-700 flex items-center justify-center"
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      View Details
                    </Link>
                    <a
                      href={report.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 bg-gray-100 text-gray-700 px-3 py-2 rounded text-sm text-center hover:bg-gray-200 flex items-center justify-center"
                    >
                      <FileText className="h-4 w-4 mr-1" />
                      View File
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow border p-12 text-center">
            <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {error ? 'Failed to load reports' : 'No reports yet'}
            </h3>
            <p className="text-gray-500 mb-6">
              {error ? 'There was an error loading your reports. Please try again.' : 'Upload your first medical report to get started'}
            </p>
            <div className="flex justify-center space-x-4">
              <button
                onClick={fetchReports}
                className="bg-gray-600 text-white px-6 py-3 rounded-md hover:bg-gray-700 inline-flex items-center"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Retry Loading
              </button>
              <Link
                to="/reports/upload"
                className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 inline-flex items-center"
              >
                <Upload className="h-4 w-4 mr-2" />
                Upload Report
              </Link>
            </div>
          </div>
        )}

        {/* Debug Information (visible in console) */}
        <script dangerouslySetInnerHTML={{
          __html: `
            console.log('🔍 Reports Data:', ${JSON.stringify(reports)});
            console.log('📊 API Status:', '${apiStatus}');
            console.log('⏱️ Response Time:', '${apiResponseTime}ms');
            console.log('❌ Error:', ${error ? `'${error}'` : 'null'});
          `
        }} />
      </div>
    </div>
  );
};

export default Reports;