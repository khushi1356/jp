// src/App.jsx

// 'Outlet' ek "khaali jagah" jaisa hai.
// Hamara "Map" (Router) decide karega ki is jagah par kya dikhana hai
// (kabhi Login page, kabhi Register page).
import { Outlet } from 'react-router-dom';

function App() {
  return (
    <div className="w-full min-h-screen bg-gray-100">
      {/* Outlet woh jagah hai jahan hamare pages dikhenge */}
      <Outlet />
    </div>
  );
}

export default App;