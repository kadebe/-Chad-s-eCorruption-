import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useData } from "../contexts/DataContext";
import axios from "axios";
import {
  Home,
  RefreshCcw,
  ShoppingCart,
  BarChart2,
  Bell,
  LogOut,
  User,
  Search,
  Filter,
  Plus,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  FileText,
  CreditCard,
  Shield,
  Users,
  Calendar,
  DollarSign,
  Eye,
  Edit,
  Trash2,
  MoreHorizontal,
  Download,
  X,
  Settings  // Added the missing Settings import
} from "lucide-react";

const UserDashboard = () => {
  const navigate = useNavigate();
  const { transactions, procurements, loading, refreshData, createTransaction, createProcurement } = useData();
  
  // State management
  const [activeTab, setActiveTab] = useState("dashboard");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showAddTransactionModal, setShowAddTransactionModal] = useState(false);
  const [showAddProcurementModal, setShowAddProcurementModal] = useState(false);
  const [userStats, setUserStats] = useState({
    totalTransactions: 0,
    totalAmount: 0,
    totalProcurements: 0,
    activeProcurements: 0,
    flaggedTransactions: 0,
    complianceRate: 100
  });

  // Form states
  const [transactionForm, setTransactionForm] = useState({
    amount: '',
    department: '',
    payee: '',
    description: '',
    status: 'Pending',
  });

  const [procurementForm, setProcurementForm] = useState({
    title: '',
    department: '',
    start_date: '',
    end_date: '',
    budget: '',
    description: '',
  });

  const [error, setError] = useState('');

  // Get current user info
  const userId = parseInt(localStorage.getItem('userId') || '1');
  const userName = localStorage.getItem('userName') || 'User';
  const userEmail = localStorage.getItem('userEmail') || 'user@example.com';
  const userRole = localStorage.getItem('userRole') || 'user';

  // Calculate user-specific statistics
  useEffect(() => {
    if (transactions && procurements) {
      const userTransactions = transactions.filter(txn => txn.user_id === userId);
      const userProcurements = procurements.filter(proc => proc.user_id === userId);

      const totalTransactions = userTransactions.length;
      const totalAmount = userTransactions.reduce((sum, txn) => sum + (txn.transaction_amount || 0), 0);
      const totalProcurements = userProcurements.length;
      const activeProcurements = userProcurements.filter(proc => 
        proc.status && !["completed", "closed"].includes(proc.status.toLowerCase())
      ).length;
      const flaggedTransactions = userTransactions.filter(txn => txn.flagged).length;

      const complianceRate = totalTransactions > 0
        ? Math.round(((totalTransactions - flaggedTransactions) / totalTransactions) * 100)
        : 100;

      setUserStats({
        totalTransactions,
        totalAmount,
        totalProcurements,
        activeProcurements,
        flaggedTransactions,
        complianceRate
      });
    }
  }, [transactions, procurements, userId]);

  // Filter data based on active tab
  const filteredTransactions = transactions
    .filter(txn => txn.user_id === userId)
    .filter(txn => {
      const matchesSearch =
        txn.transaction_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (txn.transaction_description || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (txn.department || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (txn.payee || "").toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "flagged" && txn.flagged) ||
        (statusFilter !== "flagged" && (txn.status || "").toLowerCase() === statusFilter.toLowerCase());

      return matchesSearch && matchesStatus;
    });

  const filteredProcurements = procurements
    .filter(proc => proc.user_id === userId)
    .filter(proc => {
      const matchesSearch =
        proc.procurement_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        proc.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        proc.department?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === "all" ||
        (proc.status?.toLowerCase() === statusFilter.toLowerCase());

      return matchesSearch && matchesStatus;
    });

  // Recent items for dashboard
  const recentTransactions = filteredTransactions
    .sort((a, b) => new Date(b.transaction_date || b.created_at) - new Date(a.transaction_date || a.created_at))
    .slice(0, 5);

  const recentProcurements = filteredProcurements
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 5);

  // Handler functions
  const handleRefresh = () => {
    refreshData();
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    localStorage.removeItem("userName");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userRole");
    navigate("/");
  };

  const handleTransactionInputChange = (e) => {
    const { name, value } = e.target;
    setTransactionForm({ ...transactionForm, [name]: value });
  };

  const handleProcurementInputChange = (e) => {
    const { name, value } = e.target;
    setProcurementForm({ ...procurementForm, [name]: value });
  };

  const handleAddTransaction = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!transactionForm.amount || !transactionForm.department || !transactionForm.payee || !transactionForm.description) {
      setError('Please fill in all required fields');
      return;
    }

    try {
      const transactionData = {
        transaction_id: `TXN-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 10000)).padStart(3, '0')}`,
        transaction_amount: parseFloat(transactionForm.amount.replace(/[^0-9.]/g, '')),
        transaction_description: transactionForm.description,
        department: transactionForm.department,
        payee: transactionForm.payee,
        status: transactionForm.status,
        flagged: transactionForm.status === 'Flagged',
      };

      await createTransaction(transactionData);
      setShowAddTransactionModal(false);
      setTransactionForm({
        amount: '',
        department: '',
        payee: '',
        description: '',
        status: 'Pending',
      });
      refreshData();
    } catch (error) {
      setError(error.message || 'Failed to add transaction');
    }
  };

  const handleAddProcurement = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!procurementForm.title || !procurementForm.department || !procurementForm.start_date || 
        !procurementForm.end_date || !procurementForm.budget || !procurementForm.description) {
      setError('Please fill in all required fields');
      return;
    }

    try {
      const procurementData = {
        title: procurementForm.title,
        department: procurementForm.department,
        start_date: procurementForm.start_date ? new Date(procurementForm.start_date).toISOString() : null,
        end_date: procurementForm.end_date ? new Date(procurementForm.end_date).toISOString() : null,
        budget: parseFloat(procurementForm.budget.replace(/[^0-9.]/g, '')) || 0,
        description: procurementForm.description,
        status: 'open',
        progress: 0,
        risk_level: 'low',
      };

      await createProcurement(procurementData);
      setShowAddProcurementModal(false);
      setProcurementForm({
        title: '',
        department: '',
        start_date: '',
        end_date: '',
        budget: '',
        description: '',
      });
      refreshData();
    } catch (error) {
      setError(error.message || 'Failed to add procurement');
    }
  };

  // Utility functions
  const getStatusColor = (status, flagged = false) => {
    if (flagged) return "bg-red-100 text-red-800";
    if (!status) return "bg-gray-100 text-gray-800";
    
    switch (status.toLowerCase()) {
      case "completed": case "approved": case "closed":
        return "bg-green-100 text-green-800";
      case "pending": case "open":
        return "bg-blue-100 text-blue-800";
      case "in progress": case "tender": case "evaluation":
        return "bg-yellow-100 text-yellow-800";
      case "flagged": case "rejected":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getRiskColor = (riskLevel) => {
    if (!riskLevel) return "bg-gray-100 text-gray-800";
    
    switch (riskLevel.toLowerCase()) {
      case "low": return "bg-green-100 text-green-800";
      case "medium": return "bg-yellow-100 text-yellow-800";
      case "high": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
      });
    } catch (error) {
      return "-";
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'XOF',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatTimeline = (startDate, endDate) => {
    const start = formatDate(startDate);
    const end = formatDate(endDate);
    return start !== "-" && end !== "-" ? `${start} - ${end}` : "-";
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="fixed left-0 top-0 h-full w-64 bg-gradient-to-b from-blue-800 to-blue-900 text-white shadow-xl z-50">
        <div className="h-16 flex items-center justify-center border-b border-blue-700 px-4">
          <div className="flex items-center space-x-2">
            <Shield className="h-6 w-6 text-white" />
            <span className="text-lg font-bold text-white">e-Corruption</span>
          </div>
        </div>
        
        {/* User Info */}
        <div className="p-4 border-b border-blue-700">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-400 to-blue-600 flex items-center justify-center text-white font-semibold">
              {userName.split(' ').map(n => n[0]).join('').toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{userName}</p>
              <p className="text-xs text-blue-200 truncate">{userEmail}</p>
              <p className="text-xs text-blue-300 capitalize">{userRole}</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`flex items-center w-full px-3 py-2.5 text-sm rounded-lg transition-colors ${
              activeTab === "dashboard" 
                ? "bg-blue-700 text-white font-medium shadow-inner" 
                : "text-blue-100 hover:bg-blue-700 hover:text-white"
            }`}
          >
            <Home size={18} className="mr-3" />
            Dashboard
          </button>
          
          <button
            onClick={() => setActiveTab("transactions")}
            className={`flex items-center w-full px-3 py-2.5 text-sm rounded-lg transition-colors ${
              activeTab === "transactions" 
                ? "bg-blue-700 text-white font-medium shadow-inner" 
                : "text-blue-100 hover:bg-blue-700 hover:text-white"
            }`}
          >
            <CreditCard size={18} className="mr-3" />
            My Transactions
          </button>
          
          <button
            onClick={() => setActiveTab("procurements")}
            className={`flex items-center w-full px-3 py-2.5 text-sm rounded-lg transition-colors ${
              activeTab === "procurements" 
                ? "bg-blue-700 text-white font-medium shadow-inner" 
                : "text-blue-100 hover:bg-blue-700 hover:text-white"
            }`}
          >
            <ShoppingCart size={18} className="mr-3" />
            My Procurements
          </button>
          
          <button
            onClick={() => navigate("/notifications")}
            className="flex items-center w-full px-3 py-2.5 text-sm rounded-lg text-blue-100 hover:bg-blue-700 hover:text-white transition-colors"
          >
            <Bell size={18} className="mr-3" />
            Notifications
          </button>
          
          <button
            onClick={() => navigate("/transaction-report")}
            className="flex items-center w-full px-3 py-2.5 text-sm rounded-lg text-blue-100 hover:bg-blue-700 hover:text-white transition-colors"
          >
            <FileText size={18} className="mr-3" />
            Reports
          </button>
        </nav>

        <div className="p-4 border-t border-blue-700">
          <button
            onClick={handleLogout}
            className="flex items-center w-full px-3 py-2.5 text-sm rounded-lg text-blue-100 hover:bg-red-600 hover:text-white transition-colors"
          >
            <LogOut size={18} className="mr-3" />
            Logout
          </button>
          <div className="text-xs text-blue-300 text-center mt-2">
            © 2025 e-Corruption Platform
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 ml-64 flex flex-col min-h-screen">
        {/* Header */}
        <header className="sticky top-0 h-14 bg-white shadow-sm border-b border-gray-200 flex items-center justify-between px-6 z-40">
          <h1 className="text-xl font-semibold text-gray-800 capitalize">
            {activeTab === "dashboard" ? "My Dashboard" : 
             activeTab === "transactions" ? "My Transactions" :
             activeTab === "procurements" ? "My Procurements" : activeTab}
          </h1>
          <div className="flex items-center space-x-4">
            <button 
              onClick={handleRefresh}
              className="flex items-center space-x-1 text-gray-600 hover:text-blue-600 text-sm"
            >
              <RefreshCcw size={16} />
              <span>Refresh</span>
            </button>
            
            <button className="relative p-1 text-gray-500 hover:text-gray-700 transition-colors">
              <Bell size={20} />
              {userStats.flaggedTransactions > 0 && (
                <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                  {userStats.flaggedTransactions}
                </span>
              )}
            </button>
            
            <div className="flex items-center space-x-3">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-800">{userName}</p>
                <p className="text-xs text-gray-500 capitalize">{userRole}</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-blue-600 flex items-center justify-center text-white text-sm font-medium">
                {userName.split(' ').map(n => n[0]).join('').toUpperCase()}
              </div>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 p-6 overflow-y-auto bg-gray-50">
          {/* Dashboard Tab */}
          {activeTab === "dashboard" && (
            <div className="space-y-6">
              {/* Welcome Section */}
              <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900 mb-1">
                  Welcome back, {userName.split(' ')[0]}!
                </h1>
                <p className="text-gray-600 text-sm">
                  Here's your personal overview of transactions and procurement activities
                </p>
              </div>

              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 text-sm">
                <div className="bg-white rounded-lg shadow p-4 border border-gray-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-500 text-xs uppercase font-medium">My Transactions</p>
                      <p className="text-2xl font-bold text-gray-800">{userStats.totalTransactions}</p>
                    </div>
                    <div className="p-2 bg-blue-100 text-blue-600 rounded-full">
                      <CreditCard size={20} />
                    </div>
                  </div>
                  <div className="mt-2 flex items-center text-xs text-gray-500">
                    <TrendingUp size={12} className="mr-1 text-green-500" />
                    Total amount: {formatCurrency(userStats.totalAmount)}
                  </div>
                </div>

                <div className="bg-white rounded-lg shadow p-4 border border-gray-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-500 text-xs uppercase font-medium">My Procurements</p>
                      <p className="text-2xl font-bold text-gray-800">{userStats.totalProcurements}</p>
                    </div>
                    <div className="p-2 bg-green-100 text-green-600 rounded-full">
                      <ShoppingCart size={20} />
                    </div>
                  </div>
                  <div className="mt-2 flex items-center text-xs text-gray-500">
                    <TrendingUp size={12} className="mr-1 text-green-500" />
                    {userStats.activeProcurements} active
                  </div>
                </div>

                <div className="bg-white rounded-lg shadow p-4 border border-gray-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-500 text-xs uppercase font-medium">Items Flagged</p>
                      <p className="text-2xl font-bold text-gray-800">{userStats.flaggedTransactions}</p>
                    </div>
                    <div className="p-2 bg-red-100 text-red-600 rounded-full">
                      <AlertTriangle size={20} />
                    </div>
                  </div>
                  <div className="mt-2 flex items-center text-xs text-gray-500">
                    <TrendingUp size={12} className="mr-1 text-red-500" />
                    Requires your attention
                  </div>
                </div>

                <div className="bg-white rounded-lg shadow p-4 border border-gray-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-500 text-xs uppercase font-medium">My Compliance</p>
                      <p className="text-2xl font-bold text-gray-800">{userStats.complianceRate}%</p>
                    </div>
                    <div className="p-2 bg-purple-100 text-purple-600 rounded-full">
                      <Shield size={20} />
                    </div>
                  </div>
                  <div className="mt-2 flex items-center text-xs text-gray-500">
                    <TrendingUp size={12} className="mr-1 text-green-500" />
                    Policy adherence rate
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <button 
                  onClick={() => setShowAddTransactionModal(true)}
                  className="bg-white border border-gray-200 rounded-lg p-4 text-center hover:shadow-md transition-shadow group"
                >
                  <div className="bg-blue-100 text-blue-600 p-2 rounded-full w-10 h-10 mx-auto mb-2 flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                    <Plus size={20} />
                  </div>
                  <p className="text-sm font-medium">Add Transaction</p>
                  <p className="text-xs text-gray-500">Record new payment</p>
                </button>

                <button 
                  onClick={() => setShowAddProcurementModal(true)}
                  className="bg-white border border-gray-200 rounded-lg p-4 text-center hover:shadow-md transition-shadow group"
                >
                  <div className="bg-green-100 text-green-600 p-2 rounded-full w-10 h-10 mx-auto mb-2 flex items-center justify-center group-hover:bg-green-200 transition-colors">
                    <ShoppingCart size={20} />
                  </div>
                  <p className="text-sm font-medium">New Procurement</p>
                  <p className="text-xs text-gray-500">Start project</p>
                </button>

                <button 
                  onClick={() => setActiveTab("transactions")}
                  className="bg-white border border-gray-200 rounded-lg p-4 text-center hover:shadow-md transition-shadow group"
                >
                  <div className="bg-orange-100 text-orange-600 p-2 rounded-full w-10 h-10 mx-auto mb-2 flex items-center justify-center group-hover:bg-orange-200 transition-colors">
                    <FileText size={20} />
                  </div>
                  <p className="text-sm font-medium">View Transactions</p>
                  <p className="text-xs text-gray-500">My records</p>
                </button>

                <button 
                  onClick={() => setActiveTab("procurements")}
                  className="bg-white border border-gray-200 rounded-lg p-4 text-center hover:shadow-md transition-shadow group"
                >
                  <div className="bg-purple-100 text-purple-600 p-2 rounded-full w-10 h-10 mx-auto mb-2 flex items-center justify-center group-hover:bg-purple-200 transition-colors">
                    <BarChart2 size={20} />
                  </div>
                  <p className="text-sm font-medium">My Procurements</p>
                  <p className="text-xs text-gray-500">Manage my projects</p>
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Transactions */}
                <div className="bg-white rounded-lg shadow overflow-hidden">
                  <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                    <h2 className="text-lg font-semibold text-gray-800">Recent Transactions</h2>
                    <button 
                      onClick={() => setActiveTab("transactions")}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      View All →
                    </button>
                  </div>
                  
                  {recentTransactions.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">
                      <CreditCard size={48} className="mx-auto mb-4 text-gray-300" />
                      <p>No transactions found</p>
                      <button
                        onClick={() => setShowAddTransactionModal(true)}
                        className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm"
                      >
                        Add First Transaction
                      </button>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {recentTransactions.map((txn) => (
                            <tr key={txn.id} className="hover:bg-gray-50">
                              <td className="px-4 py-2 max-w-xs truncate" title={txn.transaction_description}>
                                {txn.transaction_description || "-"}
                              </td>
                              <td className="px-4 py-2 font-medium">
                                {formatCurrency(txn.transaction_amount || 0)}
                              </td>
                              <td className="px-4 py-2">
                                <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(txn.status, txn.flagged)}`}>
                                  {txn.flagged ? "Flagged" : (txn.status || "Pending")}
                                </span>
                              </td>
                              <td className="px-4 py-2">{formatDate(txn.transaction_date || txn.created_at)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Recent Procurements */}
                <div className="bg-white rounded-lg shadow overflow-hidden">
                  <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                    <h2 className="text-lg font-semibold text-gray-800">Recent Procurements</h2>
                    <button 
                      onClick={() => setActiveTab("procurements")}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      View All →
                    </button>
                  </div>
                  
                  {recentProcurements.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">
                      <ShoppingCart size={48} className="mx-auto mb-4 text-gray-300" />
                      <p>No procurements found</p>
                      <button
                        onClick={() => setShowAddProcurementModal(true)}
                        className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm"
                      >
                        Add First Procurement
                      </button>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Budget</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Risk</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {recentProcurements.map((proc) => (
                            <tr key={proc.id} className="hover:bg-gray-50">
                              <td className="px-4 py-2 max-w-xs truncate" title={proc.title}>
                                {proc.title || "-"}
                              </td>
                              <td className="px-4 py-2 font-medium">
                                {formatCurrency(proc.budget || 0)}
                              </td>
                              <td className="px-4 py-2">
                                <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(proc.status)}`}>
                                  {proc.status || "Unknown"}
                                </span>
                              </td>
                              <td className="px-4 py-2">
                                <span className={`px-2 py-1 rounded-full text-xs ${getRiskColor(proc.risk_level)}`}>
                                  {proc.risk_level || "Unknown"}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Transactions Tab */}
          {activeTab === "transactions" && (
            <div className="space-y-6">
              {/* Filters */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-4">
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div className="relative">
                    <Search size={16} className="absolute left-3 top-2.5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search transactions..."
                      className="pl-9 pr-3 py-2 border border-gray-200 rounded-lg w-full focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <select
                    className="border border-gray-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-sm"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="all">All Status</option>
                    <option value="completed">Completed</option>
                    <option value="pending">Pending</option>
                    <option value="flagged">Flagged</option>
                  </select>
                  <button className="border border-gray-200 rounded-lg px-3 py-2 text-gray-700 hover:bg-gray-50 flex items-center justify-center bg-white text-sm">
                    <Filter size={14} className="mr-2" />
                    More Filters
                  </button>
                  <button
                    onClick={() => setShowAddTransactionModal(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg font-medium flex items-center justify-center text-sm"
                  >
                    <Plus size={14} className="mr-2" />
                    Add Transaction
                  </button>
                </div>
              </div>

              {/* Transactions Table */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-4 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <h2 className="text-md font-semibold text-gray-900">
                    My Transactions ({filteredTransactions.length})
                  </h2>
                  <span className="text-xs text-gray-500">
                    Your transaction records
                  </span>
                </div>
                
                {filteredTransactions.length === 0 ? (
                  <div className="p-8 text-center text-gray-500">
                    <CreditCard size={32} className="mx-auto mb-3 text-gray-300" />
                    <p className="text-sm font-medium text-gray-900 mb-1">No transactions found</p>
                    <p className="text-xs mb-4">Try adjusting your search criteria</p>
                    <button
                      onClick={() => setShowAddTransactionModal(true)}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg text-sm"
                    >
                      Add First Transaction
                    </button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-3 py-2 text-left font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">ID</th>
                          <th className="px-3 py-2 text-left font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Date</th>
                          <th className="px-3 py-2 text-left font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Amount</th>
                          <th className="px-3 py-2 text-left font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Description</th>
                          <th className="px-3 py-2 text-left font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Dept</th>
                          <th className="px-3 py-2 text-left font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {filteredTransactions.map((txn, index) => (
                          <tr key={txn.id} className="hover:bg-gray-50 transition-colors duration-150">
                            <td className="px-3 py-2 font-medium text-gray-900 whitespace-nowrap">{txn.transaction_id || "-"}</td>
                            <td className="px-3 py-2 text-gray-600 whitespace-nowrap">
                              {txn.transaction_date ? new Date(txn.transaction_date).toLocaleDateString() : "-"}
                            </td>
                            <td className="px-3 py-2 font-bold text-blue-600 whitespace-nowrap">F {(txn.transaction_amount || 0).toLocaleString()}</td>
                            <td className="px-3 py-2 text-gray-600 max-w-[120px] truncate" title={txn.transaction_description}>
                              {txn.transaction_description || "-"}
                            </td>
                            <td className="px-3 py-2 text-gray-600 whitespace-nowrap">{txn.department || "-"}</td>
                            <td className="px-3 py-2 whitespace-nowrap">
                              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${
                                txn.flagged ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                              }`}>
                                {txn.flagged ? 'Flagged' : 'Normal'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Procurements Tab */}
          {activeTab === "procurements" && (
            <div className="space-y-6">
              {/* Title */}
              <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900 mb-1">
                  My Procurements
                </h1>
                <p className="text-gray-600 text-sm">
                  Manage your procurement processes and projects
                </p>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6 text-sm">
                <div className="bg-white rounded-md shadow p-4 border border-gray-200 flex items-center">
                  <div className="p-2 bg-blue-100 text-blue-600 rounded-full mr-3">
                    <ShoppingCart size={20} />
                  </div>
                  <div>
                    <p className="text-gray-500">My Procurements</p>
                    <p className="text-lg font-bold">{userStats.totalProcurements}</p>
                  </div>
                </div>

                <div className="bg-white rounded-md shadow p-4 border border-gray-200 flex items-center">
                  <div className="p-2 bg-green-100 text-green-600 rounded-full mr-3">
                    <BarChart2 size={20} />
                  </div>
                  <div>
                    <p className="text-gray-500">Total Value</p>
                    <p className="text-lg font-bold">F {userStats.totalAmount.toLocaleString()}</p>
                  </div>
                </div>

                <div className="bg-white rounded-md shadow p-4 border border-gray-200 flex items-center">
                  <div className="p-2 bg-yellow-100 text-yellow-600 rounded-full mr-3">
                    <Bell size={20} />
                  </div>
                  <div>
                    <p className="text-gray-500">Active Projects</p>
                    <p className="text-lg font-bold">{userStats.activeProcurements}</p>
                  </div>
                </div>

                <div className="bg-white rounded-md shadow p-4 border border-gray-200 flex items-center">
                  <div className="p-2 bg-purple-100 text-purple-600 rounded-full mr-3">
                    <Settings size={20} />
                  </div>
                  <div>
                    <p className="text-gray-500">Completion Rate</p>
                    <p className="text-lg font-bold">{userStats.complianceRate}%</p>
                  </div>
                </div>
              </div>

              {/* Filters */}
              <div className="flex flex-col sm:flex-row gap-3 mb-4 text-sm">
                <div className="relative w-full">
                  <Search
                    size={14}
                    className="absolute left-2.5 top-2.5 text-gray-400"
                  />
                  <input
                    type="text"
                    placeholder="Search..."
                    className="pl-8 pr-3 py-2 border border-gray-200 rounded-md w-full focus:ring-2 focus:ring-blue-500"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <select
                  className="border border-gray-200 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">All Status</option>
                  <option value="open">Open</option>
                  <option value="tender">Tender</option>
                  <option value="evaluation">Evaluation</option>
                  <option value="completed">Completed</option>
                </select>
                <button className="flex items-center border border-gray-200 rounded-md px-3 py-2 bg-white hover:bg-gray-50">
                  <Filter size={14} className="mr-1" /> Filters
                </button>
                <button
                  onClick={() => setShowAddProcurementModal(true)}
                  className="flex items-center bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-md"
                >
                  <Plus size={14} className="mr-1" /> New
                </button>
              </div>

              {/* Table */}
              <div className="bg-white rounded-md shadow overflow-hidden text-sm">
                {filteredProcurements.length === 0 ? (
                  <div className="p-8 text-center text-gray-500">
                    <ShoppingCart size={48} className="mx-auto mb-4 text-gray-300" />
                    <p>No procurements found</p>
                    <button
                      onClick={() => setShowAddProcurementModal(true)}
                      className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md"
                    >
                      Add First Procurement
                    </button>
                  </div>
                ) : (
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        {[
                          "ID",
                          "Title",
                          "Department",
                          "Budget",
                          "Status",
                          "Progress",
                          "Risk",
                          "Timeline",
                        ].map((h) => (
                          <th
                            key={h}
                            className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase"
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredProcurements.map((proc, i) => (
                        <tr
                          key={proc.id}
                          className={i % 2 ? "bg-gray-50" : "bg-white"}
                        >
                          <td className="px-4 py-2">{proc.procurement_id || "-"}</td>
                          <td className="px-4 py-2">{proc.title || "-"}</td>
                          <td className="px-4 py-2">{proc.department || "-"}</td>
                          <td className="px-4 py-2 font-bold text-blue-600">
                            F {proc.budget ? proc.budget.toLocaleString() : "0"}
                          </td>
                          <td className="px-4 py-2">
                            <span
                              className={`px-2 py-1 rounded-full text-xs ${getStatusColor(
                                proc.status
                              )}`}
                            >
                              {proc.status || "Unknown"}
                            </span>
                          </td>
                          <td className="px-4 py-2 flex items-center">
                            <div className="w-20 bg-gray-200 h-1.5 rounded-full">
                              <div
                                className="bg-blue-600 h-1.5 rounded-full"
                                style={{ width: `${proc.progress || 0}%` }}
                              ></div>
                            </div>
                            <span className="ml-2">{proc.progress || 0}%</span>
                          </td>
                          <td className="px-4 py-2">
                            <span
                              className={`px-2 py-1 rounded-full text-xs ${getRiskColor(
                                proc.risk_level
                              )}`}
                            >
                              {proc.risk_level || "Unknown"}
                            </span>
                          </td>
                          <td className="px-4 py-2">
                            {formatTimeline(proc.start_date, proc.end_date)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Add Transaction Modal */}
      {showAddTransactionModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800">Add New Transaction</h3>
              <button
                onClick={() => setShowAddTransactionModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleAddTransaction} className="p-6 space-y-4">
              {error && (
                <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm">
                  <i className="fas fa-exclamation-circle mr-2"></i>
                  {error}
                </div>
              )}
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Amount (CFA)
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                    F
                  </span>
                  <input
                    type="text"
                    name="amount"
                    placeholder="Enter amount (e.g., 1000)"
                    value={transactionForm.amount}
                    onChange={handleTransactionInputChange}
                    className="w-full pl-8 pr-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white shadow-sm"
                    required
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Department
                </label>
                <select
                  name="department"
                  value={transactionForm.department}
                  onChange={handleTransactionInputChange}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white shadow-sm"
                  required
                >
                  <option value="">Select Department</option>
                  <option value="Health Ministry">Health Ministry</option>
                  <option value="Infrastructure">Infrastructure</option>
                  <option value="Education">Education</option>
                  <option value="Administration">Administration</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Payee
                </label>
                <input
                  type="text"
                  name="payee"
                  placeholder="Enter payee name"
                  value={transactionForm.payee}
                  onChange={handleTransactionInputChange}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white shadow-sm"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Description
                </label>
                <textarea
                  name="description"
                  placeholder="Enter transaction description"
                  value={transactionForm.description}
                  onChange={handleTransactionInputChange}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white shadow-sm"
                  rows="4"
                  required
                ></textarea>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Status
                </label>
                <select
                  name="status"
                  value={transactionForm.status}
                  onChange={handleTransactionInputChange}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white shadow-sm"
                >
                  <option value="Pending">Pending</option>
                  <option value="Completed">Completed</option>
                  <option value="Flagged">Flagged</option>
                </select>
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowAddTransactionModal(false)}
                  className="px-4 py-2.5 border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-100 hover:border-gray-300 transition-all duration-200 bg-white shadow-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 font-medium shadow-md transition-all duration-200"
                >
                  Add Transaction
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Procurement Modal */}
      {showAddProcurementModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800">Add New Procurement</h3>
              <button
                onClick={() => setShowAddProcurementModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleAddProcurement} className="p-6 space-y-4">
              {error && (
                <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm">
                  <i className="fas fa-exclamation-circle mr-2"></i>
                  {error}
                </div>
              )}
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Procurement Title
                </label>
                <input
                  type="text"
                  name="title"
                  placeholder="Enter procurement title"
                  value={procurementForm.title}
                  onChange={handleProcurementInputChange}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white shadow-sm"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Department
                </label>
                <select
                  name="department"
                  value={procurementForm.department}
                  onChange={handleProcurementInputChange}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white shadow-sm"
                  required
                >
                  <option value="">Select Department</option>
                  <option value="Health Ministry">Health Ministry</option>
                  <option value="Infrastructure">Infrastructure</option>
                  <option value="Education">Education</option>
                  <option value="Administration">Administration</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Start Date
                </label>
                <input
                  type="date"
                  name="start_date"
                  value={procurementForm.start_date}
                  onChange={handleProcurementInputChange}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white shadow-sm"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  End Date
                </label>
                <input
                  type="date"
                  name="end_date"
                  value={procurementForm.end_date}
                  onChange={handleProcurementInputChange}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white shadow-sm"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Budget (CFA)
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                    F
                  </span>
                  <input
                    type="text"
                    name="budget"
                    placeholder="Enter budget (e.g., 1000000)"
                    value={procurementForm.budget}
                    onChange={handleProcurementInputChange}
                    className="w-full pl-8 pr-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white shadow-sm"
                    required
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Description
                </label>
                <textarea
                  name="description"
                  placeholder="Enter procurement description"
                  value={procurementForm.description}
                  onChange={handleProcurementInputChange}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white shadow-sm"
                  rows="4"
                  required
                ></textarea>
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowAddProcurementModal(false)}
                  className="px-4 py-2.5 border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-100 hover:border-gray-300 transition-all duration-200 bg-white shadow-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 font-medium shadow-md transition-all duration-200"
                >
                  Add Procurement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserDashboard;