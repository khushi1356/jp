// src/main.jsx

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import {
  createBrowserRouter,
  RouterProvider,
} from 'react-router-dom';

// Hamare Pages
import SignUpPage from './pages/SignUpPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import FreelancerDashboard from './pages/FreelancerDashboard.jsx';
import ClientDashboard from './pages/ClientDashboard.jsx';
import JobDetailsPage from './pages/JobDetailsPage';
import ProjectDetailsPage from './pages/ProjectDetailsPage';
import ApplicationDetailPage from './pages/ApplicationDetailPage.jsx';
// --- (STEP 1: NAYA PAGE IMPORT KAREIN) ---
import ReceivedApplicationsPage from './pages/ReceivedApplicationsPage.jsx'; 
import MyApplicationsPage from './pages/MyApplicationsPage.jsx';
// (Yeh file hum agle step mein banayenge)

// Hamara "Pehredaar" (Guard)
import ProtectedRoute from './components/ProtectedRoute.jsx';


const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      { path: '/register', element: <SignUpPage /> },
      { path: '/login', element: <LoginPage /> },
      
      // --- VIP Raaste ---
      {
        path: '/freelancer-dashboard',
        element: (<ProtectedRoute><FreelancerDashboard /></ProtectedRoute>),
      },
      {
        path: '/client-dashboard',
        element: (<ProtectedRoute><ClientDashboard /></ProtectedRoute>),
      },
      {
        path: '/job/:id', 
        element: (<ProtectedRoute><JobDetailsPage /></ProtectedRoute>),
      },
      {
        path: '/project/:id', 
        element: (<ProtectedRoute><ProjectDetailsPage /></ProtectedRoute>),
      },

      // --- (STEP 2: NAYA RAASTA ADD KAREIN) ---
      {
        path: '/received-applications', // Naya Raasta
        element: (
          <ProtectedRoute>
            <ReceivedApplicationsPage />
          </ProtectedRoute>
        ),
      },
      // --- NAYA RAASTA END ---
      // --- (STEP 2: NAYA RAASTA ADD KAREIN) ---
      {
        path: '/application/:id', // Naya Application Detail ka raasta
        element: (
          <ProtectedRoute>
            <ApplicationDetailPage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/my-applications', // Freelancer ke liye naya raasta
        element: (
          <ProtectedRoute>
            <MyApplicationsPage />
          </ProtectedRoute>
        ),
      },
    ],
  },
]);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);