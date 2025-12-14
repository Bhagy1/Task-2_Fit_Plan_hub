import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Feed from './pages/Feed';
import PlanDetails from './pages/PlanDetails';
import TrainerDashboard from './pages/TrainerDashboard';
import TrainerProfile from './pages/TrainerProfile';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Navbar />
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route 
              path="/feed" 
              element={
                <PrivateRoute>
                  <Feed />
                </PrivateRoute>
              } 
            />
            <Route 
              path="/plan/:id" 
              element={
                <PrivateRoute>
                  <PlanDetails />
                </PrivateRoute>
              } 
            />
            <Route 
              path="/dashboard" 
              element={
                <PrivateRoute trainerOnly={true}>
                  <TrainerDashboard />
                </PrivateRoute>
              } 
            />
            <Route 
              path="/trainer/:id" 
              element={
                <PrivateRoute>
                  <TrainerProfile />
                </PrivateRoute>
              } 
            />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
