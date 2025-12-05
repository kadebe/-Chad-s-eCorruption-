import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../contexts/DataContext';

const AddUserProcurement = () => {
  const { createProcurement } = useData();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    department: '',
    start_date: '',
    end_date: '',
    budget: '',
    description: '',
  });
  const [error, setError] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  // In your AddProcurement.js - update the handleSubmit function
const handleSubmit = async (e) => {
  e.preventDefault();
  setError('');
  if (!formData.title || !formData.department || !formData.start_date || !formData.end_date || !formData.budget || !formData.description) {
    setError('Please fill in all required fields');
    return;
  }
  try {
    const procurementData = {
      title: formData.title,
      department: formData.department,
      start_date: formData.start_date ? new Date(formData.start_date).toISOString() : null,
      end_date: formData.end_date ? new Date(formData.end_date).toISOString() : null,
      budget: parseFloat(formData.budget.replace(/[^0-9.]/g, '')) || 0,
      description: formData.description,
      status: 'open',
      progress: 0,
      risk_level: 'low',
      user_id: parseInt(localStorage.getItem('userId')) // Make sure user_id is included
    };
    
    await createProcurement(procurementData);
    
    // Show success message and redirect
    alert('Procurement created successfully!');
    navigate('/user-dashboard');
    
  } catch (error) {
    setError(error.message || 'Failed to add procurement');
    console.error('Procurement creation error:', error.response?.data || error.message);
  }
};

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex flex-col">
      <header className="h-16 bg-white shadow-sm flex items-center justify-between px-6">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/user-dashboard')}
            className="text-gray-600 hover:text-blue-600 transition-colors duration-200"
          >
            <i className="fas fa-arrow-left text-lg"></i>
          </button>
          <h1 className="text-2xl font-semibold text-gray-800 tracking-tight">
            Add New Procurement
          </h1>
        </div>
        <div className="flex items-center space-x-4">
          <button className="relative text-gray-600 hover:text-blue-600 transition-colors duration-200">
            <i className="fas fa-bell"></i>
            <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
              3
            </span>
          </button>
          <div className="relative group">
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-400 to-blue-600 flex items-center justify-center text-white font-semibold">
              JD
            </div>
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg hidden group-hover:block z-10">
              <div className="p-4 text-gray-700">
                <p className="font-medium">Jae Kadebe</p>
                <p className="text-sm text-gray-500">Admin</p>
                <button
                  onClick={() => navigate("/profile")}
                  className="mt-2 w-full text-left text-blue-600 hover:text-blue-800"
                >
                  Profile
                </button>
                <button
                  onClick={() => {
                    localStorage.removeItem("authToken");
                    navigate("/login");
                  }}
                  className="mt-1 w-full text-left text-red-600 hover:text-red-800"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 p-6 flex items-center justify-center">
        <div className="max-w-lg w-full bg-white rounded-lg shadow-md p-6 animate-fade-in">
          <h2 className="text-xl font-semibold text-gray-800 mb-6">Create Procurement</h2>
          {error && (
            <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm animate-fade-in">
              <i className="fas fa-exclamation-circle mr-2"></i>
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Procurement Title
              </label>
              <input
                type="text"
                name="title"
                placeholder="Enter procurement title"
                value={formData.title}
                onChange={handleInputChange}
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
                value={formData.department}
                onChange={handleInputChange}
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
                value={formData.start_date}
                onChange={handleInputChange}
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
                value={formData.end_date}
                onChange={handleInputChange}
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
                  value={formData.budget}
                  onChange={handleInputChange}
                  className="w-full pl-8 pr-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white shadow-sm"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Description
              </label>
              <textarea
                name="description"
                placeholder="Enter procurement description"
                value={formData.description}
                onChange={handleInputChange}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white shadow-sm"
                rows="4"
                required
              ></textarea>
            </div>
            <div className="flex justify-end mt-6 space-x-3">
              <button
                type="button"
                onClick={() => navigate('/procurements')}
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
      </main>
    </div>
  );
};

export default AddUserProcurement;