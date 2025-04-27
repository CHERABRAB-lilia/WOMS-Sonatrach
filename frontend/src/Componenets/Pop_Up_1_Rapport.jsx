import React, { useState, useRef } from "react";
import annulerIcon from "../Images/Annuler.svg";
import excelIcon from "../Images/Excel.svg";
import Pop_Up_2_Rapport from "./Pop_Up_2_Rapport";
import axios from "axios";

export default function Pop_Up_1_Rapport({ onClose }) {
  const [fileName, setFileName] = useState("");
  const [problem, setProblem] = useState("");
  const [solution, setSolution] = useState("");
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [importStatus, setImportStatus] = useState(""); // To track import status
  const fileInputRef = useRef(null);

  // Clique sur "Importer un rapport" (texte souligné)
  const handleImportClick = () => {
    fileInputRef.current.click();
  };

  // Quand le fichier est sélectionné
  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setFileName(file.name); // Affiche juste le nom
      setImportStatus(""); // Reset any previous import status
    }
  };

  // Clique sur le bouton orange "Importer"
  const handleImporterButton = async () => {
    if (fileName) {
      // Upload file to backend and wait for response
      const formData = new FormData();
      const file = fileInputRef.current.files[0];
      formData.append("file", file);

      try {
        // Send the file to the backend
        const response = await axios.post(
          "http://localhost:8000/api/import-excel/",
          formData,
          { headers: { "Content-Type": "multipart/form-data" } }
        );

        if (response.data.status === "success") {
          setShowSuccessPopup(true); // Proceed to next pop-up
        } else {
          setImportStatus("Erreur lors de l'importation des données.");
        }
      } catch (error) {
        setImportStatus("Erreur lors de la communication avec le serveur.");
      }
    } else {
      alert("Veuillez sélectionner un fichier avant de continuer.");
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

            {/* Inputs Problème et Solution */}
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
            </div>

            {/* Bouton Importer */}
            <div className="flex justify-end mt-6">
              <button
                className="bg-[#EC8C34] text-white w-1/3 px-6 py-2 rounded-md hover:bg-orange-600"
                onClick={handleImporterButton}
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
