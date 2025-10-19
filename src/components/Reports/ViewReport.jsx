import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { reportsAPI } from '../../services/api';
import AIAnalysis from './AIAnalysis';
import { 
  FileText, 
  Calendar, 
  Download, 
  ArrowLeft, 
  Eye, 
  AlertCircle, 
  CheckCircle,
  Clock,
  User,
  Tag,
  Brain
} from 'lucide-react';

const ViewReport = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchReport();
  }, [id]);

  const fetchReport = async () => {
    try {
      const response = await reportsAPI.getById(id);
      setReport(response.data.report);
    } catch (error) {
      console.error('Failed to fetch report:', error);
      if (error.code === 'ERR_NETWORK' || error.message.includes('Network Error')) {
        setError('Cannot connect to server. Please make sure the backend server is running.');
      } else if (error.response?.status === 404) {
        setError('Report not found.');
      } else if (error.response?.status === 401) {
        setError('You are not authorized to view this report.');
      } else {
        setError('Failed to load report. Please try again later.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    try {
      const response = await reportsAPI.download(id);
      const fileData = response.data.file;
      
      // Create a temporary download link
      const link = document.createElement('a');
      link.href = fileData.downloadUrl;
      link.download = fileData.filename;
      link.target = '_blank';
      
      // For temporary URLs, show a message
      if (fileData.downloadUrl.startsWith('temp://')) {
        alert(`File: ${fileData.filename}\nType: ${fileData.fileType}\n\nNote: Actual file download will be available when proper file storage is implemented.`);
        return;
      }
      
      // Trigger download
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
    } catch (error) {
      console.error('Download error:', error);
      if (error.code === 'ERR_NETWORK' || error.message.includes('Network Error')) {
        alert('Cannot connect to server. Please make sure the backend server is running.');
      } else if (error.response?.status === 404) {
        alert('Report not found.');
      } else {
        alert('Failed to download report. Please try again later.');
      }
    }
  };

  const getReportTypeColor = (type) => {
    const colors = {
      lab: 'bg-blue-100 text-blue-800',
      imaging: 'bg-green-100 text-green-800',
      pathology: 'bg-purple-100 text-purple-800',
      prescription: 'bg-yellow-100 text-yellow-800',
      other: 'bg-gray-100 text-gray-800'
    };
    return colors[type] || colors.other;
  };

  const getReportTypeIcon = (type) => {
    return <FileText className="h-4 w-4" />;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md mb-6 flex items-center">
            <AlertCircle className="h-5 w-5 mr-2" />
            {error}
          </div>
          <button
            onClick={() => navigate('/reports')}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Reports
          </button>
        </div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Report not found</h3>
            <p className="text-gray-600 mb-6">The report you're looking for doesn't exist or has been deleted.</p>
            <button
              onClick={() => navigate('/reports')}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors mx-auto"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Reports
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <button
                onClick={() => navigate('/reports')}
                className="flex items-center px-3 py-2 text-gray-600 hover:text-gray-900 transition-colors mr-4"
              >
                <ArrowLeft className="h-5 w-5 mr-2" />
                Back
              </button>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{report.title}</h1>
                <p className="mt-2 text-gray-600">Medical Report Details</p>
              </div>
            </div>
            <button
              onClick={handleDownload}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              <Download className="h-5 w-5 mr-2" />
              Download
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Report Information */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Report Information</h2>
              
              <div className="space-y-4">
                <div className="flex items-center">
                  <Tag className="h-5 w-5 text-gray-400 mr-3" />
                  <div>
                    <span className="text-sm font-medium text-gray-600">Report Type:</span>
                    <span className={`ml-2 inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getReportTypeColor(report.reportType)}`}>
                      {getReportTypeIcon(report.reportType)}
                      <span className="ml-1 capitalize">{report.reportType}</span>
                    </span>
                  </div>
                </div>

                <div className="flex items-center">
                  <Calendar className="h-5 w-5 text-gray-400 mr-3" />
                  <div>
                    <span className="text-sm font-medium text-gray-600">Report Date:</span>
                    <span className="ml-2 text-gray-900">{formatDate(report.reportDate)}</span>
                  </div>
                </div>

                <div className="flex items-center">
                  <Clock className="h-5 w-5 text-gray-400 mr-3" />
                  <div>
                    <span className="text-sm font-medium text-gray-600">Uploaded:</span>
                    <span className="ml-2 text-gray-900">{formatDateTime(report.createdAt)}</span>
                  </div>
                </div>

                <div className="flex items-center">
                  <User className="h-5 w-5 text-gray-400 mr-3" />
                  <div>
                    <span className="text-sm font-medium text-gray-600">File Name:</span>
                    <span className="ml-2 text-gray-900">{report.originalName}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Description */}
            {report.description && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Description</h2>
                <p className="text-gray-700 leading-relaxed">{report.description}</p>
              </div>
            )}

            {/* File Preview */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">File Preview</h2>
              
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">{report.originalName}</h3>
                <p className="text-gray-600 mb-4">
                  {report.fileType === 'application/pdf' ? 'PDF Document' : 'Image File'}
                </p>
                <div className="flex items-center justify-center space-x-4 text-sm text-gray-500">
                  <span>Size: {report.fileType}</span>
                  <span>•</span>
                  <span>Type: {report.reportType}</span>
                </div>
                <div className="mt-4">
                  <button
                    onClick={handleDownload}
                    className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download File
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <button
                  onClick={handleDownload}
                  className="w-full flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download Report
                </button>
                <button
                  onClick={() => navigate('/reports')}
                  className="w-full flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Reports
                </button>
              </div>
            </div>

            {/* Report Status */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Report Status</h3>
              <div className="space-y-3">
                <div className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  <span className="text-sm text-gray-600">Successfully uploaded</span>
                </div>
                <div className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  <span className="text-sm text-gray-600">Stored securely</span>
                </div>
                <div className="flex items-center">
                  {report.aiInsights && report.aiInsights.length > 0 ? (
                    <>
                      <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                      <span className="text-sm text-gray-600">AI analysis complete</span>
                    </>
                  ) : (
                    <>
                      <Clock className="h-5 w-5 text-yellow-500 mr-3" />
                      <span className="text-sm text-gray-600">AI analysis pending</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* File Details */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">File Details</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">File Type:</span>
                  <span className="text-gray-900">{report.fileType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Report Type:</span>
                  <span className="text-gray-900 capitalize">{report.reportType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Upload Date:</span>
                  <span className="text-gray-900">{formatDate(report.createdAt)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Report Date:</span>
                  <span className="text-gray-900">{formatDate(report.reportDate)}</span>
                </div>
              </div>
            </div>

            {/* Future Features */}
            <div className="bg-blue-50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-blue-900 mb-4">Coming Soon</h3>
              <div className="space-y-2 text-sm text-blue-800">
                <div className="flex items-center">
                  <Clock className="h-4 w-4 mr-2" />
                  <span>AI-powered analysis</span>
                </div>
                <div className="flex items-center">
                  <Clock className="h-4 w-4 mr-2" />
                  <span>Health insights</span>
                </div>
                <div className="flex items-center">
                  <Clock className="h-4 w-4 mr-2" />
                  <span>Trend analysis</span>
                </div>
                <div className="flex items-center">
                  <Clock className="h-4 w-4 mr-2" />
                  <span>Doctor recommendations</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* AI Analysis Section */}
        <div className="mt-8">
          <AIAnalysis 
            aiInsight={report.aiInsights && report.aiInsights.length > 0 ? report.aiInsights[0] : null}
            loading={false}
          />
        </div>
      </div>
    </div>
  );
};

export default ViewReport;
