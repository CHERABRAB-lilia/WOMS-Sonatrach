import React, { useState } from 'react';

export default function Profile() {
  const [userData, setUserData] = useState({
    firstName: 'Jean',
    lastName: 'Dupont',
    email: 'jean.dupont@example.com',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  
  const [message, setMessage] = useState('');
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setUserData({ ...userData, [name]: value });
  };
  
  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Vérifier si les mots de passe correspondent
    if (userData.newPassword && userData.newPassword !== userData.confirmPassword) {
      setMessage('Les mots de passe ne correspondent pas');
      return;
    }
    
    // Simuler une mise à jour réussie
    setMessage('Profil mis à jour avec succès');
    
    // Réinitialiser les champs de mot de passe
    if (userData.currentPassword) {
      setUserData({
        ...userData,
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    }
    
    setTimeout(() => setMessage(''), 3000);
  };
  
  return (
    <div className="p-6 bg-white max-w-6xl mx-auto relative">
      <h1 className="text-xl font-semibold mb-6">Profil Utilisateur</h1>
      
      {message && (
        <div className={`p-3 mb-4 rounded ${message.includes('ne correspondent pas') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
          {message}
        </div>
      )}
      
      <div className=" bg-white rounded-lg shadow-sm border border-gray-100">
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Prénom</label>
              <input
                type="text"
                name="firstName"
                value={userData.firstName}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-200 rounded-md"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Nom</label>
              <input
                type="text"
                name="lastName"
                value={userData.lastName}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-200 rounded-md"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Email</label>
            <input
              type="email"
              name="email"
              value={userData.email}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-200 rounded-md"
            />
          </div>
          
          <div className="border-t border-gray-100 pt-4">
            <h2 className="text-md font-medium mb-4">Modifier le mot de passe</h2>
            
            <div className="space-y-3">
              
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Nouveau mot de passe</label>
                <input
                  type="password"
                  name="newPassword"
                  value={userData.newPassword}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-200 rounded-md"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Confirmer le mot de passe</label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={userData.confirmPassword}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-200 rounded-md"
                />
              </div>
            </div>
          </div>
          
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 bg-[#EC8C34] text-white rounded-md hover:bg-blue-600"
            >
              Enregistrer les modifications
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}