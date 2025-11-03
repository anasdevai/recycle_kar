'use client';

import { useState } from 'react';

export default function TestConnectionPage() {
  const [backendStatus, setBackendStatus] = useState('');
  const [signupTest, setSignupTest] = useState('');
  const [loading, setLoading] = useState(false);

  const testBackend = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/');
      const data = await response.json();
      setBackendStatus(`✅ Backend is running: ${data.message}`);
    } catch (error) {
      setBackendStatus(`❌ Backend connection failed: ${error}`);
    }
    setLoading(false);
  };

  const testSignup = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: 'test@example.com',
          password: 'testpass123',
          fullName: 'Test User',
          role: 'user'
        }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setSignupTest(`✅ Signup endpoint works: ${data.message}`);
      } else {
        setSignupTest(`❌ Signup failed: ${data.error}`);
      }
    } catch (error) {
      setSignupTest(`❌ Network error: ${error}`);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Connection Test</h1>
          
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-3">Backend Status</h2>
              <button
                onClick={testBackend}
                disabled={loading}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
              >
                Test Backend Connection
              </button>
              {backendStatus && (
                <div className="mt-3 p-3 bg-gray-100 rounded">
                  <p className="text-sm font-mono">{backendStatus}</p>
                </div>
              )}
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-3">Signup Endpoint Test</h2>
              <button
                onClick={testSignup}
                disabled={loading}
                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:opacity-50"
              >
                Test Signup Endpoint
              </button>
              {signupTest && (
                <div className="mt-3 p-3 bg-gray-100 rounded">
                  <p className="text-sm font-mono">{signupTest}</p>
                </div>
              )}
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-yellow-800 mb-2">Firebase API Key Required</h3>
              <p className="text-yellow-700 mb-3">
                To fix the "Failed to fetch" error, you need to get your Firebase Web API Key:
              </p>
              <ol className="list-decimal list-inside text-yellow-700 space-y-1 text-sm">
                <li>Go to <a href="https://console.firebase.google.com/project/recyclekar/settings/general" target="_blank" className="text-blue-600 underline">Firebase Console</a></li>
                <li>Scroll to "Your apps" section</li>
                <li>Add a web app if needed (click &lt;/&gt; icon)</li>
                <li>Copy the apiKey from the config</li>
                <li>Update both backend/.env and frontend/.env.local files</li>
              </ol>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-blue-800 mb-2">Current Configuration</h3>
              <div className="text-sm text-blue-700 space-y-1">
                <p><strong>Backend URL:</strong> {process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000'}</p>
                <p><strong>Firebase Project:</strong> {process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'recyclekar'}</p>
                <p><strong>API Key Status:</strong> {process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.includes('Dummy') ? '❌ Placeholder' : '✅ Configured'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}