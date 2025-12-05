// src/pages/Analytics.js
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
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
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  FileText,
  Plus,
  Filter,
  Search,
  Shield
} from "lucide-react";

// Analytics API service
const analyticsApi = {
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
  }
};

// Simple Chart Components matching dashboard style
const SimpleBarChart = ({ data, title }) => {
  const maxValue = Math.max(...data.map(item => item.value), 1);
  
  return (
    <div className="bg-white rounded-lg shadow p-4 border border-gray-200">
      <h3 className="text-sm font-semibold text-gray-800 mb-4">{title}</h3>
      <div className="space-y-3">
        {data.map((item, index) => (
          <div key={index} className="flex items-center">
            <span className="text-xs text-gray-600 w-20 truncate mr-3">{item.label}</span>
            <div className="flex-1">
              <div className="w-full bg-gray-100 rounded-full h-2">
                <div
                  className="h-2 rounded-full bg-blue-500 transition-all duration-500"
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
      <div className="bg-white rounded-lg shadow p-4 border border-gray-200">
        <h3 className="text-sm font-semibold text-gray-800 mb-4">{title}</h3>
        <div className="text-center text-gray-500 py-4">
          <p className="text-xs">No data available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow p-4 border border-gray-200">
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

const Analytics = () => {
  const navigate = useNavigate();
  const [analyticsData, setAnalyticsData] = useState({
    dashboardStats: null,
    departmentStats: [],
    monthlyTrends: [],
    riskDistribution: [],
    statusDistribution: [],
    topTransactions: [],
    procurementStatus: [],
    loading: true,
    error: null
  });

  const [timeRange, setTimeRange] = useState("month");
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Get current user info
  const userName = localStorage.getItem('userName') || 'Admin User';
  const userEmail = localStorage.getItem('userEmail') || 'admin@example.com';
  const userRole = localStorage.getItem('userRole') || 'admin';

  const fetchAnalyticsData = async () => {
    try {
      setIsRefreshing(true);
      setAnalyticsData(prev => ({ ...prev, loading: true, error: null }));
      
      const [
        dashboardStats,
        departmentStats,
        monthlyTrends,
        riskDistribution,
        statusDistribution,
        topTransactions,
        procurementStatus
      ] = await Promise.all([
        analyticsApi.getDashboardStats(),
        analyticsApi.getTransactionsByDepartment(),
        analyticsApi.getMonthlyTrends(),
        analyticsApi.getRiskDistribution(),
        analyticsApi.getStatusDistribution(),
        analyticsApi.getTopTransactions(8),
        analyticsApi.getProcurementStatus()
      ]);

      setAnalyticsData({
        dashboardStats,
        departmentStats,
        monthlyTrends,
        riskDistribution,
        statusDistribution,
        topTransactions,
        procurementStatus,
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
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAnalyticsData();
  }, []);

  // Format currency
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

  const handleRefresh = () => {
    fetchAnalyticsData();
  };

  if (analyticsData.loading) {
    return (
      <div className="flex min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (analyticsData.error) {
    return (
      <div className="flex min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 items-center justify-center">
        <div className="text-center">
          <AlertTriangle size={48} className="mx-auto mb-4 text-red-500" />
          <p className="text-red-600 mb-4">Error loading analytics: {analyticsData.error}</p>
          <button 
            onClick={handleRefresh}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!analyticsData.dashboardStats) {
    return (
      <div className="flex min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">No analytics data available</p>
          <button 
            onClick={handleRefresh}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
         {/* Fixed Sidebar */}
         <div className="fixed left-0 top-0 h-full w-64 bg-gradient-to-b from-blue-800 to-blue-900 text-white shadow-xl z-50">
           {/* Logo/Brand */}
           <div className="h-16 flex items-center justify-center border-b border-blue-700 px-4">
             <div className="flex items-center space-x-2">
               <Shield className="h-6 w-6 text-white" />
               <span className="text-lg font-bold text-white">e-Corruption</span>
             </div>
           </div>
   
           {/* Navigation */}
           <nav className="flex-1 p-4 space-y-1">
             <button
               onClick={() => navigate("/dashboard")}
               className="flex items-center w-full px-3 py-2.5 text-sm rounded-lg bg-blue-700 text-white font-medium shadow-inner"
             >
               <Home size={18} className="mr-3" />
               Dashboard
             </button>
             
             <button
               onClick={() => navigate("/transaction-report")}
               className="flex items-center w-full px-3 py-2.5 text-sm rounded-lg text-blue-100 hover:bg-blue-700 hover:text-white transition-colors duration-200"
             >
               <RefreshCcw size={18} className="mr-3" />
               Transactions
             </button>
             
             <button
               onClick={() => navigate("/analytics")}
               className="flex items-center w-full px-3 py-2.5 text-sm rounded-lg text-blue-100 hover:bg-blue-700 hover:text-white transition-colors duration-200"
             >
               <BarChart2 size={18} className="mr-3" />
               Analytics
             </button>
             
             <button
               onClick={() => navigate("/procurement-status")}
               className="flex items-center w-full px-3 py-2.5 text-sm rounded-lg text-blue-100 hover:bg-blue-700 hover:text-white transition-colors duration-200"
             >
               <ShoppingCart size={18} className="mr-3" />
               Procurement
             </button>
            <button
                         onClick={() => navigate("/auditor-dashboard")}
                         className="flex items-center w-full px-3 py-2.5 text-sm rounded-lg text-blue-100 hover:bg-blue-700 hover:text-white transition-colors duration-200"
                       >
                         <ShoppingCart size={18} className="mr-3" />
                         Auditor
                       </button>
             
             <button
               onClick={() => navigate("/settings")}
               className="flex items-center w-full px-3 py-2.5 text-sm rounded-lg text-blue-100 hover:bg-blue-700 hover:text-white transition-colors duration-200"
             >
               <Settings size={18} className="mr-3" />
               Settings
             </button>
           </nav>
   
           {/* Footer */}
           <div className="p-4 border-t border-blue-700">
             <div className="text-xs text-blue-300 text-center">
               © 2025 e-Corruption Platform
             </div>
           </div>
         </div>

      {/* Main Content Area */}
      <div className="flex-1 ml-64 flex flex-col min-h-screen">
        {/* Header */}
        <header className="sticky top-0 h-14 bg-white shadow-sm border-b border-gray-200 flex items-center justify-between px-6 z-40">
          <h1 className="text-xl font-semibold text-gray-800">
            Analytics Dashboard
          </h1>
          <div className="flex items-center space-x-4">
            <button className="relative p-1 text-gray-500 hover:text-gray-700 transition-colors">
              <Bell size={20} />
              {analyticsData.dashboardStats?.flagged_transactions > 0 && (
                <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                  {analyticsData.dashboardStats.flagged_transactions}
                </span>
              )}
            </button>
            
            <div className="relative group">
              <button className="flex items-center space-x-2 p-1 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-blue-600 flex items-center justify-center text-white text-sm font-medium">
                  {userName.split(' ').map(n => n[0]).join('').toUpperCase()}
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium text-gray-800">{userName}</p>
                  <p className="text-xs text-gray-500 capitalize">{userRole}</p>
                </div>
              </button>
              
              {/* Dropdown Menu */}
              <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                <button
                  onClick={() => navigate("/profile")}
                  className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <User size={16} className="mr-2" />
                  Profile Settings
                </button>
                <button
                  onClick={() => {
                    localStorage.removeItem("token");
                    localStorage.removeItem("userName");
                    localStorage.removeItem("userEmail");
                    localStorage.removeItem("userRole");
                    navigate("/login");
                  }}
                  className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut size={16} className="mr-2" />
                  Logout
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-6 overflow-y-auto bg-gray-50">
          {/* Title Section */}
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Advanced Analytics & Insights
            </h1>
            <p className="text-gray-600">
              Comprehensive analysis of transactions and procurement activities across your organization
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
            {/* Total Transactions */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-xs font-medium uppercase tracking-wide">Total Transactions</p>
                  <p className="text-2xl font-bold text-gray-800 mt-1">
                    {formatNumber(analyticsData.dashboardStats.total_transactions)}
                  </p>
                </div>
                <div className="p-2 bg-blue-50 rounded-lg">
                  <RefreshCcw size={20} className="text-blue-600" />
                </div>
              </div>
              <div className="mt-2 flex items-center text-xs text-gray-500">
                <TrendingUp size={12} className="mr-1 text-green-500" />
                All financial activities
              </div>
            </div>

            {/* Total Amount */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-xs font-medium uppercase tracking-wide">Total Amount</p>
                  <p className="text-lg font-bold text-gray-800 mt-1">
                    {formatCurrency(analyticsData.dashboardStats.total_transaction_amount)}
                  </p>
                </div>
                <div className="p-2 bg-green-50 rounded-lg">
                  <BarChart2 size={20} className="text-green-600" />
                </div>
              </div>
              <div className="mt-2 flex items-center text-xs text-gray-500">
                <TrendingUp size={12} className="mr-1 text-green-500" />
                Cumulative value
              </div>
            </div>

            {/* Active Procurements */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-xs font-medium uppercase tracking-wide">Total Procurements</p>
                  <p className="text-2xl font-bold text-gray-800 mt-1">
                    {formatNumber(analyticsData.dashboardStats.total_procurements)}
                  </p>
                </div>
                <div className="p-2 bg-orange-50 rounded-lg">
                  <ShoppingCart size={20} className="text-orange-600" />
                </div>
              </div>
              <div className="mt-2 flex items-center text-xs text-gray-500">
                <TrendingUp size={12} className="mr-1 text-green-500" />
                All projects
              </div>
            </div>

            {/* Flagged Transactions */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-xs font-medium uppercase tracking-wide">Flagged</p>
                  <p className="text-2xl font-bold text-gray-800 mt-1">
                    {formatNumber(analyticsData.dashboardStats.flagged_transactions)}
                  </p>
                </div>
                <div className="p-2 bg-red-50 rounded-lg">
                  <AlertTriangle size={20} className="text-red-600" />
                </div>
              </div>
              <div className="mt-2 flex items-center text-xs text-gray-500">
                <TrendingUp size={12} className="mr-1 text-red-500" />
                Requires review
              </div>
            </div>

            {/* Compliance Rate */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-xs font-medium uppercase tracking-wide">Compliance</p>
                  <p className="text-2xl font-bold text-gray-800 mt-1">
                    {analyticsData.dashboardStats.compliance_rate}%
                  </p>
                </div>
                <div className="p-2 bg-purple-50 rounded-lg">
                  <CheckCircle size={20} className="text-purple-600" />
                </div>
              </div>
              <div className="mt-2 flex items-center text-xs text-gray-500">
                <TrendingUp size={12} className="mr-1 text-green-500" />
                Policy adherence
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <button 
              onClick={() => navigate("/transactions")}
              className="bg-white border border-gray-200 rounded-xl p-4 text-center hover:shadow-md transition-all duration-200 hover:border-blue-300"
            >
              <div className="bg-blue-50 text-blue-600 p-3 rounded-xl w-12 h-12 mx-auto mb-3 flex items-center justify-center">
                <FileText size={24} />
              </div>
              <p className="text-sm font-medium text-gray-800">View Transactions</p>
              <p className="text-xs text-gray-500 mt-1">All records</p>
            </button>

            <button 
              onClick={() => navigate("/procurements")}
              className="bg-white border border-gray-200 rounded-xl p-4 text-center hover:shadow-md transition-all duration-200 hover:border-green-300"
            >
              <div className="bg-green-50 text-green-600 p-3 rounded-xl w-12 h-12 mx-auto mb-3 flex items-center justify-center">
                <ShoppingCart size={24} />
              </div>
              <p className="text-sm font-medium text-gray-800">Procurement Overview</p>
              <p className="text-xs text-gray-500 mt-1">Manage projects</p>
            </button>

            <button 
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="bg-white border border-gray-200 rounded-xl p-4 text-center hover:shadow-md transition-all duration-200 hover:border-orange-300 disabled:opacity-50"
            >
              <div className="bg-orange-50 text-orange-600 p-3 rounded-xl w-12 h-12 mx-auto mb-3 flex items-center justify-center">
                <RefreshCcw size={24} className={isRefreshing ? "animate-spin" : ""} />
              </div>
              <p className="text-sm font-medium text-gray-800">
                {isRefreshing ? "Refreshing..." : "Refresh Data"}
              </p>
              <p className="text-xs text-gray-500 mt-1">Latest analytics</p>
            </button>

            <button 
              onClick={() => navigate("/dashboard")}
              className="bg-white border border-gray-200 rounded-xl p-4 text-center hover:shadow-md transition-all duration-200 hover:border-purple-300"
            >
              <div className="bg-purple-50 text-purple-600 p-3 rounded-xl w-12 h-12 mx-auto mb-3 flex items-center justify-center">
                <Home size={24} />
              </div>
              <p className="text-sm font-medium text-gray-800">Back to Dashboard</p>
              <p className="text-xs text-gray-500 mt-1">Overview</p>
            </button>
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <SimpleBarChart
              data={departmentChartData}
              title="Transactions by Department"
            />
            
            <SimpleDonutChart
              data={statusChartData}
              title="Transaction Status Distribution"
            />
          </div>

          {/* Second Row Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <SimpleDonutChart
              data={riskChartData}
              title="Risk Level Distribution"
            />
            
            <SimpleDonutChart
              data={procurementStatusData}
              title="Procurement Status"
            />
          </div>

          {/* Top Transactions Table */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-lg font-semibold text-gray-800">Top Transactions by Amount</h2>
              <button 
                onClick={() => navigate("/transactions")}
                className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center space-x-1 transition-colors"
              >
                <span>View All</span>
                <span>→</span>
              </button>
            </div>
            
            {analyticsData.topTransactions?.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <FileText size={48} className="mx-auto mb-4 text-gray-300" />
                <p className="text-gray-600">No transactions found</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {analyticsData.topTransactions?.map((txn, i) => (
                      <tr key={txn.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 font-medium text-gray-900">
                          #{txn.transaction_id?.toString().substring(0, 8) || 'N/A'}
                        </td>
                        <td className="px-6 py-4 font-bold text-blue-600">
                          {formatCurrency(txn.amount)}
                        </td>
                        <td className="px-6 py-4 text-gray-700">{txn.department || 'General'}</td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            txn.flagged 
                              ? 'bg-red-100 text-red-800' 
                              : 'bg-green-100 text-green-800'
                          }`}>
                            {txn.flagged ? 'Flagged' : 'Normal'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-gray-500">
                          {txn.transaction_date ? new Date(txn.transaction_date).toLocaleDateString() : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Analytics;