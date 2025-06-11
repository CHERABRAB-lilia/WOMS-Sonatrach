import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import plusIcon from "../Images/Plus.svg";
import searchIcon from "../Images/Search.svg";
import excelIcon from "../Images/Excel.svg";
import PopUp1Projet from "../Componenets/Pop_Up_1_Projet";

export default function ListProjets1() {
  const [currentUser, setCurrentUser] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  const [projets, setProjets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedProjects, setSelectedProjects] = useState([]);
  const [selectAll, setSelectAll] = useState(false);
  const navigate = useNavigate();

  // Get the current user
  useEffect(() => {
    const userData = {
      id: localStorage.getItem("userId"),
      role: localStorage.getItem("userRole"),
    };

    setCurrentUser(userData);
  }, []);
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
  // Fetch projects data
  useEffect(() => {
   fetchProjets();
  }, []);

  const handleProjetClick = (projet) => {
    navigate(`/rapport/${projet.id}`, { state: { projectId: projet.id } });
  };
  
  const handleClick = (projetId) => {
    navigate(`/prevision/${projetId}`);
  };

  // Toggle select all projects
  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedProjects([]);
    } else {
      setSelectedProjects(projets.map(projet => projet.id));
    }
    setSelectAll(!selectAll);
  };

  // Select individual project
  const handleSelectProject = (e, projetId) => {
    e.stopPropagation();
    setSelectedProjects(prev => {
      if (prev.includes(projetId)) {
        return prev.filter(id => id !== projetId);
      } else {
        return [...prev, projetId];
      }
    });
  };

  // Change project status
  const handleStatusChange = async (projetId, newStatus) => {
    try {
      const projetToUpdate = projets.find(p => p.id === projetId);
      if (!projetToUpdate) {
        throw new Error("Projet non trouvé");
      }

      const updateData = {
        status: newStatus
      };

      const response = await axios.put(`http://127.0.0.1:8000/api/projets/update/${projetId}/`, updateData);
      
      if (response.data) {
        setProjets(prevProjets =>
          prevProjets.map(projet =>
            projet.id === projetId 
              ? { ...projet, status: newStatus }
              : projet
          )
        );
      }
    } catch (err) {
      console.error("Erreur détaillée:", err.response?.data || err.message);
      alert("Échec de la mise à jour du statut. Veuillez réessayer.");
    }
  };

  const handleEditProject = (e, projetId) => {
    e.stopPropagation();
    navigate(`/edit-projet/${projetId}`);
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "en_cours":
        return { color: "#0066CC", text: "En cours", bgColor: "#E6F0FF" };
      case "termine":
        return { color: "#009819", text: "Terminé", bgColor: "#EDFEF0" };
      case "suspendu":
        return { color: "#C60808", text: "Suspendu", bgColor: "#FEEDED" };
      default:
        return { color: "gray", text: "Indéfini", bgColor: "#F2F2F2" };
    }
  };

  return (
    <div className="p-6 bg-white max-w-6xl mx-auto relative">
    {showPopup && (
  <PopUp1Projet
    onClose={() => setShowPopup(false)}
    onSuccess={() => {
      fetchProjets(); // recharge les projets après succès
    }}
  />
)}

      
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-gray-800">Projets</h1>
        <p className="text-gray-600 mt-1">Voici la liste de vos projets.</p>
      </div>

      <div className="flex justify-between items-center gap-4 mb-6">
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
        
        <div className="flex gap-2">
          {currentUser?.role === "chef" && (
            <button
              onClick={() => setShowPopup(true)}
              className="flex items-center gap-2 bg-[#EC8C34] text-white px-4 py-2 rounded-md hover:bg-orange-600 transition-colors"
            >
              <img src={plusIcon} alt="" className="h-4 w-4" />
              <span>Créer projet</span>
            </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        {/* Header row */}
        <div className="grid grid-cols-8 bg-[#F9F9F9] text-gray-700 font-medium px-4 py-3 border-b border-gray-200">
          <div className="flex items-center">
            <div 
              className="mr-2 cursor-pointer"
              onClick={handleSelectAll}
            >
              <div className="w-5 h-5 rounded border border-gray-400 flex items-center justify-center bg-white">
                {selectAll && (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-orange-500" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                )}
              </div>
            </div>
            <span>Nom projet</span>
          </div>
          
          <div className="px-2">Lieu</div>
          <div className="px-2">Puit</div>
          <div className="px-2">Date Début</div>
          <div className="px-2">Prévision</div>
          <div className="px-2">Status</div>
          <div className="px-2 text-center col-span-2">Actions</div>
        </div>

        {/* Project list */}
        {loading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-orange-500"></div>
          </div>
        ) : error ? (
          <div className="text-red-500 text-center py-4">
            Erreur lors du chargement des projets : {error}
          </div>
        ) : projets.length === 0 ? (
          <div className="text-gray-500 text-center py-8">
            Aucun projet trouvé. Créez votre premier projet !
          </div>
        ) : (
          projets.map((projet) => {
            const { color, text, bgColor } = getStatusStyle(projet.status);

            return (
              <div
                key={projet.id}
                className="grid grid-cols-8 py-4 border-b border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer"
                onClick={() => handleProjetClick(projet)}
              >
                <div className="px-4 flex items-center">
                  <div 
                    className="mr-3 cursor-pointer"
                    onClick={(e) => handleSelectProject(e, projet.id)}
                  >
                    <div className="w-5 h-5 rounded border border-gray-400 flex items-center justify-center bg-white">
                      {selectedProjects.includes(projet.id) && (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-orange-500" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      )}
                    </div>
                  </div>
                  <span className="font-medium truncate">{projet.nom}</span>
                </div>
                <div className="px-2 flex items-center truncate">{projet.lieu}</div>
                <div className="px-2 flex items-center truncate">{projet.puit}</div>
                <div className="px-2 flex items-center truncate">{projet.dateDebut}</div>
                
                {/* Prévision icon */}
                <div className="flex items-center justify-center">
                  <div 
                    className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 cursor-pointer transition-colors"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleClick(projet.id);
                    }}
                  >
                    <img
                      src={excelIcon}
                      alt="Prévision Excel"
                      className="w-5 h-5"
                    />
                  </div>
                </div>

                {/* Status */}
                <div className="px-2 flex items-center justify-center">
                  {currentUser?.role === "ingenieur" ? (
                    <div
                      className="flex items-center justify-center w-32 py-1 rounded-xl"
                      style={{ backgroundColor: bgColor }}
                    >
                      <select
                        value={projet.status}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => handleStatusChange(projet.id, e.target.value)}
                        className="text-sm font-medium bg-transparent outline-none appearance-none cursor-pointer w-full text-center"
                        style={{ color: color }}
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

                {/* Actions */}
                <div className="col-span-2 px-2 flex items-center justify-center space-x-4">
                  <div 
                    className="w-9 h-9 rounded-full bg-blue-50 flex items-center justify-center cursor-pointer hover:bg-blue-100 transition-colors"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleProjetClick(projet);
                    }}
                    title="Voir les détails"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-600" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                      <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  
                  {currentUser?.role === "chef" && (
                    <div 
                      className="w-9 h-9 rounded-full bg-orange-50 flex items-center justify-center cursor-pointer hover:bg-orange-100 transition-colors"
                      onClick={(e) => handleEditProject(e, projet.id)}
                      title="Modifier"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-orange-500" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                      </svg>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
      
      {/* Actions for selected projects - Commenté comme demandé */}
      {/* Vous pouvez décommenter ce bloc si vous souhaitez afficher des actions pour les projets sélectionnés
      {selectedProjects.length > 0 && (
        <div className="flex justify-between items-center mt-4 p-3 bg-gray-50 rounded-md">
          <div className="text-sm text-gray-700">
            {selectedProjects.length} projet{selectedProjects.length > 1 ? 's' : ''} sélectionné{selectedProjects.length > 1 ? 's' : ''}
          </div>
          <div className="flex gap-2">
            <button className="px-4 py-2 bg-blue-50 text-blue-600 rounded-md hover:bg-blue-100 transition-colors">
              Exporter
            </button>
            {currentUser?.role === "chef" && (
              <button className="px-4 py-2 bg-red-50 text-red-600 rounded-md hover:bg-red-100 transition-colors">
                Supprimer
              </button>
            )}
          </div>
        </div>
      )} */}
    </div>
  );
}