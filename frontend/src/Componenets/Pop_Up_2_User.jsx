import React from "react";
import annulerIcon from "../Images/Annuler.svg";
import valideIcon from "../Images/Valide.svg";

export default function Pop_Up_2_User({ onClose }) {
  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white p-8 rounded-lg w-[600px] h-[500px]">
        <div className="flex justify-end items-center mb-2">
          <img
            src={annulerIcon}
            alt="Annuler"
            className="w-6 h-6 cursor-pointer"
            onClick={onClose}
          />
        </div>

        <div className="border-t bg-[#515151] opacity-70 my-4"></div>

        <div className="flex flex-col items-center h-full">
          <h2 className="font-bold text-lg text-gray-700 mt-20 mb-5">
            Utilisateur créé avec succès
          </h2>
          <p className="mb-10">
            Un email contenant ses identifiants a été envoyé à son adresse
            email.
          </p>
          <img src={valideIcon} alt="Valide" className="w-16 h-16" />
        </div>
      </div>
    </div>
  );
}
