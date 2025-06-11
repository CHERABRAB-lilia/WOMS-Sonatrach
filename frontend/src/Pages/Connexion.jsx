// Connexion.jsx
import React from "react";
import Login from "../Componenets/Login";
import LoginImage from "../Images/Login_Image.svg";
import logo from "../Images/Sonatrach_Logo.svg";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const Connexion = () => {
  const navigate = useNavigate();

  const handleLogin = async ({ email, password }) => {
    try {
      const response = await axios.post("http://localhost:8000/api/login/", {
        email,
        password,
      });

      console.log("Login successful", response.data);
      localStorage.setItem("userRole", response.data.role);
      localStorage.setItem("userId", response.data.user_id); // store the user id so we can access it anytime
      localStorage.setItem("usernom", response.data.nom);
      localStorage.setItem("userprenom", response.data.prenom);

      console.log("Login successful", response.data);

      switch (response.data.role) {
        case "ingenieur":
          navigate("/projet_1");
          break;
        case "chef":
          navigate("/dashboard"); // Add a specific route for chefs
          break;
        case "top_manager":
          navigate("/SideBar");
          break;
        default:
          navigate("/");
      }
    } catch (err) {
      console.error("Login failed", err);
      alert("Email ou mot de passe incorrect");
    }
  };

  return (
    <div className="relative h-screen w-full">
      <img
        src={LoginImage}
        alt="Installation industrielle"
        className="h-full w-full object-cover absolute inset-0"
      />

      <div className="absolute inset-0 bg-gradient-to-l from-black/40 to-transparent"></div>

      <div className="absolute top-6 right-6 z-10">
        <img src={logo} alt="Sonatrach Logo" className="h-20" />
      </div>

      <div className="absolute inset-0 flex items-center justify-end">
        <div className="h-full w-1/2 bg-white bg-opacity-70 flex items-center justify-center">
          <div className="w-full max-w-md px-8">
            <Login onLogin={handleLogin} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Connexion;
