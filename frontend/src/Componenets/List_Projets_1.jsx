import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import plusIcon from '../Images/Plus.svg';
import searchIcon from '../Images/Search.svg';
import PopUp1Projet from '../Componenets/Pop_Up_1_Projet';

const projets = [
  { nom: 'Projet Sahara', lieu: 'Hassi Messaoud', puit: 'PM-101', dateDebut: '2024-05-01', status: 'en cours' },
  { nom: 'Projet Nord', lieu: 'Oran', puit: 'ON-202', dateDebut: '2024-04-10', status: 'termine' },
  { nom: 'Projet Sud', lieu: 'Illizi', puit: 'IL-330', dateDebut: '2024-02-20', status: 'suspendu' },
];

export default function ListProjets1() {
  const [showPopup, setShowPopup] = useState(false);
  const navigate = useNavigate();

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

  const handleProjetClick = (projet) => {
    navigate(`/rapport/${projet.nom}`, { state: projet });
  };

  return (
    <div className="p-6 bg-white max-w-6xl mx-auto relative">
      {showPopup && <PopUp1Projet onClose={() => setShowPopup(false)} />}

      <div className="mb-4">
        <h1 className="text-2xl font-bold text-gray-800">Projets</h1>
        <p className="text-gray-600 mt-1">Voici la liste de vos projets.</p>
      </div>

      <div className="flex justify-end items-center gap-4 mb-6">
        <div className="relative w-full max-w-xl">
          <input
            type="text"
            placeholder="Rechercher un projet..."
            className="px-4 py-2 pr-10 w-full rounded-md bg-transparent border border-gray-300 focus:outline-none focus:ring-1 focus:ring-orange-400"
          />
          <img
            src={searchIcon}
            alt="Recherche"
            className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5"
          />
        </div>
        <button
          onClick={() => setShowPopup(true)}
          className="flex items-center gap-2 bg-[#EC8C34] w-1/5 text-white px-4 py-2 rounded-md hover:bg-orange-600"
        >
          <img src={plusIcon} alt="Créer" className="h-4 w-4" />
          <span>Créer projet</span>
        </button>
      </div>

      <div className="grid grid-cols-5 bg-[#F9F9F9] text-gray-700 font-semibold px-2 py-3 rounded-t-md">
        <div className="px-14">Nom projet</div>
        <div className="px-14">Lieu</div>
        <div className="px-14">Puit</div>
        <div className="px-14">Date Début</div>
        <div className="px-14">Status</div>
      </div>

      {projets.map((projet, index) => {
        const { color, text, bgColor } = getStatusStyle(projet.status);

        return (
          <div
            key={index}
            className="grid grid-cols-5 bg-white py-3 shadow-sm border-b border-gray-100 cursor-pointer hover:bg-gray-50"
            onClick={() => handleProjetClick(projet)}
          >
            <div className="px-14">{projet.nom}</div>
            <div className="px-14">{projet.lieu}</div>
            <div className="px-14">{projet.puit}</div>
            <div className="px-14">{projet.dateDebut}</div>
            <div className="px-10 flex items-center justify-center h-full">
              <div className="flex items-center justify-center w-32 py-1 rounded-xl" style={{ backgroundColor: bgColor }}>
                <div className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: color }} />
                <span className="text-sm font-medium" style={{ color: color }}>{text}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
