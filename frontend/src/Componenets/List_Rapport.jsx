import React, { useState, useEffect } from "react";
import { FaSearch, FaFileExcel, FaUpload } from "react-icons/fa";
import excelIcon from "../Images/Excel.svg";
import plusIcon from "../Images/Plus.svg";
import searchIcon from "../Images/Search.svg";
import Pop_Up_1_Rapport from "./Pop_Up_1_Rapport";
import axios from "axios";

const Rapports = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [showPopup, setShowPopup] = useState(false);
  const [rapports, setRapports] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);

  // Get current user role
  useEffect(() => {
    const userData = {
      id: localStorage.getItem("userId"),
      role: localStorage.getItem("userRole"),
    };
    setCurrentUser(userData);
  }, []);

  // Récupérer la liste des rapports
  useEffect(() => {
    const fetchRapports = async () => {
      try {
        const response = await axios.get('http://localhost:8000/api/rapports/');
        setRapports(response.data);
      } catch (error) {
        console.error("Erreur lors de la récupération des rapports:", error);
      }
    };
    fetchRapports();
  }, []);

  const handleExcelClick = (fichierExcel) => {
    if (fichierExcel) {
      window.open(`http://localhost:8000${fichierExcel}`, '_blank');
    }
  };

  return (
    <div className="p-6 bg-white max-w-6xl mx-auto rounded-lg shadow">
      <h1 className="text-2xl font-bold mb-2">FRG-HM-001</h1>
      <p className="text-gray-500 mb-6">1 juillet 2024 - FFF-1</p>

      {/* Barre de recherche + bouton */}
      <div className="flex justify-end items-center gap-4 mb-6">
        <div className="relative w-full max-w-xl">
          <input
            type="text"
            placeholder="Rechercher un rapport..."
            className="px-4 py-2 pr-10 w-full rounded-md bg-transparent border border-gray-300 focus:outline-none focus:ring-1 focus:ring-orange-400"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <img
            src={searchIcon}
            alt="Recherche"
            className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5"
          />
        </div>
        {currentUser?.role === "ingenieur" && (
          <button
            onClick={() => setShowPopup(true)}
            className="flex items-center gap-2 bg-[#EC8C34] w-1/5 text-white px-4 py-2 rounded-md hover:bg-orange-600"
          >
            <img src={plusIcon} alt="Créer" className="h-4 w-4" />
            <span>Importer rapport</span>
          </button>
        )}
      </div>

      {/* En-tête du tableau */}
      <div className="grid grid-cols-3 bg-[#F9F9F9] text-gray-700 font-semibold px-2 py-3 rounded-t-md">
        <div className="px-14">Rapport</div>
        <div className="px-14">Date</div>
        <div className="px-14">Fichier</div>
      </div>

      {/* Liste filtrée des rapports */}
      {rapports
        .filter((rapport) =>
          rapport.operation.toLowerCase().includes(searchTerm.toLowerCase())
        )
        .map((rapport, index) => (
          <div
            key={index}
            className="grid grid-cols-3 bg-white py-3 shadow-sm border-b border-gray-100"
          >
            <div className="px-14">{rapport.operation}</div>
            <div className="px-14">{rapport.date}</div>
            <div className="px-14">
              <img
                src={excelIcon}
                alt="Excel"
                className="w-6 h-6 cursor-pointer"
                onClick={() => handleExcelClick(rapport.fichier_excel)}
                title="Voir le fichier Excel"
              />
            </div>
          </div>
        ))}

      {/* Popup */}
      {showPopup && (
        <Pop_Up_1_Rapport onClose={() => setShowPopup(false)} />
      )}
    </div>
  );
};

export default Rapports;
