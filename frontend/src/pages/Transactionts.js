import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useData } from "../contexts/DataContext";
import {
  CreditCard,
  Home,
  ShoppingCart,
  User,
  Bell,
  FileText,
  Search,
  Filter,
  Plus
} from "lucide-react";

const Transactions = () => {
  const { transactions } = useData();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Get user info from localStorage
  const userName = localStorage.getItem('userName') || 'User';
  const userEmail = localStorage.getItem('userEmail') || 'user@example.com';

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

  const getStatusBadge = (status, flagged) => {
    if (flagged) {
      return (
        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
          <span className="w-1.5 h-1.5 bg-red-500 rounded-full mr-1"></span>
          Flagged
        </span>
      );
    }
    switch ((status || "").toLowerCase()) {
      case "completed":
        return (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1"></span>
            Completed
          </span>
        );
      case "pending":
        return (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
            <span className="w-1.5 h-1.5 bg-yellow-500 rounded-full mr-1"></span>
            Pending
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
            <span className="w-1.5 h-1.5 bg-gray-500 rounded-full mr-1"></span>
            {status || "Unknown"}
          </span>
        );
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="fixed left-0 top-0 h-full w-64 bg-gradient-to-b from-blue-800 to-blue-900 text-white shadow-xl z-50">
        <div className="h-16 flex items-center justify-center border-b border-blue-700 px-4">
          <div className="flex items-center space-x-2">
            <span className="text-lg font-bold text-white">e-Corruption</span>
          </div>
        </div>
        
        {/* User Info */}
        <div className="p-4 border-b border-blue-700">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-400 to-blue-600 flex items-center justify-center text-white font-semibold text-sm">
              {userName.split(' ').map(n => n[0]).join('').toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{userName}</p>
              <p className="text-xs text-blue-200 truncate">{userEmail}</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <button onClick={() => navigate("/my-transactions")} className="flex items-center w-full px-3 py-2.5 text-sm rounded-lg text-blue-100 hover:bg-blue-700 hover:text-white transition-colors duration-200">
            <Home size={18} className="mr-3" /> Dashboard
          </button>
          <button onClick={() => navigate("/transactions")} className="flex items-center w-full px-3 py-2.5 text-sm rounded-lg bg-blue-700 text-white font-medium shadow-inner">
            <CreditCard size={18} className="mr-3" /> Transactions
          </button>
          <button onClick={() => navigate("/procurements")} className="flex items-center w-full px-3 py-2.5 text-sm rounded-lg text-blue-100 hover:bg-blue-700 hover:text-white transition-colors duration-200">
            <ShoppingCart size={18} className="mr-3" /> Procurements
          </button>
          <button onClick={() => navigate("/transaction-report")} className="flex items-center w-full px-3 py-2.5 text-sm rounded-lg text-blue-100 hover:bg-blue-700 hover:text-white transition-colors duration-200">
            <FileText size={18} className="mr-3" /> Report
          </button>
          <button onClick={() => navigate("/profile")} className="flex items-center w-full px-3 py-2.5 text-sm rounded-lg text-blue-100 hover:bg-blue-700 hover:text-white transition-colors duration-200">
            <User size={18} className="mr-3" /> Profile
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
              Transaction Monitoring
            </h1>
            <p className="text-sm text-gray-600 truncate">
              Manage and review financial transactions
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
                {userName.split(' ').map(n => n[0]).join('').toUpperCase()}
              </div>
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 hidden group-hover:block z-10">
                <div className="p-3 text-gray-700">
                  <p className="font-semibold text-sm">{userName}</p>
                  <p className="text-xs text-gray-500 mb-2">Transaction Manager</p>
                  <button onClick={() => navigate("/profile")} className="w-full text-left px-2 py-1 text-blue-600 hover:text-blue-800 text-xs rounded hover:bg-blue-50 flex items-center">
                    <User size={12} className="mr-2" /> Profile
                  </button>
                  <button onClick={() => {
                    localStorage.removeItem("authToken");
                    localStorage.removeItem("userName");
                    localStorage.removeItem("userEmail");
                    navigate("/login");
                  }} className="w-full text-left px-2 py-1 text-red-600 hover:text-red-800 text-xs rounded hover:bg-red-50 flex items-center mt-1">
                    <span className="mr-2">🚪</span> Logout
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
                onClick={() => navigate("/add-transactions")}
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
                Transactions ({filteredTransactions.length})
              </h2>
              <span className="text-xs text-gray-500">
                Real-time transaction data
              </span>
            </div>
            
            {filteredTransactions.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <CreditCard size={32} className="mx-auto mb-3 text-gray-300" />
                <p className="text-sm font-medium text-gray-900 mb-1">No transactions found</p>
                <p className="text-xs mb-4">Try adjusting your search criteria</p>
                <button
                  onClick={() => navigate("/add-transactions")}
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
                      <th className="px-3 py-2 text-left font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Actions</th>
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
                        <td className="px-3 py-2 whitespace-nowrap">{getStatusBadge(txn.status, txn.flagged)}</td>
                        <td className="px-3 py-2 whitespace-nowrap">
                          <div className="flex items-center space-x-2">
                            <button 
                              onClick={() => navigate(`/edit-transaction/${txn.id}`)}
                              className="text-blue-600 hover:text-blue-800 text-xs"
                            >
                              Edit
                            </button>
                            {txn.flagged && (
                              <button className="text-green-600 hover:text-green-800 text-xs">
                                Resolve
                              </button>
                            )}
                          </div>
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

export default Transactions;