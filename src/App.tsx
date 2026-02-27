import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MapPin, 
  Plus, 
  Search, 
  TrendingUp, 
  Users, 
  HandCoins, 
  ArrowRight,
  Filter,
  X,
  CheckCircle2,
  Info
} from 'lucide-react';
import { Listing, UserRole } from './types';

export default function App() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [location, setLocation] = useState<string>('');
  const [roleFilter, setRoleFilter] = useState<UserRole | 'all'>('all');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [locations, setLocations] = useState<string[]>([]);
  const [showShareToast, setShowShareToast] = useState(false);

  const copyShareLink = () => {
    const url = "https://ais-pre-67ugtnarutibyebatpjn6h-451196660195.asia-southeast1.run.app";
    navigator.clipboard.writeText(url);
    setShowShareToast(true);
    setTimeout(() => setShowShareToast(false), 3000);
  };

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    role: 'borrower' as UserRole,
    location: '',
    amount: '',
    interest_rate: '',
    description: ''
  });

  const fetchListings = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (location) params.append('location', location);
      if (roleFilter !== 'all') params.append('role', roleFilter);
      
      const response = await fetch(`/api/listings?${params.toString()}`);
      const data = await response.json();
      setListings(data);
    } catch (error) {
      console.error('Error fetching listings:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchLocations = async () => {
    try {
      const response = await fetch('/api/locations');
      const data = await response.json();
      setLocations(data);
    } catch (error) {
      console.error('Error fetching locations:', error);
    }
  };

  useEffect(() => {
    fetchListings();
    fetchLocations();
  }, [location, roleFilter]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/listings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          amount: parseFloat(formData.amount),
          interest_rate: parseFloat(formData.interest_rate)
        })
      });
      if (response.ok) {
        setIsFormOpen(false);
        setFormData({
          name: '',
          role: 'borrower',
          location: '',
          amount: '',
          interest_rate: '',
          description: ''
        });
        fetchListings();
        fetchLocations();
      }
    } catch (error) {
      console.error('Error creating listing:', error);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1A1A1A] font-sans">
      {/* Header */}
      <header className="bg-white border-b border-black/5 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center text-white">
              <HandCoins size={20} />
            </div>
            <h1 className="text-xl font-bold tracking-tight">LendLocal</h1>
          </div>
          
          <div className="flex items-center gap-2">
            <button 
              onClick={copyShareLink}
              className="hidden sm:flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
            >
              <Search size={18} />
              <span>Share App</span>
            </button>
            <button 
              onClick={() => setIsFormOpen(true)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors flex items-center gap-2 shadow-sm"
            >
              <Plus size={18} />
              <span>Create Listing</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero / Filter Section */}
        <section className="mb-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 bg-white rounded-3xl p-8 shadow-sm border border-black/5">
              <h2 className="text-3xl font-bold mb-6 tracking-tight">Find local financial opportunities</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input 
                    type="text"
                    placeholder="Filter by location (e.g. New York)"
                    className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    list="location-suggestions"
                  />
                  <datalist id="location-suggestions">
                    {locations.map(loc => <option key={loc} value={loc} />)}
                  </datalist>
                </div>

                <div className="flex bg-gray-50 p-1 rounded-2xl border border-gray-200">
                  <button 
                    onClick={() => setRoleFilter('all')}
                    className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${roleFilter === 'all' ? 'bg-white shadow-sm text-emerald-600' : 'text-gray-500 hover:text-gray-700'}`}
                  >
                    All
                  </button>
                  <button 
                    onClick={() => setRoleFilter('lender')}
                    className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${roleFilter === 'lender' ? 'bg-white shadow-sm text-emerald-600' : 'text-gray-500 hover:text-gray-700'}`}
                  >
                    Lenders
                  </button>
                  <button 
                    onClick={() => setRoleFilter('borrower')}
                    className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${roleFilter === 'borrower' ? 'bg-white shadow-sm text-emerald-600' : 'text-gray-500 hover:text-gray-700'}`}
                  >
                    Borrowers
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-emerald-900 text-white rounded-3xl p-8 shadow-lg relative overflow-hidden">
              <div className="relative z-10">
                <h3 className="text-xl font-bold mb-2">How it works</h3>
                <ul className="space-y-3 text-sm text-emerald-100">
                  <li className="flex gap-2">
                    <span className="w-5 h-5 bg-emerald-700 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0">1</span>
                    <span>Post your lending offer or borrowing request.</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="w-5 h-5 bg-emerald-700 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0">2</span>
                    <span>Filter by your city to find people nearby.</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="w-5 h-5 bg-emerald-700 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0">3</span>
                    <span>Connect and agree on terms directly.</span>
                  </li>
                </ul>
              </div>
              <div className="absolute -right-8 -bottom-8 opacity-10 rotate-12">
                <HandCoins size={160} />
              </div>
            </div>
          </div>
        </section>

        {/* Listings Grid */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Filter size={18} className="text-gray-400" />
              {roleFilter === 'all' ? 'Recent Listings' : roleFilter === 'lender' ? 'Available Lenders' : 'Loan Requests'}
            </h3>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="h-48 bg-white rounded-3xl animate-pulse border border-black/5" />
              ))}
            </div>
          ) : listings.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <AnimatePresence mode="popLayout">
                {listings.map((listing) => (
                  <motion.div
                    key={listing.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="bg-white rounded-3xl p-6 border border-black/5 shadow-sm hover:shadow-md transition-shadow group"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        listing.role === 'lender' 
                          ? 'bg-emerald-100 text-emerald-700' 
                          : 'bg-blue-100 text-blue-700'
                      }`}>
                        {listing.role}
                      </div>
                      <div className="flex items-center gap-1 text-gray-400 text-sm">
                        <MapPin size={14} />
                        <span>{listing.location}</span>
                      </div>
                    </div>

                    <h4 className="text-xl font-bold mb-1">{listing.name}</h4>
                    <p className="text-gray-500 text-sm mb-4 line-clamp-2">{listing.description || 'No description provided.'}</p>

                    <div className="grid grid-cols-2 gap-4 mb-6">
                      <div className="bg-gray-50 p-3 rounded-2xl">
                        <p className="text-[10px] uppercase tracking-wider font-bold text-gray-400">Amount</p>
                        <p className="text-lg font-bold">${listing.amount.toLocaleString()}</p>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-2xl">
                        <p className="text-[10px] uppercase tracking-wider font-bold text-gray-400">Interest</p>
                        <p className="text-lg font-bold text-emerald-600">{listing.interest_rate}%</p>
                      </div>
                    </div>

                    <button className="w-full py-3 bg-gray-900 text-white rounded-2xl text-sm font-medium flex items-center justify-center gap-2 group-hover:bg-emerald-600 transition-colors">
                      <span>Contact {listing.role === 'lender' ? 'Lender' : 'Borrower'}</span>
                      <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          ) : (
            <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-300">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
                <Search size={24} />
              </div>
              <h4 className="text-lg font-semibold text-gray-900">No listings found</h4>
              <p className="text-gray-500 max-w-xs mx-auto mt-2">Try adjusting your location or filters to find what you're looking for.</p>
            </div>
          )}
        </section>
      </main>

      {/* Share Toast */}
      <AnimatePresence>
        {showShareToast && (
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white px-6 py-3 rounded-2xl shadow-xl z-50 flex items-center gap-3"
          >
            <CheckCircle2 size={18} className="text-emerald-400" />
            <span className="text-sm font-medium">Link copied! Share it with your community.</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Create Listing Modal */}
      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsFormOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white w-full max-w-lg rounded-[32px] shadow-2xl overflow-hidden"
            >
              <div className="p-8">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-2xl font-bold tracking-tight">Create a Listing</h3>
                  <button 
                    onClick={() => setIsFormOpen(false)}
                    className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-2 p-1 bg-gray-100 rounded-2xl">
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, role: 'borrower' })}
                      className={`py-2 rounded-xl text-sm font-medium transition-all ${formData.role === 'borrower' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500'}`}
                    >
                      I want to Borrow
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, role: 'lender' })}
                      className={`py-2 rounded-xl text-sm font-medium transition-all ${formData.role === 'lender' ? 'bg-white shadow-sm text-emerald-600' : 'text-gray-500'}`}
                    >
                      I want to Lend
                    </button>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-wider font-bold text-gray-400 ml-1">Full Name</label>
                    <input 
                      required
                      type="text"
                      placeholder="e.g. John Doe"
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase tracking-wider font-bold text-gray-400 ml-1">Location</label>
                      <input 
                        required
                        type="text"
                        placeholder="e.g. London"
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                        value={formData.location}
                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase tracking-wider font-bold text-gray-400 ml-1">Amount ($)</label>
                      <input 
                        required
                        type="number"
                        placeholder="0.00"
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                        value={formData.amount}
                        onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-wider font-bold text-gray-400 ml-1">Interest Rate (%)</label>
                    <input 
                      required
                      type="number"
                      step="0.1"
                      placeholder="e.g. 5.5"
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                      value={formData.interest_rate}
                      onChange={(e) => setFormData({ ...formData, interest_rate: e.target.value })}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-wider font-bold text-gray-400 ml-1">Description</label>
                    <textarea 
                      rows={3}
                      placeholder="Tell others about your needs or terms..."
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 resize-none"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    />
                  </div>

                  <button 
                    type="submit"
                    className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-bold transition-all shadow-lg shadow-emerald-600/20 mt-4"
                  >
                    Publish Listing
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Footer Info */}
      <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-black/5 mt-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex gap-4">
            <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-600 shrink-0">
              <CheckCircle2 size={20} />
            </div>
            <div>
              <h5 className="font-bold mb-1">Peer-to-Peer</h5>
              <p className="text-sm text-gray-500">Connect directly with people in your community without middlemen.</p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 shrink-0">
              <Users size={20} />
            </div>
            <div>
              <h5 className="font-bold mb-1">Community Driven</h5>
              <p className="text-sm text-gray-500">Built for local neighborhoods to support each other's financial goals.</p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center text-amber-600 shrink-0">
              <Info size={20} />
            </div>
            <div>
              <h5 className="font-bold mb-1">MVP Notice</h5>
              <p className="text-sm text-gray-500">This is a demonstration platform. Please exercise caution when lending.</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
