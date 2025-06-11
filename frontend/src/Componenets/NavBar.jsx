import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import notificationIcon from "../Images/Notification.svg";
import axios from 'axios';
import profileIcon from '../Images/Profile.svg';

export default function NavBar() {
  const [unreadCount, setUnreadCount] = useState(0);
  const navigate = useNavigate();
  const [userData, setUserData] = useState({
    firstName: "",
    lastName: "",
    username: "",
  });

  // Récupérer les données utilisateur au chargement du composant
  useEffect(() => {
    // Récupérer les données du localStorage
    const userDataFromStorage = {
      id: localStorage.getItem("userId"),
      firstName: localStorage.getItem("usernom") || "",
      lastName: localStorage.getItem("userprenom") || "",
      email: localStorage.getItem("userEmail") || "",
    };

    console.log("jjjjjjjj", userDataFromStorage);

    setUserData({
      firstName: userDataFromStorage.firstName,
      lastName: userDataFromStorage.lastName,
      // Si firstName et lastName ne sont pas disponibles, utiliser le nom complet
      // Si le nom complet n'est pas disponible, utiliser le nom d'utilisateur
      // Si le nom d'utilisateur n'est pas disponible, utiliser la première partie de l'email
      username:
        userDataFromStorage.username ||
        userDataFromStorage.email?.split("@")[0] ||
        "",
    });
  }, []);

  // Obtenir les initiales pour l'avatar
  const getInitials = () => {
    if (userData.firstName && userData.lastName) {
      return `${userData.firstName.charAt(0)}${userData.lastName.charAt(
        0
      )}`.toUpperCase();
    }
    return userData.username ? userData.username.charAt(0).toUpperCase() : "U";
  };

  const handleProfileClick = () => {
    navigate("/profile"); // Naviguer vers la page de profil
  };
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

          {/* Avatar avec initiales à la place de l'icône de profil */}
          <div
            className="h-8 w-8 rounded-full bg-[#EC8C34] flex items-center justify-center text-white text-xs font-bold cursor-pointer"
            onClick={handleProfileClick}
          >
            {getInitials()}
          </div>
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
