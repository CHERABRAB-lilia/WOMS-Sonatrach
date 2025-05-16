import React, { useState, useEffect } from "react";
import axios from "axios";
import plusIcon from "../Images/Plus.svg";
import Filter from "../Images/Filter.svg";
import searchIcon from "../Images/Search.svg";
import Pop_Up_User from "./Pop_Up_1_User";

export default function ListUsers() {
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRole, setSelectedRole] = useState(""); // ✅ rôle sélectionné
  const [showPopup, setShowPopup] = useState(false);
  const [showFilterDropdown, setShowFilterDropdown] = useState(false); // ✅ menu visible ou pas

  useEffect(() => {
    fetchUsers();
  }, []);

  // get the currecnt user id
  const userData = {
    id: localStorage.getItem("userId"),
  };

  const fetchUsers = async () => {
    try {
      const res = await axios.get(
        `http://127.0.0.1:8000/api/liste_utilisateurs/?current_user_id=${localStorage.getItem(
          "userId"
        )}`
      );

      setUsers(res.data);
    } catch (err) {
      console.error("Erreur lors de la récupération des utilisateurs", err);
    }
  };

  // ✅ Filtrage combiné
  const filteredUsers = users.filter((user) => {
    const matchName = user.nom.toLowerCase().includes(searchTerm.toLowerCase());
    const matchRole = selectedRole === "" || user.role === selectedRole;
    return matchName && matchRole;
  });

  return (
    <div className="p-6 bg-white max-w-6xl mx-auto relative">
      <div className="flex justify-between items-center mb-4">
        <div className="mb-4">
          <h1 className="text-2xl font-bold text-gray-800">Utilisateurs</h1>
          <p className="text-gray-600 mt-1">Voici la liste de vos projets.</p>
        </div>
        <button
          className="flex items-center gap-2 w-[200px] bg-[#EC8C34] text-white px-4 py-2 rounded-md hover:bg-orange-600"
          onClick={() => setShowPopup(true)}
        >
          <img src={plusIcon} alt="" className="h-4 w-4" />
          <span>Ajouter utilisateur</span>
        </button>
      </div>

      <div className="flex justify-end items-center gap-4 mb-6 relative">
        <div className="relative w-full max-w-xl">
          <input
            type="text"
            placeholder="Rechercher un utilisateur..."
            className="px-6 py-2 pr-10 w-full rounded-md border border-gray-300 focus:outline-none focus:ring-1 focus:ring-orange-400"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <img
            src={searchIcon}
            alt="Recherche"
            className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5"
          />
        </div>

        <div className="relative">
          <button
            className="flex items-center gap-2 w-[200px] border border-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-100"
            onClick={() => setShowFilterDropdown(!showFilterDropdown)} // ✅ toggle menu
          >
            <img src={Filter} alt="Filtrer" className="w-4 h-4" />
            <span>Filtrer</span>
          </button>

          {showFilterDropdown && (
            <div className="absolute right-0 mt-2 w-[200px] bg-white border border-gray-200 rounded-md shadow-lg z-10">
              <button
                className={`w-full text-left px-4 py-2 hover:bg-gray-100 ${
                  selectedRole === "" ? "bg-gray-100 font-semibold" : ""
                }`}
                onClick={() => {
                  setSelectedRole("");
                  setShowFilterDropdown(false);
                }}
              >
                Tous les rôles
              </button>
              <button
                className={`w-full text-left px-4 py-2 hover:bg-gray-100 ${
                  selectedRole === "ingenieur"
                    ? "bg-gray-100 font-semibold"
                    : ""
                }`}
                onClick={() => {
                  setSelectedRole("ingenieur");
                  setShowFilterDropdown(false);
                }}
              >
                Ingénieur
              </button>
              <button
                className={`w-full text-left px-4 py-2 hover:bg-gray-100 ${
                  selectedRole === "top manager"
                    ? "bg-gray-100 font-semibold"
                    : ""
                }`}
                onClick={() => {
                  setSelectedRole("top_manager");
                  setShowFilterDropdown(false);
                }}
              >
                Top Manager
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Tableau des utilisateurs */}
      <div className="grid grid-cols-4 bg-[#F9F9F9] text-gray-700 font-semibold px-4 py-3 rounded-t-md border">
        <div className="px-8">Nom </div>
        <div className="px-8">Prénom </div>
        <div className="px-8">Adresse Mail</div>
        <div className="px-8">Rôle</div>
      </div>

      {filteredUsers.map((user, index) => (
        <div
          key={index}
          className="grid grid-cols-4 bg-white py-3 border-b border-gray-200 text-sm hover:bg-gray-50"
        >
          <div className="px-8">{user.nom}</div>
          <div className="px-8">{user.prenom}</div>
          <div className="px-8">{user.email}</div>
          <div className="px-8">{user.role}</div>
        </div>
      ))}

      {/* Popup d'ajout */}
      {showPopup && (
        <Pop_Up_User
          onClose={() => setShowPopup(false)}
          onUserAdded={fetchUsers}
        />
      )}
    </div>
  );
}
