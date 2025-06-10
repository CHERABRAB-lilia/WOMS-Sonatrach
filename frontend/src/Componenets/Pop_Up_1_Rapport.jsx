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
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [currentProject, setCurrentProject] = useState(null); // Add project state
  const [importStatus, setImportStatus] = useState("");
  const fileInputRef = useRef(null);
  const location = useLocation();
  const projectId = location.state?.projectId;

  // Liste des prestataires
  const prestataires = [
    "ENTP",
    "WEATHERFORD",
    "NOS",
    "MSP",
    "DRILEX",
    "SCHLUMBERGER",
    "MARAR",
    "NAZAR"
  ];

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

              {/* Nouveau champ pour le prestataire */}
              <div>
                <label className="block text-sm text-gray-700 font-semibold mb-1">
                  Prestataire responsable
                </label>
                <select
                  value={prestataire}
                  onChange={(e) => setPrestataire(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-orange-400 bg-white"
                >
                  <option value="">Sélectionnez un prestataire</option>
                  {prestataires.map((prestataireOption, index) => (
                    <option key={index} value={prestataireOption}>
                      {prestataireOption}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Bouton Importer */}
            <div className="flex justify-end mt-6">
              <button
                className="bg-[#EC8C34] text-white w-1/3 px-6 py-2 rounded-md hover:bg-orange-600"
                onClick={handleImporterButton}
                disabled={!fileName} // Disable if no file selected
              >
                Importer
              </button>
            </div>
          </div>
        </div>
      ) : (
        <Pop_Up_2_Rapport onClose={onClose} />
      )}
    </div>
  );
}