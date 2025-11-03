'use client';

import { useState } from 'react';

export default function EnableAuthPage() {
  const [testResult, setTestResult] = useState('');
  const [loading, setLoading] = useState(false);

  const testFirebaseAuth = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/test-firebase');
      const data = await response.json();
      
      if (data.status === 'success') {
        setTestResult('✅ Firebase authentication is working!');
      } else {
        setTestResult(`❌ ${data.message}`);
      }
    } catch (error) {
      setTestResult(`❌ Error: ${error}`);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="text-center mb-8">
            <div className="mx-auto h-16 w-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
              <svg className="h-8 w-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Enable Firebase Authentication</h1>
            <p className="text-gray-600">One final step to fix the "Failed to fetch" error</p>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-8">
            <h2 className="text-xl font-semibold text-yellow-800 mb-4">🔧 Required Action</h2>
            <p className="text-yellow-700 mb-4">
              Your Firebase API key is working, but Email/Password authentication is not enabled in your Firebase project.
            </p>
            
            <div className="space-y-3">
              <h3 className="font-semibold text-yellow-800">Follow these steps:</h3>
              <ol className="list-decimal list-inside text-yellow-700 space-y-2">
                <li>
                  <a 
                    href="https://console.firebase.google.com/project/recyclekar-ebde9/authentication/providers" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-blue-600 underline hover:text-blue-800"
                  >
                    Click here to open Firebase Authentication Settings
                  </a>
                </li>
                <li>Look for "Email/Password" in the providers list</li>
                <li>Click on "Email/Password"</li>
                <li>Toggle "Enable" to ON</li>
                <li>Click "Save"</li>
              </ol>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
            <h2 className="text-xl font-semibold text-blue-800 mb-4">📋 Current Configuration</h2>
            <div className="space-y-2 text-sm text-blue-700">
              <p><strong>Project ID:</strong> recyclekar-ebde9</p>
              <p><strong>API Key:</strong> AIzaSyA-pdaNVu9z3AQXTbLHxcF-mYZXJIDolJM</p>
              <p><strong>Auth Domain:</strong> recyclekar-ebde9.firebaseapp.com</p>
              <p><strong>Status:</strong> ✅ API Key Valid, ❌ Email/Password Not Enabled</p>
            </div>
          </div>

          <div className="text-center space-y-4">
            <button
              onClick={testFirebaseAuth}
              disabled={loading}
              className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 disabled:opacity-50 font-medium"
            >
              {loading ? 'Testing...' : 'Test Firebase Authentication'}
            </button>
            
            {testResult && (
              <div className="mt-4 p-4 bg-gray-100 rounded-lg">
                <p className="font-mono text-sm">{testResult}</p>
              </div>
            )}
          </div>

          <div className="mt-8 text-center">
            <p className="text-sm text-gray-600 mb-4">
              After enabling Email/Password authentication, test your signup:
            </p>
            <div className="space-x-4">
              <a
                href="/signup"
                className="inline-block bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition-colors"
              >
                Try Signup Again
              </a>
              <a
                href="/test-connection"
                className="inline-block bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Test Connection
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}