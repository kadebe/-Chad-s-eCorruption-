import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import 
{
  Users,
  FileText,
  ShoppingCart,
  AlertTriangle,
  BarChart3,
  Settings,
  Shield,
  TrendingUp,
  TrendingDown,
  CheckCircle,
  XCircle,
  MoreHorizontal,
  Search,
  Filter,
  Download,
  Eye,
  Edit,
  Trash2,
  Plus,
  Bell,
  LogOut,
  Home,
  RefreshCcw,
  Calendar,
  DollarSign,
  Building,
  User,
  Mail,
  Phone,
  MapPin,
  Save,
  Upload,
  Database,
  Server,
  Cpu,
  HardDrive,
  Network,
  BarChart,
  PieChart,
  LineChart,
  Activity,
  X,
  UserPlus
} from "lucide-react";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalTransactions: 0,
    totalProcurements: 0,
    flaggedTransactions: 0,
    highRiskProcurements: 0,
    complianceRate: 0,
    activeUsers: 0
  });
    const handleLogout = () => {
    // Clear authentication data from localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
      navigate("/");
  };
  
  const [recentActivity, setRecentActivity] = useState([]);
  const [users, setUsers] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [procurements, setProcurements] = useState([]);
  const [analytics, setAnalytics] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [showFlaggedTransactions, setShowFlaggedTransactions] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [editingProcurement, setEditingProcurement] = useState(null);

  // New user form state
  const [newUser, setNewUser] = useState({
    email: "",
    password: "",
    first_name: "",
    last_name: "",
    organization: "",
    role: "user",
    is_active: true
  });

  // Get current admin info
  const adminName = localStorage.getItem('userName') || 'Admin';
  const adminEmail = localStorage.getItem('userEmail') || 'admin@system.com';

  // Fetch dashboard data
  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      // Fetch all required data in parallel
      const [
        usersRes,
        transactionsRes,
        procurementsRes,
        dashboardStatsRes,
        auditorStatsRes,
        analyticsRes
      ] = await Promise.all([
        axios.get('http://localhost:8000/users/', { headers }),
        axios.get('http://localhost:8000/transactions/', { headers }),
        axios.get('http://localhost:8000/procurements/', { headers }),
        axios.get('http://localhost:8000/dashboard-stats/', { headers }),
        axios.get('http://localhost:8000/auditor/stats/', { headers }),
        axios.get('http://localhost:8000/analytics/dashboard-stats', { headers })
      ]);

      const usersData = usersRes.data;
      const transactionsData = transactionsRes.data;
      const procurementsData = procurementsRes.data;
      const analyticsData = analyticsRes.data;

      // Calculate statistics
      const totalUsers = usersData.length;
      const activeUsers = usersData.filter(user => user.is_active).length;
      const totalTransactions = transactionsData.length;
      const totalProcurements = procurementsData.length;
      const flaggedTransactions = transactionsData.filter(txn => txn.flagged).length;
      const highRiskProcurements = procurementsData.filter(proc => proc.risk_level === 'high').length;
      
      const complianceRate = totalTransactions > 0 
        ? Math.round(((totalTransactions - flaggedTransactions) / totalTransactions) * 100)
        : 100;

      setStats({
        totalUsers,
        totalTransactions,
        totalProcurements,
        flaggedTransactions,
        highRiskProcurements,
        complianceRate,
        activeUsers
      });

      setUsers(usersData);
      setTransactions(transactionsData);
      setProcurements(procurementsData);
      setAnalytics(analyticsData);
      
      // Generate recent activity
      const activity = [
        ...transactionsData.slice(0, 5).map(txn => ({
          id: txn.id,
          type: 'transaction',
          title: `Transaction ${txn.transaction_id}`,
          description: txn.transaction_description || 'No description',
          amount: txn.transaction_amount,
          status: txn.flagged ? 'flagged' : 'completed',
          timestamp: txn.created_at,
          user: usersData.find(u => u.id === txn.user_id)?.email || 'Unknown'
        })),
        ...procurementsData.slice(0, 5).map(proc => ({
          id: proc.id,
          type: 'procurement',
          title: proc.title,
          description: `Budget: $${proc.budget}`,
          amount: proc.budget,
          status: proc.risk_level === 'high' ? 'high_risk' : 'active',
          timestamp: proc.created_at,
          user: usersData.find(u => u.id === proc.user_id)?.email || 'Unknown'
        }))
      ].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, 8);

      setRecentActivity(activity);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Handle user management actions
  const handleUserAction = async (userId, action, data = null) => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      switch (action) {
        case 'toggle_active':
          const user = users.find(u => u.id === userId);
          await axios.put(`http://localhost:8000/users/${userId}`, 
            { is_active: !user.is_active }, 
            { headers }
          );
          break;
        
        case 'update_role':
          await axios.put(`http://localhost:8000/users/${userId}`, 
            { role: data.role }, 
            { headers }
          );
          break;
        
        case 'delete':
          await axios.delete(`http://localhost:8000/users/${userId}`, { headers });
          break;
        
        default:
          break;
      }

      // Refresh data
      fetchDashboardData();
    } catch (error) {
      console.error('Error performing user action:', error);
      alert(`Error: ${error.response?.data?.detail || error.message}`);
    }
  };
  // Handle transaction actions
  const handleTransactionAction = async (transactionId, action, data = null) => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      switch (action) {
        case 'delete':
          await axios.delete(`http://localhost:8000/transactions/${transactionId}`, { headers });
          alert('Transaction deleted successfully!');
          break;
        
        case 'update':
          await axios.put(`http://localhost:8000/transactions/${transactionId}`, data, { headers });
          alert('Transaction updated successfully!');
          setEditingTransaction(null);
          break;
        
        case 'toggle_flag':
          const transaction = transactions.find(t => t.id === transactionId);
          await axios.put(`http://localhost:8000/transactions/${transactionId}`, 
            { flagged: !transaction.flagged }, 
            { headers }
          );
          alert(`Transaction ${!transaction.flagged ? 'flagged' : 'unflagged'} successfully!`);
          break;
        
        default:
          break;
      }

      // Refresh data
      fetchDashboardData();
    } catch (error) {
      console.error('Error performing transaction action:', error);
      alert(`Error: ${error.response?.data?.detail || error.message}`);
    }
  };

  // Handle procurement actions
  const handleProcurementAction = async (procurementId, action, data = null) => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      switch (action) {
        case 'delete':
          await axios.delete(`http://localhost:8000/procurements/${procurementId}`, { headers });
          alert('Procurement deleted successfully!');
          break;
        
        case 'update':
          await axios.put(`http://localhost:8000/procurements/${procurementId}`, data, { headers });
          alert('Procurement updated successfully!');
          setEditingProcurement(null);
          break;
        
        case 'update_risk':
          await axios.put(`http://localhost:8000/procurements/${procurementId}`, 
            { risk_level: data.risk_level }, 
            { headers }
          );
          alert('Risk level updated successfully!');
          break;
        
        default:
          break;
      }

      // Refresh data
      fetchDashboardData();
    } catch (error) {
      console.error('Error performing procurement action:', error);
      alert(`Error: ${error.response?.data?.detail || error.message}`);
    }
  };

  // Add new user
  const handleAddUser = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      // Create user data in the format expected by your backend
      const userData = {
        email: newUser.email,
        password: newUser.password,
        first_name: newUser.first_name,
        last_name: newUser.last_name,
        organization: newUser.organization,
        role: newUser.role,
        is_active: newUser.is_active
      };

      await axios.post('http://localhost:8000/register/', userData, { headers });
      
      // Reset form and close modal
      setNewUser({
        email: "",
        password: "",
        first_name: "",
        last_name: "",
        organization: "",
        role: "user",
        is_active: true
      });
      setShowAddUserModal(false);
      
      // Refresh data
      fetchDashboardData();
      alert('User created successfully!');
    } catch (error) {
      console.error('Error creating user:', error);
      alert(`Error creating user: ${error.response?.data?.detail || error.message}`);
    }
  };

  // Filter transactions based on search and filter
  const filteredTransactions = transactions.filter(transaction => {
    const matchesSearch = 
      transaction.transaction_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.payee?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.department?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = 
      filterStatus === 'all' || 
      (filterStatus === 'flagged' && transaction.flagged) ||
      (filterStatus === 'normal' && !transaction.flagged);
    
    return matchesSearch && matchesFilter;
  });

  // Get flagged transactions
  const flaggedTransactions = transactions.filter(transaction => transaction.flagged);

  // Filter procurements based on search and filter
  const filteredProcurements = procurements.filter(procurement => {
    const matchesSearch = 
      procurement.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      procurement.department?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      procurement.procurement_id?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = 
      filterStatus === 'all' || 
      procurement.risk_level === filterStatus ||
      procurement.status === filterStatus;
    
    return matchesSearch && matchesFilter;
  });

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(amount || 0);
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat('en-US').format(num || 0);
  };

  // Get status color
  const getStatusColor = (status) => {
    const colors = {
      flagged: 'bg-red-100 text-red-800',
      completed: 'bg-green-100 text-green-800',
      high_risk: 'bg-orange-100 text-orange-800',
      active: 'bg-blue-100 text-blue-800',
      pending: 'bg-yellow-100 text-yellow-800',
      open: 'bg-blue-100 text-blue-800',
      closed: 'bg-gray-100 text-gray-800',
      in_progress: 'bg-yellow-100 text-yellow-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  // Get role color
  const getRoleColor = (role) => {
    const colors = {
      admin: 'bg-purple-100 text-purple-800',
      ministry: 'bg-blue-100 text-blue-800',
      controller: 'bg-green-100 text-green-800',
      user: 'bg-gray-100 text-gray-800'
    };
    return colors[role] || 'bg-gray-100 text-gray-800';
  };

  // Get risk color
  const getRiskColor = (risk) => {
    const colors = {
      low: 'bg-green-100 text-green-800',
      medium: 'bg-yellow-100 text-yellow-800',
      high: 'bg-red-100 text-red-800'
    };
    return colors[risk] || 'bg-gray-100 text-gray-800';
  };

  // System settings state
  const [systemSettings, setSystemSettings] = useState({
    siteName: 'e-Corruption Platform',
    maintenanceMode: false,
    maxFileSize: 10,
    sessionTimeout: 30,
    emailNotifications: true,
    auditLogRetention: 365
  });

  const handleSettingChange = (key, value) => {
    setSystemSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const saveSettings = async () => {
    // In a real app, this would make an API call to save settings
    console.log('Saving settings:', systemSettings);
    alert('Settings saved successfully!');
  };

  // Analytics data for charts (mock data)
  const analyticsData = {
    monthlyTrends: [
      { month: 'Jan', transactions: 45, procurements: 12 },
      { month: 'Feb', transactions: 52, procurements: 15 },
      { month: 'Mar', transactions: 48, procurements: 18 },
      { month: 'Apr', transactions: 65, procurements: 22 },
      { month: 'May', transactions: 58, procurements: 19 },
      { month: 'Jun', transactions: 72, procurements: 25 }
    ],
    departmentStats: [
      { department: 'Finance', transactions: 120, amount: 450000 },
      { department: 'Procurement', transactions: 85, amount: 320000 },
      { department: 'Operations', transactions: 65, amount: 280000 },
      { department: 'HR', transactions: 45, amount: 120000 },
      { department: 'IT', transactions: 35, amount: 180000 }
    ],
    riskDistribution: [
      { level: 'Low', count: 45, percentage: 60 },
      { level: 'Medium', count: 22, percentage: 29 },
      { level: 'High', count: 8, percentage: 11 }
    ]
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-50 items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="fixed left-0 top-0 h-full w-64 bg-gradient-to-b from-purple-800 to-purple-900 text-white shadow-xl z-50">
        <div className="h-16 flex items-center justify-center border-b border-purple-700 px-4">
          <div className="flex items-center space-x-2">
            <Shield className="h-6 w-6 text-white" />
            <span className="text-lg font-bold text-white">Admin Portal</span>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <button
            onClick={() => setActiveTab("overview")}
            className={`flex items-center w-full px-3 py-2.5 text-sm rounded-lg transition-colors ${
              activeTab === "overview" 
                ? "bg-purple-700 text-white font-medium shadow-inner" 
                : "text-purple-100 hover:bg-purple-700 hover:text-white"
            }`}
          >
            <Home size={18} className="mr-3" />
            Overview
          </button>
          
          <button
            onClick={() => setActiveTab("users")}
            className={`flex items-center w-full px-3 py-2.5 text-sm rounded-lg transition-colors ${
              activeTab === "users" 
                ? "bg-purple-700 text-white font-medium shadow-inner" 
                : "text-purple-100 hover:bg-purple-700 hover:text-white"
            }`}
          >
            <Users size={18} className="mr-3" />
            User Management
          </button>
          
          <button
            onClick={() => setActiveTab("transactions")}
            className={`flex items-center w-full px-3 py-2.5 text-sm rounded-lg transition-colors ${
              activeTab === "transactions" 
                ? "bg-purple-700 text-white font-medium shadow-inner" 
                : "text-purple-100 hover:bg-purple-700 hover:text-white"
            }`}
          >
            <RefreshCcw size={18} className="mr-3" />
            Transactions
          </button>
          
          <button
            onClick={() => setActiveTab("procurements")}
            className={`flex items-center w-full px-3 py-2.5 text-sm rounded-lg transition-colors ${
              activeTab === "procurements" 
                ? "bg-purple-700 text-white font-medium shadow-inner" 
                : "text-purple-100 hover:bg-purple-700 hover:text-white"
            }`}
          >
            <ShoppingCart size={18} className="mr-3" />
            Procurements
          </button>
          
          <button
            onClick={() => setActiveTab("analytics")}
            className={`flex items-center w-full px-3 py-2.5 text-sm rounded-lg transition-colors ${
              activeTab === "analytics" 
                ? "bg-purple-700 text-white font-medium shadow-inner" 
                : "text-purple-100 hover:bg-purple-700 hover:text-white"
            }`}
          >
            <BarChart3 size={18} className="mr-3" />
            Analytics
          </button>
          
          <button
            onClick={() => setActiveTab("settings")}
            className="flex items-center w-full px-3 py-2.5 text-sm rounded-lg text-purple-100 hover:bg-purple-700 hover:text-white transition-colors"
          >
            <Settings size={18} className="mr-3" />
            System Settings
          </button>
        </nav>
      
<button
  onClick={() => navigate("/profile")}
  className="flex items-center w-full px-3 py-2.5 text-sm rounded-lg text-blue-100 hover:bg-blue-700 hover:text-white transition-colors"
>
  <User size={18} className="mr-3" />
  My Profile
</button>
   <button
            onClick={handleLogout}
            className="flex items-center w-full px-3 py-2.5 text-sm rounded-lg text-purple-100 hover:bg-red-600 hover:text-white transition-colors"
          >
            <LogOut size={18} className="mr-3" />
            Logout
          </button>
        <div className="p-4 border-t border-purple-700">
          <div className="text-xs text-purple-300 text-center">
            Admin System v1.0
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 ml-64 flex flex-col min-h-screen">
        {/* Header */}
        <header className="sticky top-0 h-14 bg-white shadow-sm border-b border-gray-200 flex items-center justify-between px-6 z-40">
          <h1 className="text-xl font-semibold text-gray-800 capitalize">
            {activeTab === "overview" ? "Admin Overview" : activeTab}
          </h1>
          <div className="flex items-center space-x-4">
            <button className="relative p-1 text-gray-500 hover:text-gray-700 transition-colors">
              <Bell size={20} />
              {stats.flaggedTransactions > 0 && (
                <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                  {stats.flaggedTransactions}
                </span>
              )}
            </button>
            
            <div className="flex items-center space-x-3">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-800">{adminName}</p>
                <p className="text-xs text-gray-500">Administrator</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-purple-500 to-purple-600 flex items-center justify-center text-white text-sm font-medium">
                {adminName.split(' ').map(n => n[0]).join('').toUpperCase()}
              </div>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 p-6 overflow-y-auto bg-gray-50">
          {/* Overview Tab */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-500 text-sm font-medium">Total Users</p>
                      <p className="text-3xl font-bold text-gray-800 mt-2">
                        {formatNumber(stats.totalUsers)}
                      </p>
                      <div className="flex items-center mt-2">
                        <TrendingUp size={16} className="text-green-500 mr-1" />
                        <span className="text-sm text-green-600">
                          {stats.activeUsers} active
                        </span>
                      </div>
                    </div>
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <Users size={24} className="text-blue-600" />
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-500 text-sm font-medium">Transactions</p>
                      <p className="text-3xl font-bold text-gray-800 mt-2">
                        {formatNumber(stats.totalTransactions)}
                      </p>
                      <div className="flex items-center mt-2">
                        <AlertTriangle size={16} className="text-red-500 mr-1" />
                        <span className="text-sm text-red-600">
                          {stats.flaggedTransactions} flagged
                        </span>
                      </div>
                    </div>
                    <div className="p-3 bg-green-50 rounded-lg">
                      <FileText size={24} className="text-green-600" />
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-500 text-sm font-medium">Procurements</p>
                      <p className="text-3xl font-bold text-gray-800 mt-2">
                        {formatNumber(stats.totalProcurements)}
                      </p>
                      <div className="flex items-center mt-2">
                        <AlertTriangle size={16} className="text-orange-500 mr-1" />
                        <span className="text-sm text-orange-600">
                          {stats.highRiskProcurements} high risk
                        </span>
                      </div>
                    </div>
                    <div className="p-3 bg-orange-50 rounded-lg">
                      <ShoppingCart size={24} className="text-orange-600" />
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-500 text-sm font-medium">Compliance Rate</p>
                      <p className="text-3xl font-bold text-gray-800 mt-2">
                        {stats.complianceRate}%
                      </p>
                      <div className="flex items-center mt-2">
                        <CheckCircle size={16} className="text-green-500 mr-1" />
                        <span className="text-sm text-green-600">
                          System healthy
                        </span>
                      </div>
                    </div>
                    <div className="p-3 bg-purple-50 rounded-lg">
                      <Shield size={24} className="text-purple-600" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Activity and Quick Actions */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Recent Activity */}
                <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-200">
                    <h2 className="text-lg font-semibold text-gray-800">Recent Activity</h2>
                  </div>
                  <div className="divide-y divide-gray-200">
                    {recentActivity.map((activity, index) => (
                      <div key={index} className="p-4 hover:bg-gray-50 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className={`p-2 rounded-lg ${
                              activity.type === 'transaction' ? 'bg-blue-50' : 'bg-orange-50'
                            }`}>
                              {activity.type === 'transaction' ? 
                                <FileText size={16} className="text-blue-600" /> : 
                                <ShoppingCart size={16} className="text-orange-600" />
                              }
                            </div>
                            <div>
                              <p className="font-medium text-gray-800">{activity.title}</p>
                              <p className="text-sm text-gray-500">{activity.description}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(activity.status)}`}>
                              {activity.status.replace('_', ' ')}
                            </span>
                            <p className="text-sm text-gray-500 mt-1">
                              {new Date(activity.timestamp).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h2 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h2>
                  <div className="space-y-3">
                    <button
                      onClick={() => setActiveTab("users")}
                      className="w-full flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center">
                        <Users size={18} className="text-gray-600 mr-3" />
                        <span className="text-gray-700">Manage Users</span>
                      </div>
                      <Plus size={16} className="text-gray-400" />
                    </button>
                    
                    <button
                      onClick={() => setShowFlaggedTransactions(true)}
                      className="w-full flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center">
                        <AlertTriangle size={18} className="text-orange-600 mr-3" />
                        <span className="text-gray-700">View Flagged Items</span>
                      </div>
                      <Eye size={16} className="text-gray-400" />
                    </button>
                    
                    <button
                      onClick={() => setActiveTab("analytics")}
                      className="w-full flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center">
                        <BarChart3 size={18} className="text-purple-600 mr-3" />
                        <span className="text-gray-700">System Analytics</span>
                      </div>
                      <TrendingUp size={16} className="text-gray-400" />
                    </button>
                    
                    <button
                      onClick={fetchDashboardData}
                      className="w-full flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center">
                        <RefreshCcw size={18} className="text-blue-600 mr-3" />
                        <span className="text-gray-700">Refresh Data</span>
                      </div>
                      <Download size={16} className="text-gray-400" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* User Management Tab */}
          {activeTab === "users" && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                <h2 className="text-lg font-semibold text-gray-800">User Management</h2>
                <div className="flex space-x-3">
                  <div className="relative">
                    <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search users..."
                      className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <button 
                    onClick={() => setShowAddUserModal(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center"
                  >
                    <UserPlus size={18} className="mr-2" />
                    Add User
                  </button>
                </div>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Organization</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Joined</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {users.map((user) => (
                      <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4">
                          <div>
                            <p className="font-medium text-gray-900">{user.full_name || user.email}</p>
                            <p className="text-gray-500 text-sm">{user.email}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRoleColor(user.role)}`}>
                            {user.role}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-gray-700">{user.organization || '-'}</td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            user.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                          }`}>
                            {user.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-gray-500">
                          {new Date(user.created_at).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => handleUserAction(user.id, 'toggle_active')}
                              className={`p-1 rounded ${
                                user.is_active 
                                  ? 'text-red-600 hover:bg-red-50' 
                                  : 'text-green-600 hover:bg-green-50'
                              }`}
                              title={user.is_active ? 'Deactivate' : 'Activate'}
                            >
                              {user.is_active ? <XCircle size={16} /> : <CheckCircle size={16} />}
                            </button>
                            <button
                              className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                              title="Edit"
                            >
                              <Edit size={16} />
                            </button>
                            <button
                              onClick={() => handleUserAction(user.id, 'delete')}
                              className="p-1 text-red-600 hover:bg-red-50 rounded"
                              title="Delete"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

       {/* Transactions Tab */}
          {activeTab === "transactions" && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                  <h2 className="text-lg font-semibold text-gray-800">All Transactions</h2>
                  <div className="flex space-x-3">
                    <div className="relative">
                      <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search transactions..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <select
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                      className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="all">All Status</option>
                      <option value="flagged">Flagged</option>
                      <option value="normal">Normal</option>
                    </select>
                  </div>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payee</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {filteredTransactions.map((transaction) => (
                        <tr key={transaction.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 font-mono text-sm text-gray-900">
                            {transaction.transaction_id}
                          </td>
                          <td className="px-6 py-4 text-gray-700">
                            {new Date(transaction.transaction_date).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 font-bold text-blue-600">
                            {formatCurrency(transaction.transaction_amount)}
                          </td>
                          <td className="px-6 py-4 text-gray-700">{transaction.payee || '-'}</td>
                          <td className="px-6 py-4 text-gray-700">{transaction.department || '-'}</td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              transaction.flagged ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                            }`}>
                              {transaction.flagged ? 'Flagged' : 'Normal'}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center space-x-2">
                              <button 
                                className="p-1 text-blue-600 hover:bg-blue-50 rounded" 
                                title="View"
                                onClick={() => setEditingTransaction(transaction)}
                              >
                                <Eye size={16} />
                              </button>
                              <button 
                                className="p-1 text-green-600 hover:bg-green-50 rounded" 
                                title={transaction.flagged ? 'Unflag' : 'Flag'}
                                onClick={() => handleTransactionAction(transaction.id, 'toggle_flag')}
                              >
                                {transaction.flagged ? <CheckCircle size={16} /> : <AlertTriangle size={16} />}
                              </button>
                              <button 
                                className="p-1 text-red-600 hover:bg-red-50 rounded" 
                                title="Delete"
                                onClick={() => {
                                  if (window.confirm('Are you sure you want to delete this transaction?')) {
                                    handleTransactionAction(transaction.id, 'delete');
                                  }
                                }}
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                
                <div className="px-6 py-4 border-t border-gray-200 flex justify-between items-center">
                  <p className="text-sm text-gray-600">
                    Showing {filteredTransactions.length} of {transactions.length} transactions
                  </p>
                  <button className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center">
                    <Download size={16} className="mr-1" />
                    Export CSV
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Procurements Tab */}
          {activeTab === "procurements" && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                  <h2 className="text-lg font-semibold text-gray-800">All Procurements</h2>
                  <div className="flex space-x-3">
                    <div className="relative">
                      <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search procurements..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <select
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                      className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="all">All Status</option>
                      <option value="open">Open</option>
                      <option value="in_progress">In Progress</option>
                      <option value="closed">Closed</option>
                      <option value="high">High Risk</option>
                      <option value="medium">Medium Risk</option>
                      <option value="low">Low Risk</option>
                    </select>
                    <button 
                      onClick={() => navigate("/auditor-dashboard")}
                      className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center"
                    >
                      <AlertTriangle size={18} className="mr-2" />
                      High Risk ({stats.highRiskProcurements})
                    </button>
                  </div>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Budget</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Risk</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Progress</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {filteredProcurements.map((procurement) => (
                        <tr key={procurement.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 font-mono text-sm text-gray-900">
                            {procurement.procurement_id}
                          </td>
                          <td className="px-6 py-4">
                            <div>
                              <p className="font-medium text-gray-900">{procurement.title}</p>
                              <p className="text-gray-500 text-sm truncate max-w-xs">
                                {procurement.description}
                              </p>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-gray-700">{procurement.department || '-'}</td>
                          <td className="px-6 py-4 font-bold text-green-600">
                            {formatCurrency(procurement.budget)}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(procurement.status)}`}>
                              {procurement.status}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRiskColor(procurement.risk_level)}`}>
                              {procurement.risk_level}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center space-x-2">
                              <div className="w-16 bg-gray-200 rounded-full h-2">
                                <div 
                                  className="bg-blue-600 h-2 rounded-full" 
                                  style={{ width: `${procurement.progress}%` }}
                                ></div>
                              </div>
                              <span className="text-xs text-gray-600">{procurement.progress}%</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center space-x-2">
                              <button 
                                className="p-1 text-blue-600 hover:bg-blue-50 rounded" 
                                title="View"
                                onClick={() => setEditingProcurement(procurement)}
                              >
                                <Eye size={16} />
                              </button>
                              <button 
                                className="p-1 text-green-600 hover:bg-green-50 rounded" 
                                title="Edit"
                                onClick={() => setEditingProcurement(procurement)}
                              >
                                <Edit size={16} />
                              </button>
                              <button 
                                className="p-1 text-red-600 hover:bg-red-50 rounded" 
                                title="Delete"
                                onClick={() => {
                                  if (window.confirm('Are you sure you want to delete this procurement?')) {
                                    handleProcurementAction(procurement.id, 'delete');
                                  }
                                }}
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Analytics Tab */}
          {activeTab === "analytics" && (
            <div className="space-y-6">
              {/* Key Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-500 text-sm font-medium">Total Volume</p>
                      <p className="text-2xl font-bold text-gray-800 mt-2">
                        {formatCurrency(analytics.total_transaction_amount || 0)}
                      </p>
                    </div>
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <DollarSign size={20} className="text-blue-600" />
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-500 text-sm font-medium">Avg. Transaction</p>
                      <p className="text-2xl font-bold text-gray-800 mt-2">
                        {formatCurrency(analytics.avg_transaction_amount || 0)}
                      </p>
                    </div>
                    <div className="p-3 bg-green-50 rounded-lg">
                      <BarChart size={20} className="text-green-600" />
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-500 text-sm font-medium">Flagged Rate</p>
                      <p className="text-2xl font-bold text-gray-800 mt-2">
                        {Math.round((stats.flaggedTransactions / stats.totalTransactions) * 100) || 0}%
                      </p>
                    </div>
                    <div className="p-3 bg-red-50 rounded-lg">
                      <AlertTriangle size={20} className="text-red-600" />
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-500 text-sm font-medium">Active Projects</p>
                      <p className="text-2xl font-bold text-gray-800 mt-2">
                        {procurements.filter(p => p.status === 'open' || p.status === 'in_progress').length}
                      </p>
                    </div>
                    <div className="p-3 bg-purple-50 rounded-lg">
                      <Activity size={20} className="text-purple-600" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Charts and Detailed Analytics */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Monthly Trends */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Monthly Trends</h3>
                  <div className="space-y-4">
                    {analyticsData.monthlyTrends.map((month, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">{month.month}</span>
                        <div className="flex items-center space-x-4">
                          <div className="flex items-center">
                            <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
                            <span className="text-sm text-gray-600">{month.transactions} transactions</span>
                          </div>
                          <div className="flex items-center">
                            <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                            <span className="text-sm text-gray-600">{month.procurements} procurements</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Department Performance */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Department Performance</h3>
                  <div className="space-y-3">
                    {analyticsData.departmentStats.map((dept, index) => (
                      <div key={index}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-600">{dept.department}</span>
                          <span className="text-gray-900 font-medium">{dept.transactions} transactions</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full" 
                            style={{ width: `${(dept.transactions / 120) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Risk Distribution */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Risk Distribution</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {analyticsData.riskDistribution.map((risk, index) => (
                    <div key={index} className="text-center p-4 border border-gray-200 rounded-lg">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-2 ${
                        risk.level === 'High' ? 'bg-red-100' : 
                        risk.level === 'Medium' ? 'bg-yellow-100' : 'bg-green-100'
                      }`}>
                        <span className={`text-lg font-bold ${
                          risk.level === 'High' ? 'text-red-600' : 
                          risk.level === 'Medium' ? 'text-yellow-600' : 'text-green-600'
                        }`}>
                          {risk.percentage}%
                        </span>
                      </div>
                      <p className="font-medium text-gray-800">{risk.level} Risk</p>
                      <p className="text-sm text-gray-600">{risk.count} items</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* System Settings Tab */}
          {activeTab === "settings" && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-800 mb-6">System Settings</h2>
                
                {/* General Settings */}
                <div className="space-y-6">
                  <div>
                    <h3 className="text-md font-medium text-gray-800 mb-4">General Settings</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Site Name
                        </label>
                        <input
                          type="text"
                          value={systemSettings.siteName}
                          onChange={(e) => handleSettingChange('siteName', e.target.value)}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Session Timeout (minutes)
                        </label>
                        <input
                          type="number"
                          value={systemSettings.sessionTimeout}
                          onChange={(e) => handleSettingChange('sessionTimeout', parseInt(e.target.value))}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Security Settings */}
                  <div>
                    <h3 className="text-md font-medium text-gray-800 mb-4">Security Settings</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-700">Maintenance Mode</p>
                          <p className="text-sm text-gray-500">Put the system in maintenance mode</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={systemSettings.maintenanceMode}
                            onChange={(e) => handleSettingChange('maintenanceMode', e.target.checked)}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-700">Email Notifications</p>
                          <p className="text-sm text-gray-500">Send email alerts for flagged transactions</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={systemSettings.emailNotifications}
                            onChange={(e) => handleSettingChange('emailNotifications', e.target.checked)}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* File Upload Settings */}
                  <div>
                    <h3 className="text-md font-medium text-gray-800 mb-4">File Upload Settings</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Maximum File Size (MB)
                        </label>
                        <input
                          type="number"
                          value={systemSettings.maxFileSize}
                          onChange={(e) => handleSettingChange('maxFileSize', parseInt(e.target.value))}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Audit Log Retention (days)
                        </label>
                        <input
                          type="number"
                          value={systemSettings.auditLogRetention}
                          onChange={(e) => handleSettingChange('auditLogRetention', parseInt(e.target.value))}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                    </div>
                  </div>

                  {/* System Information */}
                  <div>
                    <h3 className="text-md font-medium text-gray-800 mb-4">System Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="p-4 border border-gray-200 rounded-lg text-center">
                        <Cpu size={24} className="mx-auto mb-2 text-blue-600" />
                        <p className="text-sm text-gray-600">CPU Usage</p>
                        <p className="text-lg font-semibold text-gray-800">24%</p>
                      </div>
                      <div className="p-4 border border-gray-200 rounded-lg text-center">
                        <Server size={24} className="mx-auto mb-2 text-green-600" />
                        <p className="text-sm text-gray-600">Memory</p>
                        <p className="text-lg font-semibold text-gray-800">1.2GB / 4GB</p>
                      </div>
                      <div className="p-4 border border-gray-200 rounded-lg text-center">
                        <HardDrive size={24} className="mx-auto mb-2 text-orange-600" />
                        <p className="text-sm text-gray-600">Storage</p>
                        <p className="text-lg font-semibold text-gray-800">45%</p>
                      </div>
                      <div className="p-4 border border-gray-200 rounded-lg text-center">
                        <Network size={24} className="mx-auto mb-2 text-purple-600" />
                        <p className="text-sm text-gray-600">Uptime</p>
                        <p className="text-lg font-semibold text-gray-800">99.8%</p>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
                    <button
                      onClick={() => {
                        setSystemSettings({
                          siteName: 'e-Corruption Platform',
                          maintenanceMode: false,
                          maxFileSize: 10,
                          sessionTimeout: 30,
                          emailNotifications: true,
                          auditLogRetention: 365
                        });
                      }}
                      className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      Reset to Defaults
                    </button>
                    <button
                      onClick={saveSettings}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center"
                    >
                      <Save size={18} className="mr-2" />
                      Save Settings
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Add User Modal */}
      {showAddUserModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800">Add New User</h3>
              <button
                onClick={() => setShowAddUserModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleAddUser} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={newUser.email}
                  onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="user@example.com"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Password *
                </label>
                <input
                  type="password"
                  required
                  value={newUser.password}
                  onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter password"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    First Name
                  </label>
                  <input
                    type="text"
                    value={newUser.first_name}
                    onChange={(e) => setNewUser({...newUser, first_name: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="First name"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Last Name
                  </label>
                  <input
                    type="text"
                    value={newUser.last_name}
                    onChange={(e) => setNewUser({...newUser, last_name: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Last name"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Organization
                </label>
                <input
                  type="text"
                  value={newUser.organization}
                  onChange={(e) => setNewUser({...newUser, organization: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Organization name"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Role
                </label>
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({...newUser, role: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="user">User</option>
                  <option value="ministry">Ministry</option>
                  <option value="controller">Controller</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              
              <div className="flex items-center justify-between pt-4">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={newUser.is_active}
                    onChange={(e) => setNewUser({...newUser, is_active: e.target.checked})}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Active User</span>
                </label>
              </div>
              
              <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setShowAddUserModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center"
                >
                  <UserPlus size={18} className="mr-2" />
                  Create User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

       {/* Edit Transaction Modal */}
      {editingTransaction && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800">Edit Transaction</h3>
              <button
                onClick={() => setEditingTransaction(null)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target);
              const updatedData = {
                transaction_amount: parseFloat(formData.get('amount')),
                payee: formData.get('payee'),
                department: formData.get('department'),
                transaction_description: formData.get('description'),
                flagged: formData.get('flagged') === 'on'
              };
              handleTransactionAction(editingTransaction.id, 'update', updatedData);
            }} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Transaction ID
                  </label>
                  <input
                    type="text"
                    value={editingTransaction.transaction_id}
                    disabled
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-gray-100 text-gray-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Amount
                  </label>
                  <input
                    type="number"
                    name="amount"
                    defaultValue={editingTransaction.transaction_amount}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Payee
                  </label>
                  <input
                    type="text"
                    name="payee"
                    defaultValue={editingTransaction.payee}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Department
                  </label>
                  <input
                    type="text"
                    name="department"
                    defaultValue={editingTransaction.department}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  name="description"
                  defaultValue={editingTransaction.transaction_description}
                  rows="3"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <div className="flex items-center justify-between">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    name="flagged"
                    defaultChecked={editingTransaction.flagged}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Flag as suspicious</span>
                </label>
              </div>
              
              <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setEditingTransaction(null)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Update Transaction
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Procurement Modal */}
      {editingProcurement && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800">Edit Procurement</h3>
              <button
                onClick={() => setEditingProcurement(null)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target);
              const updatedData = {
                title: formData.get('title'),
                description: formData.get('description'),
                department: formData.get('department'),
                budget: parseFloat(formData.get('budget')),
                status: formData.get('status'),
                risk_level: formData.get('risk_level'),
                progress: parseInt(formData.get('progress'))
              };
              handleProcurementAction(editingProcurement.id, 'update', updatedData);
            }} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Procurement ID
                </label>
                <input
                  type="text"
                  value={editingProcurement.procurement_id}
                  disabled
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-gray-100 text-gray-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Title
                </label>
                <input
                  type="text"
                  name="title"
                  defaultValue={editingProcurement.title}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  name="description"
                  defaultValue={editingProcurement.description}
                  rows="3"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Department
                  </label>
                  <input
                    type="text"
                    name="department"
                    defaultValue={editingProcurement.department}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Budget
                  </label>
                  <input
                    type="number"
                    name="budget"
                    defaultValue={editingProcurement.budget}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Status
                  </label>
                  <select
                    name="status"
                    defaultValue={editingProcurement.status}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Risk Level
                  </label>
                  <select
                    name="risk_level"
                    defaultValue={editingProcurement.risk_level}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Progress (%)
                  </label>
                  <input
                    type="number"
                    name="progress"
                    min="0"
                    max="100"
                    defaultValue={editingProcurement.progress}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setEditingProcurement(null)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Update Procurement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

     {/* Flagged Transactions Modal */}
{showFlaggedTransactions && (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
    <div className="bg-white rounded-xl shadow-lg max-w-6xl w-full max-h-[90vh] overflow-y-auto">
      <div className="flex items-center justify-between p-6 border-b border-gray-200">
        <div>
          <h3 className="text-lg font-semibold text-gray-800">
            Flagged Transactions ({flaggedTransactions.length})
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            Review and take action on suspicious transactions
          </p>
        </div>
        <button
          onClick={() => setShowFlaggedTransactions(false)}
          className="text-gray-400 hover:text-gray-600 transition-colors p-2 hover:bg-gray-100 rounded-lg"
          title="Close"
        >
          <X size={24} />
        </button>
      </div>
      
      <div className="p-6">
        {flaggedTransactions.length === 0 ? (
          <div className="text-center py-12">
            <CheckCircle size={64} className="mx-auto text-green-500 mb-4" />
            <h4 className="text-lg font-medium text-gray-800 mb-2">No Flagged Transactions</h4>
            <p className="text-gray-600 max-w-md mx-auto">
              Great news! There are currently no transactions flagged for suspicious activity.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payee</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fraud Reasons</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {flaggedTransactions.map((transaction) => (
                  <tr key={transaction.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-mono text-sm text-gray-900">
                      {transaction.transaction_id}
                    </td>
                    <td className="px-4 py-3 text-gray-700">
                      {new Date(transaction.transaction_date).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 font-bold text-red-600">
                      {formatCurrency(transaction.transaction_amount)}
                    </td>
                    <td className="px-4 py-3 text-gray-700">{transaction.payee || '-'}</td>
                    <td className="px-4 py-3 text-gray-700">{transaction.department || '-'}</td>
                    <td className="px-4 py-3">
                      <div className="max-w-xs">
                        <span className="text-xs text-red-600 bg-red-50 px-2 py-1 rounded">
                          {transaction.fraud_reasons || 'Suspicious activity detected'}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center space-x-2">
                        <button 
                          className="p-1 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                          title="View Details"
                        >
                          <Eye size={16} />
                        </button>
                        <button 
                          className="p-1 text-green-600 hover:bg-green-50 rounded transition-colors"
                          title="Approve"
                        >
                          <CheckCircle size={16} />
                        </button>
                        <button 
                          className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                          title="Reject"
                        >
                          <XCircle size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      
      {/* Footer with close button */}
      <div className="flex justify-end p-6 border-t border-gray-200">
        <button
          onClick={() => setShowFlaggedTransactions(false)}
          className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
        >
          Close
        </button>
      </div>
    </div>
  </div>
)}
           
    </div>
  );
};

export default AdminDashboard;