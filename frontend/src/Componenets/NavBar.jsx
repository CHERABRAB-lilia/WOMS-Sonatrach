import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import notificationIcon from '../Images/Notification.svg';
import profileIcon from '../Images/Profile.svg';

export default function NavBar() {
  const [unreadCount, setUnreadCount] = useState(0);
  const navigate = useNavigate();
  
  useEffect(() => {
    fetchUnreadNotifications();
    
    // Set up polling to check for new notifications every minute
    const intervalId = setInterval(fetchUnreadNotifications, 60000);
    
    // Clean up the interval when component unmounts
    return () => clearInterval(intervalId);
  }, []);
  
  const fetchUnreadNotifications = async () => {
    try {
      const userId = localStorage.getItem('userId');
      if (!userId) return;
      
      const response = await axios.get('http://127.0.0.1:8000/api/notifications/unread-count/', {
        params: {
          user_id: userId,
        },
      });
      
      if (response.data && response.data.count !== undefined) {
        setUnreadCount(response.data.count);
      }
    } catch (err) {
      console.error('Error fetching unread notifications count:', err);
      // Ne pas afficher d'erreur à l'utilisateur, simplement logger l'erreur
    }
  };

  const handleProfileClick = () => {
    navigate('/profile');
  };

  const handleNotificationClick = () => {
    navigate('/notifications');
  };

  return (
    <div>
      <div className="flex items-center justify-end px-6 py-3 bg-white">
        {/* Right side: Notification + Profile */}
        <div className="flex items-center gap-4">
          <div className="relative">
            <img
              src={notificationIcon}
              alt="Notification"
              className="h-6 w-6 cursor-pointer"
              onClick={handleNotificationClick}
            />
            {unreadCount > 0 && (
              <div className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                {unreadCount > 9 ? '9+' : unreadCount}
              </div>
            )}
          </div>
          <img
            src={profileIcon}
            alt="Profile"
            className="h-8 w-8 rounded-full cursor-pointer"
            onClick={handleProfileClick}
          />
        </div>
      </div>
      
      {/* Gray line below navbar */}
      <div
        className="w-full h-[1px]"
        style={{ backgroundColor: "#E4E4E4" }}
      ></div>
    </div>
  );
}