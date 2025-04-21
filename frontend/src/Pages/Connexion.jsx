import React from 'react';
import Login from '../Componenets/Login';
import LoginImage from '../Images/Login_Image.svg';
import logo from "../Images/Sonatrach_Logo.svg";

const Connexion = () => {
  const handleLogin = (credentials) => {
    console.log('Login attempt with:', credentials);
    // Ajoutez ici votre logique d'authentification
  };

  return (
    <div className="relative h-screen w-full">
      {/* Image de fond qui prend tout l'écran */}
      <img
        src={LoginImage}
        alt="Installation industrielle"
        className="h-full w-full object-cover absolute inset-0"
      />
      
      {/* Overlay gradient pour améliorer la lisibilité du formulaire */}
      <div className="absolute inset-0 bg-gradient-to-l from-black/40 to-transparent"></div>
      
      {/* Logo positionné en haut à droite de la page */}
      <div className="absolute top-6 right-6 z-10">
        <img
          src={logo}
          alt="Sonatrach Logo"
          className="h-20"
        />
      </div>
      
      {/* Conteneur pour le composant Login, positionné à droite */}
      <div className="absolute inset-0 flex items-center justify-end">
        <div className="h-full w-1/2 bg-white bg-opacity-70 flex items-center justify-center">
          <div className="w-full max-w-md px-8">
            <Login onLogin={handleLogin} logoHidden={true} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Connexion;