import React from 'react';
import searchIcon from '../Images/Search.svg'; // Importation de l'icône de recherche

const projets = [
  { nom: 'Projet Sahara', lieu: 'Hassi Messaoud', puit: 'PM-101', dateDebut: '2024-05-01', status: 'en cours' },
  { nom: 'Projet Nord', lieu: 'Oran', puit: 'ON-202', dateDebut: '2024-04-10', status: 'termine' },
  { nom: 'Projet Sud', lieu: 'Illizi', puit: 'IL-330', dateDebut: '2024-02-20', status: 'suspendu' },
];

export default function ListProjets() {
  // Fonction pour définir la couleur et le texte du statut
  const getStatusStyle = (status) => {
    switch (status) {
      case 'en cours':
        return { color: '#0867C6', text: 'En cours', bgColor: '#EDF5FE' };
      case 'termine':
        return { color: '#009819', text: 'Terminé', bgColor: '#EDFEF0' };
      case 'suspendu':
        return { color: '#C60808', text: 'Suspendu', bgColor: '#FEEDED' };
      default:
        return { color: 'gray', text: 'Indéfini', bgColor: 'bg-gray-100' };
    }
  };

  return (
    <div className="p-6 bg-white max-w-6xl mx-auto">
      {/* Titre + description */}
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-gray-800">Projets</h1>
        <p className="text-gray-600 mt-1">Voici la liste de vos projets.</p>
      </div>

      {/* Barre de recherche */}
      <div className="flex justify-end items-center gap-4 mb-6">
        <div className="relative w-full max-w-xl"> {/* Largeur ajustée pour la barre de recherche */}
          {/* Champ de recherche avec icône à droite */}
          <input
            type="text"
            placeholder="Rechercher un projet..."
            className="px-4 py-2 pr-10 w-full rounded-md bg-transparent border border-gray-300 focus:outline-none focus:ring-1 focus:ring-orange-400"
          />
          {/* Icône de recherche à droite */}
          <img 
            src={searchIcon} 
            alt="Recherche" 
            className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5"
          />
        </div>
      </div>

      {/* Header des colonnes avec une colonne pour le statut */}
      <div className="grid grid-cols-5 bg-[#F9F9F9] text-gray-700 font-semibold px-2 py-3 rounded-t-md">
        <div className="px-14">Nom projet</div>
        <div className="px-14">Lieu</div>
        <div className="px-14">Puit</div>
        <div className="px-14">Date Début</div>
        <div className="px-14">Status</div> {/* Nouvelle colonne "Status" */}
      </div>

      {/* Liste des projets avec statut */}
      {projets.map((projet, index) => {
        const { color, text, bgColor } = getStatusStyle(projet.status); // Récupérer les infos du statut

        return (
          <div
            key={index}
            className="grid grid-cols-5 bg-white py-3 shadow-sm border-b border-gray-100"
          >
            <div className="px-14">{projet.nom}</div>
            <div className="px-14">{projet.lieu}</div>
            <div className="px-14">{projet.puit}</div>
            <div className="px-14">{projet.dateDebut}</div>

            {/* Affichage du statut avec un rectangle coloré */}
            <div className="px-10 flex items-center justify-center h-full"> {/* Ajout de h-full pour aligner la hauteur avec celle du titre */}
              <div
                className="flex items-center justify-center w-32 py-1 rounded-xl" // Largeur fixe pour tous les statuts
                style={{ backgroundColor: bgColor }}
              >
                <div
                  className="w-2 h-2 rounded-full mr-2" // Cercle plus petit
                  style={{ backgroundColor: color }} // Couleur du cercle
                />
                <span className="text-sm font-medium" style={{ color: color }}>{text}</span> {/* Texte plus fin et coloré */}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
