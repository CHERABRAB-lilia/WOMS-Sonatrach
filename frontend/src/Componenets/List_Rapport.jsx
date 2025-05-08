import React, { useState, useEffect } from "react";
import { FaSearch, FaFileExcel, FaUpload } from "react-icons/fa";
import { FaBeer } from "react-icons/fa";
import excelIcon from "../Images/Excel.svg";
import plusIcon from "../Images/Plus.svg";
import searchIcon from "../Images/Search.svg";
import Pop_Up_1_Rapport from "./Pop_Up_1_Rapport";
import axios from "axios";

const Rapports = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [showPopup, setShowPopup] = useState(false);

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

  const projets = [
    {
      nom: 'DRILLING 12"1/4 SECTION',
      dateDebut: "6 juillet 2024",
      rapport: "rapport1.xlsx",
    },
    {
      nom: "RIG UP WELL HEAD AND BOP",
      dateDebut: "5 juillet 2024",
      rapport: "rapport2.xlsx",
    },
    { nom: "LOGGING", dateDebut: "4 juillet 2024", rapport: "rapport3.xlsx" },
    {
      nom: 'POOH DRILL STRING 16" TO SURFACE',
      dateDebut: "3 juillet 2024",
      rapport: "rapport4.xlsx",
    },
    {
      nom: "SHORT TRIP TO 1720 ft",
      dateDebut: "2 juillet 2024",
      rapport: "rapport5.xlsx",
    },
    {
      nom: 'Drilling section 16"',
      dateDebut: "1 juillet 2024",
      rapport: "rapport6.xlsx",
    },
  ];

  const handleExcelClick = (rapport) => {
    alert(`Vous avez cliqué sur : ${rapport}`);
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
            placeholder="Rechercher un projet..."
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
        <div className="px-14">Opérations</div>
        <div className="px-14">Date</div>
        <div className="px-14">Rapport</div>
      </div>

      {/* Liste filtrée */}
      {projets
        .filter((projet) =>
          projet.nom.toLowerCase().includes(searchTerm.toLowerCase())
        )
        .map((projet, index) => (
          <div
            key={index}
            className="grid grid-cols-3 bg-white py-3 shadow-sm border-b border-gray-100"
          >
            <div className="px-14">{projet.nom}</div>
            <div className="px-14">{projet.dateDebut}</div>
            <div className="px-14">
              <img
                src={excelIcon}
                alt="Excel"
                className="w-6 h-6 cursor-pointer"
                onClick={() => handleExcelClick(projet.rapport)}
                title="Voir le fichier Excel"
              />
            </div>
          </div>
        ))}

      {/* Popup */}
      {showPopup && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow-md">
            <h2 className="text-lg font-semibold mb-4">Importer un rapport</h2>
            <p>Fonctionnalité à venir...</p>
            <button
              onClick={() => setShowPopup(false)}
              className="mt-4 px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
            >
              Fermer
            </button>
          </div>
        </div>
      )}

      {/* Popup */}
      {showPopup && (
        <Pop_Up_1_Rapport onClose={() => setShowPopup(false)} /> // Pass the `onClose` function to close the popup
      )}
    </div>
  );
};

export default Rapports;
