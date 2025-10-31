import React from "react";
import { FaHome, FaList, FaUser, FaUserMd, FaUsers, FaEnvelope, FaComments } from "react-icons/fa";
import "../styles/sidebar.css";
import { NavLink, useNavigate } from "react-router-dom";
import { MdLogout } from "react-icons/md";
import { useDispatch } from "react-redux";
import jwt_decode from "jwt-decode";
import { setUserInfo } from "../redux/reducers/rootSlice";

const Sidebar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Check if user is counselor
  const token = localStorage.getItem("token");
  let isDoctor = false;
  let isAdmin = false;

  if (token) {
    try {
      const decoded = jwt_decode(token);
      isDoctor = decoded.isDoctor;
      isAdmin = decoded.isAdmin;
    } catch (error) {
      console.error("Error decoding token:", error);
    }
  }

  const sidebar = [
    {
      name: "Home",
      path: "/",
      icon: <FaHome />,
    },
    ...(isAdmin
      ? [
          {
            name: "Users",
            path: "/dashboard/users",
            icon: <FaUsers />,
          },
          {
            name: "Konselor",
            path: "/dashboard/konselor",
            icon: <FaUserMd />,
          },
          {
            name: "Appointments",
            path: "/dashboard/appointments",
            icon: <FaList />,
          },
          {
            name: "Applications",
            path: "/dashboard/applications",
            icon: <FaEnvelope />,
          },
        ]
      : []),
    ...(isDoctor
      ? [
          {
            name: "Chat Pasien",
            path: "/dashboard/chat",
            icon: <FaComments />,
          },
        ]
      : []),
    {
      name: "Profile",
      path: "/profile",
      icon: <FaUser />,
    },
  ];

  const logoutFunc = () => {
    dispatch(setUserInfo({}));
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <>
      <section className="sidebar-section flex-center">
        <div className="sidebar-container">
          <ul>
            {sidebar.map((ele, i) => {
              return (
                <li key={i}>
                  {ele.icon}
                  <NavLink to={ele.path}>{ele.name}</NavLink>
                </li>
              );
            })}
          </ul>
          <div className="logout-container">
            <MdLogout />
            <p onClick={logoutFunc}>Logout</p>
          </div>
        </div>
      </section>
    </>
  );
};

export default Sidebar;
