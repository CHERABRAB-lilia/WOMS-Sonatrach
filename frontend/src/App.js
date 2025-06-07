import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LoginPage from "./Pages/login"; // Assuming it's inside src
import Projet from "./Pages/Projet";
import Dashboard from "./Pages/Dashboard";
import Connexion from "./Pages/Connexion";
import Projets_1 from "./Pages/Projets_1";
import Projets_2 from "./Pages/Projets_2";
import Rapports from "./Pages/Rapports";
import PrevisionPage from "./Pages/Prevision";
import SideBar from "./Componenets/SideBar";
import NavBar from "./Componenets/NavBar";
import User from "./Pages/Users";
import Profile from "./Pages/Profile"; // Importez le composant Profile
import DashboardDetails from './Componenets/DashboardDetails';
import DashboardDetailsPage from './Pages/DashboardDetails';
import NotificationsPage from './Pages/Notifications';
import Prestataire from "./Pages/Prestataire";




function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Connexion />} />
        <Route path="/adduser" element={<User />} />
        <Route path="/projet_1" element={<Projets_1 />} />
          <Route path="/projet_1" element={<Projets_1 />} />

        <Route path="/projet_2" element={<Projets_2 />} />
        <Route path="/rapport/:nomProjet" element={<Rapports />} />
        <Route path="/prevision/:projetId" element={<PrevisionPage />} />
        <Route path="/SideBar" element={<SideBar />} />
        <Route path="/dashboard/:id" element={<DashboardDetailsPage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/prestataires" element={<Prestataire />} />

        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/profile" element={<Profile />} /> {/* Ajout de la route pour Profile */}
      </Routes>
    </Router>
  );
}

export default App;