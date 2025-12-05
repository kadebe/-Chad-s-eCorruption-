import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useData } from "../contexts/DataContext";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import axios from "axios";
import {
  Home,
  RefreshCcw,
  ShoppingCart,
  BarChart2,
  Settings,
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
  Activity,
  TrendingDown,
  Shield,
  Download,
  Calendar,
  DollarSign,
  Eye,
  Edit,
  Trash2,
  Save,
  X,
  Users,
  ArrowUp,
  ArrowDown,
  FileBarChart,
  Clock,
  XCircle,
  UserPlus,
  ChevronDown,
  Mail,
  Phone,
  MapPin,
  Database,
  Cpu,
  Globe,
  Layers,
  Zap,
  Target,
  PieChart,
  Award,
  BarChart3,
  Smartphone,
  Cloud,
  Server,
  ShieldCheck,
  Lock,
  Users as UsersIcon,
  Briefcase,
  Building,
  CreditCard,
  Wallet,
  FileCheck,
  FileWarning,
  FileX,
  DownloadCloud,
  Printer,
  Share2,
  MoreVertical,
  ExternalLink,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  PieChart as PieChartIcon,
  BarChart as BarChartIcon,
  LineChart,
  Target as TargetIcon,
  AlertCircle,
  CheckSquare,
  ArrowRight,
  Filter as FilterIcon,
  Eye as EyeIcon,
  Download as DownloadIcon,
  Edit as EditIcon,
  Trash2 as TrashIcon,
  MoreHorizontal,
  Percent,
  UserCheck,
  FileEdit,
  Hash,
  Tag,
  BarChart,
  Activity as ActivityIcon,
  TrendingUp as TrendUp,
  TrendingDown as TrendDown
} from "lucide-react";

// API Services
const api = {
  getDashboardStats: async () => {
    const token = localStorage.getItem('token');
    const response = await axios.get('http://localhost:8000/analytics/dashboard-stats', {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  getTransactionsByDepartment: async () => {
    const token = localStorage.getItem('token');
    const response = await axios.get('http://localhost:8000/analytics/transactions-by-department', {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  getMonthlyTrends: async () => {
    const token = localStorage.getItem('token');
    const response = await axios.get('http://localhost:8000/analytics/monthly-trends', {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  getRiskDistribution: async () => {
    const token = localStorage.getItem('token');
    const response = await axios.get('http://localhost:8000/analytics/risk-distribution', {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  getStatusDistribution: async () => {
    const token = localStorage.getItem('token');
    const response = await axios.get('http://localhost:8000/analytics/status-distribution', {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  getTopTransactions: async (limit = 10) => {
    const token = localStorage.getItem('token');
    const response = await axios.get('http://localhost:8000/analytics/top-transactions', {
      headers: { Authorization: `Bearer ${token}` },
      params: { limit }
    });
    return response.data;
  },

  getProcurementStatus: async () => {
    const token = localStorage.getItem('token');
    const response = await axios.get('http://localhost:8000/analytics/procurement-status', {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  getUserProfile: async () => {
    const token = localStorage.getItem('token');
    const response = await axios.get('http://localhost:8000/profile/', {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  getFraudAnalytics: async () => {
    const token = localStorage.getItem('token');
    const response = await axios.get('http://localhost:8000/fraud-analytics/', {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  getAuditorStats: async () => {
    const token = localStorage.getItem('token');
    const response = await axios.get('http://localhost:8000/auditor/stats/', {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  getFlaggedTransactions: async () => {
    const token = localStorage.getItem('token');
    const response = await axios.get('http://localhost:8000/auditor/flagged-transactions/', {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  getHighRiskProcurements: async () => {
    const token = localStorage.getItem('token');
    const response = await axios.get('http://localhost:8000/auditor/high-risk-procurements/', {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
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

const SimpleBarChart = ({ data, title }) => {
  const maxValue = Math.max(...data.map(item => item.value), 1);
  
  return (
    <div className="bg-white rounded-lg p-4">
      <h3 className="text-sm font-semibold text-gray-800 mb-4">{title}</h3>
      <div className="space-y-3">
        {data.map((item, index) => (
          <div key={index} className="flex items-center">
            <span className="text-xs text-gray-600 w-24 truncate mr-3">{item.label}</span>
            <div className="flex-1">
              <div className="w-full bg-gray-100 rounded-full h-2">
                <div
                  className="h-2 rounded-full bg-gradient-to-r from-blue-500 to-blue-600 transition-all duration-500"
                  style={{
                    width: `${(item.value / maxValue) * 100}%`
                  }}
                ></div>
              </div>
            </div>
            <span className="text-xs font-medium text-gray-800 ml-3 w-8 text-right">
              {item.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

const SimpleDonutChart = ({ data, title }) => {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const colors = ['#3b82f6', '#10b981', '#ef4444', '#f59e0b', '#8b5cf6'];

  if (total === 0) {
    return (
      <div className="bg-white rounded-lg p-4">
        <h3 className="text-sm font-semibold text-gray-800 mb-4">{title}</h3>
        <div className="text-center text-gray-500 py-4">
          <p className="text-xs">No data available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg p-4">
      <h3 className="text-sm font-semibold text-gray-800 mb-4">{title}</h3>
      <div className="flex items-center">
        <div className="relative w-20 h-20 mr-4">
          <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
            {data.map((item, index) => {
              const percentage = (item.value / total) * 100;
              const start = data.slice(0, index).reduce((sum, i) => sum + (i.value / total) * 100, 0);
              
              return (
                <circle
                  key={index}
                  cx="50"
                  cy="50"
                  r="40"
                  fill="transparent"
                  stroke={colors[index % colors.length]}
                  strokeWidth="20"
                  strokeDasharray={`${percentage} ${100 - percentage}`}
                  strokeDashoffset={-start}
                />
              );
            })}
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-sm font-bold text-gray-800 transform rotate-90">
              {total}
            </span>
          </div>
        </div>
        <div className="flex-1">
          <div className="space-y-2">
            {data.map((item, index) => (
              <div key={index} className="flex items-center justify-between text-xs">
                <div className="flex items-center">
                  <div
                    className="w-2 h-2 rounded-full mr-2"
                    style={{ backgroundColor: colors[index % colors.length] }}
                  ></div>
                  <span className="text-gray-600">{item.label}</span>
                </div>
                <span className="font-medium text-gray-800">
                  {Math.round((item.value / total) * 100)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const CompleteControllerDashboard = () => {
  const navigate = useNavigate();
  const { transactions, procurements, loading } = useData();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [userProfile, setUserProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  
  // Search and Filter States
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({
    status: "",
    progress: 0,
    risk_level: ""
  });

  // Analytics States
  const [analyticsData, setAnalyticsData] = useState({
    dashboardStats: null,
    departmentStats: [],
    monthlyTrends: [],
    riskDistribution: [],
    statusDistribution: [],
    topTransactions: [],
    procurementStatus: [],
    fraudAnalytics: null,
    auditorStats: null,
    flaggedTransactions: [],
    highRiskProcurements: [],
    loading: true,
    error: null
  });

  // Stats State
  const [stats, setStats] = useState({
    totalTransactions: 0,
    totalAmount: 0,
    activeProcurements: 0,
    flaggedTransactions: 0,
    totalProcurements: 0,
    procurementBudget: 0,
    highRiskProcurements: 0,
    complianceRate: 0,
    previousComplianceRate: 85
  });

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
      } catch (error) {
        console.error('Error fetching user profile:', error);
        setUserProfile({
          full_name: localStorage.getItem('userName') || 'Admin User',
          email: localStorage.getItem('userEmail') || 'admin@example.com',
          role: localStorage.getItem('userRole') || 'admin',
          department: 'Administration'
        });
      } finally {
        setProfileLoading(false);
      }
    };
    
    fetchUserProfile();
  }, []);

  // Calculate statistics
  useEffect(() => {
    if (transactions && procurements) {
      const totalTransactions = transactions.length;
      const totalAmount = transactions.reduce((sum, txn) => sum + (txn.transaction_amount || 0), 0);
      const activeProcurements = procurements.filter(proc => 
        proc.status && proc.status.toLowerCase() !== "completed"
      ).length;
      const flaggedTransactions = transactions.filter(txn => txn.flagged).length;
      const totalProcurements = procurements.length;
      const procurementBudget = procurements.reduce((sum, proc) => sum + (proc.budget || 0), 0);
      const highRiskProcurements = procurements.filter(proc => 
        proc.risk_level && proc.risk_level.toLowerCase() === "high"
      ).length;
      
      const complianceRate = totalTransactions > 0 
        ? Math.round(((totalTransactions - flaggedTransactions) / totalTransactions) * 100)
        : 100;

      setStats(prev => ({
        ...prev,
        totalTransactions,
        totalAmount,
        activeProcurements,
        flaggedTransactions,
        totalProcurements,
        procurementBudget,
        highRiskProcurements,
        complianceRate
      }));
    }
  }, [transactions, procurements]);

  // Fetch all analytics data
  const fetchAnalyticsData = async () => {
    try {
      setAnalyticsData(prev => ({ ...prev, loading: true, error: null }));
      
      const [
        dashboardStats,
        departmentStats,
        monthlyTrends,
        riskDistribution,
        statusDistribution,
        topTransactions,
        procurementStatus,
        fraudAnalytics,
        auditorStats,
        flaggedTransactions,
        highRiskProcurements
      ] = await Promise.all([
        api.getDashboardStats(),
        api.getTransactionsByDepartment(),
        api.getMonthlyTrends(),
        api.getRiskDistribution(),
        api.getStatusDistribution(),
        api.getTopTransactions(8),
        api.getProcurementStatus(),
        api.getFraudAnalytics(),
        api.getAuditorStats(),
        api.getFlaggedTransactions(),
        api.getHighRiskProcurements()
      ]);

      setAnalyticsData({
        dashboardStats,
        departmentStats,
        monthlyTrends,
        riskDistribution,
        statusDistribution,
        topTransactions,
        procurementStatus,
        fraudAnalytics,
        auditorStats,
        flaggedTransactions,
        highRiskProcurements,
        loading: false,
        error: null
      });
    } catch (error) {
      console.error('Error fetching analytics data:', error);
      setAnalyticsData(prev => ({
        ...prev,
        loading: false,
        error: error.response?.data?.detail || 'Failed to fetch analytics data'
      }));
    }
  };

  useEffect(() => {
    fetchAnalyticsData();
  }, []);

  // Filter transactions
  const filteredTransactions = transactions.filter((txn) => {
    const matchesSearch =
      txn.transaction_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (txn.transaction_description || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      (txn.department || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      (txn.payee || "").toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "flagged" && txn.flagged) ||
      (statusFilter !== "flagged" &&
        (txn.status || "").toLowerCase() === statusFilter.toLowerCase());

    return matchesSearch && matchesStatus;
  });

  // Filter procurements
  const filteredProcurements = procurements.filter((proc) => {
    const matchesSearch =
      proc.procurement_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      proc.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      proc.department?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "all" ||
      (proc.status?.toLowerCase() === statusFilter.toLowerCase());

    return matchesSearch && matchesStatus;
  });

  // Recent data
  const recentTransactions = transactions
    .sort((a, b) => new Date(b.transaction_date) - new Date(a.transaction_date))
    .slice(0, 5);

  const recentProcurements = procurements
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 5);

  // Chart data
  const chartData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    transactions: [45, 52, 38, 64, 48, 32, 28],
    flagged: [2, 3, 1, 5, 2, 1, 0]
  };

  // Helper functions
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

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString();
    } catch (error) {
      return "-";
    }
  };

  const getStatusColor = (status) => {
    if (!status) return "bg-gray-100 text-gray-800";
    
    switch (status.toLowerCase()) {
      case "completed":
      case "approved":
        return "bg-green-100 text-green-800";
      case "pending":
      case "open":
        return "bg-yellow-100 text-yellow-800";
      case "in progress":
        return "bg-blue-100 text-blue-800";
      case "flagged":
      case "high":
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getRiskColor = (riskLevel) => {
    if (!riskLevel) return "bg-gray-100 text-gray-800";
    
    switch (riskLevel.toLowerCase()) {
      case "low":
        return "bg-green-100 text-green-800";
      case "medium":
        return "bg-yellow-100 text-yellow-800";
      case "high":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  // Procurement management functions
  const startEditing = (procurement) => {
    setEditingId(procurement.id);
    setEditForm({
      status: procurement.status || "",
      progress: procurement.progress || 0,
      risk_level: procurement.risk_level || ""
    });
  };

  const saveChanges = async (procurementId) => {
    try {
      // API call would go here
      console.log("Saving changes for procurement:", procurementId, editForm);
      setEditingId(null);
      alert("Procurement updated successfully!");
    } catch (error) {
      console.error("Error updating procurement:", error);
      alert("Failed to update procurement");
    }
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditForm({
      status: "",
      progress: 0,
      risk_level: ""
    });
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm(prev => ({
      ...prev,
      [name]: name === 'progress' ? parseInt(value) : value
    }));
  };

  // Report Generation
  const generatePDFReport = () => {
    const doc = new jsPDF();
    
    doc.setFontSize(20);
    doc.setTextColor(40, 40, 40);
    doc.text("e-Corruption Transaction Report", 105, 15, { align: "center" });
    
    doc.setFontSize(12);
    doc.setTextColor(100, 100, 100);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 105, 22, { align: "center" });
    doc.text(`Generated by: ${userProfile?.full_name || 'Admin'}`, 105, 29, { align: "center" });
    
    const tableData = filteredTransactions.map(txn => [
      txn.transaction_id || "-",
      new Date(txn.transaction_date).toLocaleDateString(),
      `F ${txn.transaction_amount?.toLocaleString() || "0"}`,
      txn.department || "-",
      txn.payee || "-",
      txn.status || "Unknown",
      txn.flagged ? "Yes" : "No"
    ]);
    
    autoTable(doc, {
      startY: 40,
      head: [["ID", "Date", "Amount", "Department", "Payee", "Status", "Flagged"]],
      body: tableData,
      theme: "grid",
      headStyles: {
        fillColor: [41, 128, 185],
        textColor: 255,
        fontStyle: "bold"
      },
      alternateRowStyles: {
        fillColor: [240, 240, 240]
      },
      styles: {
        fontSize: 8,
        cellPadding: 2
      }
    });
    
    doc.save(`e-corruption-report-${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  const generateComplianceReport = () => {
    const doc = new jsPDF();
    
    doc.setFontSize(20);
    doc.setTextColor(40, 40, 40);
    doc.text("e-Corruption Compliance Report", 105, 15, { align: "center" });
    
    doc.setFontSize(12);
    doc.setTextColor(100, 100, 100);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 105, 22, { align: "center" });
    doc.text(`Generated by: ${userProfile?.full_name || 'Auditor'}`, 105, 29, { align: "center" });
    
    // Summary
    doc.setFontSize(16);
    doc.setTextColor(40, 40, 40);
    doc.text("Summary Statistics", 14, 45);
    
    doc.setFontSize(12);
    doc.text(`Total Transactions: ${stats.totalTransactions}`, 14, 55);
    doc.text(`Total Amount: ${formatCurrency(stats.totalAmount)}`, 14, 62);
    doc.text(`Flagged Transactions: ${stats.flaggedTransactions}`, 14, 69);
    doc.text(`Compliance Rate: ${stats.complianceRate}%`, 14, 76);
    
    doc.save(`compliance-report-${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  const complianceTrend = stats.complianceRate - stats.previousComplianceRate;

  if (loading || profileLoading) {
    return (
      <div className="flex min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50/30 items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent mx-auto"></div>
          <p className="mt-4 text-gray-600 font-medium">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  // Transform data for charts
  const departmentChartData = analyticsData.departmentStats?.map(dept => ({
    label: dept.department?.substring(0, 12) || 'Unknown',
    value: dept.transaction_count || 0
  }))?.slice(0, 5) || [];

  const statusChartData = analyticsData.statusDistribution?.map(status => ({
    label: (status.status || 'pending').charAt(0).toUpperCase() + (status.status || 'pending').slice(1),
    value: status.count || 0
  })) || [];

  const riskChartData = analyticsData.riskDistribution?.map(risk => ({
    label: (risk.risk_level || 'low').charAt(0).toUpperCase() + (risk.risk_level || 'low').slice(1),
    value: risk.count || 0
  })) || [];

  const procurementStatusData = analyticsData.procurementStatus?.map(status => ({
    label: (status.status || 'unknown').charAt(0).toUpperCase() + (status.status || 'unknown').slice(1),
    value: status.count || 0
  })) || [];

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
              <p className="text-xs text-gray-400 mt-1">Financial Integrity Platform</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1 mt-4">
          {[
            { id: "dashboard", label: "Dashboard", icon: Home },
            { id: "transactions", label: "Transactions", icon: RefreshCcw },
            { id: "analytics", label: "Analytics", icon: BarChart2 },
            { id: "procurements", label: "Procurement", icon: ShoppingCart },
            { id: "auditor", label: "Auditor", icon: Shield },
            { id: "reports", label: "Reports", icon: FileBarChart },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center w-full px-4 py-3 text-sm rounded-xl transition-all duration-300 ${
                activeTab === item.id 
                  ? "bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg" 
                  : "text-gray-300 hover:bg-gray-700/50 hover:text-white"
              }`}
            >
              <item.icon size={18} className="mr-3" />
              {item.label}
              {item.id === "transactions" && stats.flaggedTransactions > 0 && (
                <span className="ml-auto bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                  {stats.flaggedTransactions}
                </span>
              )}
            </button>
          ))}
        </nav>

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
              <p className="text-sm font-medium truncate">{userProfile?.full_name}</p>
              <p className="text-xs text-gray-400 capitalize truncate">{userProfile?.role}</p>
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
        <header className="sticky top-0 h-16 bg-white/80 backdrop-blur-lg border-b border-gray-200/50 flex items-center justify-between px-6 z-40">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Cpu size={20} className="text-blue-600" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-gray-900 capitalize">
                  {activeTab === "dashboard" ? "Executive Dashboard" : 
                   activeTab === "transactions" ? "Transaction Intelligence" :
                   activeTab === "analytics" ? "Advanced Analytics" :
                   activeTab === "procurements" ? "Procurement Hub" :
                   activeTab === "auditor" ? "Compliance Center" : 
                   activeTab === "reports" ? "Report Generator" : "Dashboard"}
                </h1>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <button className="relative p-2 text-gray-500 hover:text-gray-700 transition-colors hover:bg-gray-100 rounded-lg">
              <Bell size={20} />
              {stats.flaggedTransactions > 0 && (
                <span className="absolute -top-1 -right-1 h-5 w-5 bg-gradient-to-r from-red-500 to-red-600 text-white text-xs rounded-full flex items-center justify-center animate-pulse">
                  {stats.flaggedTransactions}
                </span>
              )}
            </button>
            
            <div className="relative">
              <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search..." 
                className="pl-10 pr-4 py-2 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent w-64 text-sm transition-all duration-300"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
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
                    {userProfile?.full_name || 'Loading...'}
                  </p>
                  <p className="text-xs text-gray-500 capitalize">
                    {userProfile?.role || 'User'}
                  </p>
                </div>
                
                <ChevronDown size={16} className={`text-gray-400 transition-transform duration-300 ${
                  isProfileMenuOpen ? 'rotate-180' : ''
                }`} />
              </button>
              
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
                        <p className="font-semibold text-gray-900 truncate">{userProfile?.full_name}</p>
                        <p className="text-sm text-gray-500 truncate">{userProfile?.email}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="py-1">
                    <button
                      onClick={() => navigate("/profile")}
                      className="flex items-center w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                    >
                      <User size={16} className="mr-3" />
                      Profile Settings
                    </button>
                    <div className="border-t border-gray-100 my-1"></div>
                    <button
                      onClick={() => {
                        localStorage.clear();
                        navigate("/login");
                      }}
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
                      Welcome back, {userProfile?.full_name?.split(' ')[0] || 'Admin'}! 👋
                    </h2>
                    <p className="text-blue-100">
                      Here's what's happening with your financial oversight today
                    </p>
                  </div>
                  <div className="hidden lg:block">
                    <div className="flex items-center space-x-2 bg-white/20 backdrop-blur-sm rounded-xl px-4 py-2">
                      <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                      <span className="text-sm">System Active</span>
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                  <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm">
                    <p className="text-2xl font-bold">{stats.totalTransactions}</p>
                    <p className="text-sm text-blue-200">Transactions</p>
                  </div>
                  <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm">
                    <p className="text-2xl font-bold">{formatCurrency(stats.totalAmount)}</p>
                    <p className="text-sm text-blue-200">Total Amount</p>
                  </div>
                  <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm">
                    <p className="text-2xl font-bold">{stats.flaggedTransactions}</p>
                    <p className="text-sm text-blue-200">Flagged</p>
                  </div>
                  <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm">
                    <p className="text-2xl font-bold">{stats.complianceRate}%</p>
                    <p className="text-sm text-blue-200">Compliance</p>
                  </div>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                  title="Total Transactions"
                  value={formatNumber(stats.totalTransactions)}
                  change={12}
                  icon={RefreshCcw}
                  color="text-blue-600"
                  subtitle="Financial activities tracked"
                />
                
                <StatCard
                  title="Total Amount"
                  value={formatCurrency(stats.totalAmount)}
                  change={8}
                  icon={DollarSign}
                  color="text-green-600"
                  subtitle="Cumulative transaction value"
                />
                
                <StatCard
                  title="Active Procurements"
                  value={formatNumber(stats.activeProcurements)}
                  change={-2}
                  icon={ShoppingCart}
                  color="text-orange-600"
                  subtitle="Ongoing projects"
                />
                
                <StatCard
                  title="Compliance Rate"
                  value={`${stats.complianceRate}%`}
                  change={complianceTrend}
                  icon={ShieldCheck}
                  color="text-purple-600"
                  subtitle="Policy adherence"
                />
              </div>

              {/* Charts and Recent Activity */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Transaction Chart */}
                <div className="lg:col-span-2">
                  <ChartCard title="Weekly Transaction Activity">
                    <TransactionChart data={chartData} />
                  </ChartCard>
                </div>
                
                {/* Quick Actions */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Quick Actions</h3>
                  <button
                    onClick={generatePDFReport}
                    className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200 rounded-xl hover:shadow-md transition-all duration-300"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <FileCheck size={20} className="text-blue-600" />
                      </div>
                      <div className="text-left">
                        <p className="font-semibold text-gray-900">Generate Report</p>
                        <p className="text-sm text-gray-600">Create compliance PDF</p>
                      </div>
                    </div>
                    <ArrowRight size={20} className="text-gray-400" />
                  </button>
                  
                  <button
                    onClick={() => setActiveTab("transactions")}
                    className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-red-50 to-red-100 border border-red-200 rounded-xl hover:shadow-md transition-all duration-300"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-red-100 rounded-lg">
                        <AlertTriangle size={20} className="text-red-600" />
                      </div>
                      <div className="text-left">
                        <p className="font-semibold text-gray-900">Review Flagged</p>
                        <p className="text-sm text-gray-600">{stats.flaggedTransactions} items need attention</p>
                      </div>
                    </div>
                    <ArrowRight size={20} className="text-gray-400" />
                  </button>
                  
                  <button
                    onClick={() => setActiveTab("analytics")}
                    className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-green-50 to-green-100 border border-green-200 rounded-xl hover:shadow-md transition-all duration-300"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-green-100 rounded-lg">
                        <BarChart3 size={20} className="text-green-600" />
                      </div>
                      <div className="text-left">
                        <p className="font-semibold text-gray-900">View Analytics</p>
                        <p className="text-sm text-gray-600">Detailed insights</p>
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
                    {recentTransactions.map((txn) => (
                      <div key={txn.id} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors">
                        <div className="flex items-center space-x-3">
                          <div className={`p-2 rounded-lg ${txn.flagged ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                            {txn.flagged ? <FileWarning size={16} /> : <FileCheck size={16} />}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{txn.transaction_id}</p>
                            <p className="text-sm text-gray-500">{txn.department}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-gray-900">{formatCurrency(txn.transaction_amount)}</p>
                          <p className="text-xs text-gray-500">{formatDate(txn.transaction_date)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </ChartCard>

                {/* Recent Procurements */}
                <ChartCard title="Recent Procurements" action={() => setActiveTab("procurements")} actionLabel="View All">
                  <div className="space-y-3">
                    {recentProcurements.map((proc) => (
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
                    ))}
                  </div>
                </ChartCard>
              </div>
            </div>
          )}

          {/* TRANSACTIONS TAB */}
          {activeTab === "transactions" && (
            <div className="space-y-6">
              {/* Report Generation Card */}
              <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl shadow-lg p-6 text-white">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold mb-2">Generate Transaction Report</h2>
                    <p className="text-blue-100 text-sm">
                      Create comprehensive PDF report with filtering options and summary statistics
                    </p>
                  </div>
                  <button 
                    onClick={generatePDFReport} 
                    disabled={filteredTransactions.length === 0}
                    className="flex items-center bg-white text-blue-700 hover:bg-blue-50 disabled:bg-gray-300 disabled:text-gray-500 px-6 py-3 rounded-xl font-semibold transition-all duration-300 shadow-lg hover:shadow-xl whitespace-nowrap disabled:cursor-not-allowed"
                  >
                    <Download size={18} className="mr-2" />
                    Generate PDF
                  </button>
                </div>
              </div>

              {/* Filters */}
              <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Filter Transactions</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
                  <select 
                    className="border border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                  >
                    <option value="all">All Dates</option>
                    <option value="today">Today</option>
                    <option value="week">This Week</option>
                    <option value="month">This Month</option>
                  </select>
                </div>
              </div>

              {/* Summary Stats */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Transactions</p>
                      <p className="text-2xl font-bold text-gray-900">{filteredTransactions.length}</p>
                    </div>
                    <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
                      <RefreshCcw size={20} />
                    </div>
                  </div>
                </div>
                
                <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Flagged Transactions</p>
                      <p className="text-2xl font-bold text-red-600">{filteredTransactions.filter(txn => txn.flagged).length}</p>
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

              {/* Transactions Table */}
              <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <h2 className="text-lg font-semibold text-gray-900">
                    Transactions ({filteredTransactions.length})
                  </h2>
                  <span className="text-sm text-gray-500">
                    Generated by: {userProfile?.full_name || 'Admin'}
                  </span>
                </div>
                
                {filteredTransactions.length === 0 ? (
                  <div className="p-8 text-center text-gray-500">
                    <FileText size={48} className="mx-auto mb-4 text-gray-300" />
                    <p className="text-lg font-medium text-gray-900 mb-2">No transactions found</p>
                    <p className="text-gray-600">Try adjusting your search criteria</p>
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
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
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
                            <td className="px-6 py-4">
                              <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                                View Details
                              </button>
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

          {/* ANALYTICS TAB */}
          {activeTab === "analytics" && (
            <div className="space-y-6">
              {/* Title Section */}
              <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                  Advanced Analytics & Insights
                </h1>
                <p className="text-gray-600">
                  Comprehensive analysis of transactions and procurement activities
                </p>
              </div>

              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                  title="Total Transactions"
                  value={formatNumber(analyticsData.dashboardStats?.total_transactions || 0)}
                  change={12}
                  icon={RefreshCcw}
                  color="text-blue-600"
                  subtitle="Financial activities"
                  loading={analyticsData.loading}
                />
                
                <StatCard
                  title="Total Amount"
                  value={formatCurrency(analyticsData.dashboardStats?.total_transaction_amount || 0)}
                  change={8}
                  icon={DollarSign}
                  color="text-green-600"
                  subtitle="Cumulative value"
                  loading={analyticsData.loading}
                />
                
                <StatCard
                  title="Flagged Transactions"
                  value={formatNumber(analyticsData.dashboardStats?.flagged_transactions || 0)}
                  change={-5}
                  icon={AlertTriangle}
                  color="text-red-600"
                  subtitle="Requiring review"
                  loading={analyticsData.loading}
                />
                
                <StatCard
                  title="Compliance Rate"
                  value={`${analyticsData.dashboardStats?.compliance_rate || 0}%`}
                  change={2}
                  icon={ShieldCheck}
                  color="text-purple-600"
                  subtitle="Policy adherence"
                  loading={analyticsData.loading}
                />
              </div>

              {/* Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ChartCard title="Transactions by Department">
                  <SimpleBarChart
                    data={departmentChartData}
                    title="Department Distribution"
                  />
                </ChartCard>
                
                <ChartCard title="Transaction Status Distribution">
                  <SimpleDonutChart
                    data={statusChartData}
                    title="Status Overview"
                  />
                </ChartCard>
              </div>

              {/* Second Row Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ChartCard title="Risk Level Distribution">
                  <SimpleDonutChart
                    data={riskChartData}
                    title="Risk Analysis"
                  />
                </ChartCard>
                
                <ChartCard title="Procurement Status">
                  <SimpleDonutChart
                    data={procurementStatusData}
                    title="Project Status"
                  />
                </ChartCard>
              </div>

              {/* Top Transactions Table */}
              <ChartCard title="Top Transactions by Amount" action={() => setActiveTab("transactions")}>
                {analyticsData.topTransactions?.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <FileText size={32} className="mx-auto mb-3 text-gray-300" />
                    <p>No transaction data available</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {analyticsData.topTransactions?.map((txn, i) => (
                          <tr key={i} className="hover:bg-gray-50 transition-colors">
                            <td className="px-4 py-3 font-medium text-gray-900">
                              #{txn.transaction_id?.toString().substring(0, 8) || 'N/A'}
                            </td>
                            <td className="px-4 py-3 font-bold text-blue-600">
                              {formatCurrency(txn.amount)}
                            </td>
                            <td className="px-4 py-3 text-gray-700">{txn.department || 'General'}</td>
                            <td className="px-4 py-3">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                txn.flagged 
                                  ? 'bg-red-100 text-red-800' 
                                  : 'bg-green-100 text-green-800'
                              }`}>
                                {txn.flagged ? 'Flagged' : 'Normal'}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-gray-500">
                              {txn.transaction_date ? new Date(txn.transaction_date).toLocaleDateString() : '-'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </ChartCard>

              {/* Fraud Analytics */}
              {analyticsData.fraudAnalytics && (
                <ChartCard title="Fraud Detection Analytics">
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="bg-blue-50 rounded-lg p-4 text-center">
                        <p className="text-2xl font-bold text-blue-600">{analyticsData.fraudAnalytics.total_transactions || 0}</p>
                        <p className="text-sm text-gray-600">Total</p>
                      </div>
                      <div className="bg-red-50 rounded-lg p-4 text-center">
                        <p className="text-2xl font-bold text-red-600">{analyticsData.fraudAnalytics.flagged_transactions || 0}</p>
                        <p className="text-sm text-gray-600">Flagged</p>
                      </div>
                      <div className="bg-green-50 rounded-lg p-4 text-center">
                        <p className="text-2xl font-bold text-green-600">{analyticsData.fraudAnalytics.compliance_rate || 0}%</p>
                        <p className="text-sm text-gray-600">Compliance</p>
                      </div>
                      <div className="bg-purple-50 rounded-lg p-4 text-center">
                        <p className="text-2xl font-bold text-purple-600">
                          {analyticsData.fraudAnalytics.fraud_categories ? 
                            Object.values(analyticsData.fraudAnalytics.fraud_categories).reduce((a, b) => a + b, 0) : 0}
                        </p>
                        <p className="text-sm text-gray-600">Detections</p>
                      </div>
                    </div>
                    
                    {analyticsData.fraudAnalytics.fraud_categories && (
                      <div className="space-y-3">
                        {Object.entries(analyticsData.fraudAnalytics.fraud_categories).map(([key, value]) => (
                          <div key={key} className="flex items-center justify-between">
                            <span className="text-sm text-gray-600 capitalize">
                              {key.replace('_', ' ')}
                            </span>
                            <div className="flex items-center space-x-3">
                              <div className="w-32 bg-gray-200 rounded-full h-2">
                                <div 
                                  className="bg-red-500 h-2 rounded-full" 
                                  style={{ 
                                    width: `${(value / Math.max(...Object.values(analyticsData.fraudAnalytics.fraud_categories))) * 100}%` 
                                  }}
                                ></div>
                              </div>
                              <span className="text-sm font-medium text-gray-900 w-8 text-right">{value}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </ChartCard>
              )}
            </div>
          )}

          {/* PROCUREMENTS TAB */}
          {activeTab === "procurements" && (
            <div className="space-y-6">
              {/* Filters */}
              <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Filter Procurements</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
                    <option value="cancelled">Cancelled</option>
                  </select>
                  <select 
                    className="border border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                  >
                    <option value="all">All Risk Levels</option>
                    <option value="low">Low Risk</option>
                    <option value="medium">Medium Risk</option>
                    <option value="high">High Risk</option>
                  </select>
                </div>
              </div>

              {/* Summary Stats */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Procurements</p>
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
                      <p className="text-sm font-medium text-gray-600">In Progress</p>
                      <p className="text-2xl font-bold text-orange-600">
                        {filteredProcurements.filter(p => p.status?.toLowerCase() === 'in progress').length}
                      </p>
                    </div>
                    <div className="p-3 bg-orange-100 text-orange-600 rounded-xl">
                      <RefreshCcw size={20} />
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

              {/* Procurements Table */}
              <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <h2 className="text-lg font-semibold text-gray-900">
                    Procurement Projects ({filteredProcurements.length})
                  </h2>
                  <span className="text-sm text-gray-500">
                    Click edit to update status
                  </span>
                </div>
                
                {filteredProcurements.length === 0 ? (
                  <div className="p-8 text-center text-gray-500">
                    <FileText size={48} className="mx-auto mb-4 text-gray-300" />
                    <p className="text-lg font-medium text-gray-900 mb-2">No procurements found</p>
                    <p className="text-gray-600">Try adjusting your search criteria</p>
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
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Progress</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Risk</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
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
                            
                            {/* Status Cell */}
                            <td className="px-6 py-4">
                              {editingId === proc.id ? (
                                <select
                                  name="status"
                                  value={editForm.status}
                                  onChange={handleEditChange}
                                  className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm w-full"
                                >
                                  <option value="">Select Status</option>
                                  <option value="Open">Open</option>
                                  <option value="In Progress">In Progress</option>
                                  <option value="Completed">Completed</option>
                                  <option value="Cancelled">Cancelled</option>
                                </select>
                              ) : (
                                <span className={`px-3 py-1 rounded-full text-xs ${getStatusColor(proc.status)}`}>
                                  {proc.status || "Not Set"}
                                </span>
                              )}
                            </td>
                            
                            {/* Progress Cell */}
                            <td className="px-6 py-4">
                              {editingId === proc.id ? (
                                <div className="flex items-center space-x-3">
                                  <input
                                    type="range"
                                    name="progress"
                                    min="0"
                                    max="100"
                                    value={editForm.progress}
                                    onChange={handleEditChange}
                                    className="w-24"
                                  />
                                  <span className="text-sm w-10">{editForm.progress}%</span>
                                </div>
                              ) : (
                                <div className="flex items-center space-x-3">
                                  <div className="w-20 bg-gray-200 h-2 rounded-full">
                                    <div
                                      className="bg-blue-600 h-2 rounded-full"
                                      style={{ width: `${proc.progress || 0}%` }}
                                    ></div>
                                  </div>
                                  <span className="text-sm w-10">{proc.progress || 0}%</span>
                                </div>
                              )}
                            </td>
                            
                            {/* Risk Level Cell */}
                            <td className="px-6 py-4">
                              {editingId === proc.id ? (
                                <select
                                  name="risk_level"
                                  value={editForm.risk_level}
                                  onChange={handleEditChange}
                                  className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm w-full"
                                >
                                  <option value="">Select Risk</option>
                                  <option value="Low">Low</option>
                                  <option value="Medium">Medium</option>
                                  <option value="High">High</option>
                                </select>
                              ) : (
                                <span className={`px-3 py-1 rounded-full text-xs ${getRiskColor(proc.risk_level)}`}>
                                  {proc.risk_level || "Not Set"}
                                </span>
                              )}
                            </td>
                            
                            {/* Actions Cell */}
                            <td className="px-6 py-4">
                              {editingId === proc.id ? (
                                <div className="flex space-x-2">
                                  <button
                                    onClick={() => saveChanges(proc.id)}
                                    className="p-1.5 bg-green-500 text-white rounded-lg hover:bg-green-600"
                                    title="Save"
                                  >
                                    <Save size={14} />
                                  </button>
                                  <button
                                    onClick={cancelEditing}
                                    className="p-1.5 bg-red-500 text-white rounded-lg hover:bg-red-600"
                                    title="Cancel"
                                  >
                                    <X size={14} />
                                  </button>
                                </div>
                              ) : (
                                <button
                                  onClick={() => startEditing(proc)}
                                  className="p-1.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                                  title="Edit"
                                >
                                  <Edit size={14} />
                                </button>
                              )}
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

          {/* AUDITOR TAB */}
          {activeTab === "auditor" && (
            <div className="space-y-6">
              {/* Quick Report Generation */}
              <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl shadow-lg p-6 text-white">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold mb-2">Generate Compliance Report</h2>
                    <p className="text-blue-100 text-sm max-w-2xl">
                      Create comprehensive PDF report detailing all flagged transactions, high-risk procurements, and compliance metrics for regulatory review.
                    </p>
                  </div>
                  <button
                    onClick={generateComplianceReport}
                    className="flex items-center bg-white text-blue-700 hover:bg-blue-50 px-6 py-3 rounded-xl font-semibold transition-all duration-300 shadow-lg hover:shadow-xl whitespace-nowrap"
                  >
                    <Download size={18} className="mr-2" />
                    Generate Report
                  </button>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                  title="Total Transactions"
                  value={formatNumber(analyticsData.auditorStats?.total_transactions || stats.totalTransactions)}
                  change={12}
                  icon={RefreshCcw}
                  color="text-blue-600"
                  subtitle="Financial activities"
                />
                
                <StatCard
                  title="Flagged Transactions"
                  value={formatNumber(analyticsData.auditorStats?.flagged_transactions || stats.flaggedTransactions)}
                  change={-5}
                  icon={AlertTriangle}
                  color="text-red-600"
                  subtitle="Requiring investigation"
                />
                
                <StatCard
                  title="Total Procurements"
                  value={formatNumber(analyticsData.auditorStats?.total_procurements || stats.totalProcurements)}
                  change={8}
                  icon={ShoppingCart}
                  color="text-green-600"
                  subtitle="Projects tracked"
                />
                
                <StatCard
                  title="High-Risk Procurements"
                  value={formatNumber(analyticsData.auditorStats?.high_risk_procurements || stats.highRiskProcurements)}
                  change={3}
                  icon={Shield}
                  color="text-orange-600"
                  subtitle="Enhanced scrutiny needed"
                />
              </div>

              {/* Compliance Overview */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1 bg-white rounded-xl shadow-lg border border-gray-100 p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Compliance Overview</h3>
                  <div className="text-center mb-4">
                    <div className="relative inline-block">
                      <div className="w-32 h-32 relative">
                        <svg className="w-full h-full" viewBox="0 0 36 36">
                          <path
                            d="M18 2.0845
                              a 15.9155 15.9155 0 0 1 0 31.831
                              a 15.9155 15.9155 0 0 1 0 -31.831"
                            fill="none"
                            stroke="#E5E7EB"
                            strokeWidth="3"
                          />
                          <path
                            d="M18 2.0845
                              a 15.9155 15.9155 0 0 1 0 31.831
                              a 15.9155 15.9155 0 0 1 0 -31.831"
                            fill="none"
                            stroke={stats.complianceRate >= 90 ? "#10B981" : stats.complianceRate >= 75 ? "#F59E0B" : "#EF4444"}
                            strokeWidth="3"
                            strokeDasharray={`${stats.complianceRate}, 100`}
                          />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center flex-col">
                          <span className="text-2xl font-bold text-gray-900">
                            {stats.complianceRate}%
                          </span>
                          <span className="text-xs text-gray-500">Compliant</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Total Transactions</span>
                      <span className="font-semibold">{stats.totalTransactions}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Flagged Items</span>
                      <span className="font-semibold text-red-600">{stats.flaggedTransactions}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Clean Transactions</span>
                      <span className="font-semibold text-green-600">{stats.totalTransactions - stats.flaggedTransactions}</span>
                    </div>
                    <div className="flex justify-between items-center pt-3 border-t border-gray-200">
                      <span className="text-sm font-medium text-gray-700">Trend</span>
                      <span className={`inline-flex items-center text-sm font-medium ${
                        complianceTrend >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {complianceTrend >= 0 ? <TrendingUpIcon size={14} className="mr-1" /> : <TrendingDownIcon size={14} className="mr-1" />}
                        {Math.abs(complianceTrend)}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Recent Activity */}
                <div className="lg:col-span-2 bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
                  <div className="p-6 border-b border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900">Recent Activity Requiring Attention</h3>
                  </div>
                  <div className="divide-y divide-gray-100">
                    {/* Flagged Transactions */}
                    <div className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="font-semibold text-gray-900 flex items-center">
                          <AlertTriangle size={18} className="mr-2 text-red-500" />
                          Flagged Transactions
                        </h4>
                        <span className="text-sm text-gray-500">{stats.flaggedTransactions} items</span>
                      </div>
                      {analyticsData.flaggedTransactions?.length === 0 ? (
                        <div className="text-center py-4 text-gray-500">
                          <CheckCircle size={32} className="mx-auto mb-2 text-green-400 opacity-50" />
                          <p>No flagged transactions</p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {analyticsData.flaggedTransactions.slice(0, 3).map((txn, i) => (
                            <div key={i} className="flex items-center justify-between p-4 bg-red-50 rounded-lg border border-red-100">
                              <div>
                                <p className="font-medium text-gray-900">{txn.transaction_id || "Unknown ID"}</p>
                                <p className="text-sm text-gray-600">{txn.department || "No department"}</p>
                              </div>
                              <div className="text-right">
                                <p className="font-bold text-red-600">{formatCurrency(txn.transaction_amount)}</p>
                                <button
                                  onClick={() => setActiveTab("transactions")}
                                  className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                                >
                                  Investigate
                                </button>
                              </div>
                            </div>
                          ))}
                          {analyticsData.flaggedTransactions.length > 3 && (
                            <button
                              onClick={() => setActiveTab("transactions")}
                              className="w-full text-center text-sm text-blue-600 hover:text-blue-800 font-medium py-2"
                            >
                              View all {analyticsData.flaggedTransactions.length} flagged transactions →
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {/* High-Risk Procurements */}
                    <div className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="font-semibold text-gray-900 flex items-center">
                          <Shield size={18} className="mr-2 text-orange-500" />
                          High-Risk Procurements
                        </h4>
                        <span className="text-sm text-gray-500">{stats.highRiskProcurements} items</span>
                      </div>
                      {analyticsData.highRiskProcurements?.length === 0 ? (
                        <div className="text-center py-4 text-gray-500">
                          <CheckCircle size={32} className="mx-auto mb-2 text-green-400 opacity-50" />
                          <p>No high-risk procurements</p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {analyticsData.highRiskProcurements.slice(0, 3).map((proc, i) => (
                            <div key={i} className="flex items-center justify-between p-4 bg-orange-50 rounded-lg border border-orange-100">
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-gray-900 truncate">{proc.title || "Untitled Project"}</p>
                                <p className="text-sm text-gray-600 truncate">{proc.department || "No department"}</p>
                              </div>
                              <div className="text-right flex-shrink-0 ml-4">
                                <p className="font-bold text-orange-600">{formatCurrency(proc.budget)}</p>
                                <button
                                  onClick={() => setActiveTab("procurements")}
                                  className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                                >
                                  Review
                                </button>
                              </div>
                            </div>
                          ))}
                          {analyticsData.highRiskProcurements.length > 3 && (
                            <button
                              onClick={() => setActiveTab("procurements")}
                              className="w-full text-center text-sm text-blue-600 hover:text-blue-800 font-medium py-2"
                            >
                              View all {analyticsData.highRiskProcurements.length} high-risk procurements →
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Fraud Detection Summary */}
              {analyticsData.fraudAnalytics && (
                <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Fraud Detection Summary</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    <div className="bg-blue-50 rounded-lg p-4 text-center">
                      <p className="text-2xl font-bold text-blue-600">{analyticsData.fraudAnalytics.total_transactions || 0}</p>
                      <p className="text-sm text-gray-600">Total Scanned</p>
                    </div>
                    <div className="bg-red-50 rounded-lg p-4 text-center">
                      <p className="text-2xl font-bold text-red-600">{analyticsData.fraudAnalytics.flagged_transactions || 0}</p>
                      <p className="text-sm text-gray-600">Fraud Detected</p>
                    </div>
                    <div className="bg-green-50 rounded-lg p-4 text-center">
                      <p className="text-2xl font-bold text-green-600">{analyticsData.fraudAnalytics.compliance_rate || 0}%</p>
                      <p className="text-sm text-gray-600">Compliance Rate</p>
                    </div>
                    <div className="bg-purple-50 rounded-lg p-4 text-center">
                      <p className="text-2xl font-bold text-purple-600">
                        {analyticsData.fraudAnalytics.fraud_categories ? 
                          Object.values(analyticsData.fraudAnalytics.fraud_categories).reduce((a, b) => a + b, 0) : 0}
                      </p>
                      <p className="text-sm text-gray-600">Total Alerts</p>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <h4 className="font-medium text-gray-900">Detection Categories</h4>
                    {analyticsData.fraudAnalytics.fraud_categories && (
                      <div className="space-y-3">
                        {Object.entries(analyticsData.fraudAnalytics.fraud_categories).map(([key, value]) => (
                          <div key={key} className="flex items-center justify-between">
                            <span className="text-sm text-gray-600 capitalize">
                              {key.replace('_', ' ')}
                            </span>
                            <div className="flex items-center space-x-3">
                              <div className="w-48 bg-gray-200 rounded-full h-2">
                                <div 
                                  className="bg-red-500 h-2 rounded-full" 
                                  style={{ 
                                    width: `${(value / Math.max(...Object.values(analyticsData.fraudAnalytics.fraud_categories))) * 100}%` 
                                  }}
                                ></div>
                              </div>
                              <span className="text-sm font-medium text-gray-900 w-8 text-right">{value}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* REPORTS TAB */}
          {activeTab === "reports" && (
            <div className="space-y-6">
              {/* Report Generation Options */}
              <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl shadow-lg p-8 text-white">
                <h2 className="text-2xl font-bold mb-2">Report Generation Hub</h2>
                <p className="text-blue-100 mb-6">
                  Generate comprehensive reports for compliance, transactions, and procurement analysis
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 hover:bg-white/20 transition-colors">
                    <div className="flex items-center space-x-3 mb-4">
                      <div className="p-3 bg-white/20 rounded-lg">
                        <FileBarChart size={24} className="text-white" />
                      </div>
                      <div>
                        <h3 className="font-semibold">Compliance Report</h3>
                        <p className="text-sm text-blue-200">Full compliance analysis</p>
                      </div>
                    </div>
                    <button
                      onClick={generateComplianceReport}
                      className="w-full bg-white text-blue-700 hover:bg-blue-50 py-2.5 rounded-lg font-medium transition-colors"
                    >
                      Generate
                    </button>
                  </div>
                  
                  <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 hover:bg-white/20 transition-colors">
                    <div className="flex items-center space-x-3 mb-4">
                      <div className="p-3 bg-white/20 rounded-lg">
                        <FileText size={24} className="text-white" />
                      </div>
                      <div>
                        <h3 className="font-semibold">Transaction Report</h3>
                        <p className="text-sm text-blue-200">All transaction data</p>
                      </div>
                    </div>
                    <button
                      onClick={generatePDFReport}
                      className="w-full bg-white text-blue-700 hover:bg-blue-50 py-2.5 rounded-lg font-medium transition-colors"
                    >
                      Generate
                    </button>
                  </div>
                  
                  <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 hover:bg-white/20 transition-colors">
                    <div className="flex items-center space-x-3 mb-4">
                      <div className="p-3 bg-white/20 rounded-lg">
                        <ShoppingCart size={24} className="text-white" />
                      </div>
                      <div>
                        <h3 className="font-semibold">Procurement Report</h3>
                        <p className="text-sm text-blue-200">Procurement analysis</p>
                      </div>
                    </div>
                    <button
                      onClick={() => alert("Procurement report generation coming soon!")}
                      className="w-full bg-white text-blue-700 hover:bg-blue-50 py-2.5 rounded-lg font-medium transition-colors"
                    >
                      Generate
                    </button>
                  </div>
                </div>
              </div>

              {/* Recent Reports */}
              <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-6">Recent Reports</h3>
                <div className="space-y-4">
                  {[
                    { id: 1, name: "Monthly Compliance Report - Nov 2024", type: "Compliance", date: "2024-11-30", size: "2.4 MB" },
                    { id: 2, name: "Transaction Analysis - Week 48", type: "Transaction", date: "2024-11-28", size: "1.8 MB" },
                    { id: 3, name: "Procurement Status Report", type: "Procurement", date: "2024-11-25", size: "3.1 MB" },
                    { id: 4, name: "Fraud Detection Summary - Oct 2024", type: "Analytics", date: "2024-11-20", size: "1.5 MB" }
                  ].map((report) => (
                    <div key={report.id} className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-lg transition-colors">
                      <div className="flex items-center space-x-4">
                        <div className={`p-3 rounded-lg ${
                          report.type === 'Compliance' ? 'bg-blue-100 text-blue-600' :
                          report.type === 'Transaction' ? 'bg-green-100 text-green-600' :
                          report.type === 'Procurement' ? 'bg-orange-100 text-orange-600' :
                          'bg-purple-100 text-purple-600'
                        }`}>
                          {report.type === 'Compliance' ? <Shield size={20} /> :
                           report.type === 'Transaction' ? <RefreshCcw size={20} /> :
                           report.type === 'Procurement' ? <ShoppingCart size={20} /> :
                           <BarChart2 size={20} />}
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
                        <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors" title="Share">
                          <Share2 size={18} />
                        </button>
                        <button className="p-2 text-gray-400 hover:text-red-600 transition-colors" title="Delete">
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Report Templates */}
              <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-6">Report Templates</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[
                    { title: "Daily Summary", desc: "Daily transaction overview", icon: Calendar, color: "blue" },
                    { title: "Weekly Analysis", desc: "Weekly trends and insights", icon: BarChart3, color: "green" },
                    { title: "Monthly Compliance", desc: "Monthly compliance report", icon: ShieldCheck, color: "purple" },
                    { title: "Quarterly Audit", desc: "Quarterly audit findings", icon: FileCheck, color: "orange" },
                    { title: "Annual Review", desc: "Annual performance review", icon: TrendingUp, color: "red" },
                    { title: "Custom Report", desc: "Create custom report", icon: FileEdit, color: "indigo" }
                  ].map((template, i) => (
                    <div key={i} className="border border-gray-200 rounded-xl p-5 hover:shadow-md transition-all duration-300 hover:border-blue-300">
                      <div className={`p-3 rounded-lg bg-${template.color}-100 text-${template.color}-600 w-fit mb-4`}>
                        <template.icon size={24} />
                      </div>
                      <h4 className="font-semibold text-gray-900 mb-2">{template.title}</h4>
                      <p className="text-sm text-gray-600 mb-4">{template.desc}</p>
                      <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                        Use Template →
                      </button>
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
                System Status: Operational
              </span>
            </div>
            <div className="flex items-center space-x-4 mt-2 md:mt-0">
              <span>v2.1.0</span>
              <span>•</span>
              <span>Last updated: {new Date().toLocaleDateString()}</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default CompleteControllerDashboard;