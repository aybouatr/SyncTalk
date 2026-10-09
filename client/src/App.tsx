import { useState } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard'
import RecentPartners from './pages/RecentPartners'
// import Sessions from './pages/scheduled-sessions';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Dashboard />}/>
        <Route path='/Recent-Partners' element={<RecentPartners/>}/>
        {/* <Route path='/scheduled-sessions' element={<Sessions/>}/> */}
      </Routes>
    </Router>
  );
}

export default App
