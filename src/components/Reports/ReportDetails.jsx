import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { reportsAPI } from '../../services/api'; // Fixed import path
import ReportDetails from '../Reports/ReportDetails'; // Fixed import path
import { ArrowLeft, Loader, RefreshCw, AlertCircle } from 'lucide-react';

const ReportDetail = () => {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [apiResponse, setApiResponse] = useState(null);

  useEffect(() => {
    fetchReport();
  }, [id]);

  // Test API function
  const testReportAPI = async () => {
    try {
      console.log('🧪 Testing Report Details API for ID:', id);
      
      const response = await fetch(`/api/reports/${id}`);
      console.log('📡 Report API Response:', {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok,
        url: response.url
      });

      if (response.ok) {
        const data = await response.json();
        console.log('✅ Report API Data:', data);
        return data;
      } else {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
    } catch (err) {
      console.error('❌ Report API Test Failed:', err);
      throw err;
    }
  };

  const fetchReport = async () => {
    try {
      setLoading(true);
      setError('');
      setApiResponse(null);

      console.log('🚀 Fetching report details for ID:', id);

      // Add timeout to prevent hanging
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Request timeout after 10 seconds')), 10000)
      );

      const response = await Promise.race([reportsAPI.getById(id), timeoutPromise]);
      
      console.log('✅ Report fetch successful:', response.data);
      setApiResponse(response.data);
      
      if (response.data.report) {
        setReport(response.data.report);
      } else if (response.data) {
        // Handle case where response.data is the report itself
        setReport(response.data);
      } else {
        throw new Error('No report data found in response');
      }

    } catch (error) {
      console.error('❌ Error fetching report:', error);
      
      // Enhanced error handling
      if (error.code === 'ERR_NETWORK' || error.message.includes('Network Error')) {
        setError('Cannot connect to server. Please check if the backend is running.');
      } else if (error.response?.status === 404) {
        setError('Report not found. It may have been deleted or the ID is incorrect.');
      } else if (error.response?.status === 401) {
        setError('Unauthorized. Please check your authentication.');
      } else if (error.response?.status === 500) {
        setError('Server error. Please try again later.');
      } else if (error.message.includes('timeout')) {
        setError('Request timeout. The server is taking too long to respond.');
      } else {
        setError(error.response?.data?.message || error.message || 'Failed to load report details');
      }

      // Auto-retry after 5 seconds
      setTimeout(() => {
        if (!report) {
          fetchReport();
        }
      }, 5000);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Back Button */}
          <div className="mb-6">
            <Link
              to="/reports"
              className="inline-flex items-center text-blue-600 hover:text-blue-500 font-medium"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Reports
            </Link>
          </div>

          <div className="text-center py-12">
            <Loader className="h-12 w-12 text-blue-600 animate-spin mx-auto mb-4" />
            <p className="text-gray-600 mb-2">Loading report details...</p>
            <p className="text-sm text-gray-500">Fetching report data from server</p>
            
            {/* Debug Info */}
            <div className="mt-6 p-4 bg-blue-50 rounded-lg max-w-md mx-auto">
              <div className="flex items-center justify-between text-sm">
                <span className="text-blue-800">Report ID: {id}</span>
                <button
                  onClick={testReportAPI}
                  className="text-xs bg-white text-blue-700 px-2 py-1 rounded hover:bg-blue-100"
                >
                  Test API
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Back Button */}
          <div className="mb-6">
            <Link
              to="/reports"
              className="inline-flex items-center text-blue-600 hover:text-blue-500 font-medium"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Reports
            </Link>
          </div>

          <div className="text-center py-12">
            <div className="bg-red-50 border border-red-200 rounded-lg p-8 max-w-md mx-auto">
              <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-red-900 mb-2">Error Loading Report</h3>
              <p className="text-red-700 mb-4">{error}</p>
              
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  onClick={fetchReport}
                  className="flex items-center justify-center bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700"
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Retry
                </button>
                <button
                  onClick={testReportAPI}
                  className="flex items-center justify-center bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700"
                >
                  Test API Connection
                </button>
              </div>

              {/* Debug Information */}
              <div className="mt-6 p-4 bg-yellow-50 rounded-lg text-left">
                <h4 className="font-medium text-yellow-900 mb-2 text-sm">Debug Information</h4>
                <div className="text-xs text-yellow-800 space-y-1">
                  <p><strong>Report ID:</strong> {id}</p>
                  <p><strong>API Response:</strong> {apiResponse ? 'Received' : 'No response'}</p>
                  <p><strong>Auto-retry:</strong> Enabled (5 seconds)</p>
                  <button
                    onClick={() => console.log('Error details:', { error, id, apiResponse })}
                    className="text-blue-600 hover:text-blue-800 mt-2"
                  >
                    View detailed error in console
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <div className="mb-6">
          <Link
            to="/reports"
            className="inline-flex items-center text-blue-600 hover:text-blue-500 font-medium"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Reports
          </Link>
        </div>

        {/* Debug Panel */}
        <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center text-green-800 text-sm">
              <AlertCircle className="h-4 w-4 mr-2" />
              <span>Report loaded successfully</span>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => console.log('Report data:', report)}
                className="text-xs bg-white text-green-700 px-2 py-1 rounded hover:bg-green-100"
              >
                View Report Data
              </button>
              <button
                onClick={() => console.log('API Response:', apiResponse)}
                className="text-xs bg-white text-green-700 px-2 py-1 rounded hover:bg-green-100"
              >
                View API Response
              </button>
            </div>
          </div>
        </div>

        {/* Report Details */}
        {report && <ReportDetails report={report} />}

        {/* Demo AI Insights (for testing) */}
        {!report?.aiInsight && (
          <div className="mt-8 bg-white rounded-lg shadow-lg border p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Sample AI Analysis Preview</h3>
              <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full">
                Demo Data
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-semibold text-blue-900 mb-2">Abnormal Values Detected</h4>
                <ul className="space-y-2 text-sm text-blue-800">
                  <li className="flex justify-between">
                    <span>WBC Count</span>
                    <span className="font-medium">12.5 x10³/μL</span>
                  </li>
                  <li className="flex justify-between">
                    <span>Blood Pressure</span>
                    <span className="font-medium">140/90 mmHg</span>
                  </li>
                  <li className="flex justify-between">
                    <span>Blood Sugar</span>
                    <span className="font-medium">130 mg/dL</span>
                  </li>
                </ul>
              </div>

              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h4 className="font-semibold text-green-900 mb-2">Questions for Your Doctor</h4>
                <ul className="space-y-2 text-sm text-green-800">
                  <li>• What do these elevated WBC levels indicate?</li>
                  <li>• Should I be concerned about my blood pressure?</li>
                  <li>• What lifestyle changes can help improve these values?</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportDetail;