import React from 'react';
import NavBar from '../Componenets/NavBar';
import SideBar from '../Componenets/SideBar';
import ProfileComponent from '../Componenets/Profile';

const Profile = () => {
  return (
    <div className="flex h-screen">
      {/* Sidebar à gauche */}
      <SideBar />
      
      {/* Contenu principal à droite */}
      <div className="flex-1 flex flex-col">
        {/* Navbar en haut */}
        <NavBar />
        
        {/* Contenu de la page */}
        <div className=" p-6 bg-white h-full overflow-auto">
          <ProfileComponent />
        </div>
      </div>
    </div>
  );
};

export default Profile;