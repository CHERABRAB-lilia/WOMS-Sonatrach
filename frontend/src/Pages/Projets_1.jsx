import React from "react";
import NavBar from "../Componenets/NavBar"; // Assure-toi que le chemin est correct
import ListeProjets from "../Componenets/List_Projets_1"; // Assure-toi que le chemin est correct
import SideBar from "../Componenets/SideBar";

export default function Projets() {
  return (
    <div className="flex h-screen bg-gray-">
      <SideBar />
      <div className="flex-1 flex flex-col">
        {/* NavBar en haut */}
        <NavBar />
        <div className="p-6 bg-white h-full overflow-auto">
          <ListeProjets />
        </div>
      </div>
    </div>
  );
}
