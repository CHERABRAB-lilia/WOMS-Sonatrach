import React, { useState, useEffect } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import logo from "../Images/Sonatrach_Logo.svg";
import DashboardIcon from "../Images/Dashboard.svg";
import ProjetsIcon from "../Images/Projets.svg";
import UsersIcon from "../Images/Users.svg";
import UsersIconWhite from "../Images/UsersGray.svg"; // version blanche !
import LogoutIcon from "../Images/LogOut.svg";
// Vous pouvez ajouter une icône spécifique pour les prestataires
// import PrestatairesIcon from "../Images/Prestataires.svg";

const SideBar = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const userData = {
      id: localStorage.getItem("userId"),
      role: localStorage.getItem("userRole"),
    };
    setCurrentUser(userData);
  }, []);

  const handleLogout = async () => {
    try {
      const response = await fetch("http://localhost:8000/api/user_logout/", {
        method: "POST",
        credentials: "include",
      });

      if (response.ok) {
        localStorage.removeItem("userId");
        localStorage.removeItem("userRole");
        navigate("/");
      } else {
        console.error("Logout failed with status:", response.status);
      }
    } catch (error) {
      console.error("Error during logout:", error);
    }
  };

  // Cette fonction est plus claire pour vérifier si un lien doit être actif
  const isProjectsActive = () => {
    return location.pathname.startsWith("/projet") || 
           location.pathname.startsWith("/prevision") ||
           location.pathname.startsWith("/rapport");
  };

  const isDashboardActive = () => {
    return location.pathname.startsWith("/dashboard");
  };

  const isUsersActive = () => {
    return location.pathname.startsWith("/adduser");
  };

  const isPrestatairesActive = () => {
    return location.pathname.startsWith("/prestataires");
  };

  return (
    <div className="w-60 bg-[#E4E4E4] h-screen flex flex-col justify-between border-r border-gray-200">
      <div>
        <div className="flex items-center justify-start gap-2 p-3 ml-10">
          <img src={logo} alt="Logo" className="h-8" />
          <span className="text-lg font-bold text-[#243645]">WOMS</span>
        </div>

        <hr className="border-t border-gray-300 w-full mb-2" />

        <nav className="px-4 space-y-2">
          <NavLink to="/dashboard">
            <div
              className={`flex items-center gap-3 px-4 py-2 rounded-lg font-medium ${
                isDashboardActive()
                  ? "bg-[#EC8C34] text-white"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              <img
                src={DashboardIcon}
                alt="Dashboard Icon"
                className={`w-5 h-5 ${isDashboardActive() ? "brightness-0 invert" : ""}`}
              />
              <span>Dashboard</span>
            </div>
          </NavLink>

          <NavLink to="/projet_1">
            <div
              className={`flex items-center gap-3 px-4 py-2 rounded-lg font-medium ${
                isProjectsActive()
                  ? "bg-[#EC8C34] text-white"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              <img
                src={ProjetsIcon}
                alt="Projets Icon"
                className={`w-5 h-5 ${isProjectsActive() ? "brightness-0 invert" : ""}`}
              />
              <span>Projets</span>
            </div>
          </NavLink>

          <NavLink to="/prestataires">
            <div
              className={`flex items-center gap-3 px-4 py-2 rounded-lg font-medium ${
                isPrestatairesActive()
                  ? "bg-[#EC8C34] text-white"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              {/* Icône SVG inline pour les prestataires (vous pouvez la remplacer par une image si vous avez une icône) */}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className={`w-5 h-5 ${isPrestatairesActive() ? "text-white" : "text-gray-600"}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                />
              </svg>
              <span>Prestataires</span>
            </div>
          </NavLink>

          {(currentUser?.role === "chef" ||
            currentUser?.role === "top manager") && (
            <NavLink to="/adduser">
              <div
                className={`flex items-center gap-3 px-4 py-2 rounded-lg font-medium ${
                  isUsersActive()
                    ? "bg-[#EC8C34] text-white"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                <img
                  src={isUsersActive() ? UsersIcon : UsersIconWhite}
                  alt="Utilisateurs Icon"
                  className="w-5 h-5"
                />
                <span>Utilisateurs</span>
              </div>
            </NavLink>
          )}
        </nav>
      </div>

      <div className="w-full">
        <hr className="border-t border-gray-300 w-full" />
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