'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/navigation';

interface RecyclingEntry {
  id: string;
  type: string;
  weight: number;
  date: string;
  location: string;
  earnings: number;
  status: 'pending' | 'processed' | 'paid';
}

const RECYCLING_TYPES = [
  { id: 'plastic', name: 'Plastic Bottles', rate: 2.5, icon: '🍶', color: 'blue' },
  { id: 'paper', name: 'Paper/Cardboard', rate: 1.8, icon: '📄', color: 'yellow' },
  { id: 'metal', name: 'Metal Cans', rate: 3.2, icon: '🥫', color: 'gray' },
  { id: 'glass', name: 'Glass Bottles', rate: 2.0, icon: '🍾', color: 'green' },
  { id: 'electronics', name: 'Electronics', rate: 5.0, icon: '📱', color: 'purple' },
];

export default function RecyclingPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [entries, setEntries] = useState<RecyclingEntry[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newEntry, setNewEntry] = useState({
    type: '',
    weight: '',
    location: '',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      router.push('/auth');
      return;
    }
    loadRecyclingEntries();
  }, [user, router]);

  const loadRecyclingEntries = async () => {
    try {
      const idToken = localStorage.getItem('idToken');
      if (!idToken) return;

      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000'}/api/recycling/entries`, {
        headers: {
          'Authorization': `Bearer ${idToken}`,
          'Content-Type': 'application/json'
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setEntries(data.entries || []);
        } else {
          throw new Error(data.error || 'Failed to load entries');
        }
      } else {
        console.error('Failed to load recycling entries');
        // Fallback to mock data for demo
        const mockEntries: RecyclingEntry[] = [
          {
            id: '1',
            type: 'plastic',
            weight: 15.5,
            date: '2024-11-01',
            location: 'Home Collection',
            earnings: 38.75,
            status: 'paid'
          },
          {
            id: '2',
            type: 'paper',
            weight: 8.2,
            date: '2024-11-02',
            location: 'Office Building',
            earnings: 14.76,
            status: 'processed'
          },
          {
            id: '3',
            type: 'metal',
            weight: 5.0,
            date: '2024-11-03',
            location: 'Community Center',
            earnings: 16.00,
            status: 'pending'
          }
        ];
        setEntries(mockEntries);
      }
    } catch (error) {
      console.error('Error loading recycling entries:', error);
    }
  };

  const handleAddEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const idToken = localStorage.getItem('idToken');
      if (!idToken) throw new Error('Not authenticated');

      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000'}/api/recycling/entries`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          type: newEntry.type,
          weight: parseFloat(newEntry.weight),
          location: newEntry.location,
          date: new Date().toISOString().split('T')[0],
        }),
      });

      const data = await response.json();
      
      if (response.ok && data.success) {
        setEntries(prev => [data.entry, ...prev]);
        setNewEntry({ type: '', weight: '', location: '' });
        setShowAddForm(false);
      } else {
        throw new Error(data.error || data.message || 'Failed to add entry');
      }
    } catch (error) {
      console.error('Error adding entry:', error);
      alert(error instanceof Error ? error.message : 'Failed to add entry');
    } finally {
      setLoading(false);
    }
  };

  const getTotalStats = () => {
    const totalWeight = entries.reduce((sum, entry) => sum + entry.weight, 0);
    const totalEarnings = entries.reduce((sum, entry) => sum + entry.earnings, 0);
    const thisMonth = entries.filter(entry => 
      new Date(entry.date).getMonth() === new Date().getMonth()
    );
    const monthlyWeight = thisMonth.reduce((sum, entry) => sum + entry.weight, 0);
    const monthlyEarnings = thisMonth.reduce((sum, entry) => sum + entry.earnings, 0);

    return { totalWeight, totalEarnings, monthlyWeight, monthlyEarnings };
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'text-green-600 bg-green-100';
      case 'processed': return 'text-blue-600 bg-blue-100';
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getTypeInfo = (typeId: string) => {
    return RECYCLING_TYPES.find(t => t.id === typeId) || RECYCLING_TYPES[0];
  };

  if (!user) {
    return null;
  }

  const stats = getTotalStats();

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Recycling Management</h1>
              <p className="text-gray-600 mt-1">Track your recycling activities and earnings</p>
            </div>
            <button
              onClick={() => setShowAddForm(true)}
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg transition-colors font-medium flex items-center space-x-2"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              <span>Add Entry</span>
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-green-100 mr-4">
                <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Total Recycled</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalWeight.toFixed(1)} kg</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-blue-100 mr-4">
                <svg className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">This Month</p>
                <p className="text-2xl font-bold text-gray-900">{stats.monthlyWeight.toFixed(1)} kg</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-yellow-100 mr-4">
                <svg className="h-6 w-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Total Earnings</p>
                <p className="text-2xl font-bold text-gray-900">${stats.totalEarnings.toFixed(2)}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-purple-100 mr-4">
                <svg className="h-6 w-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Monthly Earnings</p>
                <p className="text-2xl font-bold text-gray-900">${stats.monthlyEarnings.toFixed(2)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Recycling Types Guide */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Recycling Rates</h2>
          <div className="grid md:grid-cols-5 gap-4">
            {RECYCLING_TYPES.map((type) => (
              <div key={type.id} className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-3xl mb-2">{type.icon}</div>
                <h3 className="font-medium text-gray-900 text-sm">{type.name}</h3>
                <p className="text-green-600 font-bold">${type.rate}/kg</p>
              </div>
            ))}
          </div>
        </div>

        {/* Recycling Entries */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Recent Entries</h2>
          
          {entries.length === 0 ? (
            <div className="text-center py-12">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">No recycling entries</h3>
              <p className="mt-1 text-sm text-gray-500">Get started by adding your first recycling entry.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => {
                const typeInfo = getTypeInfo(entry.type);
                return (
                  <div key={entry.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="text-2xl">{typeInfo.icon}</div>
                        <div>
                          <h3 className="font-medium text-gray-900">{typeInfo.name}</h3>
                          <p className="text-sm text-gray-500">{entry.location} • {entry.date}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-gray-900">{entry.weight} kg</p>
                        <p className="text-green-600 font-medium">${entry.earnings.toFixed(2)}</p>
                        <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(entry.status)}`}>
                          {entry.status.charAt(0).toUpperCase() + entry.status.slice(1)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Add Entry Modal */}
        {showAddForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Add Recycling Entry</h2>
              
              <form onSubmit={handleAddEntry} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Recycling Type
                  </label>
                  <select
                    value={newEntry.type}
                    onChange={(e) => setNewEntry(prev => ({ ...prev, type: e.target.value }))}
                    required
                    className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  >
                    <option value="">Select type...</option>
                    {RECYCLING_TYPES.map((type) => (
                      <option key={type.id} value={type.id}>
                        {type.icon} {type.name} (${type.rate}/kg)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Weight (kg)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    value={newEntry.weight}
                    onChange={(e) => setNewEntry(prev => ({ ...prev, weight: e.target.value }))}
                    required
                    className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="Enter weight in kg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    value={newEntry.location}
                    onChange={(e) => setNewEntry(prev => ({ ...prev, location: e.target.value }))}
                    required
                    className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="Collection location"
                  />
                </div>

                {newEntry.type && newEntry.weight && (
                  <div className="bg-green-50 p-3 rounded-md">
                    <p className="text-sm text-green-700">
                      Estimated earnings: <span className="font-bold">
                        ${(parseFloat(newEntry.weight || '0') * (getTypeInfo(newEntry.type)?.rate || 0)).toFixed(2)}
                      </span>
                    </p>
                  </div>
                )}

                <div className="flex space-x-3 pt-4">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 transition-colors disabled:opacity-50"
                  >
                    {loading ? 'Adding...' : 'Add Entry'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-400 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}