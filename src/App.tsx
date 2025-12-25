import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import './App.css'
import Header from "./components/Header";
import Footer from "./components/Footer";
import LoginPage from "./pages/LoginPage";
import Dashboard from "./pages/Dashboard";
import SignupPage from "./pages/SignupPage";
import React, { useEffect, useState } from "react";
import { checkSupabaseConnection } from "./supabaseClient";


function App() {
  const [dbStatus, setDbStatus] = useState<'checking' | 'ok' | 'fail'>("checking");
  const location = window.location.pathname;

  useEffect(() => {
    checkSupabaseConnection().then(res => {
      setDbStatus(res.success ? 'ok' : 'fail');
    });
  }, []);

  const hideDbStatus = location.startsWith('/conversations');

  return (
    <>

      <Router>
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/dashboard" element={
            <>
              <Header />
              <main style={{ minHeight: "80vh" }}>
                <Dashboard />
              </main>
              <Footer />
            </>
          } />
        </Routes>
      </Router>
    </>
  );
}

export default App
