import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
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
} from "recharts";

const DashboardDetails = () => {
  // Simulation des hooks de react-router-dom
  const id = "123";
  const navigate = (path) => console.log(`Navigation to: ${path}`);

  const [phaseData, setPhaseData] = useState([]);
  const [totalCost, setTotalCost] = useState(0);

  const { id: projetId } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState("Jan");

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
  useEffect(() => {
    // Simulation de l'appel API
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
            progress: 100,
            cost: 10000,
          },
          {
            name: 'Phase 16"',
            number: 2,
            montant: "10000 DA",
            progress: 75,
            cost: 10000,
          },
          {
            name: 'Phase 12" 1/4',
            number: 3,
            montant: "10000 DA",
            progress: 40,
            cost: 10000,
          },
          {
            name: 'Phase 8" 1/2',
            number: 4,
            montant: "10000 DA",
            progress: 0,
            cost: 10000,
          },
        ],
        costHistory: [
          { month: "Jan", cost: 2000 },
          { month: "Fév", cost: 5000 },
          { month: "Mar", cost: 8000 },
          { month: "Avr", cost: 12000 },
          { month: "Mai", cost: 15000 },
          { month: "Juin", cost: 18000 },
          { month: "Juil", cost: 22000 },
          { month: "Août", cost: 25000 },
          { month: "Sep", cost: 28000 },
          { month: "Oct", cost: 32000 },
          { month: "Nov", cost: 35000 },
          { month: "Déc", cost: 40000 },
        ],
      });
      setLoading(false);
    }, 1000);
  }, [id]);

  const orangePalette = ["#EC8C34", "#FFA94D", "#FFD6A5", "#FFE5B4"];
  const getPhaseColor = (number) =>
    orangePalette[(number - 1) % orangePalette.length];

  const pieData = project?.phases?.map((phase) => ({
    name: phase.name,
    value: phase.cost,
    color: getPhaseColor(phase.number),
  }));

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

  if (loading)
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-t-orange-500 border-gray-200 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Chargement des données...</p>
        </div>
      </div>
    );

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
                      data={phaseData}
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
                <option key={item.month} value={item.month}>
                  {item.month}
                </option>
              ))}
            </select>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dailyData}>
                <defs>
                  <linearGradient
                    id="orangeGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#EC8C34" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#EC8C34" stopOpacity={0.1} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEE" />
                <XAxis dataKey="day" tick={{ fontSize: 10 }} stroke="#9CA3AF" />
                <YAxis tick={{ fontSize: 10 }} stroke="#9CA3AF" />
                <Tooltip
                  formatter={(value) => [
                    `${value.toLocaleString()} DA`,
                    "Montant",
                  ]}
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid #EEEEEE",
                    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                  }}
                  labelStyle={{ fontWeight: "bold", marginBottom: "4px" }}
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
                  dot={{
                    r: 2,
                    strokeWidth: 2,
                    fill: "#FFF",
                    stroke: "#EC8C34",
                  }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 text-center">
            <p className="text-sm text-gray-600">
              Coût total en {selectedMonth}:{" "}
              <span className="font-bold text-orange-500">
                {project.costHistory
                  .find((item) => item.month === selectedMonth)
                  ?.cost.toLocaleString()}{" "}
                DA
              </span>
            </p>
          </div>
        </div>
      </div>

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
              <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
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
    </div>
  );
};

export default DashboardDetails;
