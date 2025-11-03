'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000';

export default function FirebaseSetupPage() {
  const [configInfo, setConfigInfo] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchConfigInfo();
  }, []);

  const fetchConfigInfo = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/firebase-config`);
      const data = await response.json();
      setConfigInfo(data);
    } catch (error) {
      console.error('Error fetching config info:', error);
    } finally {
      setLoading(false);
    }
  };

  const currentConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="text-center mb-8">
            <div className="mx-auto h-16 w-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
              <svg className="h-8 w-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Firebase Configuration Required</h1>
            <p className="text-gray-600">You need to set up your Firebase Web API key to use authentication</p>
          </div>

          {/* Current Configuration Status */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Current Configuration Status</h2>
            <div className="bg-gray-50 rounded-lg p-4">
              {Object.entries(currentConfig).map(([key, value]) => (
                <div key={key} className="flex justify-between items-center py-2 border-b border-gray-200 last:border-b-0">
                  <span className="font-medium text-gray-700">{key}:</span>
                  <span className={`text-sm font-mono px-2 py-1 rounded ${
                    !value || value.includes('AIzaSyDummy') || value.includes('REPLACE_WITH') 
                      ? 'bg-red-100 text-red-700' 
                      : 'bg-green-100 text-green-700'
                  }`}>
                    {value ? (value.length > 30 ? `${value.substring(0, 30)}...` : value) : '❌ Not set'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Step-by-step Instructions */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">🔧 How to Fix This</h2>
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-semibold text-blue-800 mb-2">Step 1: Go to Firebase Console</h3>
                <p className="text-blue-700 mb-2">Visit the Firebase Console and select your project:</p>
                <a 
                  href="https://console.firebase.google.com/project/recyclekar/settings/general" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors"
                >
                  <svg className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                  Open Firebase Console
                </a>
              </div>

              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h3 className="font-semibold text-green-800 mb-2">Step 2: Add Web App (if needed)</h3>
                <ul className="text-green-700 space-y-1 list-disc list-inside">
                  <li>In Project Settings, scroll to "Your apps" section</li>
                  <li>If you don't see a web app, click "Add app" and select the web icon (&lt;/&gt;)</li>
                  <li>Register your app with name "RecycleKar Web"</li>
                  <li>You don't need to set up hosting</li>
                </ul>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h3 className="font-semibold text-yellow-800 mb-2">Step 3: Copy Configuration</h3>
                <p className="text-yellow-700 mb-2">You'll see a config object like this:</p>
                <pre className="bg-yellow-100 p-3 rounded text-sm overflow-x-auto">
{`const firebaseConfig = {
  apiKey: "AIzaSyC...",
  authDomain: "recyclekar.firebaseapp.com",
  projectId: "recyclekar",
  storageBucket: "recyclekar.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef"
};`}
                </pre>
              </div>

              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <h3 className="font-semibold text-purple-800 mb-2">Step 4: Update Environment File</h3>
                <p className="text-purple-700 mb-2">Update your <code className="bg-purple-100 px-1 rounded">frontend/.env.local</code> file:</p>
                <pre className="bg-purple-100 p-3 rounded text-sm overflow-x-auto">
{`NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyC... (your actual key)
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=recyclekar.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=recyclekar
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=recyclekar.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abcdef`}
                </pre>
              </div>

              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <h3 className="font-semibold text-red-800 mb-2">Step 5: Enable Authentication</h3>
                <ul className="text-red-700 space-y-1 list-disc list-inside">
                  <li>In Firebase Console, go to Authentication</li>
                  <li>Click "Get started" if not already set up</li>
                  <li>Go to "Sign-in method" tab</li>
                  <li>Enable "Email/Password" provider</li>
                  <li>Click "Save"</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button 
              onClick={() => window.location.reload()}
              className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors font-medium"
            >
              🔄 Refresh Configuration
            </button>
            <Link 
              href="/config-check"
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium text-center"
            >
              🔍 Check Configuration
            </Link>
            <Link 
              href="/"
              className="bg-gray-600 text-white px-6 py-3 rounded-lg hover:bg-gray-700 transition-colors font-medium text-center"
            >
              🏠 Back to Home
            </Link>
          </div>

          {/* Backend Configuration Info */}
          {configInfo && (
            <div className="mt-8 pt-8 border-t border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Backend Configuration Info</h3>
              <div className="bg-gray-50 rounded-lg p-4">
                <pre className="text-sm text-gray-700 overflow-x-auto">
                  {JSON.stringify(configInfo, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}