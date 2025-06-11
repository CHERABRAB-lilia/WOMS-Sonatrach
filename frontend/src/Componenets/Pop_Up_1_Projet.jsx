import React, { useState, useRef } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { useEffect } from "react";
import axios from "axios";
import annulerIcon from "../Images/Annuler.svg";
import excelIcon from "../Images/Excel.svg";
import calendarIcon from "../Images/Calendar.svg";
import Pop_Up_2_Projet from "./Pop_Up_2_Projet";

export default function Pop_Up_1_Projet({ onClose, onSuccess }) {
  const [startDate, setStartDate] = useState(new Date());
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [fileName, setFileName] = useState("");
  const fileInputRef = useRef(null);
  const currentUserId = localStorage.getItem("userId");

  const [ingenieurs, setIngenieurs] = useState([]);
  const [selectedIngenieur, setSelectedIngenieur] = useState("");
  const [nomProjet, setNomProjet] = useState("");
  const [nomPuit, setNomPuit] = useState("");
  const [lieu, setLieu] = useState("");
  const [typePuit, setTypePuit] = useState("");
  const typesPuits = [
    "Puits vertical",
    "Puits horizontal",
    "Puits directionnel",
    "Puits d'injection",
  ];

  // triggers when we click creer projet
  const handleCreateClick = () => {
    const formData = new FormData();

    formData.append("fichier_excel", fileInputRef.current.files[0]);
    formData.append("nom_projet", nomProjet);
    formData.append("nom_puit", nomPuit);
    formData.append("lieu", lieu);
    formData.append("ingenieur_id", currentUserId);
    formData.append("affected_user", selectedIngenieur);
    formData.append("date_projet", startDate.toISOString().split("T")[0]);
    formData.append("type_puit", typePuit);
    
    axios
      .post("http://127.0.0.1:8000/api/creer-projet/", formData)
      .then((response) => {       
         console.log("Projet créé avec succès", response.data);
         console.log("Avant setShowSuccessPopup - showSuccessPopup:", showSuccessPopup);
         
         // Appeler onSuccess SANS fermer le popup pour permettre l'affichage de Pop_Up_2_Projet
         if (onSuccess) {
           onSuccess();
         }
         
         // Puis afficher le popup de succès
         setShowSuccessPopup(true);
      })
      .catch((error) => {
          console.error("Erreur Axios : ", error);
          console.log("Réponse d'erreur complète : ", error.response);
          alert("Erreur lors de la création du projet. Veuillez réessayer.");
      });
  };

  // Gérer le clic sur le texte pour ouvrir l'explorateur de fichiers
  const handleClickImport = () => {
    fileInputRef.current.click();
  };

  // Gérer la sélection du fichier
  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setFileName(file.name);
    }
  };

  // recuperer liste des ingienieurs
  useEffect(() => {
    axios
      .get("http://127.0.0.1:8000/api/ingenieurs/")
      .then((response) => {
        setIngenieurs(response.data);
      })
      .catch((error) => {
        console.error("Erreur lors de la récupération des ingénieurs:", error);
      });
  }, []);

  // Fonction pour gérer la fermeture du popup de succès
  const handleSuccessPopupClose = () => {
    setShowSuccessPopup(false);
    onClose(); // Fermer le popup principal (qui fermera tout le modal dans le parent)
  };

  return (
    <div>
      {/* Debug: Afficher l'état actuel */}
      {console.log("Rendu - showSuccessPopup:", showSuccessPopup)}
      
      {!showSuccessPopup ? (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-2xl max-h-[95vh] flex flex-col">
            {/* Header - Fixed */}
            <div className="flex justify-between items-center p-6 pb-4 flex-shrink-0">
              <h2 className="font-bold text-lg">Créer projet</h2>
              <img
                src={annulerIcon}
                alt="Annuler"
                className="w-6 h-6 cursor-pointer"
                onClick={onClose}
              />
            </div>

            <div className="border-t bg-[#515151] opacity-70 mx-6"></div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {/* Import fichier Excel */}
              <div className="flex flex-col items-center mb-6">
                <img src={excelIcon} alt="Excel" className="w-8 h-8 mb-2" />
                <span
                  className="text-sm text-gray-600 underline cursor-pointer text-center"
                  onClick={handleClickImport}
                >
                  {fileName ? fileName : "Importer le rapport des prévisions"}
                </span>
                <input
                  type="file"
                  accept=".xlsx, .xls"
                  ref={fileInputRef}
                  style={{ display: "none" }}
                  onChange={handleFileChange}
                />
              </div>

              {/* Formulaire */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-700 font-semibold mb-1">
                    Nom projet
                  </label>
                  <input
                    type="text"
                    placeholder="Entrez le nom du projet"
                    value={nomProjet}
                    onChange={(e) => setNomProjet(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-orange-400"
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-700 font-semibold mb-1">
                    Nom puit
                  </label>
                  <input
                    type="text"
                    placeholder="Entrez le nom du puit"
                    value={nomPuit}
                    onChange={(e) => setNomPuit(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-orange-400"
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-700 font-semibold mb-1">
                    Type de puits
                  </label>
                  <select
                    value={typePuit}
                    onChange={(e) => setTypePuit(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-orange-400"
                  >
                    <option value="">Sélectionnez un type de puits</option>
                    {typesPuits.map((type, index) => (
                      <option key={index} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm text-gray-700 font-semibold mb-1">
                    Lieu
                  </label>
                  <input
                    type="text"
                    placeholder="Entrez le lieu"
                    value={lieu}
                    onChange={(e) => setLieu(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-orange-400"
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-700 font-semibold mb-1">
                    Ingénieur assigné
                  </label>
                  <select
                    value={selectedIngenieur}
                    onChange={(e) => setSelectedIngenieur(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-orange-400"
                  >
                    <option value="">Sélectionnez un ingénieur</option>
                    {ingenieurs.map((ingenieur) => (
                      <option key={ingenieur.id} value={ingenieur.id}>
                        {ingenieur.nom} {ingenieur.prenom}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm text-gray-700 font-semibold mb-1">
                    Date début
                  </label>
                  <div className="relative">
                    <DatePicker
                      selected={startDate}
                      onChange={(date) => setStartDate(date)}
                      placeholderText="Sélectionnez la date"
                      className="w-full px-4 py-2 pl-10 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-orange-400"
                    />
                    <img
                      src={calendarIcon}
                      alt="Calendrier"
                      className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 pointer-events-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Footer - Fixed */}
            <div className="flex justify-end p-6 pt-4 border-t border-gray-200 flex-shrink-0">
              <button
                className="bg-[#EC8C34] text-white px-8 py-2 rounded-md hover:bg-orange-600 transition-colors"
                onClick={handleCreateClick}
              >
                Créer
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div>
          {console.log("Tentative d'affichage du Pop_Up_2_Projet")}
          <Pop_Up_2_Projet onClose={handleSuccessPopupClose} />
        </div>
      )}
    </div>
  );
}