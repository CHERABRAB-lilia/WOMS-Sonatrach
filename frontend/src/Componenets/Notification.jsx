import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all'); // 'all', 'unread', 'read'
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
      // Navigate to the project
      navigate(`/rapport/${notification.projet_id}`, { 
        state: { projectId: notification.projet_id } 
      });
    } catch (err) {
      console.error('Error navigating to project:', err);
    }
  };

  // Nouvelle fonction pour marquer une notification comme lue
  const markAsRead = async (event, notification) => {
    event.stopPropagation(); // Empêche le déclenchement du handleNotificationClick
    try {
      // Mark notification as read
      await axios.post(`http://127.0.0.1:8000/api/notifications/${notification.id}/read/`);
      
      // Mettre à jour l'état local
      setNotifications(prevNotifications => 
        prevNotifications.map(notif => 
          notif.id === notification.id ? {...notif, read: true} : notif
        )
      );
    } catch (err) {
      console.error('Erreur lors du marquage de la notification:', err);
    }
  };

 const formatDate = (dateString) => {
  try {
    // Vérifier si la date est au format Oracle
    if (dateString && typeof dateString === 'string' && dateString.includes('-') && dateString.includes('.')) {
      // Format Oracle: "12-JUN-25 01.52.28.517767000 PM"
      // Conversion des mois anglais vers numérique
      const monthMap = {
        'JAN': '01', 'FEB': '02', 'MAR': '03', 'APR': '04',
        'MAY': '05', 'JUN': '06', 'JUL': '07', 'AUG': '08',
        'SEP': '09', 'OCT': '10', 'NOV': '11', 'DEC': '12'
      };
      
      // Parser le format Oracle
      const parts = dateString.split(' ');
      if (parts.length >= 3) {
        const datePart = parts[0]; // "12-JUN-25"
        const timePart = parts[1]; // "01.52.28.517767000"
        const amPm = parts[2]; // "PM"
        
        const [day, monthStr, year] = datePart.split('-');
        const month = monthMap[monthStr];
        
        if (month) {
          // Construire une année complète (25 -> 2025)
          const fullYear = year.length === 2 ? `20${year}` : year;
          
          // Parser l'heure
          const timeComponents = timePart.split('.');
          let hours = parseInt(timeComponents[0]);
          const minutes = timeComponents[1] || '00';
          const seconds = timeComponents[2] || '00';
          
          // Gérer AM/PM
          if (amPm === 'PM' && hours !== 12) {
            hours += 12;
          } else if (amPm === 'AM' && hours === 12) {
            hours = 0;
          }
          
          // Créer la date au format ISO
          const isoString = `${fullYear}-${month}-${day.padStart(2, '0')}T${hours.toString().padStart(2, '0')}:${minutes}:${seconds}`;
          const date = new Date(isoString);
          
          if (!isNaN(date.getTime())) {
            return date.toLocaleDateString('fr-FR', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            });
          }
        }
      }
    }
    
    // Fallback pour les autres formats
    const date = new Date(dateString);
    if (!isNaN(date.getTime())) {
      return date.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
    
    // Si tout échoue, retourner la date originale
    return dateString;
    
  } catch (error) {
    console.error('Erreur lors du formatage de la date:', error);
    return dateString; // Retourner la date originale en cas d'erreur
  }
};

  // Filtrer les notifications selon le filtre actif
  const filteredNotifications = notifications.filter(notification => {
    if (filter === 'read') return notification.read;
    if (filter === 'unread') return !notification.read;
    return true; // 'all'
  });

  // Calculer le nombre de notifications non lues
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="p-6 bg-white max-w-6xl mx-auto relative">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Notifications</h1>
          <p className="text-gray-600 mt-1">Voici la liste de vos notifications de projets.</p>
        </div>
        
        <div className="flex rounded-md overflow-hidden border border-gray-300">
          <button 
            className={`px-4 py-2 text-sm ${filter === 'all' ? 'bg-orange-500 text-white' : 'bg-white text-gray-700'}`}
            onClick={() => setFilter('all')}
          >
            Toutes
          </button>
          <button 
            className={`px-4 py-2 text-sm ${filter === 'unread' ? 'bg-orange-500 text-white' : 'bg-white text-gray-700'}`}
            onClick={() => setFilter('unread')}
          >
            Non lues ({unreadCount})
          </button>
          <button 
            className={`px-4 py-2 text-sm ${filter === 'read' ? 'bg-orange-500 text-white' : 'bg-white text-gray-700'}`}
            onClick={() => setFilter('read')}
          >
            Lues
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-orange-500"></div>
        </div>
      ) : error ? (
        <div className="text-red-500 text-center py-4">
          Erreur lors du chargement des notifications : {error}
        </div>
      ) : filteredNotifications.length === 0 ? (
        <div className="text-gray-500 text-center py-8 border rounded-md">
          {filter === 'all' 
            ? 'Aucune notification à afficher.' 
            : filter === 'unread' 
              ? 'Aucune notification non lue.' 
              : 'Aucune notification lue.'}
        </div>
      ) : (
        <ul className="divide-y divide-gray-200">
          {filteredNotifications.map((notification) => (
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
                    {notification.title || "Notification de projet"}
                  </h3>
                  <p className="text-gray-600 mt-1">{notification.message}</p>
                </div>
                <div className="flex items-center">
                  <span className="text-sm text-gray-500 mr-4">
                    {formatDate(notification.date_creation)}
                  </span>
                  {!notification.read && (
                    <button 
                      onClick={(e) => markAsRead(e, notification)}
                      className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                      title="Marquer comme lu"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-600" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}