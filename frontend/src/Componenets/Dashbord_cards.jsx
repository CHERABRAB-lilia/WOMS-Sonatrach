import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
const Dashboard = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
 
  // Fetch projects data
 useEffect(() => {
  const fetchProjects = async () => {
    try {
      setLoading(true);
      const userId = localStorage.getItem("userId");
      if (!userId) throw new Error("User ID not found in localStorage");

      const response = await axios.get("http://127.0.0.1:8000/api/projets/", {
        params: { current_user_id: userId }
      });

      const projets  = response.data;
      
      // Pour chaque projet, récupérer la progression
      const projetsAvecProgression = await Promise.all(
        projets.map(async (projet) => {
          try {
            const progressRes = await axios.get(`http://127.0.0.1:8000/api/progression/${projet.id}/`);
            return { ...projet, progress: progressRes.data.progression_totale };
          } catch (err) {
            console.error(`Erreur progression pour projet ${projet.id}`, err);
            return { ...projet, progress: 0 };
          }
        })
      );

      setProjects(projetsAvecProgression);
    } catch (err) {
      console.error("Erreur de chargement :", err.message);
      setError(err.message);
        
        // Données de test en cas d'erreur de chargement
        setProjects([
          {
            id: 1,
            title: "Projet Hassi R'Mel",
            description: "Modernisation des installations de production de gaz",
            status: "En cours",
            progress: 65,
            deadline: "2025-12-01",
            manager: "Ahmed Benali"
          },
          {
            id: 2,
            title: "Expansion Skikda",
            description: "Extension du terminal GNL de Skikda",
            status: "Planifié",
            progress: 20,
            deadline: "2026-03-15",
            manager: "Samia Medjaoui"
          },
          {
            id: 3,
            title: "Pipeline Medgaz",
            description: "Maintenance du gazoduc Medgaz",
            status: "En cours",
            progress: 80,
            deadline: "2025-08-30",
            manager: "Karim Laskri"
          },
          {
            id: 4,
            title: "Champ TFT",
            description: "Développement du champ Tin Fouyé Tabankort",
            status: "En attente",
            progress: 0,
            deadline: "2026-06-01",
            manager: "Leila Hadji"
          }
        ]);
      }
    };

    fetchProjects();
  }, []);

  // Calculer le style de la barre de progression en fonction du pourcentage
  const getProgressBarStyle = (progress) => {
    // Définir la couleur de la barre en fonction du pourcentage
    let color = "#4CAF50"; // Vert par défaut
    if (progress < 30) {
      color = "#F44336"; // Rouge pour un faible progrès
    } else if (progress < 70) {
      color = "#FF9800"; // Orange pour un progrès moyen
    }

    return {
      width: `${progress}%`,
      backgroundColor: color,
    };
  };

  // Fonction pour formater la date en français
  const formatDate = (dateString) => {
    const options = { year: "numeric", month: "long", day: "numeric" };
    return new Date(dateString).toLocaleDateString("fr-FR", options);
  };

  // Rediriger vers la page détail du projet
  const handleViewDetails = (projectId) => {
    navigate(`/dashboard/${projectId}`);
  };

  // Obtenir le style de statut (couleur du badge)
  const getStatusStyle = (status) => {
    switch (status) {
      case "En cours":
        return "bg-blue-100 text-blue-800";
      case "Planifié":
        return "bg-purple-100 text-purple-800";
      case "Termine":
        return "bg-green-100 text-green-800";
      case "En attente":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="p-6 bg-white min-h-screen">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Tableau de bord</h1>
        <p className="text-gray-600">Vue d'ensemble des projets</p>
      </div>

      {loading && <p className="text-center py-4">Chargement des projets...</p>}

      {error && (
        <div
          className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-4"
          role="alert"
        >
          <p className="font-bold">Erreur</p>
          <p>
            Une erreur est survenue lors du chargement des projets. Données de
            test affichées.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map((project) => (
          <div
            key={project.id}
            className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-200 hover:shadow-lg transition-shadow"
          >
            <div className="p-5">
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-xl font-semibold text-gray-800">{project.nom}</h2>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(project.status)}`}>
                  {project.status}
                </span>
              </div>

              <p className="text-gray-600 mb-4 h-12 overflow-hidden">
                {project.puit}
              </p>

              <div className="mb-4">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">Progression</span>
                  <span className="font-medium">{project.progress}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="h-2 rounded-full transition-all duration-300"
                    style={getProgressBarStyle(project.progress)}
                  ></div>
                </div>
              </div>

              <div className="flex justify-between mb-4 text-sm">
                <div>
                  <span className="text-gray-600 block">Chef de projet</span>
                  <span className="font-medium">{project.created_by}</span>
                </div>
                <div className="text-right">
                  <span className="text-gray-600 block">Date de début </span>
                  <span className="font-medium">{formatDate(project.dateDebut)}</span>
                </div>
              </div>

              <button
                onClick={() => handleViewDetails(project.id)}
                className="w-full py-2 bg-[#EC8C34] hover:bg-[#d07a2a] text-white font-medium rounded-md transition-colors flex items-center justify-center"
              >
                <span>Voir les détails</span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 ml-2"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </button>
            </div>
          </div>
        ))}
      </div>

      {projects.length === 0 && !loading && (
        <div className="text-center py-10">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-16 w-16 text-gray-400 mx-auto mb-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          <h3 className="text-lg font-medium text-gray-900">
            Aucun projet trouvé
          </h3>
          <p className="mt-1 text-gray-500">
            Aucun projet n'est disponible pour le moment.
          </p>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
