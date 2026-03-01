import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navigation from "./components/Navigation";
import Dashboard from "./pages/Dashboard";
import RoutesPage from "./pages/Routes";
import SchedulesPage from "./pages/Schedules";
import AboutPage from "./pages/About";
import ContactPage from "./pages/Contact";
import LandingPage from "./pages/LandingPage";
import TripPlanner from "./pages/TripPlanner";
import ProtectedRoute from "./components/ProtectedRoute";
import "./App.css";

function MainLayout({ children }) {
  return (
    <>
      <Navigation />
      {children}
    </>
  );
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />

        {/* Regular Routes wrapped in MainLayout */}
        {/* Protected User Routes */}
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <MainLayout><Dashboard /></MainLayout>
          </ProtectedRoute>
        } />
        <Route path="/routes" element={
          <ProtectedRoute>
            <MainLayout><RoutesPage /></MainLayout>
          </ProtectedRoute>
        } />
        <Route path="/schedules" element={
          <ProtectedRoute>
            <MainLayout><SchedulesPage /></MainLayout>
          </ProtectedRoute>
        } />
        <Route path="/plan" element={
          <ProtectedRoute>
            <MainLayout><TripPlanner /></MainLayout>
          </ProtectedRoute>
        } />

        {/* Public Pages */}
        <Route path="/contact" element={<MainLayout><ContactPage /></MainLayout>} />
        <Route path="/about" element={<MainLayout><AboutPage /></MainLayout>} />
      </Routes>
    </Router>
  );
}

export default App;


