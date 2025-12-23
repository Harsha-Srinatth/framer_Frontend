import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom';
import { FaHome, FaChartLine, FaSearch, FaBars, FaTimes, FaExclamationTriangle, FaFlask } from 'react-icons/fa';
import { GiWheat } from 'react-icons/gi';

const Sidebar = () => {
  const navigate = useNavigate();
  const [activePath, setActivePath] = useState(window.location.pathname);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  useEffect(() => {
    const handleLocationChange = () => {
      setActivePath(window.location.pathname);
    };
    
    window.addEventListener('popstate', handleLocationChange);
    handleLocationChange();
    
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
    };
  }, []);

  const handleNavigation = (path, e) => {
    e.preventDefault();
    navigate(path);
    setActivePath(path);
    setIsMobileOpen(false);
  };

  const navItems = [
    { path: '/dashboard', label: 'Crop Recommendation', icon: FaChartLine },
    { path: '/image-decise', label: 'Disease Detection', icon: FaSearch }
  ];

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-green-600 text-white rounded-lg shadow-lg hover:bg-green-700 transition-colors"
      >
        {isMobileOpen ? <FaTimes className="w-6 h-6" /> : <FaBars className="w-6 h-6" />}
      </button>

      {/* Sidebar */}
      <div className={`
        bg-gradient-to-b from-green-600 to-green-700 h-screen w-64 border-r border-green-800 fixed left-0 top-0 overflow-y-auto transition-transform duration-300 z-40
        ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        shadow-2xl
      `}>
        <div className='p-6'>
          {/* Logo Section */}
          <div className='flex flex-col items-center justify-center mb-8 pt-4'>
            <div className="bg-white rounded-full p-3 mb-3 shadow-lg">
              <GiWheat className="text-3xl text-green-600" />
            </div>
            <h1 className='text-2xl font-bold text-white'>Farmer</h1>
            <p className='text-xs text-green-100 mt-1'>Crop Assistant</p>
          </div>

          {/* Navigation - Ordered by Priority */}
          <nav className='flex flex-col space-y-2'>
            <Link
              to='/'
              onClick={(e) => handleNavigation('/', e)}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                activePath === '/' 
                  ? 'bg-white text-green-700 font-semibold shadow-lg transform scale-105' 
                  : 'text-white hover:bg-green-800 hover:shadow-md'
              }`}
            >
              <FaHome className={`text-lg shrink-0 ${activePath === '/' ? 'text-green-600' : 'text-green-200'}`} />
              <span className="whitespace-nowrap">Home</span>
            </Link>

            <Link
              to='/dashboard'
              onClick={(e) => handleNavigation('/dashboard', e)}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                activePath === '/dashboard' 
                  ? 'bg-white text-green-700 font-semibold shadow-lg transform scale-105' 
                  : 'text-white hover:bg-green-800 hover:shadow-md'
              }`}
            >
              <FaChartLine className={`text-lg shrink-0 ${activePath === '/dashboard' ? 'text-green-600' : 'text-green-200'}`} />
              <span className="whitespace-nowrap">Crop Recommendation</span>
            </Link>
            
            <Link
              to='/image-decise'
              onClick={(e) => handleNavigation('/image-decise', e)}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                activePath === '/image-decise' 
                  ? 'bg-white text-green-700 font-semibold shadow-lg transform scale-105' 
                  : 'text-white hover:bg-green-800 hover:shadow-md'
              }`}
            >
              <FaSearch className={`text-lg shrink-0 ${activePath === '/image-decise' ? 'text-green-600' : 'text-green-200'}`} />
              <span className="whitespace-nowrap">Disease Detection</span>
            </Link>

            <Link
              to='/loss-prevention'
              onClick={(e) => handleNavigation('/loss-prevention', e)}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                activePath === '/loss-prevention' 
                  ? 'bg-white text-green-700 font-semibold shadow-lg transform scale-105' 
                  : 'text-white hover:bg-green-800 hover:shadow-md'
              }`}
            >
              <FaExclamationTriangle className={`text-lg shrink-0 ${activePath === '/loss-prevention' ? 'text-green-600' : 'text-green-200'}`} />
              <span className="whitespace-nowrap">Loss Prevention</span>
            </Link>

            <Link
              to='/fertilizer'
              onClick={(e) => handleNavigation('/fertilizer', e)}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                activePath === '/fertilizer' 
                  ? 'bg-white text-green-700 font-semibold shadow-lg transform scale-105' 
                  : 'text-white hover:bg-green-800 hover:shadow-md'
              }`}
            >
              <FaFlask className={`text-lg shrink-0 ${activePath === '/fertilizer' ? 'text-green-600' : 'text-green-200'}`} />
              <span className="whitespace-nowrap">Fertilizer Guide</span>
            </Link>
          </nav>

          {/* Footer */}
          <div className="mt-auto pt-8 border-t border-green-500">
            <p className="text-xs text-green-100 text-center">
              © 2025 Farmer Assistant
            </p>
          </div>
        </div>
      </div>

      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-30"
          onClick={() => setIsMobileOpen(false)}
        />
      )}
    </>
  )
}

export default Sidebar
