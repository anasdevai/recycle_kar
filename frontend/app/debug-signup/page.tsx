'use client';

import { useState } from 'react';

export default function DebugSignupPage() {
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const testDirectSignup = async () => {
    setLoading(true);
    setResult('Testing...');
    
    try {
      console.log('Starting signup test...');
      console.log('Backend URL:', process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000');
      
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000';
      const url = `${backendUrl}/signup`;
      
      console.log('Calling URL:', url);
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: 'debug@example.com',
          password: 'debugpass123',
          fullName: 'Debug User',
          role: 'user'
        }),
      });
      
      console.log('Response status:', response.status);
      console.log('Response headers:', response.headers);
      
      const data = await response.json();
      console.log('Response data:', data);
      
      if (response.ok) {
        setResult(`✅ SUCCESS: ${JSON.stringify(data, null, 2)}`);
      } else {
        setResult(`❌ ERROR: ${JSON.stringify(data, null, 2)}`);
      }
    } catch (error) {
      console.error('Fetch error:', error);
      setResult(`❌ NETWORK ERROR: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  const testBackendConnection = async () => {
    setLoading(true);
    setResult('Testing backend connection...');
    
    try {
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000';
      const response = await fetch(`${backendUrl}/`);
      const data = await response.json();
      
      if (response.ok) {
        setResult(`✅ Backend connected: ${data.message}`);
      } else {
        setResult(`❌ Backend error: ${response.status}`);
      }
    } catch (error) {
      setResult(`❌ Connection failed: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Debug Signup Issue</h1>
          
          <div className="space-y-6">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h2 className="text-lg font-semibold text-blue-800 mb-2">Environment Info</h2>
              <div className="text-sm text-blue-700 space-y-1">
                <p><strong>Backend URL:</strong> {process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000'}</p>
                <p><strong>Current URL:</strong> {typeof window !== 'undefined' ? window.location.origin : 'N/A'}</p>
                <p><strong>Firebase Project:</strong> {process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID}</p>
                <p><strong>API Key:</strong> {process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.substring(0, 20)}...</p>
              </div>
            </div>

            <div className="space-x-4">
              <button
                onClick={testBackendConnection}
                disabled={loading}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                Test Backend Connection
              </button>
              
              <button
                onClick={testDirectSignup}
                disabled={loading}
                className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 disabled:opacity-50"
              >
                Test Direct Signup
              </button>
            </div>

            {result && (
              <div className="bg-gray-100 border rounded-lg p-4">
                <h3 className="font-semibold text-gray-800 mb-2">Result:</h3>
                <pre className="text-sm text-gray-700 whitespace-pre-wrap overflow-x-auto">
                  {result}
                </pre>
              </div>
            )}

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-yellow-800 mb-2">Instructions</h3>
              <ol className="list-decimal list-inside text-yellow-700 space-y-1 text-sm">
                <li>First click "Test Backend Connection" to verify the backend is reachable</li>
                <li>Then click "Test Direct Signup" to test the signup endpoint</li>
                <li>Check the browser console (F12) for detailed error messages</li>
                <li>If it works here but not on the signup page, there's an issue with the signup form</li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}