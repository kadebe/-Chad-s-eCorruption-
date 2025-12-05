import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useData } from "../contexts/DataContext";
import { dataAPI } from '../services/api'; 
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
  Save,
  Edit,
  Shield,
  X,
  FileText
} from "lucide-react";

const ProcurementStatus = () => {
  const navigate = useNavigate();
  const { procurements, loading } = useData();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({
    status: "",
    progress: 0,
    risk_level: ""
  });

  const saveChanges = async (procurementId) => {
    try {
      console.log("Saving changes for procurement:", procurementId, editForm);
      
      const response = await dataAPI.updateProcurement(procurementId, editForm);
      
      setEditingId(null);
      setEditForm({
        status: "",
        progress: "",
        risk_level: ""
      });
      
      alert("Status updated successfully!");
      
    } catch (error) {
      console.error("Error updating procurement:", error);
      let errorMessage = "Failed to update procurement status";
      if (error.response && error.response.data && error.response.data.detail) {
        errorMessage = error.response.data.detail;
      } else if (error.message) {
        errorMessage = error.message;
      }
      alert(errorMessage);
    }
  };

  // Status options
  const statusOptions = [
    "Open",
    "Tender",
    "Evaluation",
    "Approved",
    "In Progress",
    "Completed",
    "Cancelled"
  ];

  // Risk level options
  const riskOptions = [
    "Low",
    "Medium",
    "High"
  ];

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

  // Start editing a procurement
  const startEditing = (procurement) => {
    setEditingId(procurement.id);
    setEditForm({
      status: procurement.status || "",
      progress: procurement.progress || 0,
      risk_level: procurement.risk_level || ""
    });
  };

  // Cancel editing
  const cancelEditing = () => {
    setEditingId(null);
    setEditForm({
      status: "",
      progress: 0,
      risk_level: ""
    });
  };

  // Handle form input changes
  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm(prev => ({
      ...prev,
      [name]: name === 'progress' ? parseInt(value) : value
    }));
  };

  const getStatusColor = (status) => {
    if (!status) return "bg-gray-100 text-gray-800";
    
    switch (status.toLowerCase()) {
      case "open":
        return "bg-blue-100 text-blue-800";
      case "tender":
        return "bg-yellow-100 text-yellow-800";
      case "evaluation":
        return "bg-orange-100 text-orange-800";
      case "approved":
        return "bg-purple-100 text-purple-800";
      case "in progress":
        return "bg-indigo-100 text-indigo-800";
      case "completed":
        return "bg-green-100 text-green-800";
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

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString();
    } catch (error) {
      return "-";
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-50 items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading procurements...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Fixed Sidebar */}
      <div className="fixed left-0 top-0 h-full w-64 bg-gradient-to-b from-blue-800 to-blue-900 text-white shadow-xl z-50">
        <div className="h-16 flex items-center justify-center border-b border-blue-700 px-4">
          <div className="flex items-center space-x-2">
            <Shield className="h-6 w-6 text-white" />
            <span className="text-lg font-bold text-white">e-Corruption</span>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <button onClick={() => navigate("/dashboard")} className="flex items-center w-full px-3 py-2.5 text-sm rounded-lg text-blue-100 hover:bg-blue-700 hover:text-white transition-colors duration-200">
            <Home size={18} className="mr-3" />
            Dashboard
          </button>
          <button onClick={() => navigate("/transaction-report")} className="flex items-center w-full px-3 py-2.5 text-sm rounded-lg text-blue-100 hover:bg-blue-700 hover:text-white transition-colors duration-200">
            <RefreshCcw size={18} className="mr-3" />
            Transactions
          </button>
          <button onClick={() => navigate("/analytics")} className="flex items-center w-full px-3 py-2.5 text-sm rounded-lg text-blue-100 hover:bg-blue-700 hover:text-white transition-colors duration-200">
            <BarChart2 size={18} className="mr-3" />
            Analytics
          </button>
          <button onClick={() => navigate("/procurement-status")} className="flex items-center w-full px-3 py-2.5 text-sm rounded-lg bg-blue-700 text-white font-medium shadow-inner">
            <ShoppingCart size={18} className="mr-3" />
            Procurement
          </button>
          <button onClick={() => navigate("/auditor-dashboard")} className="flex items-center w-full px-3 py-2.5 text-sm rounded-lg text-blue-100 hover:bg-blue-700 hover:text-white transition-colors duration-200">
            <Shield size={18} className="mr-3" />
            Auditor
          </button>
          <button onClick={() => navigate("/settings")} className="flex items-center w-full px-3 py-2.5 text-sm rounded-lg text-blue-100 hover:bg-blue-700 hover:text-white transition-colors duration-200">
            <Settings size={18} className="mr-3" />
            Settings
          </button>
        </nav>

        <div className="p-4 border-t border-blue-700">
          <div className="text-xs text-blue-300 text-center">
            © 2025 e-Corruption Platform
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col ml-64 min-w-0">
        {/* Header */}
        <header className="sticky top-0 z-40 h-16 bg-white shadow-sm flex items-center justify-between px-4 border-b border-gray-200">
          <div className="min-w-0">
            <h1 className="text-xl font-bold text-gray-900 truncate">
              Procurement Status
            </h1>
            <p className="text-sm text-gray-600 truncate">
              Update status, progress, and risk levels
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <button className="relative p-2 text-gray-600 hover:text-blue-600 transition-colors duration-200 bg-gray-50 rounded-lg hover:bg-blue-50">
              <Bell size={18} />
              <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-medium">
                3
              </span>
            </button>
            <div className="relative group">
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-blue-600 flex items-center justify-center text-white font-semibold shadow-sm cursor-pointer text-sm">
                JD
              </div>
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 hidden group-hover:block z-10">
                <div className="p-3 text-gray-700">
                  <p className="font-semibold text-sm">Jae Kadebe</p>
                  <p className="text-xs text-gray-500 mb-2">Admin</p>
                  <button onClick={() => navigate("/profile")} className="w-full text-left px-2 py-1 text-blue-600 hover:text-blue-800 text-xs rounded hover:bg-blue-50 flex items-center">
                    <User size={12} className="mr-2" /> Profile
                  </button>
                  <button onClick={() => { localStorage.removeItem("authToken"); navigate("/login"); }} className="w-full text-left px-2 py-1 text-red-600 hover:text-red-800 text-xs rounded hover:bg-red-50 flex items-center mt-1">
                    <LogOut size={12} className="mr-2" /> Logout
                  </button>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 overflow-auto">
          {/* Filters */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-4">
            <h3 className="text-md font-semibold text-gray-900 mb-3">Filter Procurements</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="relative">
                <Search size={16} className="absolute left-3 top-2.5 text-gray-400" />
                <input 
                  type="text" 
                  placeholder="Search by ID, title, department..." 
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
                {statusOptions.map(option => (
                  <option key={option} value={option.toLowerCase()}>{option}</option>
                ))}
              </select>
              <button className="flex items-center justify-center border border-gray-200 rounded-lg px-3 py-2 bg-white hover:bg-gray-50 text-sm">
                <Filter size={14} className="mr-2" /> More Filters
              </button>
            </div>
          </div>

          {/* Summary Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-gray-600">Total Procurements</p>
                  <p className="text-lg font-bold text-gray-900">{filteredProcurements.length}</p>
                </div>
                <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                  <ShoppingCart size={18} />
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-gray-600">In Progress</p>
                  <p className="text-lg font-bold text-orange-600">
                    {filteredProcurements.filter(p => p.status?.toLowerCase() === 'in progress').length}
                  </p>
                </div>
                <div className="p-2 bg-orange-100 text-orange-600 rounded-lg">
                  <RefreshCcw size={18} />
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-gray-600">High Risk</p>
                  <p className="text-lg font-bold text-red-600">
                    {filteredProcurements.filter(p => p.risk_level?.toLowerCase() === 'high').length}
                  </p>
                </div>
                <div className="p-2 bg-red-100 text-red-600 rounded-lg">
                  <Shield size={18} />
                </div>
              </div>
            </div>
          </div>

          {/* Procurements Table */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-4 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <h2 className="text-md font-semibold text-gray-900">
                Procurement Projects ({filteredProcurements.length})
              </h2>
              <span className="text-xs text-gray-500">
                Click edit to update status
              </span>
            </div>
            
            {filteredProcurements.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <FileText size={32} className="mx-auto mb-3 text-gray-300" />
                <p className="text-sm font-medium text-gray-900 mb-1">No procurements found</p>
                <p className="text-xs">Try adjusting your search criteria</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-3 py-2 text-left font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">ID</th>
                      <th className="px-3 py-2 text-left font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Title</th>
                      <th className="px-3 py-2 text-left font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Department</th>
                      <th className="px-3 py-2 text-left font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Budget</th>
                      <th className="px-3 py-2 text-left font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Status</th>
                      <th className="px-3 py-2 text-left font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Progress</th>
                      <th className="px-3 py-2 text-left font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Risk</th>
                      <th className="px-3 py-2 text-left font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredProcurements.map((proc) => (
                      <tr key={proc.id} className="hover:bg-gray-50 transition-colors duration-150">
                        <td className="px-3 py-2 font-medium text-gray-900 whitespace-nowrap">{proc.procurement_id || "-"}</td>
                        <td className="px-3 py-2 text-gray-600 max-w-[120px] truncate" title={proc.title}>{proc.title || "-"}</td>
                        <td className="px-3 py-2 text-gray-600 whitespace-nowrap">{proc.department || "-"}</td>
                        <td className="px-3 py-2 font-bold text-blue-600 whitespace-nowrap">F {proc.budget ? proc.budget.toLocaleString() : "0"}</td>
                        
                        {/* Status Cell */}
                        <td className="px-3 py-2">
                          {editingId === proc.id ? (
                            <select
                              name="status"
                              value={editForm.status}
                              onChange={handleEditChange}
                              className="border border-gray-300 rounded px-2 py-1 text-xs w-full"
                            >
                              <option value="">Select Status</option>
                              {statusOptions.map(option => (
                                <option key={option} value={option}>{option}</option>
                              ))}
                            </select>
                          ) : (
                            <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(proc.status)}`}>
                              {proc.status || "Not Set"}
                            </span>
                          )}
                        </td>
                        
                        {/* Progress Cell */}
                        <td className="px-3 py-2">
                          {editingId === proc.id ? (
                            <div className="flex items-center space-x-2">
                              <input
                                type="range"
                                name="progress"
                                min="0"
                                max="100"
                                value={editForm.progress}
                                onChange={handleEditChange}
                                className="w-16"
                              />
                              <span className="text-xs w-8">{editForm.progress}%</span>
                            </div>
                          ) : (
                            <div className="flex items-center space-x-2">
                              <div className="w-12 bg-gray-200 h-1.5 rounded-full">
                                <div
                                  className="bg-blue-600 h-1.5 rounded-full"
                                  style={{ width: `${proc.progress || 0}%` }}
                                ></div>
                              </div>
                              <span className="text-xs w-8">{proc.progress || 0}%</span>
                            </div>
                          )}
                        </td>
                        
                        {/* Risk Level Cell */}
                        <td className="px-3 py-2">
                          {editingId === proc.id ? (
                            <select
                              name="risk_level"
                              value={editForm.risk_level}
                              onChange={handleEditChange}
                              className="border border-gray-300 rounded px-2 py-1 text-xs w-full"
                            >
                              <option value="">Select Risk</option>
                              {riskOptions.map(option => (
                                <option key={option} value={option}>{option}</option>
                              ))}
                            </select>
                          ) : (
                            <span className={`px-2 py-1 rounded-full text-xs ${getRiskColor(proc.risk_level)}`}>
                              {proc.risk_level || "Not Set"}
                            </span>
                          )}
                        </td>
                        
                        {/* Actions Cell */}
                        <td className="px-3 py-2">
                          {editingId === proc.id ? (
                            <div className="flex space-x-1">
                              <button
                                onClick={() => saveChanges(proc.id)}
                                className="p-1 bg-green-500 text-white rounded hover:bg-green-600"
                                title="Save"
                              >
                                <Save size={12} />
                              </button>
                              <button
                                onClick={cancelEditing}
                                className="p-1 bg-red-500 text-white rounded hover:bg-red-600"
                                title="Cancel"
                              >
                                <X size={12} />
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => startEditing(proc)}
                              className="p-1 bg-blue-500 text-white rounded hover:bg-blue-600"
                              title="Edit"
                            >
                              <Edit size={12} />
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

          {/* Instructions */}
          <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-4 text-xs">
            <h3 className="font-medium text-blue-800 mb-2">How to update procurement status:</h3>
            <ul className="text-blue-700 space-y-1">
              <li>• Click the edit icon to change status, progress, and risk level</li>
              <li>• Use the slider to adjust progress percentage</li>
              <li>• Click save to confirm or cancel to discard changes</li>
            </ul>
          </div>
        </main>
      </div>
    </div>
  );
};

export default ProcurementStatus;