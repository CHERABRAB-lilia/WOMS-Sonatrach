import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Color from "../Images/image.png";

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
  LabelList,
  BarChart ,
  Bar,
  Legend,
} from "recharts";

const DashboardDetails = () => {
  // Simulation des hooks de react-router-dom
  const { id } = useParams();  // Assurez-vous que le nom correspond à votre Route (:id)

  const navigate = (path) => console.log(`Navigation to: ${path}`);

  const [phaseData, setPhaseData] = useState([]);
  const [totalCost, setTotalCost] = useState(0);

  const { id: projetId } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState("Jan");
useEffect(() => {
  console.log(id)
  fetch(`http://localhost:8000/api/projets/${id}/details/`)
    .then((res) => res.json())
    .then((data) => {
      setProject(data);
      console.log("Données du projet :", data);
      setLoading(false);
    })
    .catch((error) => {
      console.error("Erreur lors de la récupération du projet :", error);
      setLoading(false);
    });
}, [id]);

  const [chartData, setChartData] = useState({
    data: [],
    availablePeriods: [],
    totalMonthCost: 0,
    loading: true,
    error: null,
  });

  const [selectedPeriod, setSelectedPeriod] = useState(null);
  const [formattedData, setFormattedData] = useState([]);

  // Fonction pour récupérer les données de l'API
  const fetchData = async (period = null) => {
    setChartData((prev) => ({ ...prev, loading: true, error: null }));

    try {
      // Construire l'URL de l'API avec les paramètres
      let url = "http://localhost:8000/api/daily-costs/";
      const params = new URLSearchParams();

      if (period) {
        params.append("period", period);
      }

      if (projetId) {
        params.append("projet_id", projetId);
      }

      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      const response = await axios.get(url);

      if (response.data.success) {
        setChartData({
          data: response.data.data,
          availablePeriods: response.data.availablePeriods,
          totalMonthCost: response.data.totalMonthCost,
          loading: false,
          error: null,
        });

        // Si c'est la première fois, définir la période sélectionnée
        if (!selectedPeriod && response.data.availablePeriods.length > 0) {
          setSelectedPeriod(response.data.availablePeriods[0].value);
        }
      } else {
        setChartData((prev) => ({
          ...prev,
          loading: false,
          error: "Erreur lors du chargement des données",
        }));
      }
    } catch (error) {
      setChartData((prev) => ({
        ...prev,
        loading: false,
        error: "Erreur de communication avec le serveur",
      }));
      console.error("Erreur lors de la récupération des données:", error);
    }
  };

  const formatDiameter = (value) => {
    const integerPart = Math.floor(value);
    const decimalPart = value - integerPart;

    if (decimalPart === 0.25) return `${integerPart} 1/4`;
    if (decimalPart === 0.5) return `${integerPart} 1/2`;
    if (decimalPart === 0.75) return `${integerPart} 3/4`;

    return value.toString(); // Retourne la valeur originale si non reconnue
  };

  // Effet pour charger les données initiales
  useEffect(() => {
    fetchData();
  }, [projetId]);

  // Effet pour recharger les données lorsque la période change
  useEffect(() => {
    if (selectedPeriod) {
      fetchData(selectedPeriod);
    }
  }, [selectedPeriod]);

  // Fonction pour récupérer les données des phases
  const fetchPhaseData = async () => {
    try {
      const response = await axios.get(
        `http://localhost:8000/api/projet/${projetId}/phase-costs/`
      );

      if (response.data.success) {
        const data = response.data.data.map((phase, index) => ({
          name: phase.phase,
          value: phase.actual_cost,
          prevValue: phase.prev_cost,
          percentage: phase.percentage,
          color: getPhaseColor(index + 1), // Utilisez votre fonction existante
        }));

        setPhaseData(data);
        setTotalCost(response.data.total_actual);
      }
    } catch (error) {
      console.error(
        "Erreur lors de la récupération des données des phases:",
        error
      );
    }
  };

  useEffect(() => {
    fetchPhaseData();
  }, [projetId]);

  // Effet pour formater les données pour le graphique
  useEffect(() => {
    if (chartData.data && chartData.data.length > 0) {
      setFormattedData(chartData.data);
    } else {
      setFormattedData([]);
    }
  }, [chartData.data]);
 

  const orangePalette = ["#EC8C34", "#FFA94D", "#FFD6A5", "#FFE5B4"];
  const getPhaseColor = (number) =>
    orangePalette[(number - 1) % orangePalette.length];



  // const totalCost = pieData?.reduce((acc, curr) => acc + curr.value, 0) ?? 0;

  const simulateDailyData = (month) => {
    const monthData = project?.costHistory?.find(
      (item) => item.month === month
    );
    if (!monthData) return [];
    const days = 30;
    const dailyValue = monthData.cost / days;
    return Array.from({ length: days }, (_, i) => ({
      day: `Jour ${i + 1}`,
      cost: Math.round(dailyValue),
    }));
  };

  const dailyData = project ? simulateDailyData(selectedMonth) : [];

  const filteredData = phaseData.filter((phase) => phase.value  > 0);
  if (loading || !project) {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-t-orange-500 border-gray-200 rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-600 font-medium">Chargement des données...</p>
      </div>
    </div>
  );
}

  const getProgressColorClass = (status) => {
    switch (status) {
      case "normal": return "bg-green-500";
      case "warning": return "bg-yellow-500";
      case "danger": return "bg-red-500";
      default: return "bg-gray-300";
    }
  };

  // Fonction pour déterminer la position et la couleur de l'indicateur de progression
  // FIXED: Moved function outside of getStatusBadge to make it accessible in the component scope
  const getProgressIndicator = (actual, planned, type) => {
  let position;
  let color;

  // Cas non commencé
  if (actual === 0) {
    color = "#E5E7EB"; // Gris
    position = 0;      // Position initiale
    return { position, color };
  }

  if (type === "délai") {
    const delay = actual - planned;

    if (delay <= 0) {
      // Cas 1 : délai normal
      color = "#28a745"; // Vert
      position = 25;
    } else if (delay === 1 || delay === 2) {
      // Cas 2 : dépassement de 1 ou 2 jours
      color = "#ffc107"; // Orange
      position = 50;
    } else {
      // Cas 3 : dépassement important
      color = "#dc3545"; // Rouge
      position = 85;
    }

  } else if (type === "coût") {
    const ratio = actual / planned;

    if (ratio <= 1) {
      // Cas 1 : coût normal
      color = "#28a745"; // Vert
      position = 25;
    } else if (ratio <= 1.1) {
      // Cas 2 : dépassement ≤ 10%
      color = "#ffc107"; // Orange
      position = 50;
    } else {
      // Cas 3 : dépassement > 10%
      color = "#dc3545"; // Rouge
      position = 85;
    }

  } else {
    // Type inconnu
    color = "#6c757d";
    position = 0;
  }

  return { position, color };
};


  const getStatusBadge = (status) => {
    const statusClasses = {
      "En cours": "bg-blue-100 text-blue-800",
      Terminé: "bg-green-100 text-green-800",
      "En attente": "bg-yellow-100 text-yellow-800",
      Annulé: "bg-red-100 text-red-800",
    };

    return (
      <span
        className={`px-3 py-1 text-xs font-medium rounded-full ${
          statusClasses[status] || "bg-gray-100 text-gray-800"
        }`}
      >
        {status}
      </span>
    );
  };

  return (
    <div className="p-6 lg:p-6 bg-white min-h-screen">
      {/* En-tête du projet */}
      <h1 className="text-3xl font-bold text-gray-800 mb-2">{project.title}</h1>
      {getStatusBadge(project.status)}
      <p className="text-gray-600">{project.description}</p>

      {/* Section des phases */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {project.phases.map((phase, index) => (
          <div
            key={index}
            className="rounded-xl shadow-md border border-gray-100 p-5 bg-white hover:shadow-lg transition-shadow duration-300"
          >
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-base font-semibold text-gray-800">
                {phase.name}
              </h3>
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-bold "
                style={{ backgroundColor: getPhaseColor(phase.number) }}
              >
                {phase.number}
              </div>
            </div>
            <p className="text-gray-500 text-sm mb-3 font-medium">
              {phase.montant}
            </p>
            <div className="mb-1">
              <div className="flex justify-between text-xs text-gray-500 mb-1">
                <span className="font-medium">Progression</span>
                <span className="font-bold">{phase.progress}%</span>
              </div>
              <div className="w-full bg-gray-100 h-3 rounded-full mt-1 overflow-hidden">
                <div
                  className="h-3 rounded-full transition-all duration-500 ease-in-out"
                  style={{
                    width: `${phase.progress}%`,
                    backgroundColor:
                      phase.progress < 30
                        ? "#F44336"
                        : phase.progress < 70
                        ? "#FF9800"
                        : "#4CAF50",
                  }}
                ></div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Section des analyses financières */}
      <h2 className="text-xl font-bold text-gray-800 mb-4">
        Analyses financières
      </h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Graphique pie chart */}
        <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6 hover:shadow-lg transition-shadow duration-300">
          <h3 className="text-lg font-semibold text-gray-800 mb-6 flex items-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 mr-2 text-orange-500"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path d="M2 10a8 8 0 018-8v8h8a8 8 0 11-16 0z" />
              <path d="M12 2.252A8.014 8.014 0 0117.748 8H12V2.252z" />
            </svg>
            Répartition des coûts
          </h3>

          {phaseData && phaseData.length > 0 ? (
            <>
              <div className="relative h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={filteredData}
                      cx="50%"
                      cy="50%"
                      innerRadius={70}
                      outerRadius={90}
                      dataKey="value"
                      paddingAngle={2}
                      label={({ name, percentage }) =>
                        `${name}\n (${percentage?.toFixed(1)}%)`
                      }
                      labelLine={true}
                      onMouseEnter={(data, index, e) => {
                        e.currentTarget.closest(
                          ".recharts-pie-sector"
                        ).style.transform = "scale(1.02)";
                        e.currentTarget.closest(
                          ".recharts-pie-sector"
                        ).style.transition = "transform 0.3s ease-out";
                      }}
                      onMouseLeave={(data, index, e) => {
                        e.currentTarget.closest(
                          ".recharts-pie-sector"
                        ).style.transform = "scale(1)";
                      }}
                    >
                      {phaseData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={entry.color}
                          stroke="none"
                          style={{
                            cursor: "pointer",
                          }}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value, name, props) => {
                        const actualValue = value
                          ? `${Number(value).toLocaleString()} DA`
                          : "N/A";
                        const percentage = props.payload?.percentage
                          ? `${Number(props.payload.percentage).toFixed(1)}%`
                          : "N/A";

                        return [
                          `Coût: ${actualValue}`,
                          `Pourcentage: ${percentage}`,
                        ];
                      }}
                      contentStyle={{
                        background: "white",
                        border: "1px solid #e5e7eb",
                        borderRadius: "0.5rem",
                        padding: "0.5rem",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>

                <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                  <p className="text-md font-bold text-gray-800">
                    {totalCost?.toLocaleString()} DA
                  </p>
                  <p className="text-sm text-gray-500">Total</p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {phaseData.map((entry, index) => {
                  const formattedName = entry.name.replace(
                    /\d+\.\d+/g,
                    (match) => formatDiameter(parseFloat(match))
                  );
                  return (
                    <div
                      key={index}
                      className="flex items-start p-2 rounded-lg hover:bg-gray-50"
                    >
                      <div
                        className="w-3 h-3 rounded-full mt-1 mr-2 flex-shrink-0"
                        style={{ backgroundColor: entry.color }}
                      />
                      <div>
                        <p className="text-sm font-medium text-gray-800">
                          {formattedName}
                        </p>
                        <p className="text-xs text-gray-600">
                          {entry.value?.toLocaleString()} DA (
                          {entry.percentage?.toFixed(1)}%)
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-500">
              {chartData.loading ? (
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-orange-500" />
              ) : (
                "Aucune donnée disponible"
              )}
            </div>
          )}
        </div>

       {/* Composant Évolution des phases (Coût et Délai) */}
        <div className="bg-white rounded-xl shadow-md border border-gray-100 p-4 hover:shadow-lg transition-shadow duration-300">
          <h3 className="text-lg font-semibold text-gray-800 mb-6 flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-orange-500" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
            </svg>
            Évolution des phases (Coût et Délai)
          </h3>
          
        {/* En-têtes des colonnes */}
        <div className="grid grid-cols-[1fr_1fr_1fr_1fr_1fr] mb-4 px-1">
          <div className="text-xs font-medium text-gray-500">Phases</div>
          <div className="text-xs font-medium text-gray-500">Écart de coût</div>
          <div className="text-xs font-medium text-gray-500">Coûts</div>
          <div className="text-xs font-medium text-gray-500">Écart de délai</div>
          <div className="text-xs font-medium text-gray-500">Délai</div>
        </div>

          
          {/* Liste des phases */}
          <div className="space-y-3  ">
            {project.phases.map((phase, index) => {
              const costIndicator = getProgressIndicator(phase.actualCost, phase.planCost, 'coût');
              const delayIndicator = getProgressIndicator(phase.actualDuration, phase.planDuration, 'délai');
              
              return (
                <div key={index} className="grid grid-cols-5 gap-4 items-center bg-gray-50 rounded-lg p-3">
                  {/* Nom de la phase */}
                  <div className="col-span-1">
                    <div className="flex items-center">
                      <div 
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-bold mr-2" 
                        style={{ backgroundColor: getPhaseColor(phase.number) }}
                      >
                        {phase.number}
                      </div>
                      <span className="text-sm font-medium text-gray-800">{phase.name}</span>
                    </div>
                  </div>
              {/* Coût avec indicateur visuel */}
              <div className="col-span-1">
                  <div  className="text-sm font-medium mb-1"
                       style={{ color: costIndicator.color }}>
                    {phase.actualCost==0
                      ?''
                      :
                    phase.actualCost > phase.planCost 
                      ? `+${(phase.actualCost - phase.planCost).toLocaleString()} DA`
                      : phase.actualCost < phase.planCost 
                      ? `-${(phase.planCost - phase.actualCost).toLocaleString()} DA`
                      : "0 DA"}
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
                    {/* Couts */}
                  <div className="col-span-1">
                    <div className="text-sm font-medium text-gray-800">
                      {phase.planCost.toLocaleString()} DA
                    </div>
                  </div>
                  
                  {/* Délai avec indicateur visuel */}
                  <div className="col-span-1">
                    <div   className="text-sm font-medium mb-1"
                       style={{ color: delayIndicator.color }}>
                      {
                       phase.actualDuration==0
                        ?''
                       :phase.actualDuration > phase.planDuration 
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
                      {phase.actualDuration}/{phase.planDuration}j
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>


      </div>
      {/* les couleurs */}
      {/* Graphique évolution quotidienne */}

      <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6 hover:shadow-lg transition-shadow duration-300">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-semibold text-gray-800 flex items-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 mr-2 text-orange-500"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1-1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
            </svg>
            Évolution quotidienne des coûts
          </h3>

          {chartData.availablePeriods.length > 0 && (
            <select
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
              value={selectedPeriod || ""}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              disabled={chartData.loading}
            >
              {chartData.availablePeriods.map((period) => (
                <option key={period.value} value={period.value}>
                  {period.label}
                </option>
              ))}
            </select>
          )}
        </div>

        {chartData.loading ? (
          <div className="h-64 flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-orange-500"></div>
          </div>
        ) : chartData.error ? (
          <div className="h-64 flex items-center justify-center text-red-500">
            {chartData.error}
          </div>
        ) : formattedData.length === 0 ? (
          <div className="h-64 flex items-center justify-center text-gray-500">
            Aucune donnée disponible pour cette période
          </div>
        ) : (
          <>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={formattedData}>
                  <defs>
                    <linearGradient
                      id="orangeGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="5%" stopColor="#EC8C34" stopOpacity={0.8} />
                      <stop
                        offset="95%"
                        stopColor="#EC8C34"
                        stopOpacity={0.1}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EEE" />
                  <XAxis
                    dataKey="day"
                    tick={{ fontSize: 10 }}
                    stroke="#9CA3AF"
                    label={{
                      value: "Jour du mois",
                      position: "insideBottomRight",
                      offset: -5,
                    }}
                  />
                  <YAxis
                    tick={{ fontSize: 10 }}
                    stroke="#9CA3AF"
                    tickFormatter={(value) => `${value.toLocaleString()} DA`}
                  />
                  <Tooltip
                    formatter={(value) => [
                      `${value.toLocaleString()} DA`,
                      "Coût",
                    ]}
                    labelFormatter={(label) => `Jour ${label}`}
                    contentStyle={{
                      borderRadius: "8px",
                      border: "1px solid #EEEEEE",
                      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="cost"
                    stroke="#EC8C34"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#orangeGradient)"
                    activeDot={{
                      r: 8,
                      stroke: "#EC8C34",
                      strokeWidth: 2,
                      fill: "#FFF",
                    }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 text-center">
              <p className="text-sm text-gray-600">
                Coût total pour la période sélectionnée:
                <span className="font-bold text-orange-500 ml-1">
                  {chartData.totalMonthCost.toLocaleString("fr-FR")} DA
                </span>
              </p>
            </div>
          </>
        )}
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