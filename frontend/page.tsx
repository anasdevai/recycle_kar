'use client';

import { useAuth } from './context/AuthContext';
import Link from 'next/link';

export default function HomePage() {
  const { user } = useAuth();

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-6">Welcome to Our App</h1>
      {!user ? (
        <Link href="/auth" className="text-blue-600 hover:text-blue-800">
          Sign in to get started
        </Link>
      ) : (
        <Link href="/dashboard" className="text-blue-600 hover:text-blue-800">
          Go to Dashboard
        </Link>
      )}
    </div>
  );
}