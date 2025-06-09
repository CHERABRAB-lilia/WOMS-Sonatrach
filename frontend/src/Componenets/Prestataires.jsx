import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import AjouterPrestataire   from  "./AjouterPrestataire"

const PrestataireDashboard = () => {
  const [prestataires, setPrestataires] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showChart, setShowChart] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  // Fetch prestataires data
  useEffect(() => {
    const fetchPrestataires = async () => {
      try {
        setLoading(true);
        // Remplacez l'URL par votre endpoint API réel
        const response = await fetch("http://localhost:8000/api/prestataires/");
        
        if (!response.ok) {
          throw new Error(`Erreur HTTP: ${response.status}`);
        }
        
        const data = await response.json();
        setPrestataires(data);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
        
        // Données de test en cas d'erreur de chargement
        setPrestataires([
          {
            id: 1,
            nom: "Entreprise Nationale de Forage",
            dateDebut: "2020-01-15",
            nbProblemes: 12,
            nbProblemesResolus: 8,
            location: "Hassi Messaoud",
            contact: "Abdelkader Benali",
            specialite: "Forage et Maintenance"
          },
          {
            id: 2,
            nom: "Algerian Petroleum Services",
            dateDebut: "2019-06-20",
            nbProblemes: 8,
            nbProblemesResolus: 6,
            location: "Oran",
            contact: "Fatima Cherif",
            specialite: "Services Pétroliers"
          },
          {
            id: 3,
            nom: "Saidal Construction",
            dateDebut: "2021-03-10",
            nbProblemes: 25,
            nbProblemesResolus: 15,
            location: "Alger",
            contact: "Mohamed Slimani",
            specialite: "Construction Industrielle"
          },
          {
            id: 4,
            nom: "Teknika Engineering",
            dateDebut: "2018-11-05",
            nbProblemes: 5,
            nbProblemesResolus: 5,
            location: "Skikda",
            contact: "Amina Boudjemaa",
            specialite: "Ingénierie"
          },
          {
            id: 5,
            nom: "Naftal Services",
            dateDebut: "2022-02-28",
            nbProblemes: 15,
            nbProblemesResolus: 10,
            location: "Constantine",
            contact: "Youcef Khelifi",
            specialite: "Transport et Logistique"
          },
          {
            id: 6,
            nom: "Sonacome Industrial",
            dateDebut: "2020-09-12",
            nbProblemes: 3,
            nbProblemesResolus: 2,
            location: "Tlemcen",
            contact: "Zohra Messaadi",
            specialite: "Équipements Industriels"
          }
        ]);
      }
    };

    fetchPrestataires();
  }, []);

  // Fonction pour formater la date en français
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('fr-FR', options);
  };

  // Fonction pour ajouter un nouveau prestataire
  const handleAddPrestataire = (newPrestataire) => {
    setPrestataires(prev => [...prev, newPrestataire]);
    setShowAddModal(false);
    
    // Ici vous pouvez aussi faire un appel API pour sauvegarder en base
    // try {
    //   const response = await fetch("http://localhost:8000/api/prestataires/", {
    //     method: "POST",
    //     headers: { "Content-Type": "application/json" },
    //     body: JSON.stringify(newPrestataire)
    //   });
    // } catch (error) {
    //   console.error("Erreur lors de l'ajout:", error);
    // }
  };

  // Obtenir le style du badge de problèmes
  const getProblemeStyle = (nbProblemes) => {
    if (nbProblemes === 0) {
      return "bg-green-100 text-green-800";
    } else if (nbProblemes <= 5) {
      return "bg-yellow-100 text-yellow-800";
    } else if (nbProblemes <= 15) {
      return "bg-orange-100 text-orange-800";
    } else {
      return "bg-red-100 text-red-800";
    }
  };

  // Préparer les données pour le graphique avec deux colonnes
  const getChartData = () => {
    return prestataires
      .sort((a, b) => b.nbProblemes - a.nbProblemes)
      .map(prestataire => ({
        nom: prestataire.nom.length > 20 
          ? prestataire.nom.substring(0, 20) + '...' 
          : prestataire.nom,
        "Problèmes Total": prestataire.nbProblemes,
        "Problèmes Résolus": prestataire.nbProblemesResolus ,
        "Problèmes En Cours": (prestataire.nbProblemes - (prestataire.nbProblemesResolus ))
      }));
  };

  // Calculer les statistiques
  const totalProblemes = prestataires.reduce((sum, p) => sum + p.nbProblemes, 0);
  const totalProblemesResolus = prestataires.reduce((sum, p) => sum + (p.nbProblemesResolus || 0), 0);
  const moyenneProblemes = prestataires.length > 0 ? (totalProblemes / prestataires.length).toFixed(1) : 0;
  const tauxResolution = totalProblemes > 0 ? ((totalProblemesResolus / totalProblemes) * 100).toFixed(1) : 0;

  return (
    <div className="p-6 bg-white min-h-screen">
      <div className="mb-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Dashboard Prestataires</h1>
            <p className="text-gray-600">Gestion des partenaires Sonatrach</p>
          </div>
          <div className="flex space-x-3">
            <button
              onClick={() => setShowChart(!showChart)}
              className="px-4 py-2 bg-[#EC8C34] hover:bg-[#d07a2a] text-white font-medium rounded-md transition-colors flex items-center"
            >
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                className="h-5 w-5 mr-2" 
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              {showChart ? 'Masquer Graphique' : 'Voir Graphique'}
            </button>
            <button
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2 bg-[#EC8C34] hover:bg-[#d07a2a]  text-white font-medium rounded-md transition-colors flex items-center"
            >
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                className="h-5 w-5 mr-2" 
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Ajouter Prestataire
            </button>
          </div>
        </div>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-[#EC8C34] hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-semibold text-gray-800">Total Prestataires</h3>
              <p className="text-3xl font-bold text-[#EC8C34] mt-2">{prestataires.length}</p>
              <p className="text-sm text-gray-600 mt-1">Partenaires actifs</p>
            </div>
            <div className="bg-[#EC8C34] bg-opacity-10 p-3 rounded-full">
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                className="h-8 w-8 text-[#EC8C34]" 
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-red-500 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-semibold text-gray-800">Total Problèmes</h3>
              <p className="text-3xl font-bold text-red-600 mt-2">{totalProblemes}</p>
              <p className="text-sm text-gray-600 mt-1">Incidents signalés</p>
            </div>
            <div className="bg-red-100 p-3 rounded-full">
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                className="h-8 w-8 text-red-600" 
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-green-500 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-semibold text-gray-800">Problèmes Résolus</h3>
              <p className="text-3xl font-bold text-green-600 mt-2">{totalProblemesResolus}</p>
              <p className="text-sm text-gray-600 mt-1">Incidents traités</p>
            </div>
            <div className="bg-green-100 p-3 rounded-full">
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                className="h-8 w-8 text-green-600" 
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-semibold text-gray-800">Taux de Résolution</h3>
              <p className="text-3xl font-bold text-blue-600 mt-2">{tauxResolution}%</p>
              <p className="text-sm text-gray-600 mt-1">Efficacité globale</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-full">
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                className="h-8 w-8 text-blue-600" 
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2-2V7a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 00-2 2h-2a2 2 0 00-2 2v6a2 2 0 01-2 2H9a2 2 0 01-2-2z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Graphique avec deux colonnes */}
      {showChart && (
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">Comparaison Problèmes Total vs Résolus par Prestataire</h3>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={getChartData()} margin={{ top: 20, right: 30, left: 20, bottom: 100 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="nom" 
                angle={-45}
                textAnchor="end"
                height={100}
                fontSize={12}
              />
              <YAxis />
              <Tooltip 
                formatter={(value, name) => [value, name]}
                labelFormatter={(label) => `Prestataire: ${label}`}
              />
              <Legend />
              <Bar 
                dataKey="Problèmes Total" 
                fill="#EC8C34"
                radius={[4, 4, 0, 0]}
                name="Problèmes Total"
              />
              <Bar 
                dataKey="Problèmes Résolus" 
                fill="#10B981"
                radius={[4, 4, 0, 0]}
                name="Problèmes Résolus"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {loading && <p className="text-center py-4">Chargement des prestataires...</p>}
      
      {error && (
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-4" role="alert">
          <p className="font-bold">Erreur</p>
          <p>Une erreur est survenue lors du chargement des prestataires. Données de test affichées.</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {prestataires.map((prestataire) => (
          <div 
            key={prestataire.id} 
            className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-200 hover:shadow-lg transition-shadow"
          >
            <div className="p-5">
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-xl font-semibold text-gray-800">{prestataire.nom}</h2>
                <div className="flex flex-col space-y-1">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getProblemeStyle(prestataire.nbProblemes)}`}>
                    {prestataire.nbProblemes} problème{prestataire.nbProblemes > 1 ? 's' : ''}
                  </span>
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    {prestataire.nbProblemesResolus || 0} résolu{(prestataire.nbProblemesResolus || 0) > 1 ? 's' : ''}
                  </span>
                </div>
              </div>
              
              <div className="mb-4">
                <div className="flex items-center mb-2">
                  <svg 
                    xmlns="http://www.w3.org/2000/svg" 
                    className="h-4 w-4 text-gray-500 mr-2" 
                    fill="none" 
                    viewBox="0 0 24 24" 
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 00-2 2H8a2 2 0 00-2-2V4m8 0h2a2 2 0 012 2v12a2 2 0 01-2 2h-2m-8 0H6a2 2 0 01-2-2V6a2 2 0 012-2h2" />
                  </svg>
                  <span className="text-sm text-gray-600">{prestataire.specialite}</span>
                </div>
                <div className="flex items-center mb-2">
                  <svg 
                    xmlns="http://www.w3.org/2000/svg" 
                    className="h-4 w-4 text-gray-500 mr-2" 
                    fill="none" 
                    viewBox="0 0 24 24" 
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span className="text-sm text-gray-600">{prestataire.location}</span>
                </div>
              </div>
              
              <div className="flex justify-between text-sm">
                <div>
                  <span className="text-gray-600 block">Contact</span>
                  <span className="font-medium">{prestataire.contact}</span>
                </div>
                <div className="text-right">
                  <span className="text-gray-600 block">Début collaboration</span>
                  <span className="font-medium">{formatDate(prestataire.dateDebut)}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {prestataires.length === 0 && !loading && (
        <div className="text-center py-10">
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            className="h-16 w-16 text-gray-400 mx-auto mb-4" 
            fill="none" 
            viewBox="0 0 24 24" 
            stroke="currentColor"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={1} 
              d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" 
            />
          </svg>
          <h3 className="text-lg font-medium text-gray-900">Aucun prestataire trouvé</h3>
          <p className="mt-1 text-gray-500">Aucun prestataire n'est disponible pour le moment.</p>
        </div>
      )}

      {/* Modal d'ajout de prestataire */}
      <AjouterPrestataire
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSubmit={handleAddPrestataire}
      />
    </div>
  );
};

export default PrestataireDashboard;