// Firebase configuration
// This file contains the Firebase configuration for the frontend

export const firebaseConfig = {
  // You need to get these values from Firebase Console
  // Go to: https://console.firebase.google.com/
  // Select project: recyclekar
  // Go to Project Settings > General > Your apps
  // Add a web app if you don't have one
  
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "REPLACE_WITH_YOUR_WEB_API_KEY",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "recyclekar.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "recyclekar",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "recyclekar.appspot.com",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "REPLACE_WITH_SENDER_ID",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "REPLACE_WITH_APP_ID"
};

// Validation function
export function validateFirebaseConfig() {
  const requiredFields = ['apiKey', 'authDomain', 'projectId', 'storageBucket'];
  const missingFields = requiredFields.filter(field => 
    !firebaseConfig[field as keyof typeof firebaseConfig] || 
    firebaseConfig[field as keyof typeof firebaseConfig]?.toString().includes('REPLACE_WITH')
  );
  
  if (missingFields.length > 0) {
    console.error('❌ Firebase configuration incomplete. Missing or invalid fields:', missingFields);
    return false;
  }
  
  console.log('✅ Firebase configuration is valid');
  return true;
}

export default firebaseConfig;