import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const userId = localStorage.getItem('userId');   
      if (!userId) {
        throw new Error('User ID not found in localStorage');
      }

      const response = await axios.get('http://127.0.0.1:8000/api/notifications/', {
        params: {
          user_id: userId,
        },
      });

      if (response.data && Array.isArray(response.data)) {
        setNotifications(response.data);
      } else {
        throw new Error('Invalid response format');
      }
    } catch (err) {
      console.error('Error fetching notifications:', {
        message: err.message,
        response: err.response?.data,
      });
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleNotificationClick = async (notification) => {
    try {
      // Mark notification as read
      await axios.put(`http://127.0.0.1:8000/api/notifications/${notification.id}/`, {
        read: true
      });
      
      // Navigate to the project
      navigate(`/rapport/${notification.projet_id}`, { 
        state: { projectId: notification.projet_id } 
      });
      
      // Update the notifications list
      fetchNotifications();
    } catch (err) {
      console.error('Error updating notification:', err);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="p-6 bg-white max-w-6xl mx-auto relative">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Notifications</h1>
        <p className="text-gray-600 mt-1">Voici la liste de vos notifications de projets.</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-orange-500"></div>
        </div>
      ) : error ? (
        <div className="text-red-500 text-center py-4">
          Erreur lors du chargement des notifications : {error}
        </div>
      ) : notifications.length === 0 ? (
        <div className="text-gray-500 text-center py-8 border rounded-md">
          Aucune notification à afficher.
        </div>
      ) : (
        <ul className="divide-y divide-gray-200">
          {notifications.map((notification) => (
            <li 
              key={notification.id} 
              className={`p-4 cursor-pointer hover:bg-gray-50 transition-colors ${!notification.read ? 'bg-orange-50' : ''}`}
              onClick={() => handleNotificationClick(notification)}
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-medium text-gray-900">
                    {!notification.read && (
                      <span className="inline-block w-2 h-2 bg-orange-500 rounded-full mr-2"></span>
                    )}
                    {notification.title}
                  </h3>
                  <p className="text-gray-600 mt-1">{notification.message}</p>
                </div>
                <span className="text-sm text-gray-500">
                  {formatDate(notification.created_at)}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}