import React from 'react';
import NavBar from '../Componenets/NavBar'; // Assure-toi que le chemin est correct
import ListeRapports from '../Componenets/List_Rapport'; // Assure-toi que le chemin est correct
import SideBar from '../Componenets/SideBar';    // adapte le chemin si nécessaire



export default function Projets() {
  return (
    <div className="flex h-screen">
    {/* Sidebar à gauche */}
    <SideBar />

    {/* Contenu principal à droite */}
    <div className="flex-1 flex flex-col">
      {/* Navbar en haut */}
      <NavBar />

      {/* Contenu de la page */}
      <div className="p-6 bg-white h-full overflow-auto">
          <ListeRapports/>
      </div>
    </div>
  </div>
  );
}
