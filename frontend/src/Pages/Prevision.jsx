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
    <div>
      <h2>Prévision du projet {projetId}</h2>

      <a href={`http://127.0.0.1:8000/api/prevision/${projetId}/?download=true`} target="_blank" rel="noopener noreferrer">
        <button>Télécharger Excel</button>
      </a>

      {isLoading ? (
        <p>Chargement en cours...</p>
      ) : Array.isArray(rows) && rows.length > 0 ? (
        <table border="1">
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col}>{col}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={index}>
                {columns.map((col) => {
                  // Accéder directement à la valeur
                  let value = row[col];

                  // Vérification des valeurs null, undefined et NaN
                  if (value === null || value === undefined || (typeof value === 'number' && isNaN(value))) {
                    value = '';
                  }

                  return <td key={col}>{value}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p>Aucune donnée disponible.</p>
      )}
    </div>
  );
}

export default PrevisionPage;