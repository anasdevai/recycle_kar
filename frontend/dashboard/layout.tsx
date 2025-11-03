'use client';

import { AuthProvider } from '../context/AuthContext';
import Navbar from '../components/Navbar';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthProvider>
      <div>
        <Navbar />
        <main>{children}</main>
      </div>
    </AuthProvider>
  );
}