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
  CreditCard
} from "lucide-react";

const Procurement = () => {
  const navigate = useNavigate();
  const { procurements, loading } = useData();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [stats, setStats] = useState({
    totalProcurements: 0,
    totalBudget: 0,
    riskAlerts: 0,
    avgCompletion: 0
  });

  // Get user info from localStorage
  const userName = localStorage.getItem('userName') || 'User';
  const userEmail = localStorage.getItem('userEmail') || 'user@example.com';

  // Calculate statistics when procurements change
  useEffect(() => {
    if (procurements && procurements.length > 0) {
      const total = procurements.length;
      const totalBudget = procurements.reduce((sum, proc) => sum + (proc.budget || 0), 0);
      const riskAlerts = procurements.filter(proc => 
        proc.risk_level && proc.risk_level.toLowerCase() === "high"
      ).length;
      const avgCompletion = procurements.reduce((sum, proc) => sum + (proc.progress || 0), 0) / total;

      setStats({
        totalProcurements: total,
        totalBudget: totalBudget,
        riskAlerts: riskAlerts,
        avgCompletion: Math.round(avgCompletion)
      });
    } else {
      setStats({
        totalProcurements: 0,
        totalBudget: 0,
        riskAlerts: 0,
        avgCompletion: 0
      });
    }
  }, [procurements]);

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
          <p className="mt-4 text-gray-600">Loading procurements...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
       {/* Sidebar */}
           <aside className="w-56 bg-gradient-to-b from-blue-700 to-blue-900 text-white shadow-md flex flex-col">
             <div className="h-14 flex items-center justify-center font-bold text-xl border-b border-blue-800">
               <span className="bg-clip-text text-transparent bg-gradient-to-r from-white to-blue-200">
                 e-Corruption
               </span>
             </div>
             
             {/* User Info */}
             <div className="p-4 border-b border-blue-800">
               <div className="flex items-center space-x-3">
                 <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-400 to-blue-600 flex items-center justify-center text-white font-semibold">
                   {userName.split(' ').map(n => n[0]).join('').toUpperCase()}
                 </div>
                 <div className="flex-1 min-w-0">
                   <p className="text-sm font-medium truncate">{userName}</p>
                   <p className="text-xs text-blue-200 truncate">{userEmail}</p>
                 </div>
               </div>
             </div>
     
             <nav className="flex-1 p-3 space-y-1 text-sm">
               <a
                 href="/my-transactions"
                 className="flex items-center px-3 py-2 rounded-md bg-blue-600 font-medium"
               >
                 <Home size={16} className="mr-2" />  Dashboard
               </a>
               <a
                 href="/transactions"
                 className="flex items-center px-3 py-2 rounded-md hover:bg-blue-600"
               >
                 <CreditCard size={16} className="mr-2" />  Transactions
               </a>
               <a
                 href="/procurements"
                 className="flex items-center px-3 py-2 rounded-md hover:bg-blue-600"
               >
                 <ShoppingCart size={16} className="mr-2" />  Procurements
               </a>
                <a
                 href="/transaction-report"
                 className="flex items-center px-3 py-2 rounded-md hover:bg-blue-600"
               >
                 <ShoppingCart size={16} className="mr-2" />  Report
               </a>
               <a
                 href="/profile"
                 className="flex items-center px-3 py-2 rounded-md hover:bg-blue-600"
               >
                 <User size={16} className="mr-2" />  Profile
               </a>
             </nav>
             
             <div className="p-3 border-t border-blue-800 text-blue-200 text-xs">
               © 2025 e-Corruption
             </div>
           </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="h-14 bg-white shadow-sm flex items-center justify-between px-4">
          <h1 className="text-xl font-semibold text-gray-800">
            Procurement Oversight
          </h1>
          <div className="flex items-center space-x-3">
            
             <button onClick={() => navigate("/notifications")} className="flex items-center w-full px-3 py-2.5 text-sm rounded-lg text-blue-100 hover:bg-blue-700 hover:text-white transition-colors duration-200">
                  <Bell size={18} className="mr-3" /> Notifications
            </button>
            <div className="relative group">
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-400 to-blue-600 flex items-center justify-center text-white text-sm">
                {userName.split(' ').map(n => n[0]).join('').toUpperCase()}
              </div>
              <div className="absolute right-0 mt-2 w-40 bg-white rounded-md shadow hidden group-hover:block z-10 text-sm">
                <div className="p-3 text-gray-700">
                  <p className="font-medium">{userName}</p>
                  <p className="text-xs text-gray-500">Procurement Manager</p>
                  <button
                    onClick={() => navigate("/profile")}
                    className="mt-2 flex items-center text-blue-600 hover:text-blue-800"
                  >
                    <User size={14} className="mr-2" /> Profile
                  </button>
                  <button
                    onClick={() => {
                      localStorage.removeItem("authToken");
                      localStorage.removeItem("userName");
                      localStorage.removeItem("userEmail");
                      navigate("/login");
                    }}
                    className="mt-1 flex items-center text-red-600 hover:text-red-800"
                  >
                    <LogOut size={14} className="mr-2" /> Logout
                  </button>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 overflow-y-auto">
          {/* Title */}
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-1">
              Procurement Oversight
            </h1>
            <p className="text-gray-600 text-sm">
              Monitor public procurement processes and compliance
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6 text-sm">
            <div className="bg-white rounded-md shadow p-4 border border-gray-200 flex items-center">
              <div className="p-2 bg-blue-100 text-blue-600 rounded-full mr-3">
                <ShoppingCart size={20} />
              </div>
              <div>
                <p className="text-gray-500">Active Procurements</p>
                <p className="text-lg font-bold">{stats.totalProcurements}</p>
              </div>
            </div>

            <div className="bg-white rounded-md shadow p-4 border border-gray-200 flex items-center">
              <div className="p-2 bg-green-100 text-green-600 rounded-full mr-3">
                <BarChart2 size={20} />
              </div>
              <div>
                <p className="text-gray-500">Total Value</p>
                <p className="text-lg font-bold">F {stats.totalBudget.toLocaleString()}</p>
              </div>
            </div>

            <div className="bg-white rounded-md shadow p-4 border border-gray-200 flex items-center">
              <div className="p-2 bg-yellow-100 text-yellow-600 rounded-full mr-3">
                <Bell size={20} />
              </div>
              <div>
                <p className="text-gray-500">Risk Alerts</p>
                <p className="text-lg font-bold">{stats.riskAlerts}</p>
              </div>
            </div>

            <div className="bg-white rounded-md shadow p-4 border border-gray-200 flex items-center">
              <div className="p-2 bg-purple-100 text-purple-600 rounded-full mr-3">
                <Settings size={20} />
              </div>
              <div>
                <p className="text-gray-500">Avg. Completion</p>
                <p className="text-lg font-bold">{stats.avgCompletion}%</p>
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
              onClick={() => navigate("/add-procurements")}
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
                  onClick={() => navigate("/add-procurements")}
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
        </main>
      </div>
    </div>
  );
};

export default Procurement;