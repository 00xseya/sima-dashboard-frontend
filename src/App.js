import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SimulationProvider } from "./contexts/SimulationContext";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import FruitQC from "./components/FruitQC";
import Warehouse from "./components/Warehouse";
import AuditLog from "./components/AuditLog";
import PrivateRoute from "./PrivateRoute";

function App() {
  return (
    <SimulationProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/fruit-qc"
            element={
              <PrivateRoute>
                <FruitQC />
              </PrivateRoute>
            }
          />
          <Route
            path="/warehouse"
            element={
              <PrivateRoute>
                <Warehouse />
              </PrivateRoute>
            }
          />
          <Route
            path="/audit"
            element={
              <PrivateRoute>
                <AuditLog />
              </PrivateRoute>
            }
          />
          <Route path="*" element={<Login />} />
        </Routes>
      </BrowserRouter>
    </SimulationProvider>
  );
}

export default App;
