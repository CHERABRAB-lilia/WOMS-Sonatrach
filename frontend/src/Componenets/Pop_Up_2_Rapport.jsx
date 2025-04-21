import React from 'react';
import annulerIcon from '../Images/Annuler.svg'; // Icône Annuler
import valideIcon from '../Images/Valide.svg';  // Icône Valide

export default function Pop_Up_2_Rapport({ onClose }) {
  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white p-8 rounded-lg w-[600px] h-[590px]">
        <div className="flex justify-end items-center mb-2">
          <img
            src={annulerIcon}
            alt="Annuler"
            className="w-6 h-6 cursor-pointer"
            onClick={onClose} // Ferme le popup
          />
        </div>

        <div className="border-t bg-[#515151] opacity-70 my-4"></div>

        {/* Centering the text and icon horizontally and vertically */}
        <div className="flex flex-col  items-center h-full">
          <h2 className="font-bold text-lg text-gray-700 mt-20 mb-20">Rapport importé avec succès</h2>
          <img
            src={valideIcon}
            alt="Valide"
            className="w-16 h-16"
          />
        </div>
      </div>
    </div>
  );
}
