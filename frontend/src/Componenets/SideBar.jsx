import React, { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import { useNavigate } from "react-router-dom";
// Logo image
import logo from "../Images/Sonatrach_Logo.svg";
import DashboardIcon from "../Images/Dashboard.svg";
import ProjetsIcon from "../Images/Projets.svg";
import UsersIcon from "../Images/Users.svg";
import LogoutIcon from "../Images/LogOut.svg";
const SideBar = () => {
  // get current user role
  const [currentUser, setCurrentUser] = useState(null);
  // Get the current user and project
  useEffect(() => {
    const userData = {
      id: localStorage.getItem("userId"),
      role: localStorage.getItem("userRole"),
    };

    setCurrentUser(userData);
  }, []);

  // handle the logout
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      // Send a logout request to the backend (adjust URL as needed)
      const response = await fetch("http://localhost:8000/api/user_logout/", {
        method: "POST", // POST method to trigger logout
        credentials: "include", // Send cookies along with the request (if using session cookies)
      });

      if (response.ok) {
        // Clear localStorage or sessionStorage
        localStorage.removeItem("userId");
        localStorage.removeItem("userRole");

        // Redirect to login page
        navigate("/");
      } else {
        console.error("Logout failed with status:", response.status);
      }
    } catch (error) {
      console.error("Error during logout:", error);
    }
  };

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
                isActive
                  ? "bg-[#243645] text-white"
                  : "text-gray-700 hover:bg-gray-100"
              }`
            }
          >
            <img src={DashboardIcon} alt="Dashboard Icon" className="w-5 h-5" />
            Dashboard
          </NavLink>

          <NavLink
            to="/projet_1"
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2 rounded-lg font-medium ${
                isActive
                  ? "bg-[#243645] text-white"
                  : "text-gray-700 hover:bg-gray-100"
              }`
            }
          >
            <img src={ProjetsIcon} alt="Projets Icon" className="w-5 h-5" />
            Projets
          </NavLink>

          {(currentUser?.role === "chef" ||
            currentUser?.role === "top manager") && (
            <NavLink
              to="/adduser"
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2 rounded-lg font-medium ${
                  isActive ? "bg-[#243645] text-white" : "text-white"
                } bg-[#EC8C34]`
              }
            >
              <img
                src={UsersIcon}
                alt="Utilisateurs Icon"
                className="w-5 h-5"
              />
              Utilisateurs
            </NavLink>
          )}
        </nav>
      </div>

      {/* Bottom - Déconnexion */}
      <div className="w-full">
        {/* Ligne qui s'étend de gauche à droite sans indentation */}
        <hr className="border-t border-gray-300 w-full" />

        {/* Bouton avec padding */}
        <div className="px-8 py-4">
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-gray-600 hover:text-red-600 text-sm"
          >
            <img src={LogoutIcon} alt="Logout Icon" className="w-4 h-4" />
            Se déconnecter
          </button>
        </div>
      </div>
    </div>
  );
};

export default SideBar;
