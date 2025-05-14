import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";


const Profile = () => {
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");
  
  // États pour les informations utilisateur
  const [userData, setUserData] = useState({
    id: "",
    firstName: "",
    lastName: "",
    email: "",
    username: "",
    role: "",
    profileImage: null
  });
  
  // Ini
  // tialiser currentUser après userData
  const [currentUser, setCurrentUser] = useState(null);
  
  // États pour la modification du mot de passe
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });
  
  // États pour la validation
  const [passwordErrors, setPasswordErrors] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
    general: ""
  });

  // Récupérer les données de l'utilisateur connecté
  useEffect(() => {
    // Get user data from localStorage
    const userDataFromStorage = {
      id: localStorage.getItem("userId"),
      name: localStorage.getItem("userName"),
      role: localStorage.getItem("userRole"),
      email: localStorage.getItem("userEmail"),
    };
    
    // Mettre à jour currentUser avec les données du localStorage
    setCurrentUser(userDataFromStorage);
    
    const fetchUserData = async () => {
      try {
        setLoading(true);
        // Récupérer l'ID utilisateur du localStorage
        const userId = localStorage.getItem("userId");
        
        if (!userId) {
          throw new Error("Utilisateur non connecté");
        }
        
        // Utiliser l'endpoint correct pour récupérer les données utilisateur
        const response = await fetch(`http://localhost:8000/api/users/${userId}/`);
        
        if (!response.ok) {
          throw new Error(`Erreur HTTP: ${response.status}`);
        }
        
        const data = await response.json();
        setUserData({
          id: data.id,
          firstName: data.first_name || data.prenom || "",
          lastName: data.last_name || data.nom || "",
          email: data.email || "",
          username: data.username || data.email?.split('@')[0] || "",
          role: data.role || localStorage.getItem("userRole") || "",
          profileImage: data.profile_image || null
        });
        
        setLoading(false);
      } catch (err) {
        console.error("Erreur lors de la récupération des données utilisateur:", err);
        setError(err.message);
        setLoading(false);
      }
    };
    
    fetchUserData();
  }, []);
  
  // Gérer le changement des champs du mot de passe
  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData({
      ...passwordData,
      [name]: value
    });
    
    // Réinitialiser les messages d'erreur spécifiques
    setPasswordErrors({
      ...passwordErrors,
      [name]: "",
      general: ""
    });
  };
  
  // Valider les champs de mot de passe
  const validatePasswordFields = () => {
    const errors = {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
      general: ""
    };
    let isValid = true;
    
    // Vérifier mot de passe actuel
    if (!passwordData.currentPassword) {
      errors.currentPassword = "Le mot de passe actuel est requis";
      isValid = false;
    }
    
    // Vérifier nouveau mot de passe
    if (!passwordData.newPassword) {
      errors.newPassword = "Le nouveau mot de passe est requis";
      isValid = false;
    } else if (passwordData.newPassword.length < 6) {  // Modifié de 8 à 6 caractères
      errors.newPassword = "Le mot de passe doit contenir au moins 6 caractères";
      isValid = false;
    }
    
    // Vérifier confirmation du mot de passe
    if (!passwordData.confirmPassword) {
      errors.confirmPassword = "La confirmation du mot de passe est requise";
      isValid = false;
    } else if (passwordData.newPassword !== passwordData.confirmPassword) {
      errors.confirmPassword = "Les mots de passe ne correspondent pas";
      isValid = false;
    }
    
    setPasswordErrors(errors);
    return isValid;
  };
  
  // Gérer la sauvegarde du mot de passe
  const handleSavePassword = async (e) => {
    e.preventDefault();
    
    // Valider les champs
    if (!validatePasswordFields()) {
      return;
    }
    
    try {
      setSaving(true);
      
      // Utiliser l'endpoint change_password du backend
      const response = await fetch(`http://localhost:8000/api/change_password/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          user_id: userData.id,
          current_password: passwordData.currentPassword,
          new_password: passwordData.newPassword
        })
      });
      
      // Vérifier si la réponse est au format JSON
      const contentType = response.headers.get("content-type");
      if (contentType && contentType.indexOf("application/json") !== -1) {
        const responseData = await response.json();
        
        if (response.ok) {
          // Réinitialiser les champs du mot de passe
          setPasswordData({
            currentPassword: "",
            newPassword: "",
            confirmPassword: ""
          });
          
          setSuccessMessage("Mot de passe modifié avec succès");
          
          // Masquer le message après 3 secondes
          setTimeout(() => {
            setSuccessMessage("");
          }, 3000);
        } else {
          throw new Error(responseData.message || "Erreur lors de la modification du mot de passe");
        }
      } else {
        // La réponse n'est pas au format JSON
        const textResponse = await response.text();
        throw new Error("Le serveur a renvoyé une réponse non valide. Veuillez vérifier que le serveur backend est en cours d'exécution.");
      }
      
    } catch (err) {
      console.error("Erreur lors de la modification du mot de passe:", err);
      setPasswordErrors({
        ...passwordErrors,
        general: err.message || "Une erreur est survenue lors de la modification du mot de passe"
      });
    } finally {
      setSaving(false);
    }
  };
  
  // Obtenir l'initiale du nom pour l'avatar par défaut
  const getInitials = () => {
    if (userData.firstName && userData.lastName) {
      return `${userData.firstName.charAt(0)}${userData.lastName.charAt(0)}`.toUpperCase();
    }
    return userData.username ? userData.username.charAt(0).toUpperCase() : "U";
  };

  return (
    <div className="p-6 bg-white min-h-screen">
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-gray-800">Compte utilisateur</h1>
        <p className="text-gray-600">Gérez vos informations personnelles et votre mot de passe</p>
      </div>
      
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#EC8C34]"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Carte d'informations utilisateur */}
          <div className="col-span-1 bg-white rounded-lg shadow-md p-6 border border-gray-200">
            <div className="flex flex-col items-center mb-6">
              {userData.profileImage ? (
                <img 
                  src={userData.profileImage} 
                  alt="Profile" 
                  className="w-24 h-24 rounded-full object-cover border-2 border-[#EC8C34]"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-[#EC8C34] flex items-center justify-center text-white text-2xl font-bold">
                  {getInitials()}
                </div>
              )}
              <h2 className="mt-4 text-xl font-semibold text-gray-800">
                {userData.firstName} {userData.lastName}
              </h2>
              <span className="px-3 py-1 mt-2 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                {userData.role}
              </span>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-600">Nom d'utilisateur</label>
                <p className="mt-1 text-gray-800">{userData.username}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-600">Email</label>
                <p className="mt-1 text-gray-800">{userData.email}</p>
              </div>
              
       
            </div>
          </div>
          
          {/* Formulaire de modification du mot de passe */}
          <div className="col-span-1 lg:col-span-2 bg-white rounded-lg shadow-md p-6 border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-800 mb-6">Modifier le mot de passe</h2>
            
            {successMessage && (
              <div className="mb-6 bg-green-100 border-l-4 border-green-500 text-green-700 p-4" role="alert">
                <p>{successMessage}</p>
              </div>
            )}
            
            {passwordErrors.general && (
              <div className="mb-6 bg-red-100 border-l-4 border-red-500 text-red-700 p-4" role="alert">
                <p>{passwordErrors.general}</p>
              </div>
            )}
            
            <form onSubmit={handleSavePassword}>
              <div className="space-y-6">
                <div>
                  <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-700">
                    Mot de passe actuel
                  </label>
                  <input
                    type="password"
                    id="currentPassword"
                    name="currentPassword"
                    value={passwordData.currentPassword}
                    onChange={handlePasswordChange}
                    className={`mt-1 block w-full rounded-md border ${
                      passwordErrors.currentPassword ? 'border-red-300' : 'border-gray-300'
                    } shadow-sm px-3 py-2 focus:outline-none focus:ring-[#EC8C34] focus:border-[#EC8C34]`}
                  />
                  {passwordErrors.currentPassword && (
                    <p className="mt-1 text-sm text-red-600">{passwordErrors.currentPassword}</p>
                  )}
                </div>
                
                <div>
                  <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700">
                    Nouveau mot de passe
                  </label>
                  <input
                    type="password"
                    id="newPassword"
                    name="newPassword"
                    value={passwordData.newPassword}
                    onChange={handlePasswordChange}
                    className={`mt-1 block w-full rounded-md border ${
                      passwordErrors.newPassword ? 'border-red-300' : 'border-gray-300'
                    } shadow-sm px-3 py-2 focus:outline-none focus:ring-[#EC8C34] focus:border-[#EC8C34]`}
                  />
                  {passwordErrors.newPassword && (
                    <p className="mt-1 text-sm text-red-600">{passwordErrors.newPassword}</p>
                  )}
                </div>
                
                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                    Confirmer le nouveau mot de passe
                  </label>
                  <input
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    value={passwordData.confirmPassword}
                    onChange={handlePasswordChange}
                    className={`mt-1 block w-full rounded-md border ${
                      passwordErrors.confirmPassword ? 'border-red-300' : 'border-gray-300'
                    } shadow-sm px-3 py-2 focus:outline-none focus:ring-[#EC8C34] focus:border-[#EC8C34]`}
                  />
                  {passwordErrors.confirmPassword && (
                    <p className="mt-1 text-sm text-red-600">{passwordErrors.confirmPassword}</p>
                  )}
                </div>
                
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-4 py-2 bg-[#EC8C34] hover:bg-[#d07a2a] text-white font-medium rounded-md transition-colors flex items-center justify-center"
                  >
                    {saving ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Sauvegarde en cours...
                      </>
                    ) : (
                      "Sauvegarder"
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;