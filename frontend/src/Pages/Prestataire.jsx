import React from "react";
import NavBar from "../Componenets/NavBar"; 
import SideBar from "../Componenets/SideBar";
import Prestataires from "../Componenets/Prestataires";



export default function Projets() {
  return (
    <div className="flex h-screen bg-gray-">
      <SideBar />
      <div className="flex-1 flex flex-col">
        {/* NavBar en haut */}
        <NavBar />
        <div className="p-6 bg-white h-full overflow-auto">
          < Prestataires />
        </div>
      </div>
    </div>
  );
}
