
import React, { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Navbar from "./pages/Navbar";
import AuthForm from "./components/AuthForm";
import Home from "./pages/Home";
import Schedule from "./pages/Schedule";
import Claim from "./pages/Claim";
import Profile from "./pages/Profile";
import Footer from "./components/Footer";
import Deploy from "./pages/DeployPage";
// import "./styles/theme.css";
import "./App.css";

// import { sendHeartbeat } from "./utils/heartbeat";

import { firebaseOnAuthStateChanged, auth, firebaseSignOut } from "./firebase";

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userDetails, setUserDetails] = useState(null);
  const [connectedAccount, setConnectedAccount] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [walletAddress, setWalletAddress] = useState(null);

  // Load persisted login
  useEffect(() => {
    const stored = localStorage.getItem("currentUser");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setUserDetails(parsed);
        setIsAuthenticated(true);
        setCurrentUser(parsed.username);
        setConnectedAccount(parsed.email || null);
      } catch {
        localStorage.removeItem("currentUser");
      }
    }

    const unsubscribe = firebaseOnAuthStateChanged((fbUser) => {
      if (!fbUser) return;
    });

    return () => unsubscribe();
  }, []);

  // When user logs in successfully (from AuthForm)
  const handleLogin = (userObj) => {
    setIsAuthenticated(true);
    setUserDetails(userObj);
    setCurrentUser(userObj.username);
    setConnectedAccount(userObj.email || null);

    localStorage.setItem("currentUser", JSON.stringify(userObj));
  };

  // Logout
  const handleLogout = async () => {

    try {
      await firebaseSignOut();
    } catch (e) {}

    setIsAuthenticated(false);
    setUserDetails(null);
    setCurrentUser(null);
    setConnectedAccount(null);

    localStorage.removeItem("currentUser");
  };

  return (
    <div className="app-layout">
      <Toaster
        position="bottom-right"
        containerStyle={{
          
        }}
        toastOptions={{
          style: {
            padding: "26px",  
            fontSize: "16px",
            background: "#f9fafb",
            color: "#020617",
            border: "1px solid rgba(255,255,255,0.1)",
          },
        }}
      />
      {!isAuthenticated ? (
        <AuthForm onLogin={handleLogin} />
      ) : (
        <BrowserRouter>
          <Navbar onLogout={handleLogout} />
          <main className="app-main">
            <Routes>
              {/* Home */}
              <Route
                path="/"
                element={
                  <Home
                    walletAddress={walletAddress}
                    setWalletAddress={setWalletAddress}
                    userDetails={userDetails}
                  />
                }
              />

              {/* Schedule Page */}
              <Route
                path="/schedule"
                element={<Schedule walletAddress={walletAddress} />}
              />

              {/* Claim Page */}
              <Route
                path="/claim"
                element={<Claim walletAddress={walletAddress} />}
              />

              {/* Profile Page */}
              <Route
                path="/profile"
                element={
                  <Profile
                    currentUser={currentUser}
                    walletAddress={walletAddress}
                    name={userDetails?.name}
                    email={userDetails?.email}
                    mobile={userDetails?.mobile}
                    username={userDetails?.username}
                  />
                }
              />

              <Route
                path="/deploy"
                element={<Deploy walletAddress={walletAddress} />}
              />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </BrowserRouter>
      )}
      <Footer />
    </div>
  );
}

/* ---------------------- GLOBAL STYLES (from your previous App.js) --------------------- */
const styles = {
  app: {
    fontFamily:
      "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    lineHeight: 1.5,
    colorScheme: "light dark",
    color: "#e5e7eb",
    // hieght: "50% ",
    minHeight: "100vh",
    // maxHeight: "10%",
    background: "linear-gradient(135deg,#031f1e 0%,#05373a 60%,#0b6b68 100%)",
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },
};
