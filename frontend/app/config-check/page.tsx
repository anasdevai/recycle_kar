'use client';

import { useState } from 'react';
import Link from 'next/link';

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000';

export default function ConfigCheckPage() {
  const [backendStatus, setBackendStatus] = useState<string>('Checking...');
  const [firebaseConfig, setFirebaseConfig] = useState<any>(null);
  const [firebaseTest, setFirebaseTest] = useState<string>('');

  const checkBackend = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/`);
      const text = await response.text();
      setBackendStatus(response.ok ? `✅ ${text}` : `❌ Backend error: ${response.status}`);
    } catch (error) {
      setBackendStatus(`❌ Backend not reachable: ${error}`);
    }
  };

  const checkFirebaseConfig = () => {
    const config = {
      apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
      authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
      appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    };
    setFirebaseConfig(config);
  };

  const testFirebaseConfig = async () => {
    setFirebaseTest('Testing...');
    try {
      const response = await fetch(`${BACKEND_URL}/api/test-firebase`);
      const data = await response.json();
      
      if (response.ok) {
        setFirebaseTest(`✅ ${data.message}`);
      } else {
        setFirebaseTest(`❌ ${data.message}`);
      }
    } catch (error) {
      setFirebaseTest(`❌ Error: ${error}`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Configuration Check</h1>
          
          {/* Backend Status */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Backend Status</h2>
            <div className="bg-gray-50 p-4 rounded-md">
              <p className="font-mono text-sm">{backendStatus}</p>
              <button 
                onClick={checkBackend}
                className="mt-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                Check Backend
              </button>
            </div>
          </div>

          {/* Firebase Configuration */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Firebase Configuration</h2>
            <div className="bg-gray-50 p-4 rounded-md">
              {!firebaseConfig ? (
                <div className="space-x-2">
                  <button 
                    onClick={checkFirebaseConfig}
                    className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                  >
                    Show Firebase Config
                  </button>
                  <button 
                    onClick={testFirebaseConfig}
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                  >
                    Test Firebase API
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  {Object.entries(firebaseConfig).map(([key, value]) => (
                    <div key={key} className="flex">
                      <span className="font-semibold w-32">{key}:</span>
                      <span className={`font-mono text-sm ${
                        !value || value === 'AIzaSyDummy-GetFromFirebaseConsole' 
                          ? 'text-red-600' 
                          : 'text-green-600'
                      }`}>
                        {value || '❌ Not set'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
              
              {firebaseTest && (
                <div className="mt-4 p-3 bg-gray-100 rounded-md">
                  <p className="font-mono text-sm">{firebaseTest}</p>
                </div>
              )}
            </div>
          </div>

          {/* Instructions */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Setup Instructions</h2>
            <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-md">
              <h3 className="font-semibold text-yellow-800 mb-2">To fix the "API key invalid" error:</h3>
              <ol className="list-decimal list-inside space-y-2 text-yellow-700">
                <li>Go to <a href="https://console.firebase.google.com/" target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">Firebase Console</a></li>
                <li>Select your project: <code className="bg-yellow-100 px-1 rounded">recyclekar</code></li>
                <li>Go to Project Settings (gear icon ⚙️)</li>
                <li>Scroll down to "Your apps" section</li>
                <li>If no web app exists, click "Add app" and select web icon</li>
                <li>Copy the config values and update your <code className="bg-yellow-100 px-1 rounded">.env.local</code> file</li>
                <li>Enable Email/Password authentication in Firebase Console</li>
              </ol>
            </div>
          </div>

          {/* Test Authentication */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Test Authentication</h2>
            <div className="space-x-4">
              <Link 
                href="/auth" 
                className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 inline-block"
              >
                Go to Auth Page
              </Link>
              <Link 
                href="/" 
                className="bg-gray-600 text-white px-6 py-2 rounded hover:bg-gray-700 inline-block"
              >
                Back to Home
              </Link>
            </div>
          </div>

          {/* Environment File Template */}
          <div>
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Environment File Template</h2>
            <div className="bg-gray-900 text-green-400 p-4 rounded-md overflow-x-auto">
              <pre className="text-sm">{`# Backend Configuration
NEXT_PUBLIC_BACKEND_URL=http://localhost:5000

# Firebase Configuration (replace with your actual values)
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyC... (your actual API key)
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=recyclekar.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=recyclekar
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=recyclekar.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abcdef`}</pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}