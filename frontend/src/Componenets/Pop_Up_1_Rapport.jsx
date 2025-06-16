import React, { useState, useRef, useEffect } from "react";
import { useLocation } from "react-router";
import annulerIcon from "../Images/Annuler.svg";
import excelIcon from "../Images/Excel.svg";
import Pop_Up_2_Rapport from "./Pop_Up_2_Rapport";
import axios from "axios";
import { useParams } from "react-router-dom"; // Import useParams to get project ID from URL

export default function Pop_Up_1_Rapport({ onClose }) {
  const [fileName, setFileName] = useState("");
  const [problem, setProblem] = useState("");
  const [solution, setSolution] = useState("");
  const [prestataire, setPrestataire] = useState(""); // Nouveau state pour le prestataire
  const [prestataires, setPrestataires] = useState([]); // Liste des prestataires depuis la BDD
  const [loadingPrestataires, setLoadingPrestataires] = useState(true); // État de chargement
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [currentProject, setCurrentProject] = useState(null); // Add project state
  const [importStatus, setImportStatus] = useState("");
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split("T")[0]; // Format 'YYYY-MM-DD'
  });
  const fileInputRef = useRef(null);
  const location = useLocation();
  const projectId = location.state?.projectId;

  // Fonction pour récupérer les prestataires depuis la BDD
const fetchPrestataires = async () => {
  try {
    setLoadingPrestataires(true);
    const response = await axios.get("http://localhost:8000/api/prestataires/");

    console.log("Réponse prestataires:", response.data);

    if (Array.isArray(response.data)) {
      setPrestataires(response.data);
    } else if (response.data.status === "success" && Array.isArray(response.data.data)) {
      setPrestataires(response.data.data);
    } else if (response.data.prestataires) {
      setPrestataires(response.data.prestataires);
    } else {
      console.error("Format de réponse inattendu:", response.data);
      setPrestataires([
        "ENTP", "WEATHERFORD", "NOS", "MSP",
        "DRILEX", "SCHLUMBERGER", "MARAR", "NAZAR"
      ]);
    }
  } catch (error) {
    console.error("Erreur API prestataires:", error);
    setPrestataires([
      "ENTP", "WEATHERFORD", "NOS", "MSP",
      "DRILEX", "SCHLUMBERGER", "MARAR", "NAZAR"
    ]);
  } finally {
    setLoadingPrestataires(false);
  }
};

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
      id: projectId, // From URL params
      // Add other project fields if needed
    };
    setCurrentProject(projectData);

    console.log("Current User Data:", userData);
    console.log("Current Project ID:", projectId);

    // Récupérer les prestataires depuis la BDD
    fetchPrestataires();
  }, [projectId]);

  const handleImportClick = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setFileName(file.name);
      setImportStatus("");
    }
  };

  const handleImporterButton = async () => {
    if (!fileName) {
      alert("Veuillez sélectionner un fichier avant de continuer.");
      return;
    }

    if (!currentUser || !currentProject) {
      alert("Erreur: Impossible de déterminer l'utilisateur ou le projet.");
      return;
    }

    try {
      const formData = new FormData();
      const file = fileInputRef.current.files[0];
      formData.append("file", file);
      formData.append("user_id", currentUser.id);
      formData.append("projet_id", currentProject.id);
      formData.append("probleme", problem);
      formData.append("solution", solution);
      formData.append("prestataire", prestataire); // Ajouter le prestataire aux données
      formData.append("date_creation", selectedDate);
      console.log("id prestataire ", prestataire);

      const response = await axios.post(
        "http://localhost:8000/api/import-excel/",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (response.data.status === "success") {
        console.log("Rapport created successfully:", response.data);
        setShowSuccessPopup(true);
      } else {
        setImportStatus("Erreur lors de l'importation des données.");
      }
    } catch (error) {
      console.error("Import error:", error);
      setImportStatus(
        error.response?.data?.message ||
          "Erreur lors de la communication avec le serveur."
      );
    }
  };

  return (
    <div>
      {!showSuccessPopup ? (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white p-8 rounded-lg w-[600px] h-[auto]">
            {/* Header */}
            <div className="flex justify-between items-center mb-2">
              <h2 className="font-bold text-lg">Importer rapport</h2>
              <img
                src={annulerIcon}
                alt="Annuler"
                className="w-6 h-6 cursor-pointer"
                onClick={onClose}
              />
            </div>

            <div className="border-t bg-[#515151] opacity-70 my-4"></div>

            {/* Zone Import Excel */}
            <div className="flex flex-col items-center mb-6">
              <img src={excelIcon} alt="Excel" className="w-8 h-8 mb-2" />
              <span
                className="text-sm text-gray-600 underline cursor-pointer"
                onClick={handleImportClick}
              >
                {fileName ? fileName : "Importer un rapport"}
              </span>
              <input
                type="file"
                accept=".xlsx, .xls"
                ref={fileInputRef}
                style={{ display: "none" }}
                onChange={handleFileChange}
              />
            </div>

            {/* Import Status Message */}
            {importStatus && (
              <div className="text-red-500 text-sm mb-4">{importStatus}</div>
            )}
            {/* Inputs date */}
            <div>
              <label className="block text-sm text-gray-700 font-semibold mb-1">
                Date du rapport
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-4 py-2 mb-4 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-orange-400"
              />
            </div>

            {/* Inputs Problème, Solution et Prestataire */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-700 font-semibold mb-1">
                  Problème
                </label>
                <input
                  type="text"
                  value={problem}
                  onChange={(e) => setProblem(e.target.value)}
                  placeholder="Entrez le problème"
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-orange-400"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-700 font-semibold mb-1">
                  Solution
                </label>
                <input
                  type="text"
                  value={solution}
                  onChange={(e) => setSolution(e.target.value)}
                  placeholder="Entrez la solution"
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-orange-400"
                />
              </div>

              {/* Champ pour le prestataire avec données depuis la BDD */}
              <div>
                <label className="block text-sm text-gray-700 font-semibold mb-1">
                  Prestataire responsable
                </label>
                <select
                  value={prestataire}
                  onChange={(e) => setPrestataire(e.target.value)}
                  disabled={loadingPrestataires}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-orange-400 bg-white disabled:bg-gray-100"
                >
                  <option value="">
                    {loadingPrestataires 
                      ? "Chargement des prestataires..." 
                      : "Sélectionnez un prestataire"
                    }
                  </option>
                  {!loadingPrestataires && prestataires.map((prestataireOption, index) => (
                   <option key={index} value={prestataireOption.id}>
                     {prestataireOption.nom}
                    </option>

                  ))}
                </select>
                {loadingPrestataires && (
                  <div className="text-xs text-gray-500 mt-1">
                    Récupération des prestataires en cours...
                  </div>
                )}
              </div>
            </div>

            {/* Bouton Importer */}
            <div className="flex justify-end mt-6">
              <button
                className="bg-[#EC8C34] text-white w-1/3 px-6 py-2 rounded-md hover:bg-orange-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
                onClick={handleImporterButton}
                disabled={!fileName || loadingPrestataires} // Disable if no file selected or loading
              >
                Importer
              </button>
            </div>
          </div>
        </div>
      ) : (
        <Pop_Up_2_Rapport onClose={onClose} 
          projetId={projectId}
         />
      )}
    </div>
  );
}