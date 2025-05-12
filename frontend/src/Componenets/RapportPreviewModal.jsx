import React from "react";

const RapportPreviewModal = ({ data, onClose }) => {
  if (!data) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
      <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-xl">
        <h2 className="text-xl font-semibold mb-4">Aperçu du rapport</h2>
        
        <div className="space-y-2">
          <p><strong>Phase :</strong> {data.phase}</p>
          <p><strong>Opération :</strong> {data.operation}</p>
          <p><strong>Profondeur :</strong> {data.profondeur} m</p>
          <p><strong>Coût :</strong> {data.cout} DA</p>
          <p><strong>Jour actuel :</strong> {data.jour_actuel}</p>
          <p><strong>Jour planifié :</strong> {data.jour_planifie}</p>
          <p><strong>Problème :</strong> {data.probleme || "Aucun"}</p>
          <p><strong>Solution :</strong> {data.solution || "Aucune"}</p>
          <p><strong>Créé le :</strong> {data.date_creation}</p>
          <p><strong>Ingénieur :</strong> {data.utilisateur}</p>
        </div>

        <div className="flex justify-end mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};

export default RapportPreviewModal;
