// src/components/Pop_Up_2_Rapport.jsx
import React from "react";
import annulerIcon from "../Images/Annuler.svg"; // Icône Annuler
import valideIcon from "../Images/Valide.svg"; // Icône Valide

export default function Pop_Up_2_Rapport({ onClose }) {
  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white p-8 rounded-lg w-[600px] h-[400px] relative">
        <div className="flex justify-end mb-2">
          <img
            src={annulerIcon}
            alt="Annuler"
            className="w-6 h-6 cursor-pointer"
            onClick={onClose}
          />
        </div>
        <div className="border-t bg-[#515151] opacity-70 my-4"></div>
        <div className="flex flex-col items-center justify-center h-full">
          <h2 className="font-bold text-lg text-gray-700 mt-4 mb-10">
            Utilisateur créé avec succès
          </h2>
          <img src={valideIcon} alt="Valide" className="w-16 h-16" />
        </div>
      </div>
    </div>
  );
}
