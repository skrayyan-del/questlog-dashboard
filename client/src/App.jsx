import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home';
import Library from './pages/Library'; // We import your renamed file!
import GameDetails from './pages/GameDetails';
import './App.css'; 

function App() {
  return (
    <BrowserRouter>
      <nav className="global-nav">
        <Link to="/" className="nav-logo">🎮 QuestLog</Link>
        <div className="nav-links" style={{ display: 'flex', gap: '25px' }}>
          <Link to="/" className="nav-link">Discover</Link>
          <Link to="/library" className="nav-link">My Library</Link>
        </div>
      </nav>

      <div className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/library" element={<Library />} />
          <Route path="/game/:id" element={<GameDetails />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;