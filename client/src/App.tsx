import { useState } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard'
import RecentPartners from './pages/RecentPartners'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Dashboard />}/>
        <Route path='/Recent-Partners' element={<RecentPartners/>}/>
      </Routes>
    </Router>
  );
}

export default App
