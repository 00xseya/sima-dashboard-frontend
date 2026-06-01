import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const formData = new URLSearchParams();
      formData.append("username", username);
      formData.append("password", password);
      const response = await api.post("/token", formData, {
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      });
      localStorage.setItem("token", response.data.access_token);
      localStorage.setItem("role", response.data.role);
      navigate("/dashboard");
    } catch (err) {
      setError("Login failed. Check credentials.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full bg-background text-on-background flex items-center justify-center p-10">
      <main className="w-full max-w-md">
        {/* Changed p-xl to p-lg on mobile, p-xl on larger screens */}
        <div className="bg-surface-container-lowest rounded-xl shadow-[0_12px_24px_-12px_rgba(0,0,0,0.1)] md:border md:border-outline-variant p-xl md:p-xl flex flex-col gap-lg">
          {/* Branding */}
          <div className="flex flex-col items-center gap-base text-center">
            <div className="w-16 h-16 bg-surface-container-high rounded-full flex items-center justify-center mb-sm">
              <span className="material-symbols-outlined text-[32px] text-primary">
                precision_manufacturing
              </span>
            </div>
            <h1 className="font-headline-md text-headline-md text-on-surface">
              Sima Arome Dashboard
            </h1>
            <p className="font-body-md text-body-md text-secondary">
              Operational Management System
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter">
            <div className="flex flex-col gap-xs">
              <label
                className="font-label-md text-label-md text-on-surface-variant uppercase"
                htmlFor="username"
              >
                Username
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-sm flex items-center pointer-events-none">
                  <span className="material-symbols-outlined text-secondary">
                    person
                  </span>
                </div>
                <input
                  className="w-full pl-xl pr-sm py-sm bg-surface rounded border border-outline-variant text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors font-body-md text-body-md"
                  id="username"
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-xs">
              <div className="flex justify-between items-center">
                <label
                  className="font-label-md text-label-md text-on-surface-variant uppercase"
                  htmlFor="password"
                >
                  Password
                </label>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-sm flex items-center pointer-events-none">
                  <span className="material-symbols-outlined text-secondary">
                    lock
                  </span>
                </div>
                <input
                  className="w-full pl-xl pr-sm py-sm bg-surface rounded border border-outline-variant text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors font-body-md text-body-md"
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            {error && <p className="text-error text-sm text-center">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-sm min-h-[48px] bg-primary-container text-on-primary rounded hover:bg-primary transition-colors font-label-md text-label-md uppercase flex items-center justify-center gap-base disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <span className="material-symbols-outlined animate-spin">
                    progress_activity
                  </span>
                  Authenticating...
                </>
              ) : (
                <>
                  Login
                  <span className="material-symbols-outlined text-[18px]">
                    arrow_forward
                  </span>
                </>
              )}
            </button>
          </form>

          <div className="mt-base pt-gutter border-t border-surface-container-high text-center">
            {/* Added responsive text size: smaller on mobile, normal on larger */}
            <p className="font-body-md text-body-md text-secondary text-xs sm:text-base">
              Demo credentials:{" "}
              <span className="font-bold text-on-surface-variant">
                operator1 / password123
              </span>
              <br />
              Admin:{" "}
              <span className="font-bold text-on-surface-variant">
                admin1 / adminpass
              </span>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Login;
