import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminLogin from './components/AdminLogin';
import AdminPanel from './components/AdminPanel';
import DriverLogin from './components/DriverLogin';
import DriverPanel from './components/DriverPanel';

import './App.css';

function App(){
  const token = localStorage.getItem('token');
  const adminToken = localStorage.getItem('adminToken');
  const driverToken = localStorage.getItem('driverToken');

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={ token ? <Home/> : <Navigate to="/login" /> } />
        <Route path="/login" element={<Login/>} />
        <Route path="/register" element={<Register/>} />
        <Route path="/admin-login" element={<AdminLogin/>} />
        <Route path="/admin-panel" element={ adminToken ? <AdminPanel/> : <Navigate to="/admin-login" /> } />
        <Route path="/driver-login" element={<DriverLogin/>} />
        <Route path="/driver-panel" element={ driverToken ? <DriverPanel/> : <Navigate to="/driver-login" /> } />
      </Routes>
    </BrowserRouter>
  );
}

createRoot(document.getElementById('root')).render(<App/>);
export default App;