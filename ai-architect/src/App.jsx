import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import DesignAIPage from './pages/DesignAIPage';
import './index.css';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/designai" element={<DesignAIPage />} />
      </Routes>
    </BrowserRouter>
  );
}