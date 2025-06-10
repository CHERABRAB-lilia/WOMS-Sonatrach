import React, { useState } from "react";
import annulerIcon from "../Images/Annuler.svg";
import axios from "axios";
import Pop_Up_2_User from "./Pop_Up_2_User";

export default function Pop_Up_1_User({ onClose, onUserAdded }) {
  const [formData, setFormData] = useState({
    nom: "",
    prenom: "",
    email: "",
    password: "",
    role: "",
  });

  const [showSuccessPopup, setShowSuccessPopup] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAddUser = async () => {
    const { nom, prenom, email, password, role } = formData;

    if (!nom || !prenom || !email || !password || !role) {
      alert("Veuillez remplir tous les champs.");
      return;
    }

    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/api/add_user/",
        formData
      );

      if (response.data.message) {
        onUserAdded();
        setShowSuccessPopup(true);
      } else {
        alert("Erreur lors de l'ajout de l'utilisateur.");
      }
    } catch (error) {
      console.error("Erreur lors de l'ajout :", error);
      alert(
        error.response?.data?.error ||
          "Erreur lors de l'ajout de l'utilisateur."
      );
    }
  };

  const handleCloseSuccessPopup = () => {
    setShowSuccessPopup(false); // Ferme le popup de succès
    onClose(); // Ferme aussi le popup principal
  };

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-40">
        <div className="bg-white p-6 rounded-lg w-[500px] shadow-lg">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">Ajouter un utilisateur</h2>
            <img
              src={annulerIcon}
              alt="Annuler"
              className="w-5 h-5 cursor-pointer"
              onClick={onClose}
            />
          </div>

          <form autoComplete="off" onSubmit={(e) => e.preventDefault()}>
            <div className="space-y-4">
              <input
                type="text"
                name="nom"
                placeholder="Nom"
                value={formData.nom}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded px-4 py-2"
              />
              <input
                type="text"
                name="prenom"
                placeholder="Prénom"
                value={formData.prenom}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded px-4 py-2"
              />
              <input
                type="email"
                name="email"
                placeholder="Adresse mail"
                value={formData.email}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded px-4 py-2"
              />
              <input
                type="password"
                name="password"
                placeholder="Mot de passe"
                value={formData.password}
                onChange={handleChange}
                autoComplete="new-password"
                className="w-full border border-gray-300 rounded px-4 py-2"
              />
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded px-4 py-2"
              >
                <option value="">Sélectionner un rôle</option>
                <option value="top_manager">Top Manager</option>
                <option value="chef">Chef de projet</option>
                <option value="ingenieur">Ingénieur</option>
              </select>
            </div>
          </form>

          <div className="flex justify-end mt-6">
            <button
              className="bg-[#EC8C34] text-white px-6 py-2 rounded hover:bg-orange-600"
              onClick={handleAddUser}
            >
              Ajouter
            </button>
          </div>
        </div>
      </div>

      {showSuccessPopup && <Pop_Up_2_User onClose={handleCloseSuccessPopup} />}
    </>
  );
}
