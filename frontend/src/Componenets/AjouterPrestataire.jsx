import React, { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';


const AjouterPrestataire = ({ isOpen, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    nom: '',
    specialite: '',
    location: '',
    contact: '',
    dateDebut: '',
    nbProblemes: 0,
    nbProblemesResolus: 0
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseInt(value) || 0 : value
    }));
    
    // Effacer l'erreur lorsque l'utilisateur commence à taper
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.nom.trim()) newErrors.nom = 'Le nom est requis';
    if (!formData.specialite.trim()) newErrors.specialite = 'La spécialité est requise';
    if (!formData.location.trim()) newErrors.location = 'La localisation est requise';
    if (!formData.contact.trim()) newErrors.contact = 'Le contact est requis';
    if (!formData.dateDebut) newErrors.dateDebut = 'La date de début est requise';
    if (formData.nbProblemesResolus > formData.nbProblemes) {
      newErrors.nbProblemesResolus = 'Ne peut pas dépasser le nombre total de problèmes';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      onSubmit({
        ...formData,
        id: Date.now() // ID temporaire
      });
      
      // Réinitialiser le formulaire
      setFormData({
        nom: '',
        specialite: '',
        location: '',
        contact: '',
        dateDebut: '',
        nbProblemes: 0,
        nbProblemesResolus: 0
      });
      setErrors({});
    }
  };

  const handleClose = () => {
    setFormData({
      nom: '',
      specialite: '',
      location: '',
      contact: '',
      dateDebut: '',
      nbProblemes: 0,
      nbProblemesResolus: 0
    });
    setErrors({});
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-800">Ajouter un Nouveau Prestataire</h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Nom */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nom de l'entreprise *
              </label>
              <input
                type="text"
                name="nom"
                value={formData.nom}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC8C34] ${
                  errors.nom ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Ex: Entreprise Nationale de Forage"
              />
              {errors.nom && <p className="text-red-500 text-sm mt-1">{errors.nom}</p>}
            </div>

            {/* Spécialité */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Spécialité *
              </label>
              <select
                name="specialite"
                value={formData.specialite}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC8C34] ${
                  errors.specialite ? 'border-red-500' : 'border-gray-300'
                }`}
              >
                <option value="">Sélectionner une spécialité</option>
                <option value="Forage et Maintenance">Forage et Maintenance</option>
                <option value="Services Pétroliers">Services Pétroliers</option>
                <option value="Construction Industrielle">Construction Industrielle</option>
                <option value="Ingénierie">Ingénierie</option>
                <option value="Transport et Logistique">Transport et Logistique</option>
                <option value="Équipements Industriels">Équipements Industriels</option>
                <option value="Maintenance Électrique">Maintenance Électrique</option>
                <option value="Sécurité Industrielle">Sécurité Industrielle</option>
              </select>
              {errors.specialite && <p className="text-red-500 text-sm mt-1">{errors.specialite}</p>}
            </div>

            {/* Localisation */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Localisation *
              </label>
              <select
                name="location"
                value={formData.location}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC8C34] ${
                  errors.location ? 'border-red-500' : 'border-gray-300'
                }`}
              >
                <option value="">Sélectionner une wilaya</option>
                <option value="Alger">Alger</option>
                <option value="Oran">Oran</option>
                <option value="Constantine">Constantine</option>
                <option value="Annaba">Annaba</option>
                <option value="Blida">Blida</option>
                <option value="Batna">Batna</option>
                <option value="Djelfa">Djelfa</option>
                <option value="Sétif">Sétif</option>
                <option value="Sidi Bel Abbès">Sidi Bel Abbès</option>
                <option value="Biskra">Biskra</option>
                <option value="Tebessa">Tebessa</option>
                <option value="El Oued">El Oued</option>
                <option value="Skikda">Skikda</option>
                <option value="Tiaret">Tiaret</option>
                <option value="Béjaïa">Béjaïa</option>
                <option value="Tlemcen">Tlemcen</option>
                <option value="Ouargla">Ouargla</option>
                <option value="Bouira">Bouira</option>
                <option value="Tizi Ouzou">Tizi Ouzou</option>
                <option value="Hassi Messaoud">Hassi Messaoud</option>
              </select>
              {errors.location && <p className="text-red-500 text-sm mt-1">{errors.location}</p>}
            </div>

            {/* Contact */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Personne de contact *
              </label>
              <input
                type="text"
                name="contact"
                value={formData.contact}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC8C34] ${
                  errors.contact ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Ex: Ahmed Benali"
              />
              {errors.contact && <p className="text-red-500 text-sm mt-1">{errors.contact}</p>}
            </div>

            {/* Date de début */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date de début de collaboration *
              </label>
              <input
                type="date"
                name="dateDebut"
                value={formData.dateDebut}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC8C34] ${
                  errors.dateDebut ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.dateDebut && <p className="text-red-500 text-sm mt-1">{errors.dateDebut}</p>}
            </div>

            {/* Nombre de problèmes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nombre de problèmes total
              </label>
              <input
                type="number"
                name="nbProblemes"
                value={formData.nbProblemes}
                onChange={handleChange}
                min="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC8C34]"
              />
            </div>

            {/* Nombre de problèmes résolus */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nombre de problèmes résolus
              </label>
              <input
                type="number"
                name="nbProblemesResolus"
                value={formData.nbProblemesResolus}
                onChange={handleChange}
                min="0"
                max={formData.nbProblemes}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC8C34] ${
                  errors.nbProblemesResolus ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.nbProblemesResolus && <p className="text-red-500 text-sm mt-1">{errors.nbProblemesResolus}</p>}
            </div>
          </div>

          {/* Boutons */}
          <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={handleClose}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-[#EC8C34] hover:bg-[#d07a2a] text-white rounded-md transition-colors flex items-center"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Ajouter Prestataire
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
export default AjouterPrestataire;