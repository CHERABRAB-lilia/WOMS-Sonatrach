import { useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import axios from 'axios';

function PrevisionPage() {
  const { projetId } = useParams();
  const [columns, setColumns] = useState([]);
  const [rows, setRows] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchPrevision = async () => {
      setIsLoading(true);
      try {
        // Configuration spéciale d'axios pour gérer les NaN dans la réponse JSON
        const response = await axios.get(
          `http://127.0.0.1:8000/api/prevision/${projetId}/?data=true`,
          {
            transformResponse: [
              function(data) {
                if (typeof data === 'string') {
                  // Remplacer les NaN par null dans la chaîne JSON avant le parsing
                  const cleanedData = data.replace(/:\s*NaN/g, ': null');
                  try {
                    return JSON.parse(cleanedData);
                  } catch (e) {
                    console.error('Erreur de parsing JSON:', e);
                    console.log('Données tentées de parser:', cleanedData);
                    // Si le parsing échoue, retourner les données brutes
                    return data;
                  }
                }
                return data;
              }
            ]
          }
        );
        
        console.log('Données API reçues:', response.data);
        
        const data = response.data;
        
        if (data && data.excel_data && Array.isArray(data.excel_data) && 
            data.columns && Array.isArray(data.columns)) {
          setColumns(data.columns);
          setRows(data.excel_data);
          console.log('ROWS:', data.excel_data);
        } else {
          console.error('Format de données incorrect:', data);
          alert('Aucune donnée Excel disponible pour ce projet ou format incorrect.');
        }
      } catch (err) {
        console.error('Erreur de requête:', err);
        alert(`Erreur : ${err.response?.data?.error || err.message}`);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchPrevision();
  }, [projetId]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 font-sans">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Prévision du projet {projetId}</h2>
      
      <a 
        href={`http://127.0.0.1:8000/api/prevision/${projetId}/?download=true`} 
        target="_blank" 
        rel="noopener noreferrer"
        className="inline-block mb-6"
      >
        <button className="flex items-center gap-2  bg-[#EC8C34]   hover:bg-orange-600 text-white py-2 px-4 rounded shadow transition duration-300">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path>
          </svg>
          Télécharger Excel
        </button>
      </a>
      
      {isLoading ? (
        <div className="flex flex-col items-center py-10">
          <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-600">Chargement en cours...</p>
        </div>
      ) : Array.isArray(rows) && rows.length > 0 ? (
        <div className="overflow-x-auto shadow-md rounded-lg">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-100">
              <tr>
                {columns.map((col) => (
                  <th 
                    key={col} 
                    className="px-4 py-3 text-left text-sm font-medium text-gray-700 uppercase tracking-wider border-b"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {rows.map((row, index) => (
                <tr 
                  key={index} 
                  className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}
                >
                  {columns.map((col) => {
                    // Accéder directement à la valeur
                    let value = row[col];
                    // Vérification des valeurs null, undefined et NaN
                    if (value === null || value === undefined || (typeof value === 'number' && isNaN(value))) {
                      value = '';
                    }
                    return (
                      <td key={col} className="px-4 py-3 text-sm text-gray-700 border-b">
                        {value}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-gray-600 py-4">Aucune donnée disponible.</p>
      )}
    </div>
  );
}

export default PrevisionPage;