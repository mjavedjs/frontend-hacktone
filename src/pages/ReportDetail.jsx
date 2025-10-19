import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { reportsAPI } from '../services/api';
import ReportDetails from '../components/Reports/ReportDetails';
import { ArrowLeft, Loader } from 'lucide-react';

const ReportDetail = () => {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchReport();
  }, [id]);

  const fetchReport = async () => {
    try {
      setLoading(true);
      const response = await reportsAPI.getById(id);
      setReport(response.data.report);
    } catch (error) {
      setError('Failed to load report details');
      console.error('Error fetching report:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader className="h-12 w-12 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading report details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md">
            <p className="text-red-600 mb-4">{error}</p>
            <Link
              to="/reports"
              className="inline-flex items-center text-blue-600 hover:text-blue-500"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Reports
            </Link>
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

        {/* Report Details */}
        {report && <ReportDetails report={report} />}

        {/* Demo AI Insights (for testing) */}
        <div className="mt-8 bg-white rounded-lg shadow-lg border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Sample AI Analysis Preview</h3>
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
      </div>
    </div>
  );
};

export default ReportDetail;