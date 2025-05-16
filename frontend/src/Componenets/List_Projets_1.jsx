import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios"; // Make sure axios is imported
import plusIcon from "../Images/Plus.svg";
import searchIcon from "../Images/Search.svg";
import PopUp1Projet from "../Componenets/Pop_Up_1_Projet";
import excelIcon from "../Images/Excel.svg";

export default function ListProjets1() {
  const [currentUser, setCurrentUser] = useState(null);
  // Get the current user and project
  useEffect(() => {
    const userData = {
      id: localStorage.getItem("userId"),
      role: localStorage.getItem("userRole"),
    };

    setCurrentUser(userData);
  }, []);

  // All hooks must be inside the component function
  const [showPopup, setShowPopup] = useState(false);
  const [projets, setProjets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // get the currecnt user id
  const userData = {
    id: localStorage.getItem("userId"),
  };

  console.log("heeeeeeeeeeeeeeel", userData.id);
  // useEffect must be inside the component

  const fetchProjets = async () => {
    try {
      const userId = localStorage.getItem("userId");
      if (!userId) {
        throw new Error("User ID not found in localStorage");
      }

      const response = await axios.get("http://127.0.0.1:8000/api/projets/", {
        params: {
          current_user_id: userId,
        },
      });

      if (response.data && Array.isArray(response.data)) {
        setProjets(response.data);
      } else {
        throw new Error("Invalid response format");
      }
    } catch (err) {
      console.error("Error fetching projects:", {
        message: err.message,
        response: err.response?.data,
      });
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjets();
  }, []);

  const handleProjetClick = (projet) => {
    navigate(`/rapport/${projet.id}`, { state: { projectId: projet.id } });
  };

  const handleClick = (projetId) => {
    navigate(`/prevision/${projetId}`);
  };
  // to change the status
  // to change the status
  // Modify the handleStatusChange function
  const handleStatusChange = async (projetId, newStatus) => {
    try {
      // Récupérer le projet actuel
      const projetToUpdate = projets.find((p) => p.id === projetId);
      if (!projetToUpdate) {
        throw new Error("Projet non trouvé");
      }

      // Simplify the update data to only send what's needed
      const updateData = {
        status: newStatus, // Keep it lowercase as it's likely what Django expects
      };

      // Update the endpoint to match your Django URLs
      const response = await axios.put(
        `http://127.0.0.1:8000/api/projets/update/${projetId}/`,
        updateData
      );

      if (response.data) {
        setProjets((prevProjets) =>
          prevProjets.map((projet) =>
            projet.id === projetId ? { ...projet, status: newStatus } : projet
          )
        );
      }
    } catch (err) {
      console.error("Erreur détaillée:", err.response?.data || err.message);
      alert("Échec de la mise à jour du statut. Veuillez réessayer.");
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "en_cours":
        return { color: "#0066CC", text: "En cours", bgColor: "#E6F0FF" }; // Bleu
      case "termine":
        return { color: "#009819", text: "Terminé", bgColor: "#EDFEF0" }; // Vert
      case "suspendu":
        return { color: "#C60808", text: "Suspendu", bgColor: "#FEEDED" }; // Rouge
      default:
        return { color: "gray", text: "Indéfini", bgColor: "bg-gray-100" };
    }
  };

  return (
    <div className="p-6 bg-white max-w-6xl mx-auto relative">
      {showPopup && (
        <PopUp1Projet
          onClose={() => setShowPopup(false)}
          onSuccess={fetchProjets}
        />
      )}

      <div className="mb-4">
        <h1 className="text-2xl font-bold text-gray-800">Projets</h1>
        <p className="text-gray-600 mt-1">Voici la liste de vos projets.</p>
      </div>

      <div className="flex justify-end items-center gap-4 mb-6">
        <div className="relative w-full max-w-xl">
          <input
            type="text"
            placeholder="Rechercher un projet..."
            className="px-4 py-2 pr-10 w-full rounded-md bg-transparent border border-gray-300 focus:outline-none focus:ring-1 focus:ring-orange-400"
          />
          <img
            src={searchIcon}
            alt="Recherche"
            className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5"
          />
        </div>
        {currentUser?.role === "chef" && (
          <button
            onClick={() => setShowPopup(true)}
            className="flex items-center gap-2 bg-[#EC8C34] w-1/5 text-white px-4 py-2 rounded-md hover:bg-orange-600"
          >
            <img src={plusIcon} alt="" className="h-4 w-4" />
            <span>Créer projet</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-6 bg-[#F9F9F9] text-gray-700 font-semibold px-2 py-2 rounded-t-md">
        <div className="px-10">Nom projet</div>
        <div className="px-10">Lieu</div>
        <div className="px-10">Puit</div>
        <div className="px-10">Date Début</div>
        <div className="px-10">Prévision</div>
        <div className="px-10">Status</div>
      </div>

      {loading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-orange-500"></div>
        </div>
      ) : error ? (
        <div className="text-red-500 text-center py-4">
          Erreur lors du chargement des projets :{error}
        </div>
      ) : projets.length === 0 ? (
        <div className="text-gray-500 text-center py-4">
          Aucun projet trouvé. Créez votre premier projet !
        </div>
      ) : (
        projets.map((projet) => {
          const { color, text, bgColor } = getStatusStyle(projet.status);

          return (
            <div
              key={projet.id}
              className="grid grid-cols-6 bg-white py-3 shadow-sm border-b border-gray-100 cursor-pointer hover:bg-gray-50"
              onClick={() => handleProjetClick(projet)}
            >
              <div className="px-10">{projet.nom}</div>
              <div className="px-10">{projet.lieu}</div>
              <div className="px-10">{projet.puit}</div>
              <div className="px-10">{projet.dateDebut}</div>
              <div className="h-full flex justify-center items-center">
                <img
                  src={excelIcon}
                  alt="Prévision Excel"
                  className="w-6 h-6 cursor-pointer hover:scale-110 transition-transform"
                  onClick={(e) => {
                    e.stopPropagation(); // Empêche l’appel de handleProjetClick
                    handleClick(projet.id); // Ta fonction spécifique à l’Excel
                  }}
                />
              </div>

              <div className="px-10 flex items-center justify-center h-full">
                {currentUser?.role === "ingenieur" ? (
                  <div
                    className="flex items-center justify-center w-32 py-1 rounded-xl"
                    style={{ backgroundColor: bgColor }}
                  >
                    <select
                      value={projet.status}
                      onClick={(e) => e.stopPropagation()} // This prevents the row click
                      onChange={(e) =>
                        handleStatusChange(projet.id, e.target.value)
                      }
                      className="text-sm font-medium bg-transparent outline-none appearance-none cursor-pointer w-full text-center"
                      style={{
                        color: color,
                      }}
                    >
                      <option value="en_cours">En cours</option>
                      <option value="termine">Terminé</option>
                      <option value="suspendu">Suspendu</option>
                    </select>
                  </div>
                ) : (
                  <div
                    className="flex items-center justify-center w-32 py-1 rounded-xl"
                    style={{ backgroundColor: bgColor }}
                  >
                    <div
                      className="w-2 h-2 rounded-full mr-2"
                      style={{ backgroundColor: color }}
                    />
                    <span
                      className="text-sm font-medium"
                      style={{ color: color }}
                    >
                      {text}
                    </span>
                  </div>
                )}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
