import React from 'react';
import { NavLink } from 'react-router-dom';

// Logo image
import logo from '../Images/Sonatrach_Logo.svg';
import DashboardIcon from '../Images/Dashboard.svg';
import ProjetsIcon from '../Images/Projets.svg';
import UsersIcon from '../Images/Users.svg';
import LogoutIcon from '../Images/LogOut.svg';

const SideBar = () => {
  return (
    <div className="w-60 bg-[#E4E4E4] h-screen flex flex-col justify-between border-r border-gray-200">
      {/* Top - Logo and Menu */}
      <div>
        {/* Logo + Text */}
        <div className="flex items-center justify-start gap-2 p-3 ml-10">
          <img src={logo} alt="Logo" className="h-8" />
          <span className="text-lg font-bold text-[#243645]">WOMS</span>
        </div>

        {/* Fine grey line (span across the full width) */}
        <hr className="border-t border-gray-300 w-full mb-2" />

        <nav className="px-4 space-y-2">
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2 rounded-lg font-medium ${
                isActive ? 'bg-[#243645] text-white' : 'text-gray-700 hover:bg-gray-100'
              }`
            }
          >
            <img src={DashboardIcon} alt="Dashboard Icon" className="w-5 h-5" />
            Dashboard
          </NavLink>

          <NavLink
            to="/projets"
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2 rounded-lg font-medium ${
                isActive ? 'bg-[#243645] text-white' : 'text-gray-700 hover:bg-gray-100'
              }`
            }
          >
            <img src={ProjetsIcon} alt="Projets Icon" className="w-5 h-5" />
            Projets
          </NavLink>

          <NavLink
            to="/utilisateurs"
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2 rounded-lg font-medium ${
                isActive ? 'bg-[#243645] text-white' : 'text-white'
              } bg-[#EC8C34]`
            }
          >
            <img src={UsersIcon} alt="Utilisateurs Icon" className="w-5 h-5" />
            Utilisateurs
          </NavLink>
        </nav>
      </div>

{/* Bottom - Déconnexion */}
<div className="w-full">
  {/* Ligne qui s'étend de gauche à droite sans indentation */}
  <hr className="border-t border-gray-300 w-full" />

  {/* Bouton avec padding */}
  <div className="px-8 py-4">
    <button className="flex items-center gap-2 text-gray-600 hover:text-red-600 text-sm">
      <img src={LogoutIcon} alt="Logout Icon" className="w-4 h-4" />
      Se déconnecter
    </button>
  </div>
</div>
    </div>
  );
};

export default SideBar;
