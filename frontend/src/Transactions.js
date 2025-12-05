import React, { useState } from 'react';

function AddTransactionModal({ isOpen, onClose, onAddTransaction }) {
  const [formData, setFormData] = useState({
    amount: '',
    department: '',
    payee: '',
    description: '',
    status: 'Pending',
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.amount || !formData.department || !formData.payee || !formData.description) {
      alert('Please fill in all required fields');
      return;
    }
    const newTransaction = {
      id: `TXN-2024-${String(Math.floor(Math.random() * 10000)).padStart(3, '0')}`,
      date: new Date().toISOString().split('T')[0],
      amount: `F ${formData.amount}`,
      description: formData.description,
      department: formData.department,
      payee: formData.payee,
      status: formData.status,
      flagged: formData.status === 'Flagged',
    };
    onAddTransaction(newTransaction);
    setFormData({
      amount: '',
      department: '',
      payee: '',
      description: '',
      status: 'Pending',
    });
    onClose();
  };

  return (
    <div
      className={`fixed inset-0 modal-overlay flex items-center justify-center ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      onClick={onClose}
    >
      <div
        className={`modal-container w-full max-w-md p-6 bg-white shadow-lg transform transition-transform duration-300 ${isOpen ? 'scale-100' : 'scale-95'}`}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-xl font-semibold mb-4">Add New Transaction</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Amount (CFA)</label>
            <input
              type="text"
              name="amount"
              placeholder="Enter amount"
              value={formData.amount}
              onChange={handleInputChange}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
            <select
              name="department"
              value={formData.department}
              onChange={handleInputChange}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
            <label className="block text-sm font-medium text-gray-700 mb-1">Payee</label>
            <input
              type="text"
              name="payee"
              placeholder="Enter payee name"
              value={formData.payee}
              onChange={handleInputChange}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              name="description"
              placeholder="Enter description"
              value={formData.description}
              onChange={handleInputChange}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              rows="3"
              required
            ></textarea>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleInputChange}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="Pending">Pending</option>
              <option value="Completed">Completed</option>
              <option value="Flagged">Flagged</option>
            </select>
          </div>
          <div className="flex justify-end mt-6 space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Add Transaction
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const Transactions = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [transactions, setTransactions] = useState([
    {
      id: 'TXN-2024-001',
      date: '2024-01-15',
      amount: 'F 2,500,000',
      description: 'Medical Equipment Purchase',
      department: 'Health Ministry',
      payee: 'MedSupply Chad SARL',
      status: 'Completed',
      flagged: false,
    },
    {
      id: 'TXN-2024-002',
      date: '2024-01-15',
      amount: 'F 1,200,000',
      description: 'Road Maintenance Materials',
      department: 'Infrastructure',
      payee: 'Construction Plus',
      status: 'Pending',
      flagged: true,
    },
    {
      id: 'TXN-2024-003',
      date: '2024-01-14',
      amount: 'F 3,750,000',
      description: 'School Renovation Project',
      department: 'Education',
      payee: 'BuildRight Contractors',
      status: 'Pending',
      flagged: false,
    },
    {
      id: 'TXN-2024-004',
      date: '2024-01-13',
      amount: 'F 950,000',
      description: 'Office Supplies Procurement',
      department: 'Administration',
      payee: 'OfficeWorld Ltd',
      status: 'Completed',
      flagged: false,
    },
  ]);

  const filteredTransactions = transactions.filter((txn) => {
    const matchesSearch =
      txn.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      txn.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      txn.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
      txn.payee.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'flagged' && txn.flagged) ||
      (statusFilter !== 'flagged' && txn.status.toLowerCase() === statusFilter.toLowerCase());

    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status, flagged) => {
    if (flagged) {
      return (
        <span className="bg-red-100 text-red-800 px-2 py-1 rounded-full text-xs font-medium flex items-center">
          <i className="fas fa-flag mr-1"></i>
          Flagged
        </span>
      );
    }
    switch (status.toLowerCase()) {
      case 'completed':
        return (
          <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium">
            Completed
          </span>
        );
      case 'pending':
        return (
          <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-xs font-medium">
            Pending
          </span>
        );
      default:
        return (
          <span className="bg-gray-100 text-gray-800 px-2 py-1 rounded-full text-xs font-medium">
            {status}
          </span>
        );
    }
  };

  const handleAddTransaction = (newTransaction) => {
    setTransactions([newTransaction, ...transactions]);
  };

  return (
    <>
      <style>{`
        body {
          font-family: 'Inter', sans-serif;
          background-color: #f9fafb;
        }

        .modal-overlay {
          background-color: rgba(0, 0, 0, 0.5);
          z-index: 50;
          transition: opacity 0.3s ease-in-out;
        }

        .modal-container {
          max-width: 28rem;
          border-radius: 0.5rem;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
        }

        .bg-gray-50 {
          background-color: #f9fafb;
        }

        .min-h-screen {
          min-height: 100vh;
        }

        .p-6 {
          padding: 1.5rem;
        }

        .max-w-7xl {
          max-width: 80rem;
        }

        .max-w-md {
          max-width: 28rem;
        }

        .mx-auto {
          margin-left: auto;
          margin-right: auto;
        }

        .flex {
          display: flex;
        }

        .justify-between {
          justify-content: space-between;
        }

        .items-center {
          align-items: center;
        }

        .mb-6 {
          margin-bottom: 1.5rem;
        }

        .text-2xl {
          font-size: 1.5rem;
          line-height: 2rem;
        }

        .font-bold {
          font-weight: 700;
        }

        .text-gray-800 {
          color: #1f2937;
        }

        .text-gray-600 {
          color: #4b5563;
        }

        .bg-blue-600 {
          background-color: #2563eb;
        }

        .hover\\:bg-blue-700:hover {
          background-color: #1d4ed8;
        }

        .text-white {
          color: #ffffff;
        }

        .px-4 {
          padding-left: 1rem;
          padding-right: 1rem;
        }

        .py-2 {
          padding-top: 0.5rem;
          padding-bottom: 0.5rem;
        }

        .rounded-lg {
          border-radius: 0.5rem;
        }

        .font-medium {
          font-weight: 500;
        }

        .gap-3 {
          gap: 0.75rem;
        }

        .flex-1 {
          flex: 1 1 0%;
        }

        .pl-10 {
          padding-left: 2.5rem;
        }

        .pr-4 {
          padding-right: 1rem;
        }

        .border {
          border-width: 1px;
        }

        .border-gray-300 {
          border-color: #d1d5db;
        }

        .w-full {
          width: 100%;
        }

        .outline-none {
          outline: none;
        }

        .focus\\:ring-2:focus {
          box-shadow: 0 0 0 2px #3b82f6;
        }

        .focus\\:ring-blue-500:focus {
          box-shadow: 0 0 0 2px #3b82f6;
        }

        .focus\\:border-blue-500:focus {
          border-color: #3b82f6;
        }

        .text-gray-700 {
          color: #374151;
        }

        .hover\\:bg-gray-100:hover {
          background-color: #f3f4f6;
        }

        .bg-white {
          background-color: #ffffff;
        }

        .shadow {
          box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
        }

        .shadow-lg {
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
        }

        .overflow-hidden {
          overflow: hidden;
        }

        .p-4 {
          padding: 1rem;
        }

        .border-b {
          border-bottom-width: 1px;
        }

        .text-lg {
          font-size: 1.125rem;
          line-height: 1.75rem;
        }

        .font-semibold {
          font-weight: 600;
        }

        .overflow-x-auto {
          overflow-x: auto;
        }

        .bg-green-100 {
          background-color: #dcfce7;
        }

        .text-green-800 {
          color: #166534;
        }

        .bg-red-100 {
          background-color: #fee2e2;
        }

        .text-red-800 {
          color: #991b1b;
        }

        .text-blue-600 {
          color: #2563eb;
        }

        .hover\\:text-blue-800:hover {
          color: #1e40af;
        }

        .mr-2 {
          margin-right: 0.5rem;
        }

        .text-gray-300 {
          color: #d1d5db;
        }

        .ml-2 {
          margin-left: 0.5rem;
        }

        .bg-yellow-100 {
          background-color: #fefcbf;
        }

        .text-yellow-800 {
          color: #a16207;
        }

        .text-xl {
          font-size: 1.25rem;
          line-height: 1.75rem;
        }

        .text-xs {
          font-size: 0.75rem;
          line-height: 1rem;
        }

        .text-sm {
          font-size: 0.875rem;
          line-height: 1.25rem;
        }

        .mb-1 {
          margin-bottom: 0.25rem;
        }

        .mt-6 {
          margin-top: 1.5rem;
        }

        .space-x-3 > :not([hidden]) ~ :not([hidden]) {
          margin-left: 0.75rem;
        }

        .space-y-4 > :not([hidden]) ~ :not([hidden]) {
          margin-top: 1rem;
        }

        .transform {
          transform: translate(0, 0);
        }

        .transition-transform {
          transition: transform 0.3s ease-in-out;
        }

        .duration-300 {
          transition-duration: 300ms;
        }

        .scale-100 {
          transform: scale(1);
        }

        .scale-95 {
          transform: scale(0.95);
        }

        .opacity-100 {
          opacity: 1;
        }

        .opacity-0 {
          opacity: 0;
        }

        .pointer-events-none {
          pointer-events: none;
        }

        .bg-gray-100 {
          background-color: #f3f4f6;
        }

        .px-2 {
          padding-left: 0.5rem;
          padding-right: 0.5rem;
        }

        .py-1 {
          padding-top: 0.25rem;
          padding-bottom: 0.25rem;
        }

        .rounded-full {
          border-radius: 9999px;
        }
      `}</style>
      <div className="p-6 bg-gray-50 min-h-screen">
        <div className="max-w-7xl mx-auto">
          {/* Table Section */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="p-4 border-b">
              <h2 className="text-lg font-semibold text-gray-800">Recent Transactions</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Transaction ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Amount (CFA)
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Description
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Department
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Payee
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredTransactions.map((txn) => (
                    <tr key={txn.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {txn.id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{txn.date}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                        {txn.amount}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">{txn.description}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{txn.department}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{txn.payee}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        {getStatusBadge(txn.status, txn.flagged)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        {txn.flagged ? (
                          <div className="flex items-center">
                            <button className="text-blue-600 hover:text-blue-800 mr-2">Edit</button>
                            <span className="text-gray-300">|</span>
                            <button className="text-blue-600 hover:text-blue-800 ml-2">Payable</button>
                          </div>
                        ) : (
                          <span className="text-xl">😊</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Filters */}
          <div className="flex gap-3 mb-6 mt-6">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <i className="fas fa-search h-5 w-5 text-gray-400"></i>
              </div>
              <input
                type="text"
                placeholder="Search transactions..."
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <select
              className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-700"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="completed">Completed</option>
              <option value="pending">Pending</option>
              <option value="flagged">Flagged</option>
            </select>
            <button className="border border-gray-300 rounded-lg px-4 py-2 text-gray-700 hover:bg-gray-100 flex items-center">
              <span>More Filters</span>
              <i className="fas fa-filter ml-2 text-gray-500"></i>
            </button>
          </div>

          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Transaction Monitoring</h1>
              <p className="text-gray-600">Track and monitor all financial transactions</p>
            </div>
            <button
              onClick={() => setIsAddOpen(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium flex items-center"
            >
              <i className="fas fa-plus mr-2"></i>
              Add Transaction
            </button>
          </div>

          <AddTransactionModal
            isOpen={isAddOpen}
            onClose={() => setIsAddOpen(false)}
            onAddTransaction={handleAddTransaction}
          />
        </div>
      </div>
    </>
  );
};

export default Transactions;