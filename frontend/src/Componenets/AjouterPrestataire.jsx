import React, { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import axios from 'axios';


const AjouterPrestataire = ({ isOpen, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
   nom_prestataire: '',
   specialite: '',
   localisation: '',
   contact_personne: '',
   date_collaboration: '',
   nb_problemes: 0,
   nb_problemes_resolus: 0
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
    
    if (!formData.nom_prestataire.trim()) newErrors.nom_prestataire = 'Le nom est requis';
    if (!formData.specialite.trim()) newErrors.specialite = 'La spécialité est requise';
    if (!formData.localisation.trim()) newErrors.localisation = 'La localisation est requise';
    if (!formData.contact_personne.trim()) newErrors.contact_personne = 'Le contact est requis';
    if (!formData.date_collaboration) newErrors.date_collaboration = 'La date de début est requise';
    if (formData.nb_problemes_resolus > formData.nb_problemes) {
      newErrors.nb_problemes_resolus = 'Ne peut pas dépasser le nombre total de problèmes';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

 const handleSubmit = async () => {
  try {
    const response = await axios.post('http://127.0.0.1:8000/api/prestataire/new/', {
     nom_prestataire: formData.nom_prestataire,
  specialite: formData.specialite,
  localisation: formData.localisation,
  contact_personne: formData.contact_personne,
  date_collaboration: formData.date_collaboration,
  nb_problemes: formData.nb_problemes,
  nb_problemes_resolus: formData.nb_problemes_resolus
    }, {
      headers: {
        'Content-Type': 'application/json'
      }
    });

    console.log('Prestataire ajouté :', response.data);
  } catch (error) {
    console.error('Erreur:', error);
  }
};


  const handleClose = () => {
    setFormData({
     nom_prestataire: '',
        specialite: '',
        localisation: '',
        contact_personne: '',
        date_collaboration: '',
        nb_problemes: 0,
        nb_problemes_resolus: 0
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
                name="nom_prestataire"
                value={formData.nom_prestataire}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC8C34] ${
                  errors.nom_prestataire ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Ex: Entreprise Nationale de Forage"
              />
              {errors.nom_prestataire && <p className="text-red-500 text-sm mt-1">{errors.nom_prestataire}</p>}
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
                name="localisation"
                value={formData.localisation}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC8C34] ${
                  errors.localisation ? 'border-red-500' : 'border-gray-300'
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
              {errors.localisation && <p className="text-red-500 text-sm mt-1">{errors.localisation}</p>}
            </div>

            {/* Contact */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Personne de contact *
              </label>
              <input
                type="text"
                name="contact_personne"
                value={formData.contact_personne}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC8C34] ${
                  errors.contact_personne ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Ex: Ahmed Benali"
              />
              {errors.contact_personne && <p className="text-red-500 text-sm mt-1">{errors.contact_personne}</p>}
            </div>

            {/* Date de début */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date de début de collaboration *
              </label>
              <input
                type="date"
                name="date_collaboration"
                value={formData.date_collaboration}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC8C34] ${
                  errors.date_collaboration ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.date_collaboration && <p className="text-red-500 text-sm mt-1">{errors.date_collaboration}</p>}
            </div>

            {/* Nombre de problèmes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nombre de problèmes total
              </label>
              <input
                type="number"
                name="nb_problemes"
                value={formData.nb_problemes}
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
                name="nb_problemes_resolus"
                value={formData.nb_problemes_resolus}
                onChange={handleChange}
                min="0"
                max={formData.nb_problemes}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC8C34] ${
                  errors.nb_problemes_resolus ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.nb_problemes_resolus && <p className="text-red-500 text-sm mt-1">{errors.nb_problemes_resolus}</p>}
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