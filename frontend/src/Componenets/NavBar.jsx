import React from 'react';
import { useNavigate } from 'react-router-dom';
import notificationIcon from '../Images/Notification.svg';
import profileIcon from '../Images/Profile.svg';

export default function NavBar() {
  const navigate = useNavigate();
  
  const handleProfileClick = () => {
    navigate('/profile'); // Naviguer vers la page de profil
  };
  
  return (
    <div>
      <div className="flex items-center justify-end px-6 py-3 bg-white">
        {/* Right side: Notification + Profile */}
        <div className="flex items-center gap-4">
          <img src={notificationIcon} alt="Notification" className="h-6 w-6 cursor-pointer" />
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