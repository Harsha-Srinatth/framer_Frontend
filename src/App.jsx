import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './Home';
import Dashboard from './Dashboard';
import ImageDecise from './imageDecise';
import LossPrevention from './LossPrevention';
import FertilizerRecommendation from './FertilizerRecommendation';
import Sidebar from './SideBar/Sidebar';

const App = () => {
  return (
    <Router>
      <div className='flex min-h-screen bg-gray-50'>
        <Sidebar />
        <div className='flex-1 lg:ml-64 w-full'>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/image-decise" element={<ImageDecise />} />
            <Route path="/loss-prevention" element={<LossPrevention />} />
            <Route path="/fertilizer" element={<FertilizerRecommendation />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
};

export default App;
