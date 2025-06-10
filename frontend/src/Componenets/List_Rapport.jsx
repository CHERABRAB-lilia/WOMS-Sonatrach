import React, { useState, useEffect } from "react";
import { FaSearch, FaFileExcel, FaUpload } from "react-icons/fa";
import excelIcon from "../Images/Excel.svg";
import plusIcon from "../Images/Plus.svg";
import searchIcon from "../Images/Search.svg";
import Pop_Up_1_Rapport from "./Pop_Up_1_Rapport";
import RapportPreviewModal from "./RapportPreviewModal";
import axios from "axios";
import { useParams } from "react-router-dom"; // Assurez-vous d'avoir react-router-dom installé
import { useLocation } from "react-router-dom";
import { FaEye } from "react-icons/fa";

const Rapports = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [showPopup, setShowPopup] = useState(false);
  const [rapports, setRapports] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [currentProject, setCurrentProject] = useState(null); // Add project state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const location = useLocation();
  const projectId = location.state?.projectId;
  const [selectedRapport, setSelectedRapport] = useState(null);
  const [project, setProject] = useState(null);
  const { nomProjet } = useParams();

  // Récupérer l'ID du projet depuis l'URL si vous utilisez react-router
  // Si vous ne l'avez pas dans l'URL, ajustez selon votre besoin
  //const { projetId } = useParams(); // Ou définissez-le directement comme const projetId = "votre_id_projet";

  // Get current user role
  // Get the current user and project
  useEffect(() => {
    // Get user data from localStorage
    const userData = {
      id: localStorage.getItem("userId"),
      name: localStorage.getItem("userName"),
      role: localStorage.getItem("userRole"),
      email: localStorage.getItem("userEmail"),
    };

    setCurrentUser(userData);

    // Get project data (you might need to fetch this from an API or pass as prop)
    const projectData = {
      nomProjet: projectId, // From URL params
      // Add other project fields if needed
    };
    setCurrentProject(projectData);

    console.log("Current User Data:", userData);
    console.log("Current Project ID:", projectId);
  }, [projectId]);
  // Récupérer la liste des rapports
  useEffect(() => {
    // Fonction pour charger les rapports
    const fetchRapports = async () => {
      try {
        setLoading(true);
        // Vérifier si projetId est disponible
        if (!projectId) {
          console.error("ID du projet non disponible");
          setError("ID du projet non disponible");
          setLoading(false);
          return;
        }

        const response = await axios.get(
          `http://127.0.0.1:8000/api/projets/${projectId}/rapports/`
        );
        setRapports(response.data);
        setLoading(false);
      } catch (err) {
        setError("Erreur lors du chargement des rapports");
        setLoading(false);
        console.error("Erreur:", err);
      }
    };

    fetchRapports();
  }, [projectId]);

  const handlePreview = async (rapportId) => {
    try {
      const response = await axios.get(
        `http://127.0.0.1:8000/api/rapports/${rapportId}/apercu/`
      );
      setSelectedRapport(response.data);
    } catch (error) {
      console.error("Erreur lors de l'aperçu :", error);
      alert("Impossible de charger l'aperçu.");
    }
  };

  const handleDownload = (rapportId) => {
    // Redirection vers l'API de téléchargement
    window.location.href = `http://127.0.0.1:8000/api/rapports/${rapportId}/telecharger/`;
  };

  console.log("ggggggggggggggggggggggg", projectId);
  useEffect(() => {
    fetch(`http://localhost:8000/api/projets/${projectId}/details/`)
      .then((res) => res.json())
      .then((data) => {
        setProject(data);
        console.log("Données du projet :", data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Erreur lors de la récupération du projet :", error);
        setLoading(false);
      });
  }, [projectId]);

  return (
    <div className="p-6 bg-white max-w-6xl mx-auto rounded-lg ">
      <h1 className="text-2xl font-bold mb-2">
        Projet : {project ? project.title : "Chargement du projet..."}
      </h1>
      <p className="text-gray-500 mb-6">
        Date de création: {project ? project.date : "Chargement du projet..."}
      </p>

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
            <img src={plusIcon} alt="" className="h-4 w-4" />
            <span>Importer rapport</span>
          </button>
        )}
      </div>

      {/* Affichage du chargement ou de l'erreur */}
      {loading && (
        <div className="text-center py-4">Chargement des rapports...</div>
      )}

      {error && <div className="text-center py-4 text-red-500">{error}</div>}

      {/* En-tête du tableau */}
      {!loading && !error && (
        <>
          <div className="grid grid-cols-4 bg-[#F9F9F9] text-gray-700 font-semibold px-2 py-3 rounded-t-md">
            <div className="px-8">Rapport</div>
            <div className="px-8">Opération</div>
            <div className="px-8">Date</div>
            <div className="px-8">Fichier</div>
          </div>

          {/* Liste filtrée des rapports */}
          {rapports.length === 0 ? (
            <div className="text-center py-6 text-gray-500">
              Aucun rapport disponible pour ce projet.
            </div>
          ) : (
            rapports
              .filter((rapport) =>
                rapport.nom
                  ? rapport.nom.toLowerCase().includes(searchTerm.toLowerCase())
                  : true
              )
              .map((rapport, index) => (
                <div
                  key={rapport.id || index}
                  className="grid grid-cols-4 bg-white py-3 shadow-sm border-b border-gray-100"
                >
                  <div className="px-8">{index + 1 || "Sans titre"}</div>
                  <div className="px-8">
                    {rapport.operation || "Sans titre"}
                  </div>
                  <div className="px-8">
                    {rapport.date || "Date non disponible"}
                  </div>
                  <div className="px-8">
                    <img
                      src={excelIcon}
                      alt="Excel"
                      className="w-6 h-6 cursor-pointer"
                      onClick={() => handleDownload(rapport.id)}
                      title="Télécharger le fichier Excel"
                    />
                    <FaEye
                      className="w-5 h-5 text-gray-700 cursor-pointer hover:text-orange-500"
                      onClick={() => handlePreview(rapport.id)}
                      title="Aperçu du rapport"
                    />
                  </div>
                </div>
              ))
          )}
        </>
      )}

      {/* Popup */}
      {showPopup && (
        <Pop_Up_1_Rapport
          projetId={projectId}
          onClose={() => setShowPopup(false)}
          onSuccess={() => {
            // Recharger les rapports après ajout d'un nouveau
            const fetchRapports = async () => {
              try {
                const response = await axios.get(
                  `http://127.0.0.1:8000/api/projets/${projectId}/rapports/`
                );
                setRapports(response.data);
              } catch (err) {
                console.error("Erreur lors du rechargement des rapports:", err);
              }
            };
            fetchRapports();
          }}
        />
      )}
      {/* Popup Aperçu */}
      {selectedRapport && (
        <RapportPreviewModal
          data={selectedRapport}
          onClose={() => setSelectedRapport(null)}
        />
      )}
    </div>
  );
};

export default Rapports;
