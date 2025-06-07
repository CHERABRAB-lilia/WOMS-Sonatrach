import React, { useState, useEffect } from "react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  Legend,
  LabelList 
} from "recharts";

const DashboardDetails = () => {
  const id = "123";
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState("Jan");

  useEffect(() => {
    setTimeout(() => {
      setProject({
        id,
        title: "Projet Hassi R'Mel",
        description: "Modernisation des installations de production de gaz",
        status: "En cours",
        phases: [
          { 
            name: 'Phase 26"', 
            number: 1, 
            montant: "10000 DA", 
            planCost: 10000,
            actualCost: 10000,
            planDuration: 15,
            actualDuration: 15,
            progress: 100,
            costStatus: "normal",
            delayStatus: "normal",
            plannedDepth: 500,
            actualDepth: 500
          },
          { 
            name: 'Phase 16"', 
            number: 2, 
            montant: "20000 DA", 
            planCost: 20000,
            actualCost: 20000,
            planDuration: 30,
            actualDuration: 30,
            progress: 75,
            costStatus: "normal",
            delayStatus: "warning",
            plannedDepth: 800,
            actualDepth: 820
          },
          { 
            name: 'Phase 12" 1/4', 
            number: 3, 
            montant: "10000 DA", 
            planCost: 10000,
            actualCost: 14000,
            planDuration: 15,
            actualDuration: 15,
            progress: 40,
            costStatus: "warning",
            delayStatus: "normal",
            plannedDepth: 600,
            actualDepth: 630
          },
          { 
            name: 'Phase 8" 1/2', 
            number: 4, 
            montant: "10000 DA", 
            planCost: 10000,
            actualCost: 15000,
            planDuration: 25,
            actualDuration: 35,
            progress: 0,
            costStatus: "danger",
            delayStatus: "danger",
            plannedDepth: 400,
            actualDepth: 450
          },
        ],
        costHistory: [
          { month: 'Jan', cost: 2000 },
          { month: 'Fév', cost: 5000 },
          { month: 'Mar', cost: 8000 },
          { month: 'Avr', cost: 12000 },
          { month: 'Mai', cost: 15000 },
          { month: 'Juin', cost: 18000 },
          { month: 'Juil', cost: 22000 },
          { month: 'Août', cost: 25000 },
          { month: 'Sep', cost: 28000 },
          { month: 'Oct', cost: 32000 },
          { month: 'Nov', cost: 35000 },
          { month: 'Déc', cost: 40000 },
        ],
      });
      setLoading(false);
    }, 1000);
  }, [id]);

  const orangePalette = ["#EC8C34", "#FFA94D", "#FFD6A5", "#FFE5B4"];
  const getPhaseColor = (number) => orangePalette[(number - 1) % orangePalette.length];

  const getStatusBadge = (status) => {
    const statusClasses = {
      "En cours": "bg-blue-100 text-blue-800",
      "Terminé": "bg-green-100 text-green-800",
      "En attente": "bg-yellow-100 text-yellow-800",
      "Annulé": "bg-red-100 text-red-800"
    };
    
    return (
      <span className={`px-3 py-1 text-xs font-medium rounded-full ${statusClasses[status] || "bg-gray-100 text-gray-800"}`}>
        {status}
      </span>
    );
  };

  const getProgressColorClass = (status) => {
    switch (status) {
      case "normal": return "bg-green-500";
      case "warning": return "bg-yellow-500";
      case "danger": return "bg-red-500";
      default: return "bg-gray-300";
    }
  };

  const getProgressIndicator = (actual, planned, type) => {
    const ratio = actual / planned;
    let position = Math.min(Math.max(ratio * 50, 0), 100);
    let color;
    
    if (ratio < 0.95) {
      color = "#28a745";
      position = 25;
    } else if (ratio <= 1.05) {
      color = "#ffc107";
      position = 50;
    } else {
      color = "#dc3545";
      position = 85;
    }
    
    return { position, color };
  };

  const pieData = project?.phases?.map((phase) => ({
    name: phase.name,
    value: phase.actualCost,
    color: getPhaseColor(phase.number),
  }));

  const totalCost = pieData?.reduce((acc, curr) => acc + curr.value, 0) ?? 0;

  const simulateDailyData = (month) => {
    const monthData = project?.costHistory?.find((item) => item.month === month);
    if (!monthData) return [];
    const days = 30;
    const dailyValue = monthData.cost / days;
    return Array.from({ length: days }, (_, i) => ({ day: `Jour ${i + 1}`, cost: Math.round(dailyValue) }));
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-t-orange-500 border-gray-200 rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-600 font-medium">Chargement des données...</p>
      </div>
    </div>
  );

  return (
    <div className="p-6 lg:p-6 bg-white min-h-screen">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">{project.title}</h1>
        {getStatusBadge(project.status)}
        <p className="text-gray-600 mt-2">{project.description}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {project.phases.map((phase, index) => (
          <div key={index} className="rounded-xl shadow-md border border-gray-100 p-5 bg-white hover:shadow-lg transition-shadow duration-300">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-base font-semibold text-gray-800">{phase.name}</h3>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-bold"
                style={{ backgroundColor: getPhaseColor(phase.number) }}>
                {phase.number}
              </div>
            </div>
            <p className="text-gray-500 text-sm mb-3 font-medium">{phase.montant}</p>
            <div className="mb-1">
              <div className="flex justify-between text-xs text-gray-500 mb-1">
                <span className="font-medium">Progression</span>
                <span className="font-bold">{phase.progress}%</span>
              </div>
              <div className="w-full bg-gray-100 h-3 rounded-full mt-1 overflow-hidden">
                <div className="h-3 rounded-full transition-all duration-500 ease-in-out"
                  style={{
                    width: `${phase.progress}%`,
                    backgroundColor: phase.progress < 30 ? "#F44336" : phase.progress < 70 ? "#FF9800" : "#4CAF50"
                  }}>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <h2 className="text-xl font-bold text-gray-800 mb-4">Analyses financières</h2>
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.5fr] gap-8 mb-8">
        <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6 hover:shadow-lg transition-shadow duration-300">
          <h3 className="text-lg font-semibold text-gray-800 mb-6 flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-orange-500" viewBox="0 0 20 20" fill="currentColor">
              <path d="M2 10a8 8 0 018-8v8h8a8 8 0 11-16 0z" />
              <path d="M12 2.252A8.014 8.014 0 0117.748 8H12V2.252z" />
            </svg>
            Répartition des coûts
          </h3>
          <div className="relative h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={70} outerRadius={90} dataKey="value" paddingAngle={2}>
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                  ))}
                  <LabelList dataKey="name" position="outside" style={{ fill: '#4B5563', fontSize: 12, fontWeight: 500 }} />
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <p className="text-2xl font-bold text-gray-800">{totalCost.toLocaleString()} DA</p>
              <p className="text-sm text-gray-500">Total Coûts</p>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {pieData.map((entry, index) => (
              <div key={index} className="flex items-center">
                <div className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: entry.color }}></div>
                <span className="text-xs text-gray-600">{entry.name}: {entry.value.toLocaleString()} DA</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md border border-gray-100 p-4 hover:shadow-lg transition-shadow duration-300">
          <h3 className="text-lg font-semibold text-gray-800 mb-6 flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-orange-500" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
            </svg>
            Évolution des phases (Coût et Délai)
          </h3>
          <div className="grid grid-cols-[1fr_1fr_1fr_1fr_1fr] mb-4 px-1">
            <div className="text-xs font-medium text-gray-500">Phases</div>
            <div className="text-xs font-medium text-gray-500">Écart de coût</div>
            <div className="text-xs font-medium text-gray-500">Coûts</div>
            <div className="text-xs font-medium text-gray-500">Écart de délai</div>
            <div className="text-xs font-medium text-gray-500">Délai</div>
          </div>
          <div className="space-y-3">
            {project.phases.map((phase, index) => {
              const costIndicator = getProgressIndicator(phase.actualCost, phase.planCost, 'cost');
              const delayIndicator = getProgressIndicator(phase.actualDuration, phase.planDuration, 'delay');
              
              return (
                <div key={index} className="grid grid-cols-5 gap-4 items-center bg-gray-50 rounded-lg p-3">
                  <div className="col-span-1">
                    <div className="flex items-center">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-bold mr-2" 
                        style={{ backgroundColor: getPhaseColor(phase.number) }}>
                        {phase.number}
                      </div>
                      <span className="text-sm font-medium text-gray-800">{phase.name}</span>
                    </div>
                  </div>
                  <div className="col-span-1">
                    <div className={`text-sm font-medium mb-1 ${phase.costStatus === "normal" ? "text-green-600" : 
                      phase.costStatus === "warning" ? "text-yellow-600" : "text-red-600"}`}>
                      {phase.actualCost > phase.planCost 
                        ? `+${(phase.actualCost - phase.planCost).toLocaleString()} DA`
                        : phase.actualCost < phase.planCost 
                        ? `-${(phase.planCost - phase.actualCost).toLocaleString()} DA`
                        : "0 DA"}
                    </div>
                    <div className="h-2 bg-gray-200 rounded-full w-full relative">
                      <div className="h-full rounded-full absolute" 
                        style={{ 
                          backgroundColor: costIndicator.color,
                          width: '30%',
                          left: `${costIndicator.position - 15}%`
                        }}>
                      </div>
                    </div>
                  </div>
                  <div className="col-span-1">
                    <div className="text-sm font-medium text-gray-800">
                      {phase.actualCost.toLocaleString()} DA
                    </div>
                  </div>
                  <div className="col-span-1">
                    <div className={`text-sm font-medium mb-1 ${phase.delayStatus === "normal" ? "text-green-600" : 
                      phase.delayStatus === "warning" ? "text-yellow-600" : "text-red-600"}`}>
                      {phase.actualDuration > phase.planDuration 
                        ? `+${phase.actualDuration - phase.planDuration}j` 
                        : phase.actualDuration < phase.planDuration 
                        ? `-${phase.planDuration - phase.actualDuration}j`
                        : "0j"}
                    </div>
                    <div className="h-2 bg-gray-200 rounded-full w-full relative">
                      <div className="h-full rounded-full absolute" 
                        style={{ 
                          backgroundColor: delayIndicator.color,
                          width: '30%',
                          left: `${delayIndicator.position - 15}%`
                        }}>
                      </div>
                    </div>
                  </div>
                  <div className="col-span-1">
                    <div className="text-sm font-medium text-gray-800">
                      {phase.actualDuration}/{phase.planDuration}j
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6 hover:shadow-lg transition-shadow duration-300 mb-8">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-semibold text-gray-800 flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-orange-500" viewBox="0 0 20 20" fill="currentColor">
              <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
            </svg>
            Évolution quotidienne des coûts
          </h3>
          <select
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
          >
            {project.costHistory.map((item) => (
              <option key={item.month} value={item.month}>{item.month}</option>
            ))}
          </select>
        </div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={simulateDailyData(selectedMonth)}>
              <defs>
                <linearGradient id="orangeGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#EC8C34" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#EC8C34" stopOpacity={0.1} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#EEE" />
              <XAxis dataKey="day" tick={{ fontSize: 10 }} stroke="#9CA3AF" />
              <YAxis tick={{ fontSize: 10 }} stroke="#9CA3AF" />
              <Tooltip 
                formatter={(value) => [`${value.toLocaleString()} DA`, 'Montant']}
                contentStyle={{ borderRadius: '8px', border: '1px solid #EEEEEE', boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)' }}
              />
              <Line
                type="monotone"
                dataKey="cost"
                stroke="#EC8C34"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#orangeGradient)"
                activeDot={{ r: 8, stroke: '#EC8C34', strokeWidth: 2, fill: '#FFF' }}
                dot={{ r: 2, strokeWidth: 2, fill: '#FFF', stroke: '#EC8C34' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-4 text-center">
          <p className="text-sm text-gray-600">
            Coût total en {selectedMonth}: <span className="font-bold text-orange-500">
              {project.costHistory.find(item => item.month === selectedMonth)?.cost.toLocaleString()} DA
            </span>
          </p>
        </div>
      </div>

      {/* Nouvelle section de suivi de profondeur */}
      <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6 hover:shadow-lg transition-shadow duration-300">
        <h3 className="text-lg font-semibold text-gray-800 mb-6 flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" 
              className="h-5 w-5 mr-2 text-orange-500" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2">
            <path strokeLinecap="round" 
                  strokeLinejoin="round" 
                  d="M3 7l3-3 3 3M3 7v10a2 2 0 002 2h14a2 2 0 002-2V7l-3-3-3 3M13 4v16m0 0l3-3m-3 3l-3-3"/>
          </svg>
          Suivi de profondeur par phase
        </h3>
        <div className="h-96">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              layout="vertical"
              data={project.phases.map(phase => ({
                name: phase.name,
                planned: phase.plannedDepth,
                actual: phase.actualDepth
              }))}
              margin={{ left: 120, right: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#EEE" />
              <XAxis 
                type="number" 
                stroke="#9CA3AF"
                tickFormatter={(value) => `${value}m`}
              />
              <YAxis 
                type="category" 
                dataKey="name" 
                stroke="#9CA3AF"
                tick={{ fontSize: 12 }}
              />
              <Tooltip
                formatter={(value, name) => [
                  `${value}m`, 
                  name === 'planned' ? 'Prévu' : 'Réel'
                ]}
                contentStyle={{ 
                  borderRadius: '8px', 
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)'
                }}
              />
              <Bar 
                dataKey="planned" 
                fill="#E5E7EB" 
                radius={[0, 4, 4, 0]}
                name="Prévu"
              />
              <Bar 
                dataKey="actual" 
                radius={[0, 4, 4, 0]}
                name="Réel"
              >
                {project.phases.map((phase, index) => {
                  const { actualDepth, plannedDepth } = phase;
                  let color;
                  
                  if (actualDepth <= plannedDepth) {
                    color = '#10B981';
                  } else {
                    const depassement = ((actualDepth - plannedDepth) / plannedDepth) * 100;
                    color = depassement > 5 ? '#EF4444' : '#F59E0B';
                  }

                  return <Cell key={index} fill={color} />;
                })}
              </Bar>
              <Legend 
                wrapperStyle={{ paddingTop: 20 }}
                formatter={(value) => (
                  <span className="text-sm text-gray-600">{value}</span>
                )}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-4 flex justify-center gap-4">
          <div className="flex items-center">
            <div className="w-3 h-3 bg-green-500 rounded mr-2"></div>
            <span className="text-xs text-gray-600">Profondeur atteinte</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-orange-500 rounded mr-2"></div>
            <span className="text-xs text-gray-600">Dépassement ≤5%</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-red-500 rounded mr-2"></div>
            <span className="text-xs text-gray-600">Déépassement ≤5%</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardDetails;