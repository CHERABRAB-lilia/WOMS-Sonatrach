import { useState } from 'react';

export default function Phases() {
  // Données simulées du projet avec phases
  const [project] = useState({
    phases: [
      {
        number: 1,
        name: "26\"",
        actualCost: 100000,
        planCost: 90000,
        actualDuration: 10,
        planDuration: 12,
        delayStatus: "normal" // normal, warning, exceeded
      },
      {
        number: 2,
        name: "16\"",
        actualCost: 200000,
        planCost: 200000,
        actualDuration: 20,
        planDuration: 20,
        delayStatus: "normal"
      },
      {
        number: 3,
        name: "12\"1/4",
        actualCost: 150000,
        planCost: 100000,
        actualDuration: 15,
        planDuration: 10,
        delayStatus: "warning"
      },
      {
        number: 4,
        name: "8\"1/2",
        actualCost: 140000,
        planCost: 100000,
        actualDuration: 25,
        planDuration: 20,
        delayStatus: "exceeded"
      }
    ]
  });

  // Fonction pour obtenir la couleur de la phase
  const getPhaseColor = (number) => {
    const colors = ["#d1e7dd", "#f8d7da", "#d1ecf1", "#fff3cd"];
    return colors[(number - 1) % colors.length];
  };

  // Fonction pour déterminer la position et la couleur de l'indicateur de progression
  const getProgressIndicator = (actual, planned, type) => {
    // Calculer le ratio
    const ratio = actual / planned;
    
    // Déterminer la position (0-100)
    let position = Math.min(Math.max(ratio * 50, 0), 100);
    
    // Déterminer la couleur
    let color;
    if (ratio < 0.95) {
      color = "#28a745"; // Vert (sous le budget/temps)
      position = 25; // Position à gauche
    } else if (ratio <= 1.05) {
      color = "#ffc107"; // Jaune/Orange (proche du budget/temps)
      position = 50; // Position au centre
    } else {
      color = "#dc3545"; // Rouge (dépassement)
      position = 75; // Position à droite
    }
    
    return { position, color };
  };

  return (
    <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6 hover:shadow-lg transition-shadow duration-300">
      <h3 className="text-lg font-semibold text-gray-800 mb-6 flex items-center">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-orange-500" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
        </svg>
        Évolution des phases (Coût et Délai)
      </h3>
      
      {/* En-têtes des colonnes */}
      <div className="grid grid-cols-4 gap-2 mb-2 px-2">
        <div className="col-span-1 text-xs font-medium text-gray-500">Phases</div>
        <div className="col-span-1 text-xs font-medium text-gray-500">Coûts</div>
        <div className="col-span-1 text-xs font-medium text-gray-500">Délai</div>
        <div className="col-span-1 text-xs font-medium text-gray-500">Jours</div>
      </div>
      
      {/* Liste des phases */}
      <div className="space-y-3">
        {project.phases.map((phase, index) => {
          const costIndicator = getProgressIndicator(phase.actualCost, phase.planCost, 'cost');
          const delayIndicator = getProgressIndicator(phase.actualDuration, phase.planDuration, 'delay');
          
          return (
            <div key={index} className="grid grid-cols-4 gap-2 items-center bg-gray-50 rounded-lg p-3">
              {/* Nom de la phase */}
              <div className="col-span-1">
                <div className="flex items-center">
                  <div 
                    className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold mr-2" 
                    style={{ backgroundColor: getPhaseColor(phase.number) }}
                  >
                    {phase.number}
                  </div>
                  <span className="text-sm font-medium text-gray-800">{phase.name}</span>
                </div>
              </div>
              
              {/* Coût avec indicateur visuel */}
              <div className="col-span-1">
                <div className="text-sm font-medium text-gray-800 mb-1">
                  {phase.actualCost.toLocaleString()} $
                </div>
                <div className="h-2 bg-gray-200 rounded-full w-full relative">
                  <div 
                    className="h-full rounded-full absolute" 
                    style={{ 
                      backgroundColor: costIndicator.color,
                      width: '30%',
                      left: `${costIndicator.position - 15}%`
                    }}
                  ></div>
                </div>
              </div>
              
              {/* Délai avec indicateur visuel */}
              <div className="col-span-1">
                <div className={`text-sm font-medium mb-1 ${
                  phase.delayStatus === "normal" ? "text-green-600" : 
                  phase.delayStatus === "warning" ? "text-yellow-600" : "text-red-600"
                }`}>
                  {phase.actualDuration > phase.planDuration 
                    ? `+${phase.actualDuration - phase.planDuration}j` 
                    : phase.actualDuration < phase.planDuration 
                    ? `-${phase.planDuration - phase.actualDuration}j`
                    : "0j"}
                </div>
                <div className="h-2 bg-gray-200 rounded-full w-full relative">
                  <div 
                    className="h-full rounded-full absolute" 
                    style={{ 
                      backgroundColor: delayIndicator.color,
                      width: '30%',
                      left: `${delayIndicator.position - 15}%`
                    }}
                  ></div>
                </div>
              </div>
              
              {/* Jours */}
              <div className="col-span-1">
                <div className="text-sm font-medium text-gray-800">
                  {phase.planDuration}/{phase.actualDuration}j
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}