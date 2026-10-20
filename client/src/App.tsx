import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home'
import RecentPartners from './pages/RecentPartners'
// import Sessions from './pages/scheduled-sessions';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path='/recent-partners' element={<RecentPartners />} />
        {/* <Route path='/scheduled-sessions' element={<Sessions/>}/> */}
      </Routes>
    </Router>
  );
}

export default App;
