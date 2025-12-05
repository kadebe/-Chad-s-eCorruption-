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
  Settings,
  MessageCircle,
  Send,
  ChevronDown,
  Mail,
  Cpu,
  Database,
  Lock,
  Server,
  ShieldCheck,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  FileBarChart,
  CheckSquare,
  FileWarning,
  BarChart3,
  Activity,
  Target,
  Award,
  TrendingUp as TrendUp,
  TrendingDown as TrendDown,
  Percent,
  UserCheck,
  FileEdit,
  BarChart,
  Activity as ActivityIcon,
  FileCheck
} from "lucide-react";

// API Services
const api = {
  getUserProfile: async () => {
    const token = localStorage.getItem('token');
    const response = await axios.get('http://localhost:8000/profile/', {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  getUserTransactions: async (userId) => {
    const token = localStorage.getItem('token');
    const response = await axios.get(`http://localhost:8000/users/${userId}/transactions/`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  getNotifications: async () => {
    const token = localStorage.getItem('token');
    const response = await axios.get('http://localhost:8000/notifications/', {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  updateNotificationStatus: async (notificationId, status) => {
    const token = localStorage.getItem('token');
    await axios.put(`http://localhost:8000/notifications/${notificationId}`, 
      { status },
      { headers: { Authorization: `Bearer ${token}` } }
    );
  }
};

// Dashboard Components
const StatCard = ({ title, value, change, icon: Icon, color, subtitle, loading = false }) => (
  <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-all duration-300 hover:scale-[1.02]">
    <div className="flex items-start justify-between">
      <div className="flex-1">
        <p className="text-sm font-medium text-gray-600 mb-2">{title}</p>
        {loading ? (
          <div className="h-8 w-24 bg-gray-200 rounded animate-pulse"></div>
        ) : (
          <p className="text-2xl font-bold text-gray-900 mb-1">{value}</p>
        )}
        {subtitle && <p className="text-xs text-gray-500 mb-2">{subtitle}</p>}
        {change !== undefined && (
          <div className="flex items-center">
            <span className={`inline-flex items-center text-xs font-medium px-2 py-1 rounded-full ${
              change >= 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}>
              {change >= 0 ? <TrendingUpIcon size={12} className="mr-1" /> : <TrendingDownIcon size={12} className="mr-1" />}
              {Math.abs(change)}%
            </span>
          </div>
        )}
      </div>
      <div className={`p-3 rounded-lg ${color} bg-opacity-10`}>
        <Icon size={24} className={color} />
      </div>
    </div>
  </div>
);

const ChartCard = ({ title, children, action, actionLabel = "View Details" }) => (
  <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
    <div className="flex items-center justify-between mb-6">
      <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
      {action && (
        <button 
          onClick={action}
          className="text-sm font-medium text-blue-600 hover:text-blue-800 flex items-center"
        >
          {actionLabel} <ArrowRight size={16} className="ml-1" />
        </button>
      )}
    </div>
    {children}
  </div>
);

const TransactionChart = ({ data }) => {
  const maxValue = Math.max(...data.transactions, ...data.flagged, 1);
  
  return (
    <div className="relative h-64">
      <div className="absolute inset-0 flex flex-col justify-between text-xs text-gray-400">
        {[maxValue, Math.round(maxValue * 0.75), Math.round(maxValue * 0.5), Math.round(maxValue * 0.25), 0].map((value, i) => (
          <div key={i} className="border-t border-gray-100 pt-1">{value}</div>
        ))}
      </div>
      
      <div className="ml-12 h-full">
        <div className="flex h-full items-end space-x-3">
          {data.labels.map((label, i) => (
            <div key={i} className="flex-1 flex flex-col items-center group">
              <div className="relative w-full flex justify-center">
                {data.flagged[i] > 0 && (
                  <div
                    className="w-4/5 bg-gradient-to-t from-red-500 to-red-600 rounded-t-lg transition-all duration-300 group-hover:from-red-600 group-hover:to-red-700"
                    style={{ height: `${(data.flagged[i] / maxValue) * 100}%` }}
                    title={`Flagged: ${data.flagged[i]}`}
                  />
                )}
                <div
                  className="w-4/5 bg-gradient-to-t from-blue-500 to-blue-600 rounded-t-lg transition-all duration-300 group-hover:from-blue-600 group-hover:to-blue-700"
                  style={{ 
                    height: `${(data.transactions[i] / maxValue) * 100}%`,
                    marginTop: data.flagged[i] > 0 ? '4px' : '0'
                  }}
                  title={`Transactions: ${data.transactions[i]}`}
                />
              </div>
              <span className="text-xs text-gray-500 mt-2">{label}</span>
            </div>
          ))}
        </div>
      </div>
      
      <div className="absolute bottom-0 left-0 right-0 flex justify-between text-xs text-gray-400">
        <div className="flex items-center">
          <div className="w-3 h-0.5 bg-blue-500 mr-2"></div>
          <span>Transactions</span>
        </div>
        <div className="flex items-center">
          <div className="w-3 h-0.5 bg-red-500 mr-2"></div>
          <span>Flagged</span>
        </div>
      </div>
    </div>
  );
};

const EnhancedUserDashboard = () => {
  const navigate = useNavigate();
  const { transactions, procurements, loading, refreshData, createTransaction, createProcurement } = useData();
  
  // State management
  const [activeTab, setActiveTab] = useState("dashboard");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showAddTransactionModal, setShowAddTransactionModal] = useState(false);
  const [showAddProcurementModal, setShowAddProcurementModal] = useState(false);
  const [userProfile, setUserProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  // User stats
  const [userStats, setUserStats] = useState({
    totalTransactions: 0,
    totalAmount: 0,
    totalProcurements: 0,
    activeProcurements: 0,
    flaggedTransactions: 0,
    complianceRate: 100,
    previousComplianceRate: 95
  });

  // Notification state
  const [notifications, setNotifications] = useState([]);
  const [notificationStats, setNotificationStats] = useState({
    total: 0,
    unread: 0,
    highPriority: 0,
    actionRequired: 0
  });
  const [showNotificationPanel, setShowNotificationPanel] = useState(false);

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
    risk_level: 'low'
  });

  const [error, setError] = useState('');

  // Get current user info
  const userId = parseInt(localStorage.getItem('userId') || '1');
  const userName = localStorage.getItem('userName') || 'User';
  const userEmail = localStorage.getItem('userEmail') || 'user@example.com';
  const userRole = localStorage.getItem('userRole') || 'user';

  // Fetch user profile
  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        setProfileLoading(true);
        const profile = await api.getUserProfile();
        setUserProfile(profile);
        
        localStorage.setItem('userName', profile.full_name || profile.username);
        localStorage.setItem('userEmail', profile.email);
        localStorage.setItem('userRole', profile.role);
        if (profile.profile_picture) {
          localStorage.setItem('userProfilePicture', profile.profile_picture);
        }
      } catch (error) {
        console.error('Error fetching user profile:', error);
        setUserProfile({
          full_name: localStorage.getItem('userName') || 'User',
          email: localStorage.getItem('userEmail') || 'user@example.com',
          role: localStorage.getItem('userRole') || 'user',
          department: 'User Department'
        });
      } finally {
        setProfileLoading(false);
      }
    };
    
    fetchUserProfile();
  }, []);

  // Fetch notifications
  const fetchNotifications = async () => {
    try {
      const notificationsData = await api.getNotifications();
      setNotifications(notificationsData);
      
      // Calculate stats
      const unread = notificationsData.filter(n => n.status === 'unread').length;
      const highPriority = notificationsData.filter(n => n.priority === 'high' || n.priority === 'critical').length;
      const actionRequired = notificationsData.filter(n => n.action_required).length;
      
      setNotificationStats({
        total: notificationsData.length,
        unread,
        highPriority,
        actionRequired
      });
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  // Calculate user-specific statistics
  useEffect(() => {
    if (transactions && procurements) {
      // Filter transactions and procurements for the current user
      const userTransactions = transactions.filter(txn => 
        txn.user_id === userId || txn.user_id === 1 // Fallback for demo data
      );
      const userProcurements = procurements.filter(proc => 
        proc.user_id === userId || proc.user_id === 1 // Fallback for demo data
      );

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

      setUserStats(prev => ({
        ...prev,
        totalTransactions,
        totalAmount,
        totalProcurements,
        activeProcurements,
        flaggedTransactions,
        complianceRate
      }));
    }
  }, [transactions, procurements, userId]);

  // Fetch notifications on component mount
  useEffect(() => {
    fetchNotifications();
    
    // Set up interval to refresh notifications every 30 seconds
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  // Filter data based on active tab
  const filteredTransactions = transactions
    .filter(txn => txn.user_id === userId || txn.user_id === 1)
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
    .filter(proc => proc.user_id === userId || proc.user_id === 1)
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
    fetchNotifications();
  };

  const handleLogout = () => {
    localStorage.clear();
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
        transaction_id: `TXN-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`,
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
        risk_level: procurementForm.risk_level || 'low',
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
        risk_level: 'low'
      });
      refreshData();
    } catch (error) {
      setError(error.message || 'Failed to add procurement');
    }
  };

  // Handle notification click
  const handleNotificationClick = (notification) => {
    // Mark as read
    if (notification.status === 'unread') {
      api.updateNotificationStatus(notification.id, 'read');
    }
    
    // Navigate based on notification type
    if (notification.entity_type === 'transaction') {
      setActiveTab('transactions');
      setSearchTerm(notification.title.split(': ')[1] || '');
    }
    
    setShowNotificationPanel(false);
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
    }).format(amount || 0);
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat('en-US').format(num || 0);
  };

  const formatTimeline = (startDate, endDate) => {
    const start = formatDate(startDate);
    const end = formatDate(endDate);
    return start !== "-" && end !== "-" ? `${start} - ${end}` : "-";
  };

  // Chart data
  const chartData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    transactions: [3, 5, 2, 6, 4, 1, 2],
    flagged: [0, 1, 0, 2, 0, 0, 0]
  };

  // Calculate trends
  const complianceTrend = userStats.complianceRate - userStats.previousComplianceRate;

  if (loading || profileLoading) {
    return (
      <div className="flex min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50/30 items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent mx-auto"></div>
          <p className="mt-4 text-gray-600 font-medium">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  // Notification Bell Component
  const NotificationBell = () => (
    <div className="relative">
      <button 
        onClick={() => setShowNotificationPanel(!showNotificationPanel)}
        className="relative p-2 text-gray-500 hover:text-gray-700 transition-colors rounded-lg hover:bg-gray-100"
      >
        <Bell size={20} />
        {notificationStats.unread > 0 && (
          <span className="absolute -top-1 -right-1 h-5 w-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-medium">
            {notificationStats.unread}
          </span>
        )}
      </button>
      
      {/* Notification Dropdown Panel */}
      {showNotificationPanel && (
        <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50 max-h-96 overflow-y-auto">
          <div className="p-4 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <h3 className="font-semibold text-gray-800">Notifications</h3>
              <span className="text-sm text-gray-500">
                {notificationStats.unread} unread
              </span>
            </div>
          </div>
          
          <div className="divide-y divide-gray-100">
            {notifications.slice(0, 5).map((notification) => (
              <div 
                key={notification.id} 
                className={`p-4 hover:bg-gray-50 cursor-pointer ${
                  notification.status === 'unread' ? 'bg-blue-50' : ''
                }`}
                onClick={() => handleNotificationClick(notification)}
              >
                <div className="flex items-start space-x-3">
                  <div className={`p-2 rounded-full ${
                    notification.priority === 'high' ? 'bg-red-100 text-red-600' :
                    notification.priority === 'medium' ? 'bg-yellow-100 text-yellow-600' :
                    'bg-blue-100 text-blue-600'
                  }`}>
                    <AlertTriangle size={16} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {notification.title}
                    </p>
                    <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                      {notification.message}
                    </p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-gray-500">
                        {new Date(notification.created_at).toLocaleDateString()}
                      </span>
                      {notification.action_required && (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                          Action Required
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="p-4 border-t border-gray-200">
            <button 
              onClick={() => navigate("/notifications")}
              className="w-full text-center text-blue-600 hover:text-blue-800 text-sm font-medium py-2"
            >
              View All Notifications
            </button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50/30">
      {/* Sidebar */}
      <div className="fixed left-0 top-0 h-full w-64 bg-gradient-to-b from-gray-900 to-gray-800 text-white shadow-2xl z-50">
        <div className="h-20 flex items-center justify-center border-b border-gray-700/50 px-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl">
              <ShieldCheck size={24} className="text-white" />
            </div>
            <div>
              <span className="text-xl font-bold bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent">
                e-Corruption
              </span>
              <p className="text-xs text-gray-400 mt-1">User Portal</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1 mt-4">
          {[
            { id: "dashboard", label: "Dashboard", icon: Home },
            { id: "transactions", label: "My Transactions", icon: CreditCard },
            { id: "procurements", label: "My Procurements", icon: ShoppingCart },
            { id: "reports", label: "Reports", icon: FileBarChart },
            { id: "notifications", label: "Notifications", icon: Bell },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => item.id === 'notifications' ? navigate("/notifications") : setActiveTab(item.id)}
              className={`flex items-center w-full px-4 py-3 text-sm rounded-xl transition-all duration-300 ${
                activeTab === item.id 
                  ? "bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg" 
                  : "text-gray-300 hover:bg-gray-700/50 hover:text-white"
              }`}
            >
              <item.icon size={18} className="mr-3" />
              {item.label}
              {item.id === "notifications" && notificationStats.unread > 0 && (
                <span className="ml-auto bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                  {notificationStats.unread}
                </span>
              )}
            </button>
          ))}
        </nav>

        {/* User Profile Mini */}
        <div className="p-4 border-t border-gray-700/50">
          <div className="flex items-center space-x-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-full border-2 border-blue-500/50 overflow-hidden bg-gradient-to-br from-blue-400 to-blue-600">
                {userProfile?.profile_picture ? (
                  <img 
                    src={`http://localhost:8000${userProfile.profile_picture}`}
                    alt={userProfile.full_name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <User size={20} className="text-white" />
                  </div>
                )}
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{userProfile?.full_name || userName}</p>
              <p className="text-xs text-gray-400 capitalize truncate">{userRole}</p>
            </div>
            <button 
              onClick={() => navigate("/profile")}
              className="p-2 hover:bg-gray-700/50 rounded-lg transition-colors"
              title="Profile Settings"
            >
              <Settings size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 ml-64 flex flex-col min-h-screen">
        {/* Header */}
        <header className="sticky top-0 h-16 bg-white/80 backdrop-blur-lg border-b border-gray-200/50 flex items-center justify-between px-6 z-40">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Cpu size={20} className="text-blue-600" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-gray-900 capitalize">
                  {activeTab === "dashboard" ? "My Dashboard" : 
                   activeTab === "transactions" ? "My Transactions" :
                   activeTab === "procurements" ? "My Procurements" :
                   activeTab === "reports" ? "Reports" : "Dashboard"}
                </h1>
                <p className="text-xs text-gray-500">
                  {activeTab === "dashboard" ? "Personal overview" :
                   activeTab === "transactions" ? "Manage your transactions" :
                   activeTab === "procurements" ? "Track your procurement projects" :
                   activeTab === "reports" ? "Generate and view reports" : "User portal"}
                </p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Refresh Button */}
            <button 
              onClick={handleRefresh}
              className="flex items-center space-x-2 text-gray-600 hover:text-blue-600 text-sm font-medium"
            >
              <RefreshCcw size={16} />
              <span>Refresh</span>
            </button>
            
            {/* Notifications */}
            <NotificationBell />
            
            {/* User Profile Dropdown */}
            <div className="relative">
              <button 
                onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                className="flex items-center space-x-3 p-2 rounded-xl hover:bg-gray-100 transition-all duration-300"
              >
                <div className="relative">
                  <div className="w-10 h-10 rounded-full border-2 border-blue-500 overflow-hidden bg-gradient-to-br from-blue-500 to-blue-600">
                    {userProfile?.profile_picture ? (
                      <img 
                        src={`http://localhost:8000${userProfile.profile_picture}`}
                        alt={userProfile.full_name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <User size={20} className="text-white" />
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="text-left hidden md:block">
                  <p className="text-sm font-semibold text-gray-900 truncate max-w-[120px]">
                    {userProfile?.full_name || 'User'}
                  </p>
                  <p className="text-xs text-gray-500 capitalize">
                    {userRole}
                  </p>
                </div>
                
                <ChevronDown size={16} className={`text-gray-400 transition-transform duration-300 ${
                  isProfileMenuOpen ? 'rotate-180' : ''
                }`} />
              </button>
              
              {/* Dropdown Menu */}
              {isProfileMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-xl shadow-2xl border border-gray-200 py-2 z-50 animate-in slide-in-from-top-5">
                  <div className="px-4 py-3 border-b border-gray-100">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 rounded-full border-2 border-blue-500 overflow-hidden bg-gradient-to-br from-blue-500 to-blue-600">
                        {userProfile?.profile_picture ? (
                          <img 
                            src={`http://localhost:8000${userProfile.profile_picture}`}
                            alt={userProfile.full_name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <User size={24} className="text-white" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900 truncate">{userProfile?.full_name || userName}</p>
                        <p className="text-sm text-gray-500 truncate">{userEmail}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="py-1">
                    <button
                      onClick={() => navigate("/profile")}
                      className="flex items-center w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                    >
                      <User size={16} className="mr-3" />
                      My Profile
                    </button>
                    <button
                      onClick={() => setActiveTab("reports")}
                      className="flex items-center w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                    >
                      <FileBarChart size={16} className="mr-3" />
                      My Reports
                    </button>
                    <div className="border-t border-gray-100 my-1"></div>
                    <button
                      onClick={handleLogout}
                      className="flex items-center w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <LogOut size={16} className="mr-3" />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 p-6 overflow-y-auto">
          
          {/* DASHBOARD TAB */}
          {activeTab === "dashboard" && (
            <div className="space-y-6">
              {/* Welcome Section */}
              <div className="bg-gradient-to-r from-blue-600 via-blue-500 to-blue-400 rounded-2xl shadow-xl p-6 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold mb-2">
                      Welcome back, {userProfile?.full_name?.split(' ')[0] || userName.split(' ')[0]}! 👋
                    </h2>
                    <p className="text-blue-100">
                      Here's your personal overview of transactions and procurement activities
                    </p>
                  </div>
                  <div className="hidden lg:block">
                    <div className="flex items-center space-x-2 bg-white/20 backdrop-blur-sm rounded-xl px-4 py-2">
                      <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                      <span className="text-sm">Active User</span>
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                  <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm">
                    <p className="text-2xl font-bold">{userStats.totalTransactions}</p>
                    <p className="text-sm text-blue-200">Transactions</p>
                  </div>
                  <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm">
                    <p className="text-2xl font-bold">{formatCurrency(userStats.totalAmount)}</p>
                    <p className="text-sm text-blue-200">Total Amount</p>
                  </div>
                  <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm">
                    <p className="text-2xl font-bold">{userStats.flaggedTransactions}</p>
                    <p className="text-sm text-blue-200">Flagged</p>
                  </div>
                  <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm">
                    <p className="text-2xl font-bold">{userStats.complianceRate}%</p>
                    <p className="text-sm text-blue-200">Compliance</p>
                  </div>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                  title="My Transactions"
                  value={formatNumber(userStats.totalTransactions)}
                  change={12}
                  icon={CreditCard}
                  color="text-blue-600"
                  subtitle="Financial activities"
                />
                
                <StatCard
                  title="Total Amount"
                  value={formatCurrency(userStats.totalAmount)}
                  change={8}
                  icon={DollarSign}
                  color="text-green-600"
                  subtitle="Transaction value"
                />
                
                <StatCard
                  title="My Procurements"
                  value={formatNumber(userStats.totalProcurements)}
                  change={5}
                  icon={ShoppingCart}
                  color="text-orange-600"
                  subtitle="Active projects"
                />
                
                <StatCard
                  title="Compliance Rate"
                  value={`${userStats.complianceRate}%`}
                  change={complianceTrend}
                  icon={ShieldCheck}
                  color="text-purple-600"
                  subtitle="Policy adherence"
                />
              </div>

              {/* Quick Actions & Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Transaction Chart */}
                <div className="lg:col-span-2">
                  <ChartCard title="My Weekly Activity">
                    <TransactionChart data={chartData} />
                  </ChartCard>
                </div>
                
                {/* Quick Actions */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Quick Actions</h3>
                  <button
                    onClick={() => setShowAddTransactionModal(true)}
                    className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200 rounded-xl hover:shadow-md transition-all duration-300"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <Plus size={20} className="text-blue-600" />
                      </div>
                      <div className="text-left">
                        <p className="font-semibold text-gray-900">Add Transaction</p>
                        <p className="text-sm text-gray-600">Record new payment</p>
                      </div>
                    </div>
                    <ArrowRight size={20} className="text-gray-400" />
                  </button>
                  
                  <button
                    onClick={() => setShowAddProcurementModal(true)}
                    className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-green-50 to-green-100 border border-green-200 rounded-xl hover:shadow-md transition-all duration-300"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-green-100 rounded-lg">
                        <ShoppingCart size={20} className="text-green-600" />
                      </div>
                      <div className="text-left">
                        <p className="font-semibold text-gray-900">New Procurement</p>
                        <p className="text-sm text-gray-600">Start new project</p>
                      </div>
                    </div>
                    <ArrowRight size={20} className="text-gray-400" />
                  </button>
                  
                  <button
                    onClick={() => navigate("/notifications")}
                    className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-purple-50 to-purple-100 border border-purple-200 rounded-xl hover:shadow-md transition-all duration-300"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-purple-100 rounded-lg">
                        <Bell size={20} className="text-purple-600" />
                      </div>
                      <div className="text-left">
                        <p className="font-semibold text-gray-900">Notifications</p>
                        <p className="text-sm text-gray-600">
                          {notificationStats.unread > 0 ? `${notificationStats.unread} unread` : 'View alerts'}
                        </p>
                      </div>
                    </div>
                    <ArrowRight size={20} className="text-gray-400" />
                  </button>
                </div>
              </div>

              {/* Recent Activity */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Transactions */}
                <ChartCard title="Recent Transactions" action={() => setActiveTab("transactions")} actionLabel="View All">
                  <div className="space-y-3">
                    {recentTransactions.length === 0 ? (
                      <div className="text-center py-8 text-gray-500">
                        <CreditCard size={32} className="mx-auto mb-3 text-gray-300" />
                        <p>No transactions found</p>
                        <button
                          onClick={() => setShowAddTransactionModal(true)}
                          className="mt-4 text-blue-600 hover:text-blue-800 text-sm font-medium"
                        >
                          Add your first transaction →
                        </button>
                      </div>
                    ) : (
                      recentTransactions.map((txn) => (
                        <div key={txn.id} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors">
                          <div className="flex items-center space-x-3">
                            <div className={`p-2 rounded-lg ${txn.flagged ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                              {txn.flagged ? <FileWarning size={16} /> : <FileCheck size={16} />}
                            </div>
                            <div>
                              <p className="font-medium text-gray-900 truncate max-w-[180px]">
                                {txn.transaction_description || "Transaction"}
                              </p>
                              <p className="text-sm text-gray-500">{txn.department}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-gray-900">{formatCurrency(txn.transaction_amount)}</p>
                            <p className="text-xs text-gray-500">{formatDate(txn.transaction_date)}</p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </ChartCard>

                {/* Recent Procurements */}
                <ChartCard title="Recent Procurements" action={() => setActiveTab("procurements")} actionLabel="View All">
                  <div className="space-y-3">
                    {recentProcurements.length === 0 ? (
                      <div className="text-center py-8 text-gray-500">
                        <ShoppingCart size={32} className="mx-auto mb-3 text-gray-300" />
                        <p>No procurements found</p>
                        <button
                          onClick={() => setShowAddProcurementModal(true)}
                          className="mt-4 text-blue-600 hover:text-blue-800 text-sm font-medium"
                        >
                          Start your first project →
                        </button>
                      </div>
                    ) : (
                      recentProcurements.map((proc) => (
                        <div key={proc.id} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors">
                          <div className="flex items-center space-x-3">
                            <div className={`p-2 rounded-lg ${
                              proc.risk_level === 'high' ? 'bg-red-100 text-red-600' :
                              proc.risk_level === 'medium' ? 'bg-yellow-100 text-yellow-600' :
                              'bg-green-100 text-green-600'
                            }`}>
                              <Shield size={16} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-gray-900 truncate">{proc.title}</p>
                              <p className="text-sm text-gray-500 truncate">{proc.department}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-gray-900">{formatCurrency(proc.budget)}</p>
                            <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(proc.status)}`}>
                              {proc.status}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </ChartCard>
              </div>
            </div>
          )}

          {/* TRANSACTIONS TAB */}
          {activeTab === "transactions" && (
            <div className="space-y-6">
              {/* Header Section */}
              <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                  My Transactions
                </h1>
                <p className="text-gray-600">
                  Manage and track all your transaction records
                </p>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Transactions</p>
                      <p className="text-2xl font-bold text-gray-900">{filteredTransactions.length}</p>
                    </div>
                    <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
                      <CreditCard size={20} />
                    </div>
                  </div>
                </div>
                
                <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Flagged Items</p>
                      <p className="text-2xl font-bold text-red-600">
                        {filteredTransactions.filter(txn => txn.flagged).length}
                      </p>
                    </div>
                    <div className="p-3 bg-red-100 text-red-600 rounded-xl">
                      <AlertTriangle size={20} />
                    </div>
                  </div>
                </div>
                
                <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Amount</p>
                      <p className="text-xl font-bold text-green-600">
                        {formatCurrency(filteredTransactions.reduce((sum, txn) => sum + (txn.transaction_amount || 0), 0))}
                      </p>
                    </div>
                    <div className="p-3 bg-green-100 text-green-600 rounded-xl">
                      <DollarSign size={20} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Filters */}
              <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Filter Transactions</h3>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div className="relative">
                    <Search size={18} className="absolute left-3 top-3 text-gray-400" />
                    <input 
                      type="text" 
                      placeholder="Search transactions..." 
                      className="pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl w-full focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <select 
                    className="border border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="all">All Status</option>
                    <option value="completed">Completed</option>
                    <option value="pending">Pending</option>
                    <option value="flagged">Flagged</option>
                  </select>
                  <button className="flex items-center justify-center border border-gray-200 rounded-xl px-4 py-2.5 bg-white hover:bg-gray-50">
                    <Filter size={16} className="mr-2" /> More Filters
                  </button>
                  <button
                    onClick={() => setShowAddTransactionModal(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl font-medium flex items-center justify-center"
                  >
                    <Plus size={16} className="mr-2" />
                    Add Transaction
                  </button>
                </div>
              </div>

              {/* Transactions Table */}
              <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <h2 className="text-lg font-semibold text-gray-900">
                    My Transactions ({filteredTransactions.length})
                  </h2>
                  <span className="text-sm text-gray-500">
                    Last updated: {new Date().toLocaleDateString()}
                  </span>
                </div>
                
                {filteredTransactions.length === 0 ? (
                  <div className="p-8 text-center text-gray-500">
                    <CreditCard size={48} className="mx-auto mb-4 text-gray-300" />
                    <p className="text-lg font-medium text-gray-900 mb-2">No transactions found</p>
                    <p className="text-gray-600 mb-4">Start by adding your first transaction</p>
                    <button
                      onClick={() => setShowAddTransactionModal(true)}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium"
                    >
                      Add First Transaction
                    </button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {filteredTransactions.map((txn) => (
                          <tr key={txn.id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-6 py-4 font-medium text-gray-900">{txn.transaction_id || "-"}</td>
                            <td className="px-6 py-4 text-gray-600">{formatDate(txn.transaction_date)}</td>
                            <td className="px-6 py-4 font-bold text-blue-600">{formatCurrency(txn.transaction_amount)}</td>
                            <td className="px-6 py-4 text-gray-600 max-w-xs truncate" title={txn.transaction_description}>
                              {txn.transaction_description || "-"}
                            </td>
                            <td className="px-6 py-4 text-gray-600">{txn.department || "-"}</td>
                            <td className="px-6 py-4">
                              <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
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

          {/* PROCUREMENTS TAB */}
          {activeTab === "procurements" && (
            <div className="space-y-6">
              {/* Header Section */}
              <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                  My Procurements
                </h1>
                <p className="text-gray-600">
                  Manage and track all your procurement projects
                </p>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Projects</p>
                      <p className="text-2xl font-bold text-gray-900">{filteredProcurements.length}</p>
                    </div>
                    <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
                      <ShoppingCart size={20} />
                    </div>
                  </div>
                </div>
                
                <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Active Projects</p>
                      <p className="text-2xl font-bold text-orange-600">
                        {filteredProcurements.filter(p => p.status?.toLowerCase() === 'in progress').length}
                      </p>
                    </div>
                    <div className="p-3 bg-orange-100 text-orange-600 rounded-xl">
                      <Activity size={20} />
                    </div>
                  </div>
                </div>
                
                <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">High Risk</p>
                      <p className="text-2xl font-bold text-red-600">
                        {filteredProcurements.filter(p => p.risk_level?.toLowerCase() === 'high').length}
                      </p>
                    </div>
                    <div className="p-3 bg-red-100 text-red-600 rounded-xl">
                      <Shield size={20} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Filters */}
              <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Filter Procurements</h3>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div className="relative">
                    <Search size={18} className="absolute left-3 top-3 text-gray-400" />
                    <input 
                      type="text" 
                      placeholder="Search procurements..." 
                      className="pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl w-full focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <select 
                    className="border border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="all">All Status</option>
                    <option value="open">Open</option>
                    <option value="in progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                  <button className="flex items-center justify-center border border-gray-200 rounded-xl px-4 py-2.5 bg-white hover:bg-gray-50">
                    <Filter size={16} className="mr-2" /> Risk Filter
                  </button>
                  <button
                    onClick={() => setShowAddProcurementModal(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl font-medium flex items-center justify-center"
                  >
                    <Plus size={16} className="mr-2" />
                    Add Procurement
                  </button>
                </div>
              </div>

              {/* Procurements Table */}
              <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <h2 className="text-lg font-semibold text-gray-900">
                    My Procurements ({filteredProcurements.length})
                  </h2>
                  <span className="text-sm text-gray-500">
                    Track your procurement projects
                  </span>
                </div>
                
                {filteredProcurements.length === 0 ? (
                  <div className="p-8 text-center text-gray-500">
                    <ShoppingCart size={48} className="mx-auto mb-4 text-gray-300" />
                    <p className="text-lg font-medium text-gray-900 mb-2">No procurements found</p>
                    <p className="text-gray-600 mb-4">Start by adding your first procurement project</p>
                    <button
                      onClick={() => setShowAddProcurementModal(true)}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium"
                    >
                      Add First Procurement
                    </button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Budget</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Risk</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Timeline</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {filteredProcurements.map((proc) => (
                          <tr key={proc.id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-6 py-4 font-medium text-gray-900">{proc.procurement_id || "-"}</td>
                            <td className="px-6 py-4 text-gray-600 max-w-xs truncate" title={proc.title}>
                              {proc.title || "-"}
                            </td>
                            <td className="px-6 py-4 text-gray-600">{proc.department || "-"}</td>
                            <td className="px-6 py-4 font-bold text-blue-600">{formatCurrency(proc.budget)}</td>
                            <td className="px-6 py-4">
                              <span className={`px-3 py-1 rounded-full text-xs ${getStatusColor(proc.status)}`}>
                                {proc.status || "Unknown"}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <span className={`px-3 py-1 rounded-full text-xs ${getRiskColor(proc.risk_level)}`}>
                                {proc.risk_level || "Unknown"}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-gray-600">
                              {formatTimeline(proc.start_date, proc.end_date)}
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

          {/* REPORTS TAB */}
          {activeTab === "reports" && (
            <div className="space-y-6">
              {/* Header Section */}
              <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                  Reports
                </h1>
                <p className="text-gray-600">
                  Generate and view reports for your activities
                </p>
              </div>

              {/* Report Generation Options */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl shadow-lg p-6 text-white">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="p-3 bg-white/20 rounded-lg">
                      <FileText size={24} className="text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">Transaction Report</h3>
                      <p className="text-blue-200 text-sm">All your transactions</p>
                    </div>
                  </div>
                  <p className="text-sm text-blue-100 mb-4">
                    Generate a comprehensive report of all your transaction activities with detailed analysis.
                  </p>
                  <button className="w-full bg-white text-blue-700 hover:bg-blue-50 py-2.5 rounded-lg font-medium transition-colors">
                    Generate Report
                  </button>
                </div>
                
                <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-2xl shadow-lg p-6 text-white">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="p-3 bg-white/20 rounded-lg">
                      <ShoppingCart size={24} className="text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">Procurement Report</h3>
                      <p className="text-green-200 text-sm">Your procurement projects</p>
                    </div>
                  </div>
                  <p className="text-sm text-green-100 mb-4">
                    Detailed analysis of your procurement projects including budget, timeline, and risk assessment.
                  </p>
                  <button className="w-full bg-white text-green-700 hover:bg-green-50 py-2.5 rounded-lg font-medium transition-colors">
                    Generate Report
                  </button>
                </div>
                
                <div className="bg-gradient-to-r from-purple-600 to-purple-700 rounded-2xl shadow-lg p-6 text-white">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="p-3 bg-white/20 rounded-lg">
                      <BarChart2 size={24} className="text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">Performance Report</h3>
                      <p className="text-purple-200 text-sm">Your activity summary</p>
                    </div>
                  </div>
                  <p className="text-sm text-purple-100 mb-4">
                    Monthly performance report showing your compliance rate, activity trends, and achievements.
                  </p>
                  <button className="w-full bg-white text-purple-700 hover:bg-purple-50 py-2.5 rounded-lg font-medium transition-colors">
                    Generate Report
                  </button>
                </div>
              </div>

              {/* Recent Reports */}
              <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-6">Recent Reports</h3>
                <div className="space-y-4">
                  {[
                    { id: 1, name: "My Transactions - Nov 2024", type: "Transaction", date: "2024-11-30", size: "1.2 MB" },
                    { id: 2, name: "Procurement Summary - Q4 2024", type: "Procurement", date: "2024-11-28", size: "2.1 MB" },
                    { id: 3, name: "Compliance Report - October", type: "Performance", date: "2024-11-25", size: "1.8 MB" },
                    { id: 4, name: "Activity Summary - Week 48", type: "Activity", date: "2024-11-22", size: "0.9 MB" }
                  ].map((report) => (
                    <div key={report.id} className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-lg transition-colors">
                      <div className="flex items-center space-x-4">
                        <div className={`p-3 rounded-lg ${
                          report.type === 'Transaction' ? 'bg-blue-100 text-blue-600' :
                          report.type === 'Procurement' ? 'bg-green-100 text-green-600' :
                          report.type === 'Performance' ? 'bg-purple-100 text-purple-600' :
                          'bg-orange-100 text-orange-600'
                        }`}>
                          {report.type === 'Transaction' ? <FileText size={20} /> :
                           report.type === 'Procurement' ? <ShoppingCart size={20} /> :
                           report.type === 'Performance' ? <BarChart2 size={20} /> :
                           <Activity size={20} />}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{report.name}</p>
                          <div className="flex items-center space-x-4 text-sm text-gray-500">
                            <span>{report.type}</span>
                            <span>•</span>
                            <span>{report.date}</span>
                            <span>•</span>
                            <span>{report.size}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button className="p-2 text-gray-400 hover:text-blue-600 transition-colors" title="Download">
                          <Download size={18} />
                        </button>
                        <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors" title="View">
                          <Eye size={18} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>

        {/* Footer */}
        <footer className="border-t border-gray-200 bg-white px-6 py-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between text-sm text-gray-600">
            <div className="flex items-center space-x-4">
              <span>© 2025 e-Corruption Platform</span>
              <span className="hidden md:inline">•</span>
              <span className="flex items-center">
                <div className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></div>
                User Portal Active
              </span>
            </div>
            <div className="flex items-center space-x-4 mt-2 md:mt-0">
              <span>v2.1.0</span>
              <span>•</span>
              <span>User ID: {userId}</span>
            </div>
          </div>
        </footer>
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
                  Risk Level
                </label>
                <select
                  name="risk_level"
                  value={procurementForm.risk_level}
                  onChange={handleProcurementInputChange}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white shadow-sm"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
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

export default EnhancedUserDashboard;