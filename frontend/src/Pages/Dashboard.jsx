import React from "react";
import NavBar from "../Componenets/NavBar";
import SideBar from "../Componenets/SideBar";
import DashboardCards from "../Componenets/Dashbord_cards";

const Dashboard = () => {
  return (
    <div className="flex h-screen">
      {/* Sidebar à gauche */}
      <SideBar />
      <div className="flex-1 flex flex-col">
        <NavBar />
        {/* Contenu de la page */}
        <div className="p-6 bg-white h-full overflow-auto">
          <DashboardCards/>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
