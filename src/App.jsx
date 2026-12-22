import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import HealthTracker from './pages/HealthTracker';
import DietPlanner from './pages/DietPlanner';
import DietChallenge from './pages/DietChallenge';
import FindDoctors from './pages/FindDoctors';
import FindGyms from './pages/FindGyms';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

/**
 * Root application component defining the layout and Healthify routes.
 */
export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollToTop />
        <div className="flex min-h-screen flex-col bg-[#FAF7F2] text-[#1B2B22]">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/health-tracker" element={<HealthTracker />} />
              <Route path="/diet-planner" element={<DietPlanner />} />
              <Route path="/diet-challenge" element={<DietChallenge />} />
              <Route path="/find-doctors" element={<FindDoctors />} />
              <Route path="/find-gyms" element={<FindGyms />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
