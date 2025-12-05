import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Bell,
  AlertTriangle,
  CheckCircle,
  XCircle,
  MessageCircle,
  Send,
  Eye,
  Filter,
  Search,
  RefreshCw,
  Shield,
  FileText,
  Clock,
  User,
  Home,
  LogOut,
  XCircle as XIcon
} from "lucide-react";

const Notifications = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewAction, setReviewAction] = useState('');
  const [reviewFeedback, setReviewFeedback] = useState('');
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Get current user info
  const userId = parseInt(localStorage.getItem('userId') || '1');
  const userName = localStorage.getItem('userName') || 'User';
  const userEmail = localStorage.getItem('userEmail') || 'user@example.com';
  const userRole = localStorage.getItem('userRole') || 'user';

  // Fetch notifications
  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:8000/notifications/', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNotifications(response.data);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      alert('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  // Update notification status
  const updateNotificationStatus = async (notificationId, status) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:8000/notifications/${notificationId}`, 
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchNotifications(); // Refresh list
    } catch (error) {
      console.error('Error updating notification:', error);
    }
  };

  // Create controller notification
  const createControllerNotification = async (transaction, message, userFeedback) => {
    try {
      const token = localStorage.getItem('token');
      const notificationData = {
        title: `Transaction Review: ${transaction.transaction_id}`,
        message: message,
        notification_type: "review",
        priority: "high",
        entity_type: "transaction",
        entity_id: transaction.id,
        assigned_to: null, // Goes to controllers
        action_required: true,
        feedback: userFeedback,
        created_by: userId
      };
      
      await axios.post('http://localhost:8000/notifications/', notificationData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      return true;
    } catch (error) {
      console.error('Error creating controller notification:', error);
      return false;
    }
  };

  // Handle transaction review
  const handleTransactionReview = async (notification, action, feedback = '') => {
    try {
      // First, get the transaction details
      const token = localStorage.getItem('token');
      const transactionResponse = await axios.get(
        `http://localhost:8000/transactions/`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      const transaction = transactionResponse.data.find(
        txn => txn.id === notification.entity_id
      );

      if (!transaction) {
        alert('Transaction not found');
        return;
      }

      let message = '';
      switch (action) {
        case 'approve':
          message = `User ${userName} approved flagged transaction ${transaction.transaction_id}.`;
          if (feedback) message += ` Comments: ${feedback}`;
          break;
          
        case 'dispute':
          message = `User ${userName} disputed flagged transaction ${transaction.transaction_id}. Reason: ${feedback}`;
          break;
          
        case 'request_info':
          message = `User ${userName} requested more information about flagged transaction ${transaction.transaction_id}. Question: ${feedback}`;
          break;
          
        default:
          return;
      }

      const success = await createControllerNotification(transaction, message, feedback);
      
      if (success) {
        // Mark original notification as resolved
        await updateNotificationStatus(notification.id, 'resolved');
        alert('Your response has been sent to the controller for review!');
        setShowReviewModal(false);
        setReviewAction('');
        setReviewFeedback('');
        setSelectedNotification(null);
        fetchNotifications();
      } else {
        alert('Failed to send your response. Please try again.');
      }
    } catch (error) {
      console.error('Error handling transaction review:', error);
      alert('An error occurred while processing your request.');
    }
  };

  // Filter notifications
  const filteredNotifications = notifications.filter(notification => {
    const matchesSearch = 
      notification.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      notification.message?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = 
      filter === 'all' ||
      (filter === 'unread' && notification.status === 'unread') ||
      (filter === 'action_required' && notification.action_required) ||
      (filter === 'high_priority' && (notification.priority === 'high' || notification.priority === 'critical')) ||
      notification.notification_type === filter;
    
    return matchesSearch && matchesFilter;
  });

  // Mark all as read
  const markAllAsRead = async () => {
    try {
      const token = localStorage.getItem('token');
      const unreadNotifications = notifications.filter(n => n.status === 'unread');
      
      await Promise.all(
        unreadNotifications.map(notification =>
          axios.put(`http://localhost:8000/notifications/${notification.id}`, 
            { status: 'read' },
            { headers: { Authorization: `Bearer ${token}` } }
          )
        )
      );
      
      fetchNotifications();
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    localStorage.removeItem("userName");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userRole");
    navigate("/");
  };

  // Load notifications on component mount
  useEffect(() => {
    fetchNotifications();
  }, []);

  // Get priority color
  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default: return 'bg-blue-100 text-blue-800 border-blue-200';
    }
  };

  // Get type icon
  const getTypeIcon = (type) => {
    switch (type) {
      case 'risk': return <AlertTriangle size={16} />;
      case 'review': return <MessageCircle size={16} />;
      case 'info': return <Bell size={16} />;
      default: return <Bell size={16} />;
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-50 items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading notifications...</p>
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
            <span className="text-lg font-bold text-white">e-Corruption</span>
          </div>
        </div>
        
        {/* User Info */}
        <div className="p-4 border-b border-blue-700">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-400 to-blue-600 flex items-center justify-center text-white font-semibold">
              {userName.split(' ').map(n => n[0]).join('').toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{userName}</p>
              <p className="text-xs text-blue-200 truncate">{userEmail}</p>
              <p className="text-xs text-blue-300 capitalize">{userRole}</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <button
            onClick={() => navigate("/user-dashboard")}
            className="flex items-center w-full px-3 py-2.5 text-sm rounded-lg text-blue-100 hover:bg-blue-700 hover:text-white transition-colors"
          >
            <Home size={18} className="mr-3" />
            Dashboard
          </button>
          
          <button
            onClick={() => navigate("/user-dashboard?tab=transactions")}
            className="flex items-center w-full px-3 py-2.5 text-sm rounded-lg text-blue-100 hover:bg-blue-700 hover:text-white transition-colors"
          >
            <FileText size={18} className="mr-3" />
            My Transactions
          </button>
          
          <button
            onClick={() => navigate("/user-dashboard?tab=procurements")}
            className="flex items-center w-full px-3 py-2.5 text-sm rounded-lg text-blue-100 hover:bg-blue-700 hover:text-white transition-colors"
          >
            <FileText size={18} className="mr-3" />
            My Procurements
          </button>
          
          <button
            className="flex items-center w-full px-3 py-2.5 text-sm rounded-lg bg-blue-700 text-white font-medium shadow-inner"
          >
            <Bell size={18} className="mr-3" />
            Notifications
            {notifications.filter(n => n.status === 'unread').length > 0 && (
              <span className="ml-auto bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                {notifications.filter(n => n.status === 'unread').length}
              </span>
            )}
          </button>
        </nav>

        <div className="p-4 border-t border-blue-700">
          <button
            onClick={handleLogout}
            className="flex items-center w-full px-3 py-2.5 text-sm rounded-lg text-blue-100 hover:bg-red-600 hover:text-white transition-colors"
          >
            <LogOut size={18} className="mr-3" />
            Logout
          </button>
          <div className="text-xs text-blue-300 text-center mt-2">
            © 2025 e-Corruption Platform
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 ml-64 flex flex-col min-h-screen">
        <header className="sticky top-0 h-14 bg-white shadow-sm border-b border-gray-200 flex items-center justify-between px-6 z-40">
          <h1 className="text-xl font-semibold text-gray-800">Notifications</h1>
          <div className="flex items-center space-x-4">
            <button 
              onClick={fetchNotifications}
              className="flex items-center space-x-1 text-gray-600 hover:text-blue-600 text-sm"
            >
              <RefreshCw size={16} />
              <span>Refresh</span>
            </button>
            <div className="flex items-center space-x-3">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-800">{userName}</p>
                <p className="text-xs text-gray-500 capitalize">{userRole}</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-blue-600 flex items-center justify-center text-white text-sm font-medium">
                {userName.split(' ').map(n => n[0]).join('').toUpperCase()}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 overflow-y-auto">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm font-medium">Total</p>
                  <p className="text-2xl font-bold text-gray-800">
                    {notifications.length}
                  </p>
                </div>
                <div className="p-2 bg-blue-50 rounded-lg">
                  <Bell size={20} className="text-blue-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm font-medium">Unread</p>
                  <p className="text-2xl font-bold text-gray-800">
                    {notifications.filter(n => n.status === 'unread').length}
                  </p>
                </div>
                <div className="p-2 bg-orange-50 rounded-lg">
                  <AlertTriangle size={20} className="text-orange-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm font-medium">Action Required</p>
                  <p className="text-2xl font-bold text-gray-800">
                    {notifications.filter(n => n.action_required).length}
                  </p>
                </div>
                <div className="p-2 bg-red-50 rounded-lg">
                  <MessageCircle size={20} className="text-red-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm font-medium">High Priority</p>
                  <p className="text-2xl font-bold text-gray-800">
                    {notifications.filter(n => n.priority === 'high' || n.priority === 'critical').length}
                  </p>
                </div>
                <div className="p-2 bg-purple-50 rounded-lg">
                  <Shield size={20} className="text-purple-600" />
                </div>
              </div>
            </div>
          </div>

          {/* Filters and Actions */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 flex-1">
                <div className="relative flex-1 max-w-md">
                  <Search size={16} className="absolute left-3 top-2.5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search notifications..."
                    className="pl-9 pr-3 py-2 border border-gray-200 rounded-lg w-full focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                
                <select
                  className="border border-gray-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                >
                  <option value="all">All Notifications</option>
                  <option value="unread">Unread</option>
                  <option value="action_required">Action Required</option>
                  <option value="high_priority">High Priority</option>
                  <option value="risk">Risk Alerts</option>
                  <option value="review">Reviews</option>
                </select>
              </div>
              
              <div className="flex items-center space-x-3">
                <button
                  onClick={markAllAsRead}
                  disabled={!notifications.some(n => n.status === 'unread')}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Mark All as Read
                </button>
              </div>
            </div>
          </div>

          {/* Notifications List */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-800">
                Notifications ({filteredNotifications.length})
              </h2>
            </div>
            
            {filteredNotifications.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <Bell size={48} className="mx-auto mb-4 text-gray-300" />
                <p className="text-gray-600 mb-2">No notifications found</p>
                <p className="text-sm text-gray-500">
                  {searchTerm || filter !== 'all' ? 'Try adjusting your search criteria' : 'You\'re all caught up!'}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {filteredNotifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`p-6 hover:bg-gray-50 transition-colors ${
                      notification.status === 'unread' ? 'bg-blue-50' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-4 flex-1">
                        <div className={`p-2 rounded-lg ${
                          notification.priority === 'high' ? 'bg-red-100 text-red-600' :
                          notification.priority === 'medium' ? 'bg-yellow-100 text-yellow-600' :
                          'bg-blue-100 text-blue-600'
                        }`}>
                          {getTypeIcon(notification.notification_type)}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2 mb-2">
                            <h3 className="text-lg font-semibold text-gray-900">
                              {notification.title}
                            </h3>
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(notification.priority)}`}>
                              {notification.priority}
                            </span>
                            {notification.action_required && (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                                Action Required
                              </span>
                            )}
                          </div>
                          
                          <p className="text-gray-600 mb-3">
                            {notification.message}
                          </p>
                          
                          <div className="flex items-center space-x-4 text-sm text-gray-500">
                            <span className="flex items-center">
                              <Clock size={14} className="mr-1" />
                              {new Date(notification.created_at).toLocaleDateString()}
                            </span>
                            <span className="flex items-center">
                              <User size={14} className="mr-1" />
                              {notification.creator?.full_name || 'System'}
                            </span>
                          </div>
                          
                          {/* Action Buttons for Flagged Transactions */}
                          {notification.entity_type === 'transaction' && notification.action_required && (
                            <div className="flex items-center space-x-3 mt-4">
                              <button
                                onClick={() => {
                                  setSelectedNotification(notification);
                                  setReviewAction('approve');
                                  setShowReviewModal(true);
                                }}
                                className="flex items-center px-3 py-1.5 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors text-sm"
                              >
                                <CheckCircle size={14} className="mr-1" />
                                Approve
                              </button>
                              
                              <button
                                onClick={() => {
                                  setSelectedNotification(notification);
                                  setReviewAction('dispute');
                                  setShowReviewModal(true);
                                }}
                                className="flex items-center px-3 py-1.5 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors text-sm"
                              >
                                <XCircle size={14} className="mr-1" />
                                Dispute
                              </button>
                              
                              <button
                                onClick={() => {
                                  setSelectedNotification(notification);
                                  setReviewAction('request_info');
                                  setShowReviewModal(true);
                                }}
                                className="flex items-center px-3 py-1.5 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors text-sm"
                              >
                                <MessageCircle size={14} className="mr-1" />
                                Request Info
                              </button>

                              <button
                                onClick={() => updateNotificationStatus(notification.id, 'read')}
                                className="flex items-center px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm"
                              >
                                <Eye size={14} className="mr-1" />
                                Mark Read
                              </button>
                            </div>
                          )}

                          {/* Regular notification actions */}
                          {notification.entity_type !== 'transaction' && (
                            <div className="flex items-center space-x-3 mt-4">
                              <button
                                onClick={() => updateNotificationStatus(notification.id, 'read')}
                                className="flex items-center px-3 py-1.5 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors text-sm"
                              >
                                <Eye size={14} className="mr-1" />
                                Mark as Read
                              </button>
                              
                              {notification.action_required && (
                                <button
                                  onClick={() => updateNotificationStatus(notification.id, 'resolved')}
                                  className="flex items-center px-3 py-1.5 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors text-sm"
                                >
                                  <CheckCircle size={14} className="mr-1" />
                                  Resolve
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        {notification.status === 'unread' && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            New
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Review Modal */}
      {showReviewModal && selectedNotification && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg max-w-md w-full">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800">
                {reviewAction === 'approve' && 'Approve Transaction'}
                {reviewAction === 'dispute' && 'Dispute Transaction'}
                {reviewAction === 'request_info' && 'Request Information'}
              </h3>
              <button
                onClick={() => {
                  setShowReviewModal(false);
                  setReviewAction('');
                  setReviewFeedback('');
                  setSelectedNotification(null);
                }}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <XIcon size={24} />
              </button>
            </div>
            
            <div className="p-6">
              <p className="text-gray-600 mb-4">
                {reviewAction === 'approve' && 'Please provide any additional comments for the controller:'}
                {reviewAction === 'dispute' && 'Please explain why you are disputing this transaction:'}
                {reviewAction === 'request_info' && 'What information do you need about this transaction?'}
              </p>
              
              <textarea
                value={reviewFeedback}
                onChange={(e) => setReviewFeedback(e.target.value)}
                placeholder="Enter your comments here..."
                className="w-full border border-gray-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows="4"
              />
            </div>
            
            <div className="flex justify-end space-x-3 p-6 border-t border-gray-200">
              <button
                onClick={() => {
                  setShowReviewModal(false);
                  setReviewAction('');
                  setReviewFeedback('');
                  setSelectedNotification(null);
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleTransactionReview(selectedNotification, reviewAction, reviewFeedback)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center"
              >
                <Send size={16} className="mr-2" />
                Send to Controller
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Notifications;