import React from 'react';
import { 
  Brain, 
  CheckCircle, 
  AlertTriangle, 
  MessageCircle, 
  Apple, 
  Home, 
  Stethoscope,
  Clock,
  Lightbulb,
  RefreshCw,
  AlertCircle,
  FileText
} from 'lucide-react';

const AIAnalysis = ({ aiInsight, loading = false, reportId, onRetryAnalysis }) => {
  // Debug function to check AI insight structure
  const debugAIData = () => {
    console.log('🔍 AI Insight Data Structure:', aiInsight);
    console.log('📊 Report ID:', reportId);
    console.log('🔄 Loading State:', loading);
    
    if (aiInsight) {
      console.log('📋 Available Sections:');
      console.log('  - englishSummary:', !!aiInsight.englishSummary);
      console.log('  - urduSummary:', !!aiInsight.urduSummary);
      console.log('  - abnormalValues:', aiInsight.abnormalValues?.length || 0);
      console.log('  - doctorQuestions:', aiInsight.doctorQuestions?.length || 0);
      console.log('  - foodSuggestions:', !!aiInsight.foodSuggestions);
      console.log('  - homeRemedies:', aiInsight.homeRemedies?.length || 0);
      console.log('  - friendlyNote:', !!aiInsight.friendlyNote);
    }
  };

  // Test AI Analysis API
  const testAIAnalysis = async () => {
    if (!reportId) {
      console.error('❌ No report ID provided for testing');
      return;
    }

    try {
      console.log('🧪 Testing AI Analysis API for report:', reportId);
      
      const response = await fetch(`/api/reports/${reportId}/analysis`);
      console.log('📡 AI Analysis API Response:', {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok
      });

      if (response.ok) {
        const data = await response.json();
        console.log('✅ AI Analysis Data:', data);
        return data;
      } else {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
    } catch (error) {
      console.error('❌ AI Analysis API Test Failed:', error);
      return null;
    }
  };

  // Check if AI insight has valid data
  const hasValidData = aiInsight && (
    aiInsight.englishSummary || 
    aiInsight.urduSummary || 
    (aiInsight.abnormalValues && aiInsight.abnormalValues.length > 0) ||
    (aiInsight.doctorQuestions && aiInsight.doctorQuestions.length > 0) ||
    aiInsight.foodSuggestions ||
    (aiInsight.homeRemedies && aiInsight.homeRemedies.length > 0) ||
    aiInsight.friendlyNote
  );

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <Brain className="h-6 w-6 text-blue-600 mr-3" />
            <h2 className="text-xl font-semibold text-gray-900">AI Analysis</h2>
          </div>
          <button
            onClick={debugAIData}
            className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded hover:bg-gray-200"
          >
            Debug
          </button>
        </div>
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mr-3"></div>
          <div>
            <span className="text-gray-600 block">Analyzing your report...</span>
            <span className="text-xs text-gray-500">This may take a few moments</span>
          </div>
        </div>
        
        {/* Progress Steps */}
        <div className="mt-6 space-y-3">
          <div className="flex items-center text-sm text-gray-600">
            <div className="w-3 h-3 bg-blue-600 rounded-full mr-3"></div>
            Processing document text...
          </div>
          <div className="flex items-center text-sm text-gray-400">
            <div className="w-3 h-3 bg-gray-300 rounded-full mr-3"></div>
            Identifying key medical parameters...
          </div>
          <div className="flex items-center text-sm text-gray-400">
            <div className="w-3 h-3 bg-gray-300 rounded-full mr-3"></div>
            Generating insights and recommendations...
          </div>
        </div>
      </div>
    );
  }

  if (!aiInsight || !hasValidData) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <Brain className="h-6 w-6 text-gray-400 mr-3" />
            <h2 className="text-xl font-semibold text-gray-900">AI Analysis</h2>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={debugAIData}
              className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded hover:bg-gray-200"
            >
              Debug Data
            </button>
            {reportId && (
              <button
                onClick={testAIAnalysis}
                className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200"
              >
                Test API
              </button>
            )}
          </div>
        </div>
        
        <div className="text-center py-8">
          <div className="flex justify-center mb-4">
            <div className="relative">
              <Clock className="h-12 w-12 text-gray-400" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-300"></div>
              </div>
            </div>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Analysis Pending</h3>
          <p className="text-gray-600 mb-4 max-w-md mx-auto">
            {!aiInsight 
              ? "AI analysis hasn't started yet. This usually begins shortly after upload."
              : "AI analysis is in progress but data isn't fully available yet."
            }
          </p>
          
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 max-w-md mx-auto mb-4">
            <div className="flex items-center text-yellow-800 text-sm">
              <AlertCircle className="h-4 w-4 mr-2 flex-shrink-0" />
              <span>Analysis typically takes 1-3 minutes after upload</span>
            </div>
          </div>

          {onRetryAnalysis && (
            <button
              onClick={onRetryAnalysis}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 inline-flex items-center"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Check for Results
            </button>
          )}
        </div>

        {/* Debug Information */}
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <h4 className="font-medium text-gray-900 mb-2 text-sm">Debug Information</h4>
          <div className="text-xs text-gray-600 space-y-1">
            <p><strong>Report ID:</strong> {reportId || 'Not provided'}</p>
            <p><strong>AI Insight:</strong> {aiInsight ? 'Present but empty' : 'Not available'}</p>
            <p><strong>Has Valid Data:</strong> {hasValidData ? 'Yes' : 'No'}</p>
            <button
              onClick={debugAIData}
              className="text-blue-600 hover:text-blue-800 mt-2"
            >
              Click for detailed console logs
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Debug Header */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center text-blue-800 text-sm">
            <FileText className="h-4 w-4 mr-2" />
            <span>AI Analysis Loaded Successfully</span>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={debugAIData}
              className="text-xs bg-white text-blue-700 px-2 py-1 rounded hover:bg-blue-100"
            >
              View Data
            </button>
            <button
              onClick={() => console.log('Full AI Insight:', aiInsight)}
              className="text-xs bg-white text-blue-700 px-2 py-1 rounded hover:bg-blue-100"
            >
              Raw JSON
            </button>
          </div>
        </div>
      </div>

      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center mb-4">
          <Brain className="h-6 w-6 text-blue-600 mr-3" />
          <h2 className="text-xl font-semibold text-gray-900">AI Analysis</h2>
          <div className="ml-auto flex items-center text-green-600">
            <CheckCircle className="h-5 w-5 mr-2" />
            <span className="text-sm font-medium">Analysis Complete</span>
          </div>
        </div>
        <p className="text-gray-600 text-sm">
          This analysis is generated by AI and should be used for informational purposes only. 
          Always consult your healthcare provider for medical advice.
        </p>
      </div>

      {/* English Summary */}
      {aiInsight.englishSummary && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center mb-4">
            <MessageCircle className="h-5 w-5 text-blue-600 mr-3" />
            <h3 className="text-lg font-semibold text-gray-900">Summary (English)</h3>
          </div>
          <p className="text-gray-700 leading-relaxed whitespace-pre-line">{aiInsight.englishSummary}</p>
        </div>
      )}

      {/* Urdu Summary */}
      {aiInsight.urduSummary && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center mb-4">
            <MessageCircle className="h-5 w-5 text-green-600 mr-3" />
            <h3 className="text-lg font-semibold text-gray-900">خلاصہ (اردو)</h3>
          </div>
          <p className="text-gray-700 leading-relaxed text-right" dir="rtl" style={{ lineHeight: '2' }}>
            {aiInsight.urduSummary}
          </p>
        </div>
      )}

      {/* Abnormal Values */}
      {aiInsight.abnormalValues && aiInsight.abnormalValues.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center mb-4">
            <AlertTriangle className="h-5 w-5 text-red-600 mr-3" />
            <h3 className="text-lg font-semibold text-gray-900">Abnormal Values</h3>
            <span className="ml-2 bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full">
              {aiInsight.abnormalValues.length} found
            </span>
          </div>
          <div className="space-y-4">
            {aiInsight.abnormalValues.map((value, index) => (
              <div key={index} className="border border-red-200 rounded-lg p-4 bg-red-50">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium text-red-900">{value.parameter}</h4>
                    <p className="text-sm text-red-700">Value: <strong>{value.value}</strong></p>
                    {value.unit && <p className="text-sm text-red-600">Unit: {value.unit}</p>}
                  </div>
                  <div>
                    <p className="text-sm text-red-700">Normal Range: {value.normalRange}</p>
                    {value.significance && (
                      <p className="text-sm text-red-600 mt-1">{value.significance}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Doctor Questions */}
      {aiInsight.doctorQuestions && aiInsight.doctorQuestions.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center mb-4">
            <Stethoscope className="h-5 w-5 text-purple-600 mr-3" />
            <h3 className="text-lg font-semibold text-gray-900">Questions for Your Doctor</h3>
            <span className="ml-2 bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded-full">
              {aiInsight.doctorQuestions.length} questions
            </span>
          </div>
          <ul className="space-y-3">
            {aiInsight.doctorQuestions.map((question, index) => (
              <li key={index} className="flex items-start p-3 bg-purple-50 rounded-lg">
                <span className="flex-shrink-0 w-6 h-6 bg-purple-600 text-white rounded-full flex items-center justify-center text-sm font-medium mr-3 mt-0.5">
                  {index + 1}
                </span>
                <span className="text-gray-700">{question}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Food Suggestions */}
      {aiInsight.foodSuggestions && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center mb-4">
            <Apple className="h-5 w-5 text-green-600 mr-3" />
            <h3 className="text-lg font-semibold text-gray-900">Dietary Recommendations</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Foods to Eat */}
            {aiInsight.foodSuggestions.toEat && aiInsight.foodSuggestions.toEat.length > 0 && (
              <div>
                <h4 className="font-medium text-green-900 mb-3 flex items-center">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Foods to Include
                </h4>
                <ul className="space-y-2">
                  {aiInsight.foodSuggestions.toEat.map((food, index) => (
                    <li key={index} className="flex items-start">
                      <span className="flex-shrink-0 w-2 h-2 bg-green-500 rounded-full mr-3 mt-2"></span>
                      <span className="text-gray-700">{food}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Foods to Avoid */}
            {aiInsight.foodSuggestions.toAvoid && aiInsight.foodSuggestions.toAvoid.length > 0 && (
              <div>
                <h4 className="font-medium text-red-900 mb-3 flex items-center">
                  <AlertTriangle className="h-4 w-4 mr-2" />
                  Foods to Limit/Avoid
                </h4>
                <ul className="space-y-2">
                  {aiInsight.foodSuggestions.toAvoid.map((food, index) => (
                    <li key={index} className="flex items-start">
                      <span className="flex-shrink-0 w-2 h-2 bg-red-500 rounded-full mr-3 mt-2"></span>
                      <span className="text-gray-700">{food}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Home Remedies */}
      {aiInsight.homeRemedies && aiInsight.homeRemedies.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center mb-4">
            <Home className="h-5 w-5 text-orange-600 mr-3" />
            <h3 className="text-lg font-semibold text-gray-900">Home Care Tips</h3>
            <span className="ml-2 bg-orange-100 text-orange-800 text-xs px-2 py-1 rounded-full">
              {aiInsight.homeRemedies.length} tips
            </span>
          </div>
          <ul className="space-y-3">
            {aiInsight.homeRemedies.map((remedy, index) => (
              <li key={index} className="flex items-start p-3 bg-orange-50 rounded-lg">
                <span className="flex-shrink-0 w-2 h-2 bg-orange-500 rounded-full mr-3 mt-2"></span>
                <span className="text-gray-700">{remedy}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Friendly Note */}
      {aiInsight.friendlyNote && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <div className="flex items-start">
            <Lightbulb className="h-5 w-5 text-blue-600 mr-3 mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="font-medium text-blue-900 mb-2">Important Note</h4>
              <p className="text-blue-800">{aiInsight.friendlyNote}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AIAnalysis;