import React from 'react';
import NavBar from '../Componenets/NavBar'; // Assure-toi que le chemin est correct
import ListeRapports from '../Componenets/List_Rapport'; // Assure-toi que le chemin est correct


export default function Projets() {
  return (
    <div className="min-h-screen bg-gray-">
      {/* NavBar en haut */}
      <NavBar />
      < ListeRapports/>


    </div>
  );
}
