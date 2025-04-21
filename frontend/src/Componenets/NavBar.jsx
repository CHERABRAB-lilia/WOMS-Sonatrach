import React from 'react';
import logo from '../Images/Sonatrach_Logo.svg';
import notificationIcon from '../Images/Notification.svg'; // remplace par ton vrai chemin
import profileIcon from '../Images/Profile.svg'; // remplace par ton vrai chemin

export default function NavBar() {
  return (
    <div>
      <div className="flex items-center justify-between px-6 py-4 bg-white">
        {/* Left side: Logo + WOMS */}
        <div className="flex items-center gap-3">
          <img src={logo} alt="Sonatrach Logo" className="h-9" />
          <span className="text-lg font-bold text-gray-800">WOMS</span>
        </div>

        {/* Right side: Notification + Profile */}
        <div className="flex items-center gap-4">
          <img src={notificationIcon} alt="Notification" className="h-6 w-6 cursor-pointer" />
          <img src={profileIcon} alt="Profile" className="h-8 w-8 rounded-full cursor-pointer" />
        </div>
      </div>

      {/* Gray line below navbar */}
      <div className="w-full h-[1px]" style={{ backgroundColor: '#E4E4E4' }}></div>
    </div>
  );
}
