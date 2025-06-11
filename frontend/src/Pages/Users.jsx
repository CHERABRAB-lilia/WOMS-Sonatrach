import React from 'react';
import NavBar from '../Componenets/NavBar'; // Assure-toi que le chemin est correct
import SideBar from '../Componenets/SideBar';    // adapte le chemin si nécessaire
import ListUsers from '../Componenets/List_Users';    // adapte le chemin si nécessaire


const Utilisateurs = () => {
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
            <ListUsers/>
        </div>
      </div>
    </div>
  );
};

export default Utilisateurs;
