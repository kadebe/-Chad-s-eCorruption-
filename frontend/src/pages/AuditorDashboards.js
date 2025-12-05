import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Shield, Users, FileText, ShoppingCart, AlertTriangle, BarChart3,
  Settings, TrendingUp, TrendingDown, CheckCircle, XCircle, MoreHorizontal,
  Search, Filter, Download, Eye, Edit, Trash2, Plus, Bell, LogOut,
  Home, RefreshCcw, Calendar, DollarSign, Building, User, Mail,
  Phone, MapPin, Save, Upload, Database, Server, Cpu, HardDrive,
  Network, BarChart, PieChart, LineChart, Activity, X, UserPlus,
  ClipboardList, Target, Zap, Clock, Flag, ArrowUpRight, ArrowDownRight
} from 'lucide-react';

const AuditorDashboards = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalFlagged: 0,
    highRiskProcurements: 0,
    openCases: 0,
    complianceRate: 0,
    recentAlerts: 0,
    totalTransactions: 0,
    totalProcurements: 0
  });
  
  const [cases, setCases] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [procurements, setProcurements] = useState([]);
  const [analytics, setAnalytics] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [showNewCaseModal, setShowNewCaseModal] = useState(false);
  const [showAdvancedSearch, setShowAdvancedSearch] = useState(false);
  const [auditLogs, setAuditLogs] = useState([]);

  // Get current auditor info
  const auditorName = localStorage.getItem('userName') || 'Auditor';
  const auditorEmail = localStorage.getItem('userEmail') || 'auditor@system.com';

  // New case form state
  const [newCase, setNewCase] = useState({
    title: "",
    description: "",
    priority: "medium",
    assigned_auditor_id: "",
    related_transaction_ids: [],
    related_procurement_ids: []
  });

  // Advanced search filters
  const [searchFilters, setSearchFilters] = useState({
    minAmount: "",
    maxAmount: "",
    department: "",
    riskLevel: "",
    startDate: "",
    endDate: "",
    transactionType: "both"
  });

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userRole');
    navigate("/");
  };

  // Fetch dashboard data
  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      // Fetch all required data in parallel
      const [
        transactionsRes,
        procurementsRes,
        dashboardStatsRes,
        auditorStatsRes,
        analyticsRes,
        casesRes,
        auditLogsRes
      ] = await Promise.all([
        axios.get('http://localhost:8000/transactions/', { headers }),
        axios.get('http://localhost:8000/procurements/', { headers }),
        axios.get('http://localhost:8000/dashboard-stats/', { headers }),
        axios.get('http://localhost:8000/auditor/stats/', { headers }),
        axios.get('http://localhost:8000/analytics/dashboard-stats', { headers }),
        // These endpoints need to be implemented in your backend
        axios.get('http://localhost:8000/auditor/cases', { headers }).catch(() => ({ data: [] })),
        axios.get('http://localhost:8000/auditor/audit-logs', { headers }).catch(() => ({ data: [] }))
      ]);

      const transactionsData = transactionsRes.data;
      const procurementsData = procurementsRes.data;
      const dashboardStats = dashboardStatsRes.data;
      const auditorStats = auditorStatsRes.data;
      const analyticsData = analyticsRes.data;
      const casesData = casesRes.data || [];
      const auditLogsData = auditLogsRes.data || [];

      // Calculate statistics
      const totalFlagged = transactionsData.filter(txn => txn.flagged).length;
      const highRiskProcurements = procurementsData.filter(proc => proc.risk_level === 'high').length;
      const openCases = casesData.filter(caseItem => 
        caseItem.status === 'open' || caseItem.status === 'in_progress'
      ).length;
      
      const complianceRate = transactionsData.length > 0 
        ? Math.round(((transactionsData.length - totalFlagged) / transactionsData.length) * 100)
        : 100;

      setStats({
        totalFlagged,
        highRiskProcurements,
        openCases,
        complianceRate,
        recentAlerts: totalFlagged,
        totalTransactions: transactionsData.length,
        totalProcurements: procurementsData.length
      });

      setTransactions(transactionsData);
      setProcurements(procurementsData);
      setCases(casesData);
      setAuditLogs(auditLogsData);
      setAnalytics(analyticsData);

    } catch (error) {
      console.error('Error fetching auditor dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Handle case management actions
  const handleCaseAction = async (caseId, action, data = null) => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      switch (action) {
        case 'create':
          const response = await axios.post('http://localhost:8000/auditor/cases', data, { headers });
          alert('Case created successfully!');
          setShowNewCaseModal(false);
          break;
        
        case 'update_status':
          await axios.put(`http://localhost:8000/auditor/cases/${caseId}`, 
            { status: data.status }, 
            { headers }
          );
          alert('Case status updated!');
          break;
        
        case 'delete':
          await axios.delete(`http://localhost:8000/auditor/cases/${caseId}`, { headers });
          alert('Case deleted successfully!');
          break;
        
        default:
          break;
      }

      // Refresh data
      fetchDashboardData();
    } catch (error) {
      console.error('Error performing case action:', error);
      alert(`Error: ${error.response?.data?.detail || error.message}`);
    }
  };

  // Handle advanced search
  const handleAdvancedSearch = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const response = await axios.post('http://localhost:8000/auditor/advanced-search', 
        { 
          filters: searchFilters,
          search_type: searchFilters.transactionType
        }, 
        { headers }
      );

      setTransactions(response.data.results.filter(r => r.type === 'transaction'));
      setProcurements(response.data.results.filter(r => r.type === 'procurement'));
      setShowAdvancedSearch(false);
    } catch (error) {
      console.error('Error performing advanced search:', error);
      alert(`Search error: ${error.response?.data?.detail || error.message}`);
    }
  };

  // Handle audit log actions
  const handleAuditAction = async (action, data = null) => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      switch (action) {
        case 'export_logs':
          const response = await axios.get('http://localhost:8000/auditor/export-data?data_type=audit_logs&format=csv', { headers });
          // Create download link
          const blob = new Blob([response.data.data], { type: 'text/csv' });
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = 'audit-logs.csv';
          link.click();
          break;
        
        case 'generate_report':
          const reportResponse = await axios.get('http://localhost:8000/auditor/reports/compliance', { 
            params: data,
            headers 
          });
          // Handle report generation
          console.log('Report generated:', reportResponse.data);
          alert('Compliance report generated successfully!');
          break;
        
        default:
          break;
      }
    } catch (error) {
      console.error('Error performing audit action:', error);
      alert(`Error: ${error.response?.data?.detail || error.message}`);
    }
  };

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
      in_progress: 'bg-yellow-100 text-yellow-800',
      low: 'bg-green-100 text-green-800',
      medium: 'bg-yellow-100 text-yellow-800',
      high: 'bg-red-100 text-red-800',
      critical: 'bg-purple-100 text-purple-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  // Get priority color
  const getPriorityColor = (priority) => {
    const colors = {
      low: 'bg-green-100 text-green-800',
      medium: 'bg-yellow-100 text-yellow-800',
      high: 'bg-orange-100 text-orange-800',
      critical: 'bg-red-100 text-red-800'
    };
    return colors[priority] || 'bg-gray-100 text-gray-800';
  };

  // Mock analytics data for charts
  const analyticsData = {
    monthlyTrends: [
      { month: 'Jan', transactions: 45, flagged: 8, compliance: 82 },
      { month: 'Feb', transactions: 52, flagged: 6, compliance: 88 },
      { month: 'Mar', transactions: 48, flagged: 7, compliance: 85 },
      { month: 'Apr', transactions: 61, flagged: 12, compliance: 80 },
      { month: 'May', transactions: 55, flagged: 9, compliance: 84 },
      { month: 'Jun', transactions: 58, flagged: 5, compliance: 91 }
    ],
    riskDistribution: [
      { level: 'Low Risk', count: 65, percentage: 65 },
      { level: 'Medium Risk', count: 20, percentage: 20 },
      { level: 'High Risk', count: 10, percentage: 10 },
      { level: 'Critical', count: 5, percentage: 5 }
    ],
    departmentRisks: [
      { department: 'Public Works', riskRate: 24.5, flagged: 12, total: 49 },
      { department: 'Health', riskRate: 18.2, flagged: 8, total: 44 },
      { department: 'Education', riskRate: 15.8, flagged: 6, total: 38 },
      { department: 'Transport', riskRate: 12.3, flagged: 5, total: 41 },
      { department: 'Agriculture', riskRate: 9.1, flagged: 3, total: 33 }
    ]
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-50 items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading auditor dashboard...</p>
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
            <span className="text-lg font-bold text-white">Auditor Portal</span>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <button
            onClick={() => setActiveTab("overview")}
            className={`flex items-center w-full px-3 py-2.5 text-sm rounded-lg transition-colors ${
              activeTab === "overview" 
                ? "bg-blue-700 text-white font-medium shadow-inner" 
                : "text-blue-100 hover:bg-blue-700 hover:text-white"
            }`}
          >
            <Home size={18} className="mr-3" />
            Overview
          </button>
          
          <button
            onClick={() => setActiveTab("cases")}
            className={`flex items-center w-full px-3 py-2.5 text-sm rounded-lg transition-colors ${
              activeTab === "cases" 
                ? "bg-blue-700 text-white font-medium shadow-inner" 
                : "text-blue-100 hover:bg-blue-700 hover:text-white"
            }`}
          >
            <ClipboardList size={18} className="mr-3" />
            Case Management
          </button>
          
          <button
            onClick={() => setActiveTab("search")}
            className={`flex items-center w-full px-3 py-2.5 text-sm rounded-lg transition-colors ${
              activeTab === "search" 
                ? "bg-blue-700 text-white font-medium shadow-inner" 
                : "text-blue-100 hover:bg-blue-700 hover:text-white"
            }`}
          >
            <Search size={18} className="mr-3" />
            Advanced Search
          </button>
          
          <button
            onClick={() => setActiveTab("analytics")}
            className={`flex items-center w-full px-3 py-2.5 text-sm rounded-lg transition-colors ${
              activeTab === "analytics" 
                ? "bg-blue-700 text-white font-medium shadow-inner" 
                : "text-blue-100 hover:bg-blue-700 hover:text-white"
            }`}
          >
            <BarChart3 size={18} className="mr-3" />
            Deep Dive Analytics
          </button>
          
          <button
            onClick={() => setActiveTab("audit")}
            className={`flex items-center w-full px-3 py-2.5 text-sm rounded-lg transition-colors ${
              activeTab === "audit" 
                ? "bg-blue-700 text-white font-medium shadow-inner" 
                : "text-blue-100 hover:bg-blue-700 hover:text-white"
            }`}
          >
            <Clock size={18} className="mr-3" />
            Audit Trail
          </button>
          
          <button
            onClick={() => setActiveTab("reports")}
            className="flex items-center w-full px-3 py-2.5 text-sm rounded-lg text-blue-100 hover:bg-blue-700 hover:text-white transition-colors"
          >
            <FileText size={18} className="mr-3" />
            Reporting & Export
          </button>
        </nav>

        <button
          onClick={handleLogout}
          className="flex items-center w-full px-3 py-2.5 text-sm rounded-lg text-blue-100 hover:bg-red-600 hover:text-white transition-colors m-4"
        >
          <LogOut size={18} className="mr-3" />
          Logout
        </button>

        <div className="p-4 border-t border-blue-700">
          <div className="text-xs text-blue-300 text-center">
            Auditor System v1.0
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 ml-64 flex flex-col min-h-screen">
        {/* Header */}
        <header className="sticky top-0 h-14 bg-white shadow-sm border-b border-gray-200 flex items-center justify-between px-6 z-40">
          <h1 className="text-xl font-semibold text-gray-800 capitalize">
            {activeTab === "overview" ? "Auditor Overview" : 
             activeTab === "cases" ? "Case Management" :
             activeTab === "search" ? "Advanced Search" :
             activeTab === "analytics" ? "Deep Dive Analytics" :
             activeTab === "audit" ? "Audit Trail" :
             activeTab === "reports" ? "Reporting & Export" : activeTab}
          </h1>
          <div className="flex items-center space-x-4">
            <button className="relative p-1 text-gray-500 hover:text-gray-700 transition-colors">
              <Bell size={20} />
              {stats.totalFlagged > 0 && (
                <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                  {stats.totalFlagged}
                </span>
              )}
            </button>
            
            <div className="flex items-center space-x-3">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-800">{auditorName}</p>
                <p className="text-xs text-gray-500">Senior Auditor</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-blue-600 flex items-center justify-center text-white text-sm font-medium">
                {auditorName.split(' ').map(n => n[0]).join('').toUpperCase()}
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
                      <p className="text-gray-500 text-sm font-medium">Flagged Transactions</p>
                      <p className="text-3xl font-bold text-gray-800 mt-2">
                        {formatNumber(stats.totalFlagged)}
                      </p>
                      <div className="flex items-center mt-2">
                        <AlertTriangle size={16} className="text-red-500 mr-1" />
                        <span className="text-sm text-red-600">
                          Require investigation
                        </span>
                      </div>
                    </div>
                    <div className="p-3 bg-red-50 rounded-lg">
                      <Flag size={24} className="text-red-600" />
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-500 text-sm font-medium">High Risk Procurements</p>
                      <p className="text-3xl font-bold text-gray-800 mt-2">
                        {formatNumber(stats.highRiskProcurements)}
                      </p>
                      <div className="flex items-center mt-2">
                        <TrendingUp size={16} className="text-orange-500 mr-1" />
                        <span className="text-sm text-orange-600">
                          Need urgent review
                        </span>
                      </div>
                    </div>
                    <div className="p-3 bg-orange-50 rounded-lg">
                      <AlertTriangle size={24} className="text-orange-600" />
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-500 text-sm font-medium">Open Cases</p>
                      <p className="text-3xl font-bold text-gray-800 mt-2">
                        {formatNumber(stats.openCases)}
                      </p>
                      <div className="flex items-center mt-2">
                        <ClipboardList size={16} className="text-blue-500 mr-1" />
                        <span className="text-sm text-blue-600">
                          Active investigations
                        </span>
                      </div>
                    </div>
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <ClipboardList size={24} className="text-blue-600" />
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
                    <div className="p-3 bg-green-50 rounded-lg">
                      <Shield size={24} className="text-green-600" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Activity and Quick Actions */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Recent Flagged Transactions */}
                <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                    <h2 className="text-lg font-semibold text-gray-800">Recent Flagged Transactions</h2>
                    <button 
                      onClick={() => setActiveTab("search")}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      View All
                    </button>
                  </div>
                  <div className="divide-y divide-gray-200">
                    {transactions
                      .filter(txn => txn.flagged)
                      .slice(0, 5)
                      .map((transaction, index) => (
                      <div key={transaction.id} className="p-4 hover:bg-gray-50 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="p-2 rounded-lg bg-red-50">
                              <FileText size={16} className="text-red-600" />
                            </div>
                            <div>
                              <p className="font-medium text-gray-800">{transaction.transaction_id}</p>
                              <p className="text-sm text-gray-500">
                                {transaction.payee} • {transaction.department}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-red-600">
                              {formatCurrency(transaction.transaction_amount)}
                            </p>
                            <p className="text-sm text-gray-500">
                              {new Date(transaction.transaction_date).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        {transaction.fraud_reasons && (
                          <div className="mt-2 flex flex-wrap gap-1">
                            {transaction.fraud_reasons.split(', ').map((reason, idx) => (
                              <span key={idx} className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                {reason}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quick Actions & Risk Overview */}
                <div className="space-y-6">
                  {/* Quick Actions */}
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h2>
                    <div className="space-y-3">
                      <button
                        onClick={() => setShowNewCaseModal(true)}
                        className="w-full flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex items-center">
                          <Plus size={18} className="text-blue-600 mr-3" />
                          <span className="text-gray-700">New Audit Case</span>
                        </div>
                        <ArrowUpRight size={16} className="text-gray-400" />
                      </button>
                      
                      <button
                        onClick={() => setShowAdvancedSearch(true)}
                        className="w-full flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex items-center">
                          <Search size={18} className="text-green-600 mr-3" />
                          <span className="text-gray-700">Advanced Search</span>
                        </div>
                        <ArrowUpRight size={16} className="text-gray-400" />
                      </button>
                      
                      <button
                        onClick={() => setActiveTab("analytics")}
                        className="w-full flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex items-center">
                          <BarChart3 size={18} className="text-purple-600 mr-3" />
                          <span className="text-gray-700">Pattern Analysis</span>
                        </div>
                        <ArrowUpRight size={16} className="text-gray-400" />
                      </button>
                      
                      <button
                        onClick={fetchDashboardData}
                        className="w-full flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex items-center">
                          <RefreshCcw size={18} className="text-orange-600 mr-3" />
                          <span className="text-gray-700">Refresh Data</span>
                        </div>
                        <Download size={16} className="text-gray-400" />
                      </button>
                    </div>
                  </div>

                  {/* Top Risky Departments */}
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">Top Risky Departments</h2>
                    {analyticsData.departmentRisks.map((dept, index) => (
                      <div key={dept.department} className="mb-4 last:mb-0">
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-600">{dept.department}</span>
                          <span className="font-medium text-red-600">{dept.riskRate}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-red-600 h-2 rounded-full" 
                            style={{ width: `${Math.min(dept.riskRate, 100)}%` }}
                          ></div>
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {dept.flagged} of {dept.total} flagged
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recent Cases */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                  <h2 className="text-lg font-semibold text-gray-800">Recent Audit Cases</h2>
                  <button 
                    onClick={() => setActiveTab("cases")}
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                  >
                    View All Cases
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Case ID</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Priority</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {cases.slice(0, 5).map((caseItem) => (
                        <tr key={caseItem.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 font-mono text-sm text-gray-900">
                            {caseItem.case_id}
                          </td>
                          <td className="px-6 py-4">
                            <p className="font-medium text-gray-800">{caseItem.title}</p>
                            <p className="text-sm text-gray-500 truncate max-w-xs">
                              {caseItem.description}
                            </p>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(caseItem.status)}`}>
                              {caseItem.status.replace('_', ' ')}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(caseItem.priority)}`}>
                              {caseItem.priority}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-gray-500">
                            {new Date(caseItem.created_at).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center space-x-2">
                              <button className="p-1 text-blue-600 hover:bg-blue-50 rounded transition-colors">
                                <Eye size={16} />
                              </button>
                              <button className="p-1 text-green-600 hover:bg-green-50 rounded transition-colors">
                                <Edit size={16} />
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

          {/* Case Management Tab */}
          {activeTab === "cases" && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                  <h2 className="text-lg font-semibold text-gray-800">Audit Case Management</h2>
                  <div className="flex space-x-3">
                    <div className="relative">
                      <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search cases..."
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
                      <option value="escalated">Escalated</option>
                    </select>
                    <button 
                      onClick={() => setShowNewCaseModal(true)}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center"
                    >
                      <Plus size={18} className="mr-2" />
                      New Case
                    </button>
                  </div>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Case Details</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Priority</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Assigned To</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {cases
                        .filter(caseItem => 
                          caseItem.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          caseItem.case_id.toLowerCase().includes(searchTerm.toLowerCase())
                        )
                        .filter(caseItem => 
                          filterStatus === 'all' || caseItem.status === filterStatus
                        )
                        .map((caseItem) => (
                        <tr key={caseItem.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4">
                            <div>
                              <p className="font-medium text-gray-900">{caseItem.title}</p>
                              <p className="text-sm text-gray-500">{caseItem.case_id}</p>
                              <p className="text-sm text-gray-600 mt-1 truncate max-w-md">
                                {caseItem.description}
                              </p>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(caseItem.status)}`}>
                              {caseItem.status.replace('_', ' ')}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(caseItem.priority)}`}>
                              {caseItem.priority}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-gray-700">
                            {caseItem.assigned_auditor || 'Unassigned'}
                          </td>
                          <td className="px-6 py-4 text-gray-500">
                            {new Date(caseItem.created_at).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center space-x-2">
                              <button className="p-1 text-blue-600 hover:bg-blue-50 rounded transition-colors">
                                <Eye size={16} />
                              </button>
                              <button className="p-1 text-green-600 hover:bg-green-50 rounded transition-colors">
                                <Edit size={16} />
                              </button>
                              <button className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors">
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

          {/* Advanced Search Tab */}
          {activeTab === "search" && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-800 mb-6">Advanced Search & Query Builder</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Minimum Amount
                    </label>
                    <input
                      type="number"
                      value={searchFilters.minAmount}
                      onChange={(e) => setSearchFilters({...searchFilters, minAmount: e.target.value})}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="0"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Maximum Amount
                    </label>
                    <input
                      type="number"
                      value={searchFilters.maxAmount}
                      onChange={(e) => setSearchFilters({...searchFilters, maxAmount: e.target.value})}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="1000000"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Department
                    </label>
                    <select
                      value={searchFilters.department}
                      onChange={(e) => setSearchFilters({...searchFilters, department: e.target.value})}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">All Departments</option>
                      <option value="Public Works">Public Works</option>
                      <option value="Health">Health</option>
                      <option value="Education">Education</option>
                      <option value="Transport">Transport</option>
                      <option value="Agriculture">Agriculture</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Risk Level
                    </label>
                    <select
                      value={searchFilters.riskLevel}
                      onChange={(e) => setSearchFilters({...searchFilters, riskLevel: e.target.value})}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">All Risk Levels</option>
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="critical">Critical</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={searchFilters.startDate}
                      onChange={(e) => setSearchFilters({...searchFilters, startDate: e.target.value})}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      End Date
                    </label>
                    <input
                      type="date"
                      value={searchFilters.endDate}
                      onChange={(e) => setSearchFilters({...searchFilters, endDate: e.target.value})}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
                
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-4">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="searchType"
                        value="transactions"
                        checked={searchFilters.transactionType === 'transactions'}
                        onChange={(e) => setSearchFilters({...searchFilters, transactionType: e.target.value})}
                        className="text-blue-600 focus:ring-blue-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">Transactions Only</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="searchType"
                        value="procurements"
                        checked={searchFilters.transactionType === 'procurements'}
                        onChange={(e) => setSearchFilters({...searchFilters, transactionType: e.target.value})}
                        className="text-blue-600 focus:ring-blue-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">Procurements Only</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="searchType"
                        value="both"
                        checked={searchFilters.transactionType === 'both'}
                        onChange={(e) => setSearchFilters({...searchFilters, transactionType: e.target.value})}
                        className="text-blue-600 focus:ring-blue-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">Both</span>
                    </label>
                  </div>
                  
                  <div className="flex space-x-3">
                    <button
                      onClick={() => setSearchFilters({
                        minAmount: "", maxAmount: "", department: "", riskLevel: "",
                        startDate: "", endDate: "", transactionType: "both"
                      })}
                      className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      Clear Filters
                    </button>
                    <button
                      onClick={handleAdvancedSearch}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center"
                    >
                      <Search size={18} className="mr-2" />
                      Search
                    </button>
                  </div>
                </div>
              </div>

              {/* Search Results */}
              {(transactions.length > 0 || procurements.length > 0) && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-800">
                      Search Results ({transactions.length + procurements.length} items found)
                    </h3>
                  </div>
                  
                  {/* Transactions Results */}
                  {transactions.length > 0 && (
                    <div className="border-b border-gray-200">
                      <div className="px-6 py-3 bg-gray-50">
                        <h4 className="font-medium text-gray-800">Transactions ({transactions.length})</h4>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payee</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Risk</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-200">
                            {transactions.slice(0, 10).map((transaction) => (
                              <tr key={transaction.id} className="hover:bg-gray-50 transition-colors">
                                <td className="px-6 py-4 font-mono text-sm text-gray-900">
                                  {transaction.transaction_id}
                                </td>
                                <td className="px-6 py-4 font-bold text-blue-600">
                                  {formatCurrency(transaction.transaction_amount)}
                                </td>
                                <td className="px-6 py-4 text-gray-700">{transaction.department}</td>
                                <td className="px-6 py-4 text-gray-700">{transaction.payee}</td>
                                <td className="px-6 py-4">
                                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                    transaction.flagged ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                                  }`}>
                                    {transaction.flagged ? 'Flagged' : 'Normal'}
                                  </span>
                                </td>
                                <td className="px-6 py-4 text-gray-500">
                                  {new Date(transaction.transaction_date).toLocaleDateString()}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                  
                  {/* Procurements Results */}
                  {procurements.length > 0 && (
                    <div>
                      <div className="px-6 py-3 bg-gray-50">
                        <h4 className="font-medium text-gray-800">Procurements ({procurements.length})</h4>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Budget</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Risk</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-200">
                            {procurements.slice(0, 10).map((procurement) => (
                              <tr key={procurement.id} className="hover:bg-gray-50 transition-colors">
                                <td className="px-6 py-4 font-mono text-sm text-gray-900">
                                  {procurement.procurement_id}
                                </td>
                                <td className="px-6 py-4">
                                  <p className="font-medium text-gray-800">{procurement.title}</p>
                                </td>
                                <td className="px-6 py-4 font-bold text-green-600">
                                  {formatCurrency(procurement.budget)}
                                </td>
                                <td className="px-6 py-4 text-gray-700">{procurement.department}</td>
                                <td className="px-6 py-4">
                                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(procurement.risk_level)}`}>
                                    {procurement.risk_level}
                                  </span>
                                </td>
                                <td className="px-6 py-4">
                                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(procurement.status)}`}>
                                    {procurement.status}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Deep Dive Analytics Tab */}
          {activeTab === "analytics" && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-800 mb-6">Deep Dive Analytics</h2>
                
                {/* Risk Distribution */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                  <div>
                    <h3 className="text-md font-medium text-gray-800 mb-4">Risk Distribution</h3>
                    <div className="space-y-4">
                      {analyticsData.riskDistribution.map((risk, index) => (
                        <div key={index} className="flex items-center justify-between">
                          <div className="flex items-center">
                            <div className={`w-3 h-3 rounded-full mr-3 ${
                              risk.level === 'Low Risk' ? 'bg-green-500' :
                              risk.level === 'Medium Risk' ? 'bg-yellow-500' :
                              risk.level === 'High Risk' ? 'bg-orange-500' : 'bg-red-500'
                            }`}></div>
                            <span className="text-sm text-gray-700">{risk.level}</span>
                          </div>
                          <div className="text-right">
                            <span className="text-sm font-medium text-gray-800">{risk.count} items</span>
                            <span className="text-sm text-gray-500 ml-2">({risk.percentage}%)</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-md font-medium text-gray-800 mb-4">Monthly Compliance Trends</h3>
                    <div className="space-y-3">
                      {analyticsData.monthlyTrends.map((month, index) => (
                        <div key={index}>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-gray-600">{month.month}</span>
                            <span className="font-medium text-gray-800">{month.compliance}% compliance</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-green-600 h-2 rounded-full" 
                              style={{ width: `${month.compliance}%` }}
                            ></div>
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            {month.transactions} transactions, {month.flagged} flagged
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Pattern Detection Tools */}
                <div>
                  <h3 className="text-md font-medium text-gray-800 mb-4">Pattern Detection Tools</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-center">
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                        <Zap size={24} className="text-blue-600" />
                      </div>
                      <p className="font-medium text-gray-800">Round Amounts</p>
                      <p className="text-sm text-gray-600 mt-1">Detect suspicious payments</p>
                    </button>
                    
                    <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-center">
                      <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                        <Clock size={24} className="text-green-600" />
                      </div>
                      <p className="font-medium text-gray-800">Temporal Analysis</p>
                      <p className="text-sm text-gray-600 mt-1">After-hours patterns</p>
                    </button>
                    
                    <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-center">
                      <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                        <Target size={24} className="text-orange-600" />
                      </div>
                      <p className="font-medium text-gray-800">Vendor Network</p>
                      <p className="text-sm text-gray-600 mt-1">Connection mapping</p>
                    </button>
                    
                    <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-center">
                      <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                        <BarChart3 size={24} className="text-purple-600" />
                      </div>
                      <p className="font-medium text-gray-800">Anomaly Detection</p>
                      <p className="text-sm text-gray-600 mt-1">AI-powered analysis</p>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Audit Trail Tab */}
          {activeTab === "audit" && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                  <h2 className="text-lg font-semibold text-gray-800">Audit Trail & Activity Logs</h2>
                  <div className="flex space-x-3">
                    <button
                      onClick={() => handleAuditAction('export_logs')}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center"
                    >
                      <Download size={18} className="mr-2" />
                      Export Logs
                    </button>
                  </div>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Timestamp</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Entity</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {auditLogs.length > 0 ? (
                        auditLogs.map((log) => (
                          <tr key={log.id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-6 py-4 text-gray-700">
                              {new Date(log.timestamp).toLocaleString()}
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center">
                                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-sm font-medium mr-3">
                                  {log.user.charAt(0)}
                                </div>
                                {log.user}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                log.action === 'created' ? 'bg-green-100 text-green-800' :
                                log.action === 'updated' ? 'bg-yellow-100 text-yellow-800' :
                                log.action === 'deleted' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'
                              }`}>
                                {log.action}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-gray-700">{log.entity}</td>
                            <td className="px-6 py-4 text-gray-600">{log.details}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                            <Clock size={48} className="mx-auto mb-4 text-gray-300" />
                            <p>No audit logs available</p>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Reporting & Export Tab */}
          {activeTab === "reports" && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-800 mb-6">Reporting & Export</h2>
                
                {/* Standard Reports */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  <div>
                    <h3 className="text-md font-medium text-gray-800 mb-4">Standard Reports</h3>
                    <div className="space-y-3">
                      <button 
                        onClick={() => handleAuditAction('generate_report', {
                          start_date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
                          end_date: new Date().toISOString()
                        })}
                        className="w-full flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex items-center">
                          <FileText size={20} className="text-blue-600 mr-3" />
                          <div className="text-left">
                            <p className="font-medium text-gray-800">Monthly Compliance Report</p>
                            <p className="text-sm text-gray-600">Overall system compliance analysis</p>
                          </div>
                        </div>
                        <Download size={18} className="text-gray-400" />
                      </button>
                      
                      <button className="w-full flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                        <div className="flex items-center">
                          <ClipboardList size={20} className="text-green-600 mr-3" />
                          <div className="text-left">
                            <p className="font-medium text-gray-800">Case Status Report</p>
                            <p className="text-sm text-gray-600">Current audit investigations status</p>
                          </div>
                        </div>
                        <Download size={18} className="text-gray-400" />
                      </button>
                      
                      <button className="w-full flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                        <div className="flex items-center">
                          <BarChart3 size={20} className="text-orange-600 mr-3" />
                          <div className="text-left">
                            <p className="font-medium text-gray-800">Risk Analysis Report</p>
                            <p className="text-sm text-gray-600">Detailed risk assessment by department</p>
                          </div>
                        </div>
                        <Download size={18} className="text-gray-400" />
                      </button>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-md font-medium text-gray-800 mb-4">Data Export</h3>
                    <div className="space-y-3">
                      <button className="w-full flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                        <div className="flex items-center">
                          <Database size={20} className="text-purple-600 mr-3" />
                          <div className="text-left">
                            <p className="font-medium text-gray-800">Export Transactions</p>
                            <p className="text-sm text-gray-600">Complete transaction data (CSV)</p>
                          </div>
                        </div>
                        <Download size={18} className="text-gray-400" />
                      </button>
                      
                      <button className="w-full flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                        <div className="flex items-center">
                          <ShoppingCart size={20} className="text-indigo-600 mr-3" />
                          <div className="text-left">
                            <p className="font-medium text-gray-800">Export Procurements</p>
                            <p className="text-sm text-gray-600">Procurement data (Excel)</p>
                          </div>
                        </div>
                        <Download size={18} className="text-gray-400" />
                      </button>
                      
                      <button className="w-full flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                        <div className="flex items-center">
                          <Clock size={20} className="text-gray-600 mr-3" />
                          <div className="text-left">
                            <p className="font-medium text-gray-800">Export Audit Logs</p>
                            <p className="text-sm text-gray-600">Complete activity history (JSON)</p>
                          </div>
                        </div>
                        <Download size={18} className="text-gray-400" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Custom Report Builder */}
                <div>
                  <h3 className="text-md font-medium text-gray-800 mb-4">Custom Report Builder</h3>
                  <div className="bg-gray-50 rounded-lg p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Report Period</label>
                        <select className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                          <option>Last 30 days</option>
                          <option>Last 90 days</option>
                          <option>Last 12 months</option>
                          <option>Custom range</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Data Sources</label>
                        <select className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                          <option>Transactions only</option>
                          <option>Procurements only</option>
                          <option>Both transactions and procurements</option>
                          <option>All data including audit logs</option>
                        </select>
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center">
                        <FileText size={18} className="mr-2" />
                        Generate Custom Report
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* New Case Modal */}
      {showNewCaseModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800">Create New Audit Case</h3>
              <button
                onClick={() => setShowNewCaseModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={(e) => {
              e.preventDefault();
              handleCaseAction(null, 'create', newCase);
            }} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Case Title *
                </label>
                <input
                  type="text"
                  required
                  value={newCase.title}
                  onChange={(e) => setNewCase({...newCase, title: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter case title"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description *
                </label>
                <textarea
                  required
                  value={newCase.description}
                  onChange={(e) => setNewCase({...newCase, description: e.target.value})}
                  rows="4"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Provide detailed description of the case"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Priority
                  </label>
                  <select
                    value={newCase.priority}
                    onChange={(e) => setNewCase({...newCase, priority: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Assign To
                  </label>
                  <select
                    value={newCase.assigned_auditor_id}
                    onChange={(e) => setNewCase({...newCase, assigned_auditor_id: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Unassigned</option>
                    <option value="1">John Auditor</option>
                    <option value="2">Sarah Investigator</option>
                    <option value="3">Mike Analyst</option>
                  </select>
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setShowNewCaseModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center"
                >
                  <Plus size={18} className="mr-2" />
                  Create Case
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AuditorDashboards;