import React, { useEffect, useMemo, useState } from "react";
import { initializeApp, getApps } from "firebase/app";
import {
  getDatabase,
  ref,
  push,
  set,
  onValue,
  update,
  remove,
} from "firebase/database";
import AdminNavbar from "./AdminNavbar";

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

export default function App() {
  // NAVIGATION TAB STATE ('invoices' or 'users')
  const [activeTab, setActiveTab] = useState("invoices");

  // CORE DATA STATES
  const [invoiceList, setInvoiceList] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [dbError, setDbError] = useState(null);

  // MODAL & DRAWER STATES
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isUserFormOpen, setIsUserFormOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState(null);
  const [viewingInvoice, setViewingInvoice] = useState(null);

  // SEARCH AND FILTER STATES
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  
  // USER SEARCH STATE
  const [userSearchQuery, setUserSearchQuery] = useState("");

  // CUSTOM ALERTS / CONFIRMATION MODALS
  const [toast, setToast] = useState({ show: false, message: "", type: "success" });
  const [confirmModal, setConfirmModal] = useState({
    show: false,
    title: "",
    message: "",
    onConfirm: null,
  });

  // INVOICE FORM INITIAL STATE
  const initialForm = {
    id: "",
    clientName: "",
    clientId: "", // link with users list if selected
    date: new Date().toISOString().split("T")[0],
    category: "Software",
    description: "",
    amount: "",
    tax: "",
    status: "Succeeded",
    method: "UPI",
  };

  const [formData, setFormData] = useState(initialForm);

  // USER FORM INITIAL STATE
  const initialUserForm = {
    id: "",
    name: "",
    email: "",
    company: "",
  };

  const [userFormData, setUserFormData] = useState(initialUserForm);

  // TRIGGER TOAST NOTIFICATION
  const triggerToast = (message, type = "success") => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast((prev) => ({ ...prev, show: false }));
    }, 4000);
  };

  // AUTO INVOICE ID GENERATOR
  const nextInvoiceId = useMemo(() => {
    if (invoiceList.length === 0) {
      return "INV-2026-081";
    }

    const maxNo = invoiceList.reduce((max, item) => {
      const match = item.id?.match(/INV-2026-(\d+)/);
      if (match) {
        const num = parseInt(match[1]);
        return num > max ? num : max;
      }
      return max;
    }, 80);

    return `INV-2026-${String(maxNo + 1).padStart(3, "0")}`;
  }, [invoiceList]);

  // AUTO USER ID GENERATOR
  const nextUserId = useMemo(() => {
    if (users.length === 0) {
      return "USR-001";
    }

    const maxNo = users.reduce((max, u) => {
      const match = u.id?.match(/USR-(\d+)/);
      if (match) {
        const num = parseInt(match[1]);
        return num > max ? num : max;
      }
      return max;
    }, 0);

    return `USR-${String(maxNo + 1).padStart(3, "0")}`;
  }, [users]);

  // AUTO UPDATE INVOICE FORM ID
  useEffect(() => {
    if (!editingInvoice) {
      setFormData((prev) => ({
        ...prev,
        id: nextInvoiceId,
      }));
    }
  }, [nextInvoiceId, editingInvoice]);

  // AUTO UPDATE USER FORM ID
  useEffect(() => {
    if (isUserFormOpen) {
      setUserFormData((prev) => ({
        ...prev,
        id: nextUserId,
      }));
    }
  }, [nextUserId, isUserFormOpen]);

  // FETCH INVOICE DATA FROM DATABASE
  useEffect(() => {
    const invoiceRef = ref(db, "invoices");

    const unsubscribe = onValue(invoiceRef, (snapshot) => {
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

      setInvoiceList(loaded.reverse());
      setLoading(false);
    }, (error) => {
      console.error(error);
      triggerToast("Failed to fetch database records.", "error");
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // FETCH USERS DATA FROM DATABASE
  useEffect(() => {
    const dbPath = `/users`;
    const usersRef = ref(db, dbPath);

    const unsubscribeData = onValue(usersRef, (snapshot) => {
      const data = snapshot.val();
      setDbError(null);
      if (data) {
        const usersList = Object.entries(data).map(([id, val]) => ({
          id,
          ...val
        })).sort((a, b) => (a.name || '').localeCompare(b.name || ''));
        setUsers(usersList);
      } else {
        setUsers([]);
      }
      setLoadingUsers(false);
    }, (error) => {
      console.error("Database connection error:", error);
      setDbError(error.message);
      setLoadingUsers(false);
    });

    return () => unsubscribeData();
  }, []);

  // DASHBOARD METRICS CALCULATIONS
  const stats = useMemo(() => {
    let totalRevenue = 0;
    let pendingAmount = 0;
    let taxCollected = 0;

    invoiceList.forEach((invoice) => {
      const amt = parseFloat(invoice.amount || 0);
      const tx = parseFloat(invoice.tax || 0);
      const total = amt + tx;

      if (invoice.status === "Succeeded") {
        totalRevenue += amt;
        taxCollected += tx;
      } else if (invoice.status === "Pending") {
        pendingAmount += total;
      }
    });

    return {
      totalRevenue,
      pendingAmount,
      totalInvoices: invoiceList.length,
      taxCollected,
    };
  }, [invoiceList]);

  // DERIVE USER-SPECIFIC TRANSACTION STATISTICS
  const userStatsMap = useMemo(() => {
    const map = {};
    users.forEach(u => {
      map[u.id] = { count: 0, totalBilled: 0 };
    });

    invoiceList.forEach(inv => {
      const uId = inv.clientId;
      // Match either by registered clientId or fall back to matching by name
      let key = uId;
      if (!key && inv.clientName) {
        const found = users.find(u => u.name.toLowerCase() === inv.clientName.toLowerCase());
        if (found) key = found.id;
      }

      if (key) {
        if (!map[key]) {
          map[key] = { count: 0, totalBilled: 0 };
        }
        map[key].count += 1;
        if (inv.status === "Succeeded") {
          map[key].totalBilled += parseFloat(inv.amount || 0) + parseFloat(inv.tax || 0);
        }
      }
    });
    return map;
  }, [invoiceList, users]);

  // HANDLE FORM INPUTS
  const handleChange = (e, isEdit = false) => {
    const { name, value } = e.target;

    if (isEdit) {
      setEditingInvoice((prev) => ({
        ...prev,
        [name]: value,
      }));
    } else {
      if (name === "clientId") {
        // If selecting registered client, automatically fill client name
        const selectedUser = users.find(u => u.id === value);
        setFormData((prev) => ({
          ...prev,
          clientId: value,
          clientName: selectedUser ? selectedUser.name : ""
        }));
      } else {
        setFormData((prev) => ({
          ...prev,
          [name]: value,
        }));
      }
    }
  };

  // HANDLE USER FORM INPUTS
  const handleUserFormChange = (e) => {
    const { name, value } = e.target;
    setUserFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // CREATE INVOICE
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const newRef = push(ref(db, "invoices"));

      await set(newRef, {
        ...formData,
        amount: parseFloat(formData.amount || 0),
        tax: parseFloat(formData.tax || 0),
        createdAt: new Date().toISOString(),
      });

      triggerToast(`Invoice ${formData.id} Created Successfully!`, "success");
      setIsFormOpen(false);

      setFormData({
        ...initialForm,
        id: nextInvoiceId,
      });
    } catch (error) {
      console.error(error);
      triggerToast("Error creating invoice. Please try again.", "error");
    }
  };

  // CREATE USER
  const handleUserSubmit = async (e) => {
    e.preventDefault();
    if (!userFormData.id || !userFormData.name) {
      triggerToast("Please supply at least a User ID and Name.", "error");
      return;
    }

    try {
      const cleanedId = userFormData.id.trim().replace(/[^a-zA-Z0-9-_]/g, "");
      const userRef = ref(db, `users/${cleanedId}`);

      await set(userRef, {
        name: userFormData.name.trim(),
        email: userFormData.email.trim(),
        company: userFormData.company.trim(),
        createdAt: new Date().toISOString(),
      });

      triggerToast(`User ${userFormData.name} registered!`, "success");
      setIsUserFormOpen(false);
      setUserFormData(initialUserForm);
    } catch (error) {
      console.error(error);
      triggerToast("Error creating user profile.", "error");
    }
  };

  // UPDATE INVOICE
  const handleUpdate = async (e) => {
    e.preventDefault();

    try {
      const invoiceRef = ref(db, `invoices/${editingInvoice.firebaseId}`);

      await update(invoiceRef, {
        clientName: editingInvoice.clientName,
        clientId: editingInvoice.clientId || "",
        date: editingInvoice.date,
        category: editingInvoice.category,
        description: editingInvoice.description,
        amount: parseFloat(editingInvoice.amount || 0),
        tax: parseFloat(editingInvoice.tax || 0),
        status: editingInvoice.status,
        method: editingInvoice.method,
      });

      triggerToast("Invoice successfully updated!", "success");
      setEditingInvoice(null);
    } catch (error) {
      console.error(error);
      triggerToast("Could not update invoice details.", "error");
    }
  };

  // DELETE INVOICE (Custom Confirm Flow)
  const handleDeleteRequest = (firebaseId, customId) => {
    setConfirmModal({
      show: true,
      title: "Delete Invoice",
      message: `Are you sure you want to permanently delete invoice ${customId}? This action cannot be undone.`,
      onConfirm: async () => {
        try {
          await remove(ref(db, `invoices/${firebaseId}`));
          triggerToast("Invoice deleted successfully.", "success");
        } catch (error) {
          console.error(error);
          triggerToast("Error deleting invoice.", "error");
        }
        setConfirmModal((prev) => ({ ...prev, show: false }));
      },
    });
  };

  // DELETE USER
  const handleDeleteUserRequest = (userId, userName) => {
    setConfirmModal({
      show: true,
      title: "Remove User Profile",
      message: `Are you sure you want to delete client account "${userName}" (${userId})? This will not erase existing historical invoices under their name.`,
      onConfirm: async () => {
        try {
          await remove(ref(db, `users/${userId}`));
          triggerToast("User profile successfully deleted.", "success");
        } catch (error) {
          console.error(error);
          triggerToast("Error deleting user profile.", "error");
        }
        setConfirmModal((prev) => ({ ...prev, show: false }));
      },
    });
  };

  // FILTERED INVOICES FOR LISTING
  const filteredInvoices = useMemo(() => {
    return invoiceList.filter((invoice) => {
      const matchesSearch =
        invoice.clientName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        invoice.id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        invoice.description?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus =
        statusFilter === "All" || invoice.status === statusFilter;

      const matchesCategory =
        categoryFilter === "All" || invoice.category === categoryFilter;

      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [invoiceList, searchQuery, statusFilter, categoryFilter]);

  // FILTERED USERS FOR LISTING
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      return (
        u.name?.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
        u.id?.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
        u.company?.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
        u.email?.toLowerCase().includes(userSearchQuery.toLowerCase())
      );
    });
  }, [users, userSearchQuery]);

  // ALL AVAILABLE UNIQUE CATEGORIES FOR FILTER LIST
  const uniqueCategories = useMemo(() => {
    const cats = new Set(invoiceList.map((inv) => inv.category).filter(Boolean));
    return ["All", ...Array.from(cats)];
  }, [invoiceList]);

  // COLOR THEMES DEPENDING ON STATUS
  const getStatusBadge = (status) => {
    switch (status) {
      case "Succeeded":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "Pending":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "Failed":
        return "bg-rose-50 text-rose-700 border-rose-200";
      default:
        return "bg-slate-50 text-slate-700 border-slate-200";
    }
  };

  const getMethodBadge = (method) => {
    switch (method) {
      case "UPI":
        return "bg-purple-50 text-purple-700 border-purple-100";
      case "Bank Transfer":
        return "bg-blue-50 text-blue-700 border-blue-100";
      case "Credit Card":
        return "bg-indigo-50 text-indigo-700 border-indigo-100";
      case "Cash":
        return "bg-teal-50 text-teal-700 border-teal-100";
      default:
        return "bg-slate-50 text-slate-700 border-slate-100";
    }
  };

  return (
    <>
    <AdminNavbar/>
   
    <div className="min-h-screen bg-slate-50 text-slate-800 antialiased font-sans">
      
      {/* GLOBAL TOAST BANNER */}
      {toast.show && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-3 px-4 py-3.5 rounded-xl shadow-xl border animate-bounce transition-all duration-300 bg-white">
          <div className={`p-1.5 rounded-full ${toast.type === "success" ? "bg-emerald-100 text-emerald-600" : "bg-rose-100 text-rose-600"}`}>
            {toast.type === "success" ? (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            )}
          </div>
          <span className="text-sm font-semibold text-slate-700">{toast.message}</span>
        </div>
      )}

      {/* CUSTOM CONFIRMATION MODAL */}
      {confirmModal.show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-100 overflow-hidden transform scale-100 transition-all">
            <div className="p-6">
              <div className="flex items-center gap-4 text-rose-600 mb-4">
                <div className="p-2 bg-rose-50 rounded-xl">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-slate-950">{confirmModal.title}</h3>
              </div>
              <p className="text-slate-600 text-sm leading-relaxed mb-6">{confirmModal.message}</p>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setConfirmModal((prev) => ({ ...prev, show: false }))}
                  className="px-4 py-2 text-sm font-medium text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={confirmModal.onConfirm}
                  className="px-4 py-2 text-sm font-medium text-white bg-rose-600 rounded-lg hover:bg-rose-700 transition-colors shadow-sm"
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* NAVIGATION BAR */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            
            {/* Logo */}
            {/* <div className="flex items-center gap-3">
              <div className="p-2.5 bg-indigo-600 rounded-xl text-white shadow-md shadow-indigo-100">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <span className="text-lg font-extrabold tracking-tight text-slate-900">QuantInvoice</span>
                <span className="text-xs block text-slate-400 font-medium">B2B Core Ledger</span>
              </div>
            </div> */}

            {/* TAB SELECTION NAVIGATION */}
            <div className="flex bg-slate-100 p-1.5 rounded-xl gap-1">
              <button
                onClick={() => setActiveTab("invoices")}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  activeTab === "invoices"
                    ? "bg-white text-indigo-600 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Invoices Ledger
              </button>
              <button
                onClick={() => setActiveTab("users")}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                  activeTab === "users"
                    ? "bg-white text-indigo-600 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Users & Clients Directory
                {users.length > 0 && (
                  <span className="bg-indigo-100 text-indigo-700 rounded-full px-2 py-0.5 text-[10px] font-black">
                    {users.length}
                  </span>
                )}
              </button>
            </div>

            {/* ACTION BUTTON (Dynamic based on Tab) */}
            <div>
              {activeTab === "invoices" ? (
                <button
                  onClick={() => {
                    setEditingInvoice(null);
                    setIsFormOpen(true);
                  }}
                  className="flex items-center gap-2 bg-slate-950 text-white px-4 py-2.5 rounded-xl text-xs font-bold hover:bg-indigo-600 hover:shadow-lg hover:shadow-indigo-100 transition-all duration-200 group active:scale-95"
                >
                  <svg className="w-4 h-4 transition-transform group-hover:rotate-90" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                  </svg>
                  New Invoice
                </button>
              ) : (
                <button
                  onClick={() => {
                    setIsUserFormOpen(true);
                  }}
                  className="flex items-center gap-2 bg-slate-950 text-white px-4 py-2.5 rounded-xl text-xs font-bold hover:bg-indigo-600 hover:shadow-lg hover:shadow-indigo-100 transition-all duration-200 group active:scale-95"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                  </svg>
                  Register User
                </button>
              )}
            </div>

          </div>
        </div>
      </nav>

      {/* DASHBOARD CONTAINER */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* DATABASE SYSTEM ERROR BOUNDARY DISPLAY */}
        {dbError && (
          <div className="bg-rose-50 border border-rose-100 rounded-2xl p-4 text-rose-700 text-xs font-semibold mb-6 flex items-center gap-3">
            <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div>
              <span className="font-bold">Database Path Sync Error:</span> {dbError}
            </div>
          </div>
        )}

        {/* STATISTICAL SUMMARY DECK */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4 transition-all duration-200 hover:shadow-md">
            <div className="p-3.5 bg-emerald-50 text-emerald-600 rounded-xl">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">Total Revenue</span>
              <span className="text-2xl font-bold text-slate-900">₹{stats.totalRevenue.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4 transition-all duration-200 hover:shadow-md">
            <div className="p-3.5 bg-amber-50 text-amber-600 rounded-xl">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">Pending Collections</span>
              <span className="text-2xl font-bold text-slate-900">₹{stats.pendingAmount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4 transition-all duration-200 hover:shadow-md">
            <div className="p-3.5 bg-indigo-50 text-indigo-600 rounded-xl">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
              </svg>
            </div>
            <div>
              <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">Volume Count</span>
              <span className="text-2xl font-bold text-slate-900">{stats.totalInvoices} Invoices</span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4 transition-all duration-200 hover:shadow-md">
            <div className="p-3.5 bg-blue-50 text-blue-600 rounded-xl">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <div>
              <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">Tax Collected</span>
              <span className="text-2xl font-bold text-slate-900">₹{stats.taxCollected.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
          </div>

        </div>

        {/* MAIN LEDGER INTERFACE OR USERS VIEW */}
        {activeTab === "invoices" ? (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden mb-8">
            
            {/* SEARCH, SORT & FILTER BAR */}
            <div className="p-6 border-b border-slate-200 bg-slate-50/50 flex flex-col md:flex-row gap-4 items-center justify-between">
              <div className="relative w-full md:max-w-md">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <input
                  type="text"
                  placeholder="Search Client, Invoice ID, or description..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="block w-full pl-10 pr-4 py-2.5 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors text-slate-800 placeholder-slate-400 outline-none"
                />
              </div>

              <div className="flex flex-wrap w-full md:w-auto gap-3 items-center justify-end">
                
                {/* STATUS FILTER */}
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Status:</span>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="bg-white border border-slate-200 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  >
                    <option value="All">All Statuses</option>
                    <option value="Succeeded">Succeeded</option>
                    <option value="Pending">Pending</option>
                    <option value="Failed">Failed</option>
                  </select>
                </div>

                {/* CATEGORY FILTER */}
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Category:</span>
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="bg-white border border-slate-200 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  >
                    {uniqueCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat === "All" ? "All Categories" : cat}
                      </option>
                    ))}
                  </select>
                </div>

              </div>
            </div>

            {/* INVOICES CORE TABLE */}
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20">
                <div className="w-10 h-10 border-4 border-indigo-600/20 border-t-indigo-600 rounded-full animate-spin mb-4" />
                <p className="text-xs font-semibold text-slate-500">Querying real-time records...</p>
              </div>
            ) : filteredInvoices.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center px-4">
                <div className="p-4 bg-slate-100 rounded-full text-slate-400 mb-4">
                  <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <h4 className="text-sm font-bold text-slate-800">No matching Invoices</h4>
                <p className="text-slate-400 text-xs max-w-sm mt-1">
                  Try modifying your query constraints or category filters to locate the record, or register a new transaction.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-400 uppercase text-[10px] tracking-widest font-bold border-b border-slate-200">
                      <th className="py-4 px-6">ID & Date</th>
                      <th className="py-4 px-6">Client / User</th>
                      <th className="py-4 px-6">Category</th>
                      <th className="py-4 px-6">Method</th>
                      <th className="py-4 px-6 text-right">Invoice Value</th>
                      <th className="py-4 px-6 text-center">Status</th>
                      <th className="py-4 px-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredInvoices.map((invoice) => {
                      const amt = parseFloat(invoice.amount || 0);
                      const tx = parseFloat(invoice.tax || 0);
                      const grandTotal = amt + tx;

                      const isBeingEdited = editingInvoice?.firebaseId === invoice.firebaseId;

                      return (
                        <tr key={invoice.firebaseId} className="hover:bg-slate-50/70 transition-colors group">
                          
                          {/* ID & Date */}
                          <td className="py-4.5 px-6">
                            <span className="font-extrabold text-slate-900 block text-xs">{invoice.id}</span>
                            <span className="text-slate-400 text-[10px] block mt-0.5 font-medium">{invoice.date}</span>
                          </td>

                          {/* Client Name & Linked Badge */}
                          <td className="py-4.5 px-6">
                            {isBeingEdited ? (
                              <div className="space-y-1">
                                <label className="block text-[9px] font-bold text-slate-400 uppercase">Registered User Selector</label>
                                <select
                                  name="clientId"
                                  value={editingInvoice.clientId || ""}
                                  onChange={(e) => {
                                    const selectedId = e.target.value;
                                    const matched = users.find(u => u.id === selectedId);
                                    setEditingInvoice(prev => ({
                                      ...prev,
                                      clientId: selectedId,
                                      clientName: matched ? matched.name : prev.clientName
                                    }));
                                  }}
                                  className="block w-full px-2 py-1.5 border rounded-lg text-xs bg-white outline-none focus:ring-2 focus:ring-indigo-500/20"
                                >
                                  <option value="">-- Custom Client Name (Unlinked) --</option>
                                  {users.map(u => (
                                    <option key={u.id} value={u.id}>{u.name} ({u.id})</option>
                                  ))}
                                </select>
                                <input
                                  type="text"
                                  name="clientName"
                                  placeholder="Client Display Name"
                                  value={editingInvoice.clientName}
                                  onChange={(e) => handleChange(e, true)}
                                  className="w-full px-2 py-1.5 border rounded-lg text-xs bg-white outline-none focus:ring-2 focus:ring-indigo-500/20"
                                />
                              </div>
                            ) : (
                              <div>
                                <div className="flex items-center gap-1.5">
                                  <span className="font-bold text-slate-800 text-xs">{invoice.clientName}</span>
                                  {invoice.clientId && (
                                    <span className="bg-indigo-50 text-indigo-700 text-[9px] font-bold px-1.5 py-0.5 rounded border border-indigo-100">
                                      {invoice.clientId}
                                    </span>
                                  )}
                                </div>
                                <span className="text-slate-400 text-[10px] block max-w-xs truncate font-medium mt-0.5">
                                  {invoice.description || "No description provided."}
                                </span>
                              </div>
                            )}
                          </td>

                          {/* Category */}
                          <td className="py-4.5 px-6">
                            {isBeingEdited ? (
                              <input
                                type="text"
                                name="category"
                                value={editingInvoice.category}
                                onChange={(e) => handleChange(e, true)}
                                className="px-2 py-1.5 border rounded-lg text-xs bg-white outline-none w-28 focus:ring-2 focus:ring-indigo-500/20"
                              />
                            ) : (
                              <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[10px] font-semibold">
                                {invoice.category}
                              </span>
                            )}
                          </td>

                          {/* Method Badge */}
                          <td className="py-4.5 px-6">
                            {isBeingEdited ? (
                              <select
                                name="method"
                                value={editingInvoice.method}
                                onChange={(e) => handleChange(e, true)}
                                className="px-2 py-1.5 border rounded-lg text-xs bg-white outline-none focus:ring-2 focus:ring-indigo-500/20"
                              >
                                <option>UPI</option>
                                <option>Bank Transfer</option>
                                <option>Credit Card</option>
                                <option>Cash</option>
                              </select>
                            ) : (
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getMethodBadge(invoice.method)}`}>
                                {invoice.method}
                              </span>
                            )}
                          </td>

                          {/* Invoice Value */}
                          <td className="py-4.5 px-6 text-right font-mono">
                            {isBeingEdited ? (
                              <div className="flex flex-col gap-1 items-end">
                                <input
                                  type="number"
                                  name="amount"
                                  placeholder="Amount"
                                  value={editingInvoice.amount}
                                  onChange={(e) => handleChange(e, true)}
                                  className="px-2 py-1 border rounded-lg text-xs text-right w-24 outline-none"
                                />
                                <input
                                  type="number"
                                  name="tax"
                                  placeholder="Tax"
                                  value={editingInvoice.tax}
                                  onChange={(e) => handleChange(e, true)}
                                  className="px-2 py-1 border rounded-lg text-xs text-right w-24 outline-none"
                                />
                              </div>
                            ) : (
                              <div>
                                <span className="font-extrabold text-slate-900 block text-xs">
                                  ₹{grandTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                                </span>
                                <span className="text-[9px] text-slate-400 font-semibold uppercase block mt-0.5">
                                  Base: ₹{amt.toLocaleString("en-IN")} · Tax: ₹{tx.toLocaleString("en-IN")}
                                </span>
                              </div>
                            )}
                          </td>

                          {/* Status */}
                          <td className="py-4.5 px-6 text-center">
                            {isBeingEdited ? (
                              <select
                                name="status"
                                value={editingInvoice.status}
                                onChange={(e) => handleChange(e, true)}
                                className="px-2 py-1.5 border rounded-lg text-xs bg-white outline-none focus:ring-2 focus:ring-indigo-500/20"
                              >
                                <option>Succeeded</option>
                                <option>Pending</option>
                                <option>Failed</option>
                              </select>
                            ) : (
                              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadge(invoice.status)}`}>
                                <span className="w-1 h-1 rounded-full bg-current" />
                                {invoice.status}
                              </span>
                            )}
                          </td>

                          {/* Operations Control */}
                          <td className="py-4.5 px-6 text-right">
                            {isBeingEdited ? (
                              <div className="flex gap-2 justify-end">
                                <button
                                  onClick={handleUpdate}
                                  className="px-3 py-1 bg-emerald-600 text-white font-bold rounded-lg hover:bg-emerald-700 transition-colors text-[10px]"
                                >
                                  Save
                                </button>
                                <button
                                  onClick={() => setEditingInvoice(null)}
                                  className="px-3 py-1 bg-slate-200 text-slate-700 font-bold rounded-lg hover:bg-slate-300 transition-colors text-[10px]"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center justify-end gap-1 opacity-95 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                  onClick={() => setViewingInvoice(invoice)}
                                  title="View & Print Invoice"
                                  className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                >
                                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                  </svg>
                                </button>
                                <button
                                  onClick={() => setEditingInvoice(invoice)}
                                  title="Edit Record"
                                  className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                >
                                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                  </svg>
                                </button>
                                <button
                                  onClick={() => handleDeleteRequest(invoice.firebaseId, invoice.id)}
                                  title="Delete Record"
                                  className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                                >
                                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                  </svg>
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : (
          /* USERS & CLIENTS SYSTEM DIRECTORY */
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden mb-8">
            
            {/* SEARCH BAR FOR CLIENT DIRECTORY */}
            <div className="p-6 border-b border-slate-200 bg-slate-50/50 flex flex-col md:flex-row gap-4 items-center justify-between">
              <div className="relative w-full md:max-w-md">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <input
                  type="text"
                  placeholder="Search user ID, full name, email, or company..."
                  value={userSearchQuery}
                  onChange={(e) => setUserSearchQuery(e.target.value)}
                  className="block w-full pl-10 pr-4 py-2.5 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors text-slate-800 placeholder-slate-400 outline-none"
                />
              </div>

              <div className="text-xs font-semibold text-slate-500">
                Registered Client Count: <span className="text-indigo-600 font-extrabold">{filteredUsers.length}</span>
              </div>
            </div>

            {/* DIRECTORY TABLE LIST */}
            {loadingUsers ? (
              <div className="flex flex-col items-center justify-center py-20">
                <div className="w-10 h-10 border-4 border-indigo-600/20 border-t-indigo-600 rounded-full animate-spin mb-4" />
                <p className="text-xs font-semibold text-slate-500">Syncing database directory...</p>
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center px-4">
                <div className="p-4 bg-slate-100 rounded-full text-slate-400 mb-4">
                  <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <h4 className="text-sm font-bold text-slate-800">No registered users in directory</h4>
                <p className="text-slate-400 text-xs max-w-sm mt-1">
                  Click the "Register User" button on the top right to register accounts and track customer metrics dynamically.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-400 uppercase text-[10px] tracking-widest font-bold border-b border-slate-200">
                      <th className="py-4 px-6">User ID</th>
                      <th className="py-4 px-6">Full Name</th>
                      <th className="py-4 px-6">Company / Organization</th>
                      <th className="py-4 px-6">Email Address</th>
                      <th className="py-4 px-6 text-center">Invoices Count</th>
                      <th className="py-4 px-6 text-right">Total Billed Revenue</th>
                      <th className="py-4 px-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredUsers.map((user) => {
                      const userStats = userStatsMap[user.id] || { count: 0, totalBilled: 0 };
                      return (
                        <tr key={user.id} className="hover:bg-slate-50/70 transition-colors group">
                          
                          {/* User ID */}
                          <td className="py-4.5 px-6">
                            <span className="bg-slate-100 text-slate-700 text-[10px] font-extrabold px-2.5 py-1 rounded-lg border border-slate-200">
                              {user.id}
                            </span>
                          </td>

                          {/* Name */}
                          <td className="py-4.5 px-6 font-bold text-slate-900 text-xs">
                            {user.name}
                          </td>

                          {/* Company */}
                          <td className="py-4.5 px-6 text-slate-600 text-xs">
                            {user.company || <span className="text-slate-300 italic">No business provided</span>}
                          </td>

                          {/* Email */}
                          <td className="py-4.5 px-6 text-slate-500 text-xs font-medium">
                            {user.email || <span className="text-slate-300 italic">No contact details</span>}
                          </td>

                          {/* Invoices Count */}
                          <td className="py-4.5 px-6 text-center">
                            <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${
                              userStats.count > 0 ? "bg-indigo-100 text-indigo-700" : "bg-slate-100 text-slate-400"
                            }`}>
                              {userStats.count} bills
                            </span>
                          </td>

                          {/* Total Billed Revenue */}
                          <td className="py-4.5 px-6 text-right font-mono text-emerald-600 text-xs font-black">
                            ₹{userStats.totalBilled.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </td>

                          {/* Actions */}
                          <td className="py-4.5 px-6 text-right">
                            <button
                              onClick={() => handleDeleteUserRequest(user.id, user.name)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors inline-flex"
                              title="Delete Client Profile"
                            >
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </td>

                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>

      {/* CREATE INVOICE SLIDE-OVER DRAWER MODAL */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 overflow-hidden">
            {/* Overlay */}
            <div
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity"
              onClick={() => setIsFormOpen(false)}
            />

            <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
              <div className="pointer-events-auto w-screen max-w-lg transform transition-transform duration-300 ease-in-out">
                <div className="flex h-full flex-col overflow-y-scroll bg-white shadow-2xl border-l border-slate-200">
                  
                  {/* Header */}
                  <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900">Record Transaction</h3>
                      <p className="text-[10px] text-slate-400 font-medium">Add a new structured invoice to the ledger</p>
                    </div>
                    <button
                      onClick={() => setIsFormOpen(false)}
                      className="p-2 text-slate-400 hover:text-slate-600 rounded-lg"
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>

                  {/* Form Content */}
                  <form onSubmit={handleSubmit} className="flex-1 px-6 py-6 space-y-5">
                    
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Invoice ID</label>
                      <input
                        type="text"
                        value={formData.id}
                        readOnly
                        className="block w-full bg-slate-100 border border-slate-200 px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 outline-none"
                      />
                    </div>

                    {/* SELECT EXISTING USER FROM SYNCED DIRECTORY */}
                    <div>
                      <label className="block text-[10px] font-bold text-indigo-600 uppercase tracking-wider mb-1.5 flex justify-between">
                        <span>Associated Client Profile</span>
                        <button
                          type="button"
                          onClick={() => {
                            setIsFormOpen(false);
                            setIsUserFormOpen(true);
                          }}
                          className="hover:underline text-[9px] font-extrabold text-slate-500 lowercase"
                        >
                          + click to register a new user first
                        </button>
                      </label>
                      <select
                        name="clientId"
                        value={formData.clientId}
                        onChange={handleChange}
                        className="block w-full border border-slate-200 px-4 py-2.5 rounded-xl text-xs outline-none bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                      >
                        <option value="">-- Custom (No linked database user profile) --</option>
                        {users.map(u => (
                          <option key={u.id} value={u.id}>
                            {u.name} [{u.id}] {u.company ? `· ${u.company}` : ''}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                        Client Display Name *
                      </label>
                      <input
                        type="text"
                        name="clientName"
                        placeholder="e.g. Acme Corporation or Individual name"
                        value={formData.clientName}
                        onChange={handleChange}
                        required
                        className="block w-full border border-slate-200 px-4 py-2.5 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Billing Date</label>
                        <input
                          type="date"
                          name="date"
                          value={formData.date}
                          onChange={handleChange}
                          className="block w-full border border-slate-200 px-4 py-2.5 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Category</label>
                        <select
                          name="category"
                          value={formData.category}
                          onChange={handleChange}
                          className="block w-full border border-slate-200 px-4 py-2.5 rounded-xl text-xs outline-none bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                        >
                          <option>Software</option>
                          <option>Consulting</option>
                          <option>Design</option>
                          <option>Marketing</option>
                          <option>Equipment</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Payment Method</label>
                        <select
                          name="method"
                          value={formData.method}
                          onChange={handleChange}
                          className="block w-full border border-slate-200 px-4 py-2.5 rounded-xl text-xs outline-none bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                        >
                          <option>UPI</option>
                          <option>Bank Transfer</option>
                          <option>Credit Card</option>
                          <option>Cash</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Status</label>
                        <select
                          name="status"
                          value={formData.status}
                          onChange={handleChange}
                          className="block w-full border border-slate-200 px-4 py-2.5 rounded-xl text-xs outline-none bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                        >
                          <option>Succeeded</option>
                          <option>Pending</option>
                          <option>Failed</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Amount (INR)</label>
                        <input
                          type="number"
                          step="0.01"
                          name="amount"
                          placeholder="0.00"
                          value={formData.amount}
                          onChange={handleChange}
                          required
                          className="block w-full border border-slate-200 px-4 py-2.5 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Tax (INR)</label>
                        <input
                          type="number"
                          step="0.01"
                          name="tax"
                          placeholder="0.00"
                          value={formData.tax}
                          onChange={handleChange}
                          required
                          className="block w-full border border-slate-200 px-4 py-2.5 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Line Items Description</label>
                      <textarea
                        name="description"
                        rows={3}
                        placeholder="Describe services rendered, software licenses provided, etc."
                        value={formData.description}
                        onChange={handleChange}
                        className="block w-full border border-slate-200 px-4 py-2.5 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                      />
                    </div>

                    {/* Footer Actions */}
                    <div className="pt-6 border-t border-slate-100 flex gap-3">
                      <button
                        type="button"
                        onClick={() => setIsFormOpen(false)}
                        className="flex-1 py-3 text-center text-xs font-semibold text-slate-600 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors"
                      >
                        Discard
                      </button>
                      <button
                        type="submit"
                        className="flex-1 py-3 text-center text-xs font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
                      >
                        Commit Record
                      </button>
                    </div>

                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CREATE/REGISTER USER PROFILE DRAWER MODAL */}
      {isUserFormOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 overflow-hidden">
            {/* Overlay */}
            <div
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity"
              onClick={() => setIsUserFormOpen(false)}
            />

            <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
              <div className="pointer-events-auto w-screen max-w-md transform transition-transform duration-300 ease-in-out">
                <div className="flex h-full flex-col overflow-y-scroll bg-white shadow-2xl border-l border-slate-200">
                  
                  {/* Header */}
                  <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900">Register New User</h3>
                      <p className="text-[10px] text-slate-400 font-medium">Add client record to the relational database</p>
                    </div>
                    <button
                      onClick={() => setIsUserFormOpen(false)}
                      className="p-2 text-slate-400 hover:text-slate-600 rounded-lg"
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>

                  {/* Form Content */}
                  <form onSubmit={handleUserSubmit} className="flex-1 px-6 py-6 space-y-5">
                    
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">User ID / Code *</label>
                      <input
                        type="text"
                        name="id"
                        value={userFormData.id}
                        onChange={handleUserFormChange}
                        required
                        className="block w-full border border-slate-200 px-4 py-2.5 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                        placeholder="e.g. USR-001"
                      />
                      <span className="text-[9px] text-slate-400 mt-1 block">Alpha-numeric identifiers with hyphens/underscores only.</span>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Full Name *</label>
                      <input
                        type="text"
                        name="name"
                        placeholder="e.g. Alexander Pierce"
                        value={userFormData.name}
                        onChange={handleUserFormChange}
                        required
                        className="block w-full border border-slate-200 px-4 py-2.5 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Business / Company Name</label>
                      <input
                        type="text"
                        name="company"
                        placeholder="e.g. Stark Industries Inc."
                        value={userFormData.company}
                        onChange={handleUserFormChange}
                        className="block w-full border border-slate-200 px-4 py-2.5 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Email Address</label>
                      <input
                        type="email"
                        name="email"
                        placeholder="e.g. client@domain.com"
                        value={userFormData.email}
                        onChange={handleUserFormChange}
                        className="block w-full border border-slate-200 px-4 py-2.5 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                      />
                    </div>

                    {/* Footer Actions */}
                    <div className="pt-6 border-t border-slate-100 flex gap-3">
                      <button
                        type="button"
                        onClick={() => setIsUserFormOpen(false)}
                        className="flex-1 py-3 text-center text-xs font-semibold text-slate-600 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors"
                      >
                        Discard
                      </button>
                      <button
                        type="submit"
                        className="flex-1 py-3 text-center text-xs font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
                      >
                        Register Profile
                      </button>
                    </div>

                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DETAILED PRINTABLE INVOICE SHEET VIEW (MODAL) */}
      {viewingInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full border border-slate-100 overflow-hidden my-8">
            
            {/* Preview Toolbar */}
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between no-print">
              <span className="text-xs font-extrabold uppercase tracking-widest text-slate-400">Official Bill Invoice Document</span>
              <div className="flex gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-3.5 py-1.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-indigo-600 flex items-center gap-1.5 shadow-sm transition-colors"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                  </svg>
                  Print / PDF
                </button>
                <button
                  onClick={() => setViewingInvoice(null)}
                  className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-xs font-bold transition-colors"
                >
                  Close
                </button>
              </div>
            </div>

            {/* Structured Invoice Sheet Layout */}
            <div className="p-8 md:p-12 text-slate-800 printable-area">
              
              {/* Header Branding */}
              <div className="flex flex-col sm:flex-row justify-between items-start gap-6 border-b border-slate-100 pb-8">
                <div>
                  <h2 className="text-3xl font-black tracking-tight text-slate-950">INVOICE</h2>
                  <span className="text-indigo-600 font-extrabold tracking-widest text-[10px] block mt-1 uppercase">QuantInvoice Workspace Pvt Ltd</span>
                  <p className="text-slate-400 text-xs mt-3 leading-relaxed">
                    12th Floor, Tower B, Business Park District<br />
                    New Delhi, DL, 110001, IN
                  </p>
                </div>
                <div className="sm:text-right">
                  <span className="text-slate-400 text-xs block uppercase font-bold tracking-wider">Reference Code</span>
                  <span className="text-xl font-black text-slate-900 block mt-1">{viewingInvoice.id}</span>
                  <span className="inline-flex items-center gap-1.5 mt-2 px-2.5 py-1 rounded-full text-[10px] font-bold border bg-slate-100 text-slate-600">
                    {viewingInvoice.status}
                  </span>
                </div>
              </div>

              {/* Bill Details */}
              <div className="grid grid-cols-2 gap-6 py-8 border-b border-slate-100">
                <div>
                  <span className="text-[10px] uppercase font-extrabold tracking-widest text-indigo-600 block mb-2">Billed Client Target</span>
                  <span className="font-extrabold text-slate-900 block text-base">{viewingInvoice.clientName}</span>
                  {viewingInvoice.clientId && (
                    <span className="inline-block mt-1 text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded border border-indigo-100 font-black">
                      ID: {viewingInvoice.clientId}
                    </span>
                  )}
                  <p className="text-slate-400 text-xs block mt-1">Acme External Account Partner</p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] uppercase font-extrabold tracking-widest text-slate-400 block mb-2">Issue / Register Date</span>
                  <span className="font-bold text-slate-800 text-xs block">{viewingInvoice.date}</span>
                  <span className="text-[10px] uppercase font-extrabold tracking-widest text-slate-400 block mt-4 mb-2">Clearing Gateway</span>
                  <span className="font-bold text-slate-800 text-xs block">{viewingInvoice.method}</span>
                </div>
              </div>

              {/* Line Items Table */}
              <div className="py-8">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-400 text-[10px] tracking-wider uppercase font-bold">
                      <th className="pb-3 w-3/5">Item & Description</th>
                      <th className="pb-3 text-right">Tax Cost</th>
                      <th className="pb-3 text-right">Base Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="py-4">
                        <span className="font-bold text-slate-900 block text-xs">Services - Category {viewingInvoice.category}</span>
                        <span className="text-xs text-slate-500 mt-0.5 block leading-relaxed">
                          {viewingInvoice.description || "Description details omitted. Software design and support package."}
                        </span>
                      </td>
                      <td className="py-4 text-right text-slate-700 text-xs font-medium">
                        ₹{(parseFloat(viewingInvoice.tax || 0)).toFixed(2)}
                      </td>
                      <td className="py-4 text-right text-slate-900 text-xs font-bold">
                        ₹{(parseFloat(viewingInvoice.amount || 0)).toFixed(2)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Total Summary */}
              <div className="bg-slate-50 rounded-2xl p-6 flex flex-col items-end border border-slate-100">
                <div className="w-full sm:w-1/2 space-y-2">
                  <div className="flex justify-between text-xs font-semibold text-slate-500">
                    <span>Base Amount:</span>
                    <span>₹{(parseFloat(viewingInvoice.amount || 0)).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-xs font-semibold text-slate-500">
                    <span>Applicable Tax:</span>
                    <span>₹{(parseFloat(viewingInvoice.tax || 0)).toFixed(2)}</span>
                  </div>
                  <div className="border-t border-slate-200 pt-2 flex justify-between text-xs font-extrabold text-slate-900">
                    <span>Total Bill Cost:</span>
                    <span>₹{(parseFloat(viewingInvoice.amount || 0) + parseFloat(viewingInvoice.tax || 0)).toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Footer Stamp */}
              <div className="text-center mt-12 pt-6 border-t border-slate-100">
                <p className="text-slate-400 text-[10px] font-medium uppercase tracking-widest">
                  This is a computer-generated invoice and requires no physical signature.
                </p>
                <p className="text-[10px] text-slate-400 mt-1">
                  Thank you for your partnership with QuantInvoice Workspace.
                </p>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* PRINT-SPECIFIC CSS INLINE GUARD */}
      <style>{`
        @media print {
          body {
            background-color: white !important;
            color: black !important;
          }
          .no-print {
            display: none !important;
          }
          .printable-area {
            padding: 0 !important;
            border: none !important;
            box-shadow: none !important;
            background: transparent !important;
          }
          main, nav, button, select, input {
            display: none !important;
          }
          .fixed {
            position: absolute !important;
            inset: 0 !important;
            z-index: auto !important;
            background: transparent !important;
            backdrop-filter: none !important;
          }
        }
      `}</style>
    </div> </>
  );
}