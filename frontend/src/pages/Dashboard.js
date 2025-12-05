import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useData } from "../contexts/DataContext";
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
  Shield
} from "lucide-react";

const Dashboard = () => {
  const navigate = useNavigate();
  const { transactions, procurements, loading } = useData();
  const [stats, setStats] = useState({
    totalTransactions: 0,
    totalAmount: 0,
    activeProcurements: 0,
    flaggedTransactions: 0,
    complianceRate: 0
  });

  const [chartData, setChartData] = useState({
    labels: [],
    transactions: [],
    flagged: []
  });

  // Get current user info
  const userName = localStorage.getItem('userName') || 'Admin User';
  const userEmail = localStorage.getItem('userEmail') || 'admin@example.com';
  const userRole = localStorage.getItem('userRole') || 'admin';

  // Calculate statistics when data changes
  useEffect(() => {
    if (transactions && procurements) {
      const totalTransactions = transactions.length;
      const totalAmount = transactions.reduce((sum, txn) => sum + (txn.transaction_amount || 0), 0);
      const activeProcurements = procurements.filter(proc => 
        proc.status && proc.status.toLowerCase() !== "completed"
      ).length;
      const flaggedTransactions = transactions.filter(txn => txn.flagged).length;
      
      const complianceRate = totalTransactions > 0 
        ? Math.round(((totalTransactions - flaggedTransactions) / totalTransactions) * 100)
        : 100;

      setStats({
        totalTransactions,
        totalAmount,
        activeProcurements,
        flaggedTransactions,
        complianceRate
      });

      generateChartData(transactions);
    }
  }, [transactions, procurements]);

  // Generate chart data from transactions
  const generateChartData = (transactions) => {
    const last7Days = [...Array(7)].map((_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }).reverse();

    const dailyTransactions = last7Days.map(day => {
      const dayTransactions = transactions.filter(txn => {
        if (!txn.transaction_date) return false;
        const txnDate = new Date(txn.transaction_date).toLocaleDateString('en-US', { 
          month: 'short', day: 'numeric' 
        });
        return txnDate === day;
      });
      return dayTransactions.length;
    });

    const dailyFlagged = last7Days.map(day => {
      const dayTransactions = transactions.filter(txn => {
        if (!txn.transaction_date) return false;
        const txnDate = new Date(txn.transaction_date).toLocaleDateString('en-US', { 
          month: 'short', day: 'numeric' 
        });
        return txnDate === day && txn.flagged;
      });
      return dayTransactions.length;
    });

    setChartData({
      labels: last7Days,
      transactions: dailyTransactions,
      flagged: dailyFlagged
    });
  };

  // Get recent procurements (last 5)
  const recentProcurements = procurements
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 5);

  const getStatusColor = (status) => {
    if (!status) return "bg-gray-100 text-gray-800";
    
    switch (status.toLowerCase()) {
      case "open":
        return "bg-blue-100 text-blue-800";
      case "tender":
        return "bg-yellow-100 text-yellow-800";
      case "evaluation":
        return "bg-orange-100 text-orange-800";
      case "completed":
        return "bg-green-100 text-green-800";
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

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString();
    } catch (error) {
      return "-";
    }
  };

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

  // Professional Chart Component with Ultra-Thin Lines
  const TransactionChart = () => {
    const maxValue = Math.max(...chartData.transactions, ...chartData.flagged, 1);
    const chartHeight = 140;
    const chartWidth = 100;
    
    // Calculate smooth line paths
    const calculateLinePath = (data) => {
      if (data.length === 0) return '';
      
      const points = data.map((value, index) => {
        const x = (index / (data.length - 1)) * chartWidth;
        const y = ((maxValue - value) / maxValue) * chartHeight;
        return { x, y, value };
      });
      
      // Create ultra-smooth curved line
      let path = `M ${points[0].x},${points[0].y}`;
      
      for (let i = 1; i < points.length; i++) {
        const prevPoint = points[i-1];
        const currentPoint = points[i];
        const nextPoint = points[i+1];
        
        // Calculate smooth control points
        const tension = 0.3;
        let cp1x, cp1y, cp2x, cp2y;
        
        if (i === 1) {
          cp1x = prevPoint.x + (currentPoint.x - prevPoint.x) * tension;
          cp1y = prevPoint.y;
          cp2x = currentPoint.x - (nextPoint ? (nextPoint.x - prevPoint.x) * tension : 0);
          cp2y = currentPoint.y;
        } else if (i === points.length - 1) {
          cp1x = prevPoint.x + (currentPoint.x - points[i-2].x) * tension;
          cp1y = prevPoint.y;
          cp2x = currentPoint.x - (currentPoint.x - prevPoint.x) * tension;
          cp2y = currentPoint.y;
        } else {
          cp1x = prevPoint.x + (currentPoint.x - points[i-2].x) * tension;
          cp1y = prevPoint.y;
          cp2x = currentPoint.x - (nextPoint.x - prevPoint.x) * tension;
          cp2y = currentPoint.y;
        }
        
        path += ` C ${cp1x},${cp1y} ${cp2x},${cp2y} ${currentPoint.x},${currentPoint.y}`;
      }
      
      return path;
    };

    const transactionLinePath = calculateLinePath(chartData.transactions);
    const flaggedLinePath = calculateLinePath(chartData.flagged);

    return (
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Transaction Trends</h3>
            <p className="text-sm text-gray-500 mt-1">Last 7 days performance</p>
          </div>
          <div className="flex items-center space-x-4 text-xs">
            <div className="flex items-center">
              <div className="w-2 h-0.5 bg-blue-600 mr-2"></div>
              <span className="text-gray-600">Transactions</span>
            </div>
            <div className="flex items-center">
              <div className="w-2 h-0.5 bg-red-500 mr-2"></div>
              <span className="text-gray-600">Flagged</span>
            </div>
          </div>
        </div>
        
        <div className="relative" style={{ height: `${chartHeight}px` }}>
          {/* Minimal grid */}
          <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
            {[0, 1, 2, 3, 4].map(i => (
              <div key={i} className="border-t border-gray-100"></div>
            ))}
          </div>

          {/* Y-axis labels */}
          <div className="absolute left-0 top-0 bottom-0 flex flex-col justify-between text-xs text-gray-400 py-2">
            {[maxValue, Math.round(maxValue * 0.75), Math.round(maxValue * 0.5), Math.round(maxValue * 0.25), 0].map((value, i) => (
              <div key={i} className="text-right pr-2">{value}</div>
            ))}
          </div>

          {/* SVG for ultra-thin lines */}
          <svg 
            className="absolute inset-0 w-full h-full ml-8" 
            viewBox={`0 0 ${chartWidth} ${chartHeight}`}
            preserveAspectRatio="none"
          >
            {/* Transaction Trend Line - Ultra Thin */}
            <path
              d={transactionLinePath}
              fill="none"
              stroke="#3b82f6"
              strokeWidth="1"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="transition-all duration-500"
            />
            
            {/* Flagged Trend Line - Ultra Thin */}
            <path
              d={flaggedLinePath}
              fill="none"
              stroke="#ef4444"
              strokeWidth="1"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="transition-all duration-500"
            />

            {/* Tiny data points */}
            {chartData.transactions.map((value, index) => {
              const x = (index / (chartData.transactions.length - 1)) * chartWidth;
              const y = ((maxValue - value) / maxValue) * chartHeight;
              return (
                <circle
                  key={`transaction-${index}`}
                  cx={x}
                  cy={y}
                  r="1"
                  fill="#3b82f6"
                  className="transition-all duration-300"
                />
              );
            })}

            {chartData.flagged.map((value, index) => {
              const x = (index / (chartData.flagged.length - 1)) * chartWidth;
              const y = ((maxValue - value) / maxValue) * chartHeight;
              return (
                <circle
                  key={`flagged-${index}`}
                  cx={x}
                  cy={y}
                  r="1"
                  fill="#ef4444"
                  className="transition-all duration-300"
                />
              );
            })}
          </svg>

          {/* Minimal bars */}
          <div className="absolute bottom-0 left-8 right-0 flex items-end justify-between h-full space-x-0.5 px-1">
            {chartData.labels.map((label, index) => (
              <div key={index} className="flex-1 flex flex-col items-center space-y-0.5 relative group">
                {/* Flagged Transactions - Thin bars */}
                {chartData.flagged[index] > 0 && (
                  <div
                    className="w-2/3 bg-red-400 rounded-t transition-all duration-300 hover:bg-red-500 cursor-pointer"
                    style={{ 
                      height: `${(chartData.flagged[index] / maxValue) * 70}%`,
                      minHeight: '2px'
                    }}
                    title={`${chartData.flagged[index]} flagged`}
                  ></div>
                )}
                
                {/* Total Transactions - Thin bars */}
                <div
                  className="w-2/3 bg-blue-400 rounded-t transition-all duration-300 hover:bg-blue-500 cursor-pointer"
                  style={{ 
                    height: `${(chartData.transactions[index] / maxValue) * 70}%`,
                    minHeight: '2px'
                    }}
                  title={`${chartData.transactions[index]} transactions`}
                ></div>
                
                {/* Minimal x-axis label */}
                <div className="absolute -bottom-6">
                  <span className="text-xs text-gray-400">
                    {label}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* Clean metrics */}
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          <div className="text-center p-2">
            <div className="text-sm font-semibold text-gray-700">
              {chartData.transactions.reduce((a, b) => a + b, 0)}
            </div>
            <div className="text-gray-500">Total</div>
          </div>
          <div className="text-center p-2">
            <div className="text-sm font-semibold text-gray-700">
              {chartData.flagged.reduce((a, b) => a + b, 0)}
            </div>
            <div className="text-gray-500">Flagged</div>
          </div>
          <div className="text-center p-2">
            <div className="text-sm font-semibold text-gray-700">
              {Math.round(chartData.transactions.reduce((a, b) => a + b, 0) / chartData.transactions.length)}
            </div>
            <div className="text-gray-500">Avg/Day</div>
          </div>
          <div className="text-center p-2">
            <div className="text-sm font-semibold text-gray-700">
              {chartData.transactions.length > 1 ? 
                Math.round(((chartData.transactions[chartData.transactions.length - 1] - chartData.transactions[0]) / (chartData.transactions[0] || 1)) * 100) : 0
              }%
            </div>
            <div className="text-gray-500">Trend</div>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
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
            <Settings size={18} className="mr-3" />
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
            Dashboard Overview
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
              Financial Oversight Dashboard
            </h1>
            <p className="text-gray-600">
              Comprehensive overview of transactions and procurement activities across your organization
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
                    {formatNumber(stats.totalTransactions)}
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
                    {formatCurrency(stats.totalAmount)}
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
                  <p className="text-gray-500 text-xs font-medium uppercase tracking-wide">Active Procurements</p>
                  <p className="text-2xl font-bold text-gray-800 mt-1">
                    {formatNumber(stats.activeProcurements)}
                  </p>
                </div>
                <div className="p-2 bg-orange-50 rounded-lg">
                  <ShoppingCart size={20} className="text-orange-600" />
                </div>
              </div>
              <div className="mt-2 flex items-center text-xs text-gray-500">
                <TrendingUp size={12} className="mr-1 text-green-500" />
                Ongoing projects
              </div>
            </div>

            {/* Flagged Transactions */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-xs font-medium uppercase tracking-wide">Flagged</p>
                  <p className="text-2xl font-bold text-gray-800 mt-1">
                    {formatNumber(stats.flaggedTransactions)}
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
                    {stats.complianceRate}%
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

          {/* Transaction Activity Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            <div className="lg:col-span-2">
              <TransactionChart />
            </div>
            
            {/* Quick Insights */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Insights</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center">
                    <Activity size={16} className="text-blue-600 mr-3" />
                    <span className="text-sm text-gray-700">Today's Transactions</span>
                  </div>
                  <span className="font-semibold text-gray-900">
                    {chartData.transactions[chartData.transactions.length - 1] || 0}
                  </span>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center">
                    <TrendingUp size={16} className="text-green-600 mr-3" />
                    <span className="text-sm text-gray-700">Weekly Growth</span>
                  </div>
                  <span className="font-semibold text-green-600">
                    {chartData.transactions.length > 1 ? 
                      Math.round(((chartData.transactions[chartData.transactions.length - 1] - chartData.transactions[0]) / (chartData.transactions[0] || 1)) * 100) : 0
                    }%
                  </span>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                  <div className="flex items-center">
                    <AlertTriangle size={16} className="text-red-600 mr-3" />
                    <span className="text-sm text-gray-700">Flagged Rate</span>
                  </div>
                  <span className="font-semibold text-red-600">
                    {stats.totalTransactions > 0 ? 
                      Math.round((stats.flaggedTransactions / stats.totalTransactions) * 100) : 0
                    }%
                  </span>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                  <div className="flex items-center">
                    <CheckCircle size={16} className="text-purple-600 mr-3" />
                    <span className="text-sm text-gray-700">Avg. Daily</span>
                  </div>
                  <span className="font-semibold text-gray-900">
                    {Math.round(chartData.transactions.reduce((a, b) => a + b, 0) / (chartData.transactions.length || 1))}
                  </span>
                </div>
              </div>
            </div>
          </div>

         
          {/* Recent Procurements Section */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-lg font-semibold text-gray-800">Recent Procurements</h2>
              <button 
                onClick={() => navigate("/procurements")}
                className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center space-x-1 transition-colors"
              >
                <span>View All</span>
                <span>→</span>
              </button>
            </div>
            
            {recentProcurements.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <ShoppingCart size={48} className="mx-auto mb-4 text-gray-300" />
                <p className="text-gray-600 mb-4">No procurements found</p>
                <button
                  onClick={() => navigate("/add-procurements")}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition-colors"
                >
                  Add First Procurement
                </button>
              </div>
            ) : (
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
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {recentProcurements.map((proc, i) => (
                      <tr key={proc.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 font-medium text-gray-900">{proc.procurement_id || "-"}</td>
                        <td className="px-6 py-4 text-gray-700">{proc.title || "-"}</td>
                        <td className="px-6 py-4 text-gray-700">{proc.department || "-"}</td>
                        <td className="px-6 py-4 font-bold text-blue-600">
                          {formatCurrency(proc.budget)}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(proc.status)}`}>
                            {proc.status || "Unknown"}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRiskColor(proc.risk_level)}`}>
                            {proc.risk_level || "Unknown"}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-gray-500">{formatDate(proc.created_at)}</td>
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

export default Dashboard;