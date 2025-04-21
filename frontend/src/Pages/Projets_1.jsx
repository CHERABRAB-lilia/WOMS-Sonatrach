import React from 'react';
import NavBar from '../Componenets/NavBar'; // Assure-toi que le chemin est correct
import ListeProjets from '../Componenets/List_Projets_1'; // Assure-toi que le chemin est correct


export default function Projets() {
  return (
    <div className="min-h-screen bg-gray-">
      {/* NavBar en haut */}
      <NavBar />
      < ListeProjets/>


    </div>
  );
}
