import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { reportsAPI, vitalsAPI } from '../services/api';
import { FileText, Activity, Upload, Calendar, Heart, Scale } from 'lucide-react';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalReports: 0,
    recentVitals: 0,
    pendingAnalysis: 0
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    // Only fetch data if user is authenticated
    if (!isAuthenticated()) {
      setLoading(false);
      return;
    }

    try {
      const [reportsRes, vitalsRes, timelineRes] = await Promise.allSettled([
        reportsAPI.getAll(),
        vitalsAPI.getAll(),
        vitalsAPI.getTimeline()
      ]);

      const reports = reportsRes.status === 'fulfilled' ? reportsRes.value.data.reports : [];
      const vitals = vitalsRes.status === 'fulfilled' ? vitalsRes.value.data.vitals : [];
      const timeline = timelineRes.status === 'fulfilled' ? timelineRes.value.data.timeline : [];

      setStats({
        totalReports: reports.length,
        recentVitals: vitals.length,
        pendingAnalysis: 0
      });

      setRecentActivity(timeline.slice(0, 5));
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      // Don't redirect on API errors, just show empty state
      setStats({
        totalReports: 0,
        recentVitals: 0,
        pendingAnalysis: 0
      });
      setRecentActivity([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Welcome back, {user?.name}!</h1>
          <p className="mt-2 text-gray-600">Here's your health overview</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <FileText className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Reports</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.totalReports}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <Activity className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Vital Records</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.recentVitals}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Upload className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Quick Actions</p>
                <div className="flex space-x-2 mt-2">
                  <Link
                    to="/reports/upload"
                    className="text-sm text-blue-600 hover:text-blue-500"
                  >
                    Upload Report
                  </Link>
                  <Link
                    to="/vitals/add"
                    className="text-sm text-green-600 hover:text-green-500"
                  >
                    Add Vital
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions & Recent Activity */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Quick Actions */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <Link
                to="/reports/upload"
                className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Upload className="h-5 w-5 text-blue-600 mr-3" />
                <span>Upload Medical Report</span>
              </Link>
              <Link
                to="/vitals/add"
                className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Activity className="h-5 w-5 text-green-600 mr-3" />
                <span>Record Vital Signs</span>
              </Link>
              <Link
                to="/reports"
                className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <FileText className="h-5 w-5 text-purple-600 mr-3" />
                <span>View All Reports</span>
              </Link>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
            <div className="space-y-3">
              {recentActivity.length > 0 ? (
                recentActivity.map((activity, index) => (
                  <div key={index} className="flex items-center p-3 border border-gray-200 rounded-lg">
                    <Calendar className="h-4 w-4 text-gray-400 mr-3" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">
                        {activity.itemType === 'report' ? 'Medical Report' : 'Vital Record'}
                      </p>
                      <p className="text-xs text-gray-500">
                        {new Date(activity.date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-center py-4">No recent activity</p>
              )}
            </div>
          </div>
        </div>

        {/* Health Tips */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Health Tips</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <div className="flex items-center mb-2">
                <Heart className="h-5 w-5 text-blue-600 mr-2" />
                <h4 className="font-medium text-blue-900">Stay Hydrated</h4>
              </div>
              <p className="text-sm text-blue-700">Drink at least 8 glasses of water daily for optimal health.</p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg">
              <div className="flex items-center mb-2">
                <Activity className="h-5 w-5 text-green-600 mr-2" />
                <h4 className="font-medium text-green-900">Regular Exercise</h4>
              </div>
              <p className="text-sm text-green-700">30 minutes of moderate exercise daily improves overall health.</p>
            </div>
            <div className="p-4 bg-purple-50 rounded-lg">
              <div className="flex items-center mb-2">
                <Scale className="h-5 w-5 text-purple-600 mr-2" />
                <h4 className="font-medium text-purple-900">Balanced Diet</h4>
              </div>
              <p className="text-sm text-purple-700">Include fruits, vegetables, and whole grains in your meals.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;