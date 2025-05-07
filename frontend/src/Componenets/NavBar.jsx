import React from "react";
import logo from "../Images/Sonatrach_Logo.svg";
import notificationIcon from "../Images/Notification.svg";
import profileIcon from "../Images/Profile.svg";
import { useNavigate } from "react-router-dom";

export default function NavBar() {
  const navigate = useNavigate(); // Initialize the navigate function

  const handleClick = () => {
    navigate("/adduser"); // Navigate to the desired path when the image is clicked
  };

  return (
    <div>
      <div className="flex items-center justify-end px-6 py-3 bg-white">
        {/* Right side: Notification + Profile */}
        <div className="flex items-center gap-4">
          <img
            src={notificationIcon}
            alt="Notification"
            className="h-6 w-6 cursor-pointer"
          />
          <img
            src={profileIcon}
            alt="Profile"
            className="h-8 w-8 rounded-full cursor-pointer"
            onClick={handleClick}
          />
        </div>
      </div>

      {/* Gray line below navbar */}
      <div
        className="w-full h-[1px]"
        style={{ backgroundColor: "#E4E4E4" }}
      ></div>
    </div>
  );
}
