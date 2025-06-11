import React, { useState, useEffect } from "react";
import annulerIcon from "../Images/Annuler.svg";
import valideIcon from "../Images/Valide.svg";

export default function Pop_Up_2_Rapport({ onClose, onProblemStatusUpdate, projetId }) {
  const [problemResolved, setProblemResolved] = useState(null);
  const [showProblemQuestion, setShowProblemQuestion] = useState(false);
  const [loading, setLoading] = useState(true);
  const [lastRapportId, setLastRapportId] = useState(null);
  const [problemDetails, setProblemDetails] = useState(null);

  // Appel au backend pour vérifier s'il y a un problème non résolu
  useEffect(() => {
    if (!projetId) return;

    const checkLastProblem = async () => {
      try {
        const res = await fetch(`http://127.0.0.1:8000/api/check_last_problem/${projetId}`);
        const data = await res.json();
        
        console.log("Réponse check_last_problem:", data);
        
        setShowProblemQuestion(data.has_unresolved_problem === true);
        setLastRapportId(data.last_rapport_id);
        setProblemDetails({
          probleme: data.probleme,
          solution: data.solution,
          date_creation: data.date_creation,
          prestataire_id: data.prestataire_id,
          prestataire_nom: data.prestataire_nom
        });
        
      } catch (err) {
        console.error("Erreur lors de la vérification du problème précédent :", err);
      } finally {
        setLoading(false);
      }
    };

    checkLastProblem();
  }, [projetId]);

  const handleConfirm = async () => {
    try {
      // Si une question sur le problème était affichée et une réponse donnée
      if (showProblemQuestion && problemResolved !== null && lastRapportId) {
        const response = await fetch(`http://127.0.0.1:8000/api/resolut/${problemDetails.prestataire_id}/`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            problem_resolved: problemResolved
          })
        });

        if (response.ok) {
          const result = await response.json();
          console.log("Statut du problème mis à jour:", result);
        } else {
          console.error("Erreur lors de la mise à jour du statut");
        }
      }

      // Appeler le callback parent si fourni
      if (onProblemStatusUpdate && problemResolved !== null) {
        onProblemStatusUpdate(problemResolved);
      }
      
      // Fermer la popup
      onClose();
      
    } catch (error) {
      console.error("Erreur lors de la confirmation:", error);
      // Fermer quand même la popup en cas d'erreur
      onClose();
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex justify-center items-center z-50">
        <div className="bg-white p-8 rounded-lg w-[400px] h-[200px] flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p className="text-gray-600">Vérification en cours...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white p-8 rounded-lg w-[600px] min-h-[450px] relative">
        <div className="flex justify-end mb-2">
          <img
            src={annulerIcon}
            alt="Annuler"
            className="w-6 h-6 cursor-pointer"
            onClick={onClose}
          />
        </div>

        <h2 className="font-bold text-lg text-gray-700 text-center mb-4">
          Rapport ajouté avec succès
        </h2>

        <div className="border-t bg-[#515151] opacity-70 my-4"></div>

        <div className="flex flex-col items-center justify-center h-full space-y-6">
          <img src={valideIcon} alt="Valide" className="w-16 h-16" />

          {/* Afficher la question uniquement si nécessaire */}
          {showProblemQuestion && problemDetails && (
            <div className="text-center space-y-4 w-full max-w-md">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Problème du rapport précédent:</strong>
                </p>
                <p className="text-sm text-gray-800 italic mb-3">
                  "{problemDetails.probleme}"
                </p>
                
                <div className="flex justify-between items-center text-xs text-gray-500 border-t pt-2">
                  <span>
                    Rapport ID: <strong>{lastRapportId}</strong>
                  </span>
                  <span>
                    {problemDetails.date_creation && 
                      `Date: ${new Date(problemDetails.date_creation).toLocaleDateString('fr-FR')}`
                    }
                  </span>
                </div>
                
                {problemDetails.prestataire_nom && (
                  <div className="text-xs text-gray-600 mt-1">
                    Prestataire: <strong>{problemDetails.prestataire_nom}</strong> 
                    {problemDetails.prestataire_id && (
                      <span className="text-gray-400"> (ID: {problemDetails.prestataire_id})</span>
                    )}
                  </div>
                )}
              </div>
              
              <p className="text-gray-600 font-medium">
                Ce problème précédent a-t-il été résolu ?
              </p>

              <div className="flex justify-center space-x-4">
                <button
                  onClick={() => setProblemResolved(true)}
                  className={`px-6 py-2 rounded-lg border-2 transition-colors ${
                    problemResolved === true
                      ? "bg-green-500 text-white border-green-500"
                      : "bg-white text-green-500 border-green-500 hover:bg-green-50"
                  }`}
                >
                  Oui, résolu
                </button>

                <button
                  onClick={() => setProblemResolved(false)}
                  className={`px-6 py-2 rounded-lg border-2 transition-colors ${
                    problemResolved === false
                      ? "bg-red-500 text-white border-red-500"
                      : "bg-white text-red-500 border-red-500 hover:bg-red-50"
                  }`}
                >
                  Non, pas encore
                </button>
              </div>
            </div>
          )}

          {/* Message de succès simple si pas de problème */}
          {!showProblemQuestion && (
            <div className="text-center">
              <p className="text-gray-600 mb-4">
                Votre rapport a été importé avec succès !
              </p>
            </div>
          )}

          {/* Bouton Confirmer */}
          <button
            onClick={handleConfirm}
            disabled={showProblemQuestion && problemResolved === null}
            className={`px-8 py-2 rounded-lg transition-colors ${
              !showProblemQuestion || problemResolved !== null
                ? "bg-blue-500 text-white hover:bg-blue-600"
                : "bg-gray-300 text-gray-500 cursor-not-allowed"
            }`}
          >
            {showProblemQuestion && problemResolved === null ? "Veuillez répondre" : "Confirmer"}
          </button>
        </div>
      </div>
    </div>
  );
}