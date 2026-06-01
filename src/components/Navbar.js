import React from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const role = localStorage.getItem("role");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/login");
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-primary text-on-primary font-body-md text-body-md fixed top-0 z-50 w-full border-b border-primary-container shadow-sm flex justify-between items-center px-lg h-16 max-w-full mx-auto">
      <div className="flex items-center gap-gutter">
        <Link
          to="/dashboard"
          className="text-lg text-headline-sm font-bold text-on-primary mr-xl hover:text-on-primary/80 transition-colors"
        >
          Sima Arome Dashboard
        </Link>
        <div className="hidden md:flex items-center gap-sm h-full">
          <Link
            to="/dashboard"
            className={`px-sm py-xs rounded flex items-center h-full transition-colors duration-200 ${
              isActive("/dashboard")
                ? "bg-primary-container text-on-primary-container font-bold border-b-2 border-on-primary"
                : "text-on-primary hover:bg-primary-container hover:text-on-primary-container"
            }`}
          >
            Dashboard
          </Link>
          <Link
            to="/fruit-qc"
            className={`px-sm py-xs rounded flex items-center h-full transition-colors duration-200 ${
              isActive("/fruit-qc")
                ? "bg-primary-container text-on-primary-container font-bold border-b-2 border-on-primary"
                : "text-on-primary hover:bg-primary-container hover:text-on-primary-container"
            }`}
          >
            Fruit QC
          </Link>
          <Link
            to="/warehouse"
            className={`px-sm py-xs rounded flex items-center h-full transition-colors duration-200 ${
              isActive("/warehouse")
                ? "bg-primary-container text-on-primary-container font-bold border-b-2 border-on-primary"
                : "text-on-primary hover:bg-primary-container hover:text-on-primary-container"
            }`}
          >
            Warehouse
          </Link>
          {role === "admin" && (
            <Link
              to="/audit"
              className={`px-sm py-xs rounded flex items-center h-full transition-colors duration-200 ${
                isActive("/audit")
                  ? "bg-primary-container text-on-primary-container font-bold border-b-2 border-on-primary"
                  : "text-on-primary hover:bg-primary-container hover:text-on-primary-container"
              }`}
            >
              Audit Log
            </Link>
          )}
        </div>
      </div>
      <div className="flex items-center gap-sm">
        <button
          onClick={handleLogout}
          className="text-primary bg-on-primary hover:bg-primary-container hover:text-on-primary-container transition-colors duration-200 px-sm py-xs rounded font-semibold"
        >
          Logout
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
