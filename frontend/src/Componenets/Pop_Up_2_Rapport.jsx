// src/components/Pop_Up_2_Rapport.jsx
import React, { useState } from "react";
import annulerIcon from "../Images/Annuler.svg"; // Icône Annuler
import valideIcon from "../Images/Valide.svg"; // Icône Valide

export default function Pop_Up_2_Rapport({ onClose, onProblemStatusUpdate }) {
  const [problemResolved, setProblemResolved] = useState(null);

  const handleConfirm = () => {
    // Appeler la fonction de callback avec le statut du problème si fournie
    if (onProblemStatusUpdate && problemResolved !== null) {
      onProblemStatusUpdate(problemResolved);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white p-8 rounded-lg w-[600px] h-[450px] relative">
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
          
          {/* Question sur la résolution du problème */}
          <div className="text-center space-y-4">
            <p className="text-gray-600 font-medium">
              Le dernier problème a-t-il été résolu ?
            </p>
            
            <div className="flex justify-center space-x-4">
              <button
                onClick={() => setProblemResolved(true)}
                className={`px-6 py-2 rounded-lg border-2 transition-colors ${
                  problemResolved === true
                    ? 'bg-green-500 text-white border-green-500'
                    : 'bg-white text-green-500 border-green-500 hover:bg-green-50'
                }`}
              >
                Oui
              </button>
              
              <button
                onClick={() => setProblemResolved(false)}
                className={`px-6 py-2 rounded-lg border-2 transition-colors ${
                  problemResolved === false
                    ? 'bg-red-500 text-white border-red-500'
                    : 'bg-white text-red-500 border-red-500 hover:bg-red-50'
                }`}
              >
                Non
              </button>
            </div>
          </div>
          
          {/* Bouton de confirmation */}
          <button
            onClick={handleConfirm}
            disabled={problemResolved === null}
            className={`px-8 py-2 rounded-lg transition-colors ${
              problemResolved !== null
                ? 'bg-blue-500 text-white hover:bg-blue-600'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            Confirmer
          </button>
        </div>
      </div>
    </div>
  );
}