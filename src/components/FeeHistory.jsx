import React, { useState, useMemo, useEffect } from 'react';
import { 
  Search, 
  RotateCcw, 
  FileText, 
  X, 
  ChevronDown, 
  CheckCircle2, 
  AlertCircle, 
  Info, 
  Copy, 
  ChevronLeft, 
  ChevronRight,
  CreditCard,
  Music
} from 'lucide-react';

import { initializeApp, getApps } from "firebase/app";
import {
  getDatabase,
  ref,
  push,
  set,
  onValue, query, orderByChild, equalTo
} from "firebase/database";

// FIREBASE CONFIG (Preserving your exact configuration)
const firebaseConfig = {
  apiKey: "AIzaSyDk9vUqCKBguWOCv-X0sWnwfVSaxNvBhZQ",
  authDomain: "chatapp-b2b2d.firebaseapp.com",
  databaseURL: "https://chatapp-b2b2d-default-rtdb.firebaseio.com",
  projectId: "chatapp-b2b2d",
  storageBucket: "chatapp-b2b2d.firebasestorage.app",
  messagingSenderId: "712285334500",
  appId: "1:712285334500:web:94cdc923ec7ccce21835f1",
};

// FIREBASE INIT
const app =
  getApps().length === 0
    ? initializeApp(firebaseConfig)
    : getApps()[0];

const db = getDatabase(app);

const ITEMS_PER_PAGE = 5;


import Navbar from './Navbar';
import Footer from './Footer';

export default function App() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [toasts, setToasts] = useState([]);

  // Database synchronisation states
  const [invoiceList, setInvoiceList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Toast System
  const triggerToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  // Live Database Fetch listener (onValue keeps state fully in sync with real-time updates)
useEffect(() => {
  const userId = localStorage.getItem("userId");
  
  // Guard clause in case userId isn't available yet
  if (!userId) {
    setLoading(false);
    return;
  }

  // 1. Create a query that filters where clientId === userId
  const invoiceRef = ref(db, "invoices");
  const invoiceQuery = query(
    invoiceRef, 
    orderByChild("clientId"), 
    equalTo(userId)
  );

  // 2. Listen to the filtered query
  const unsubscribe = onValue(invoiceQuery, (snapshot) => {
    const data = snapshot.val();
    const loaded = [];

    if (data) {
      Object.keys(data).forEach((key) => {
        loaded.push({
          firebaseId: key,
          ...data[key],
        });
      });
    }

    // 3. Sort by 'id' descending in JavaScript
    // (Assumes 'id' is a number or a string that can be compared)
    const sortedInvoices = loaded.sort((a, b) => {
      if (b.id < a.id) return -1;
      if (b.id > a.id) return 1;
      return 0;
    });

    setInvoiceList(sortedInvoices);
    setLoading(false);
  }, (error) => {
    console.error(error);
    triggerToast("Failed to fetch database records.", "error");
    setLoading(false);
  });

  return () => unsubscribe();
}, []);

  // Filtering Logic (Removed typeFilter)
  const filteredData = useMemo(() => {
    return invoiceList.filter((trx) => {
      const description = trx.description || '';
      const id = trx.id || trx.firebaseId || '';
      const category = trx.category || '';
      const status = trx.status || '';

      const matchesSearch = 
        id.toLowerCase().includes(searchTerm.toLowerCase()) || 
        description.toLowerCase().includes(searchTerm.toLowerCase()) || 
        category.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter === 'All' || status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [invoiceList, searchTerm, statusFilter]);

  // Reset pagination index if search parameters adapt
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter]);

  const totalPages = Math.ceil(filteredData.length / ITEMS_PER_PAGE);
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredData.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredData, currentPage]);

  const resetFilters = () => {
    setSearchTerm('');
    setStatusFilter('All');
    setCurrentPage(1);
    triggerToast("Filters successfully reset", "info");
  };

  // Clipboard Copier using safer execCommand within iframe constraints
  const copyToClipboardText = (text) => {
    const el = document.createElement('textarea');
    el.value = text;
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    document.body.removeChild(el);
    triggerToast(`Invoice ID ${text} copied!`, 'success');
  };

  return (
    <div className="min-h-screen bg-[#FDFEFE] font-sans text-slate-900 selection:bg-indigo-100 selection:text-indigo-900 relative overflow-x-hidden">
          
      {/* --- LIQUID GLASS BACKGROUND ELEMENTS --- */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-[-10%] left-[-5%] w-[50%] h-[50%] bg-indigo-200/40 rounded-full blur-[120px]" />
        <div className="absolute bottom-[0%] right-[-10%] w-[45%] h-[45%] bg-rose-200/30 rounded-full blur-[100px]" />
        <div className="absolute top-[20%] right-[10%] w-[35%] h-[35%] bg-cyan-100/40 rounded-full blur-[110px]" />
      </div>

      {/* Fixed Navigation */}
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 pt-24 pb-24 md:pt-28">
        
        {/* Header Summary Row (Removed "Create Invoice" action button) */}
        <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black tracking-tight bg-gradient-to-r from-indigo-950 via-slate-900 to-indigo-900 bg-clip-text text-transparent">
              Billing Ledger
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Real-time synchronization for Virtuoso Academy courses, plans, and subscription accounts.
            </p>
          </div>
        </div>

        {/* Database Loading Indicator */}
        {loading ? (
          <div className="py-24 flex flex-col items-center justify-center text-center">
            <div className="w-12 h-12 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin mb-4" />
            <h3 className="text-sm font-bold text-slate-700">Connecting to Realtime Database...</h3>
            <p className="text-xs text-slate-400 mt-1">Retrieving synchronized transactions.</p>
          </div>
        ) : invoiceList.length === 0 ? (
          /* Empty Database State Handler (Removed manual creation button) */
          <div className="py-16 px-4 flex flex-col items-center justify-center text-center bg-white border border-slate-100 rounded-2xl shadow-sm">
            <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center border border-slate-100 mb-4 text-slate-400">
              <FileText size={28} />
            </div>
            <h3 className="text-lg font-bold text-slate-800">No Invoices in Database</h3>
            <p className="text-sm text-slate-500 mt-1 max-w-sm">
              Your Realtime Database cluster is currently empty. Initialize it with our mock payment entries.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            
            </div>
          </div>
        ) : (
          /* Structured Content Section */
          <div className="space-y-4">
            
            {/* Search and Filters Segment */}
            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
              
              {/* Search input field */}
              <div className="relative flex-1 max-w-md">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
                  <Search size={18} />
                </span>
                <input 
                  type="text" 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by ID, item name or category..." 
                  className="w-full bg-slate-50 border border-slate-150 focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500 rounded-xl py-2.5 pl-11 pr-4 text-sm text-slate-900 placeholder-slate-400 focus:outline-none transition-all"
                />
              </div>

              {/* Filtering Controls (Removed Category Select Filter) */}
              <div className="flex flex-wrap items-center gap-2.5">
                
                {/* Status Select Filter */}
                <div className="relative">
                  <select 
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="appearance-none bg-slate-50 border border-slate-150 text-slate-700 text-xs rounded-xl py-2.5 pl-4 pr-10 focus:outline-none focus:border-indigo-500 cursor-pointer hover:border-slate-300 transition-all"
                  >
                    <option value="All">All Statuses</option>
                    <option value="Succeeded">Succeeded</option>
                    <option value="Pending">Pending</option>
                    <option value="Failed">Failed</option>
                  </select>
                  <ChevronDown size={14} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                </div>

                {/* Reset Action Button */}
                {(searchTerm || statusFilter !== 'All') && (
                  <button 
                    onClick={resetFilters}
                    className="p-2.5 hover:bg-slate-50 rounded-xl text-slate-500 hover:text-slate-900 text-xs font-semibold flex items-center gap-1.5 transition-all"
                  >
                    <RotateCcw size={14} />
                    <span className="hidden sm:inline">Reset</span>
                  </button>
                )}
              </div>
            </div>

            {/* Invoices List Display */}
            <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
              
              {/* Desktop Structured Table View */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/55 text-slate-400 text-xs font-semibold tracking-wider">
                      <th className="py-4 px-6">Transaction / ID</th>
                      <th className="py-4 px-6">Date</th>
                      <th className="py-4 px-6">Category</th>
                      <th className="py-4 px-6">Status</th>
                      <th className="py-4 px-6">Amount</th>
                      <th className="py-4 px-6 text-right">Invoice / Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {paginatedData.map((trx) => {
                      const statusColor = 
                        trx.status === 'Succeeded' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                        trx.status === 'Pending' ? 'bg-amber-50 text-amber-700 border-amber-100' : 
                        'bg-rose-50 text-rose-700 border-rose-100';
                      const bulletColor = 
                        trx.status === 'Succeeded' ? 'bg-emerald-500' :
                        trx.status === 'Pending' ? 'bg-amber-500' : 'bg-rose-500';

                      return (
                        <tr 
                          key={trx.firebaseId || trx.id} 
                          onClick={() => setSelectedInvoice(trx)}
                          className="hover:bg-slate-50/60 transition-all cursor-pointer"
                        >
                          <td className="py-4 px-6">
                            <div className="font-semibold text-slate-900 hover:text-indigo-600 transition-colors">
                              {trx.description}
                            </div>
                            <div className="text-xs text-slate-400 font-mono mt-0.5">{trx.id}</div>
                          </td>
                          <td className="py-4 px-6 text-slate-500 font-medium">{trx.date}</td>
                          <td className="py-4 px-6">
                            <span className="text-[11px] font-bold bg-slate-100 text-slate-600 px-2.5 py-1 rounded-lg border border-slate-200/50">
                              {trx.category}
                            </span>
                          </td>
                          <td className="py-4 px-6">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${statusColor}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${bulletColor}`}></span>
                              {trx.status}
                            </span>
                          </td>
                          <td className="py-4 px-6 font-bold text-slate-900">${parseFloat(trx.amount || 0).toFixed(2)}</td>
                          <td className="py-4 px-6 text-right" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-end gap-2">
                              <button 
                                onClick={() => setSelectedInvoice(trx)}
                                className="p-2 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 rounded-lg transition-colors border border-slate-200/80 shadow-sm"
                                title="View receipt details"
                              >
                                <FileText size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards Layout */}
              <div className="block md:hidden divide-y divide-slate-100 bg-white">
                {paginatedData.map((trx) => {
                  const statusColor = 
                    trx.status === 'Succeeded' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                    trx.status === 'Pending' ? 'bg-amber-50 text-amber-700 border-amber-100' : 
                    'bg-rose-50 text-rose-700 border-rose-100';

                  return (
                    <div 
                      key={trx.firebaseId || trx.id}
                      onClick={() => setSelectedInvoice(trx)}
                      className="p-5 space-y-4 hover:bg-slate-50/50 transition-colors cursor-pointer bg-white"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-bold text-slate-900 text-sm">{trx.description}</h4>
                          <p className="text-xs text-slate-400 font-mono mt-0.5">{trx.id} &middot; {trx.category}</p>
                        </div>
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border ${statusColor}`}>
                          {trx.status}
                        </span>
                      </div>
                      <div className="flex items-end justify-between pt-1">
                        <div>
                          <p className="text-xs text-slate-500 font-medium">{trx.date}</p>
                          <p className="text-xs text-slate-400 mt-0.5">{trx.method}</p>
                        </div>
                        <div className="text-right" onClick={(e) => e.stopPropagation()}>
                          <span className="text-base font-extrabold text-slate-900 block">${parseFloat(trx.amount || 0).toFixed(2)}</span>
                          <button 
                            onClick={() => setSelectedInvoice(trx)}
                            className="px-2.5 py-1.5 bg-white text-xs text-slate-600 font-semibold rounded-lg border border-slate-200 shadow-sm mt-2"
                          >
                            Details
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Empty Filter State Element */}
              {filteredData.length === 0 && (
                <div className="py-16 px-4 flex flex-col items-center justify-center text-center">
                  <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center border border-slate-100 mb-4 text-slate-400">
                    <FileText size={28} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800">No matching payments found</h3>
                  <p className="text-sm text-slate-500 mt-1 max-w-sm">
                    We couldn't find any transaction matching your current filters or search terms. Try adjusting them.
                  </p>
                  <button 
                    onClick={resetFilters} 
                    className="mt-4 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl border border-slate-200 transition-all"
                  >
                    Clear All Filters
                  </button>
                </div>
              )}
            </div>

            {/* Pagination Controls */}
            <div className="flex items-center justify-between p-1 bg-transparent">
              <span className="text-xs text-slate-500 font-medium">
                Showing {filteredData.length === 0 ? 0 : (currentPage - 1) * ITEMS_PER_PAGE + 1} to {Math.min(currentPage * ITEMS_PER_PAGE, filteredData.length)} of {filteredData.length} transactions
              </span>
              {totalPages > 1 && (
                <div className="flex items-center gap-1.5">
                  <button 
                    onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                    disabled={currentPage === 1}
                    className="p-1.5 text-xs font-semibold rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-slate-900 shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button 
                    onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="p-1.5 text-xs font-semibold rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-slate-900 shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* --- MODAL: INVOICE DETAILS (Read-only status, status modifier and delete actions removed) --- */}
      {selectedInvoice && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm transition-opacity duration-300">
          <div className="bg-white border border-slate-200 w-full max-w-xl rounded-2xl shadow-2xl relative flex flex-col overflow-hidden max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="p-6 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-100 text-indigo-600 rounded-xl border border-indigo-200/50">
                  <FileText size={20} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Invoice Details</h3>
                  <p className="text-xs text-slate-400">Receipt record: {selectedInvoice.id}</p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedInvoice(null)} 
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Scrollable Contents */}
            <div className="p-6 overflow-y-auto space-y-6 text-sm">
              <div className="flex items-center justify-between bg-slate-50 p-4 rounded-xl border border-slate-100">
                <div>
                  <p className="text-xs text-slate-400 uppercase tracking-wide font-semibold">Total Invoice Amount</p>
                  <h4 className="text-2xl font-black text-slate-900 mt-1">${parseFloat(selectedInvoice.amount || 0).toFixed(2)}</h4>
                </div>
                <div className="text-right">
                  <span className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-block border ${
                    selectedInvoice.status === 'Succeeded' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                    selectedInvoice.status === 'Pending' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                    'bg-rose-50 text-rose-700 border-rose-200'
                  }`}>
                    {selectedInvoice.status}
                  </span>
                  <p className="text-[11px] text-slate-400 mt-1.5">{selectedInvoice.date}</p>
                </div>
              </div>

              {/* Item cost calculations */}
              <div className="space-y-3">
                <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wide">Invoice Breakdown</h5>
                <div className="divide-y divide-slate-150 border border-slate-200 rounded-xl bg-slate-50/55 p-4 space-y-3">
                  <div className="flex items-center justify-between text-slate-700 font-medium">
                    <span>{selectedInvoice.description}</span>
                    <span>${(parseFloat(selectedInvoice.amount || 0) - parseFloat(selectedInvoice.tax || (selectedInvoice.amount * 0.1) || 0)).toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between pt-3 text-xs text-slate-500">
                    <span>Service Taxes (10% standard VAT)</span>
                    <span>${parseFloat(selectedInvoice.tax || (selectedInvoice.amount * 0.1) || 0).toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between pt-3 text-xs text-slate-500">
                    <span>Processing Fees</span>
                    <span>$0.00</span>
                  </div>
                </div>
              </div>

              {/* Transaction parameters */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-xs text-slate-400 block mb-1">Invoice Number</span>
                  <span className="font-mono font-semibold text-slate-700 text-xs">{selectedInvoice.id}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-400 block mb-1">Payment Method</span>
                  <span className="text-slate-700 text-xs flex items-center gap-1.5">
                    <CreditCard size={14} className="text-slate-400" /> {selectedInvoice.method}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-slate-400 block mb-1">Billed To</span>
                  <span className="text-slate-700 text-xs">Alex Carter (alex@aura.dev)</span>
                </div>
                <div>
                  <span className="text-xs text-slate-400 block mb-1">Customer ID</span>
                  <span className="font-mono text-slate-700 text-xs">CUST-389104-A</span>
                </div>
              </div>

              {/* Informative helper badge */}
              <div className="bg-indigo-50 border border-indigo-200/50 rounded-xl p-3 flex items-start gap-3">
                <Info size={16} className="text-indigo-600 mt-0.5 shrink-0" />
                <p className="text-xs text-indigo-800 leading-normal">
                  This represents a verified, unmodifiable billing snapshot. If modifications or compliance changes are required, please submit an official request to our global administrative desk.
                </p>
              </div>
            </div>

            {/* Modal actions container */}
            <div className="p-6 bg-slate-50 border-t border-slate-200 flex flex-col gap-4">
              <div className="flex items-center gap-3 w-full">
                <button 
                  onClick={() => {
                    copyToClipboardText(selectedInvoice.id);
                    setSelectedInvoice(null);
                  }} 
                  className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 py-2.5 rounded-xl text-xs font-bold text-white shadow-md shadow-indigo-600/10 hover:shadow-indigo-600/20 transition-all"
                >
                  <Copy size={14} /> Copy Invoice ID
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toasts layout container */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-sm pointer-events-none">
        {toasts.map((toast) => (
          <div 
            key={toast.id}
            className="flex items-center gap-3 p-4 bg-white border border-slate-200 rounded-xl shadow-lg transition-all duration-300 transform pointer-events-auto max-w-xs animate-slide-in"
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="text-emerald-500 shrink-0" size={18} />
            ) : toast.type === 'warning' ? (
              <AlertCircle className="text-amber-500 shrink-0" size={18} />
            ) : (
              <Info className="text-indigo-500 shrink-0" size={18} />
            )}
            <div className="flex-1">
              <p className="text-xs font-semibold text-slate-800 leading-normal">{toast.message}</p>
            </div>
            <button 
              onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))} 
              className="text-slate-400 hover:text-slate-600"
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>

      {/* Modern Footer */}
      <Footer/>
    </div>
  );
}