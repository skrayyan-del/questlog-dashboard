import { useState, useEffect } from 'react';
import '../App.css';

function Home() {
  const [genreRows, setGenreRows] = useState([]);
  const [searchGames, setSearchGames] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [selectedGame, setSelectedGame] = useState(null);
  const [gameDetails, setGameDetails] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  // NEW: Background Memories
  const [hoveredBg, setHoveredBg] = useState(null);
  const [idleBg, setIdleBg] = useState('');

  // 🔑 1. PASTE YOUR API KEY HERE:
  const RAWG_API_KEY = 'e18a94bd8b0a4281bc951856d34c65ed';

  // 2. Fetch the Netflix Layout
  const fetchNetflixLayout = async () => {
    setLoading(true);
    setIsSearching(false);
    
    const genres = [
      { name: 'Action', slug: 'action' },
      { name: 'Role-Playing (RPG)', slug: 'role-playing-games-rpg' },
      { name: 'Shooters', slug: 'shooter' },
      { name: 'Adventure', slug: 'adventure' },
      { name: 'Racing', slug: 'racing' },
      { name: 'Strategy', slug: 'strategy' }
    ];

    try {
      const promises = genres.map(async (g) => {
        const res = await fetch(`https://api.rawg.io/api/games?key=${RAWG_API_KEY}&genres=${g.slug}&ordering=-added&page_size=7`);
        const data = await res.json();
        return { title: g.name, games: data.results };
      });
      
      const results = await Promise.all(promises);
      setGenreRows(results);
    } catch (error) { console.error(error); } finally { setLoading(false); }
  };

  useEffect(() => { fetchNetflixLayout(); }, []);

  // 3. The Search Engine
  useEffect(() => {
    if (searchTerm.trim() === '') {
      setIsSearching(false);
      return; 
    }
    const delayDebounceFn = setTimeout(async () => {
      setLoading(true);
      setIsSearching(true);
      try {
        const response = await fetch(`https://api.rawg.io/api/games?key=${RAWG_API_KEY}&search=${searchTerm}&page_size=40`);
        const data = await response.json();
        setSearchGames(data.results);
      } catch (error) { console.error(error); } finally { setLoading(false); }
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  // 4. NEW: The Background Cycler!
  useEffect(() => {
    let allGames = [];
    if (isSearching) {
      allGames = searchGames;
    } else {
      // Gather every game currently on the screen into one big list
      genreRows.forEach(row => { allGames = [...allGames, ...row.games] });
    }

    if (allGames.length === 0) return;

    // Set the first image immediately
    if (!idleBg) setIdleBg(allGames[0].background_image);

    // Change the image every 4 seconds
    const interval = setInterval(() => {
      const randomGame = allGames[Math.floor(Math.random() * allGames.length)];
      setIdleBg(randomGame.background_image);
    }, 4000);

    return () => clearInterval(interval);
  }, [genreRows, searchGames, isSearching]); // Re-run if the games on screen change

  // 5. Modal & Add to Library Logic
  const openModal = async (game) => {
    setSelectedGame(game);
    setLoadingDetails(true);
    try {
      const response = await fetch(`https://api.rawg.io/api/games/${game.id}?key=${RAWG_API_KEY}`);
      const data = await response.json();
      setGameDetails(data);
    } catch (error) { console.error(error); } finally { setLoadingDetails(false); }
  };

  const closeModal = () => { setSelectedGame(null); setGameDetails(null); };

  const addToLibrary = async (game) => {
    const newLog = { gameTitle: game.name, rating: 5, status: 'Currently Playing', reviewText: 'Added from Discovery!' };
    try {
      const response = await fetch('https://questlog-backend-xk7u.onrender.com/api/logs', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(newLog) });
      if (response.ok) { alert(`🎉 ${game.name} added to Library!`); closeModal(); }
    } catch (error) { console.error('Error', error); }
  };

  // UPDATED: Game Card now tracks Mouse Enter and Mouse Leave
  const GameCard = ({ game, className = "game-card" }) => (
    <div 
      className={className} 
      onClick={() => openModal(game)}
      onMouseEnter={() => setHoveredBg(game.background_image)} /* Sets background to THIS game */
      onMouseLeave={() => setHoveredBg(null)} /* Goes back to the random cycle */
      style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', cursor: 'pointer' }}
    >
      <img src={game.background_image || 'https://via.placeholder.com/300x200'} alt={game.name} style={{ width: '100%', height: '160px', objectFit: 'cover' }} />
      <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <h3 style={{ margin: '0 0 10px 0', fontSize: '1.2rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{game.name}</h3>
        <p style={{ margin: '0', color: 'var(--text-muted)' }}>⭐ {game.rating}/5</p>
      </div>
    </div>
  );

  return (
    <>
      {/* THE LIVING BACKGROUND DIV */}
      <div 
        className="living-background" 
        style={{ backgroundImage: `url(${hoveredBg || idleBg})` }} 
      />

      <div className="app-container">
        <header className="header" style={{ marginBottom: '40px' }}>
          <h1>Discover Games</h1>
          <div style={{ display: 'flex', gap: '10px', marginTop: '20px', justifyContent: 'center' }}>
            <input 
              type="text" 
              placeholder="Start typing to search..." 
              value={searchTerm} 
              onChange={(e) => setSearchTerm(e.target.value)} 
              style={{ width: '100%', maxWidth: '500px', padding: '15px 25px', borderRadius: '30px', fontSize: '1.1rem' }} 
            />
          </div>
        </header>

        {loading ? (
          <h2 style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Loading Database...</h2>
        ) : isSearching ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '20px' }}>
            {searchGames.length > 0 ? searchGames.map(game => <GameCard key={game.id} game={game} />) : <p style={{color: 'white'}}>No games found.</p>}
          </div>
        ) : (
          <div>
            {genreRows.map((row, index) => (
              <div key={index} className="genre-section">
                <h2 className="genre-title">{row.title}</h2>
                <div className="genre-row">
                  {row.games.map(game => <GameCard key={game.id} game={game} className="game-card carousel-card" />)}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* MODAL OVERLAY (Unchanged) */}
        {selectedGame && (
          <div className="modal-overlay" onClick={closeModal}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <button className="modal-close" onClick={closeModal}>✕</button>
                <img src={selectedGame.background_image} alt={selectedGame.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, var(--card-bg) 0%, transparent 100%)' }}></div>
              </div>
              <div className="modal-body">
                <h2 style={{ fontSize: '2.5rem', margin: '0 0 10px 0', color: 'white' }}>{selectedGame.name}</h2>
                <div style={{ display: 'flex', gap: '15px', marginBottom: '20px' }}>
                  <span style={{ backgroundColor: '#000', padding: '5px 12px', borderRadius: '4px', border: '1px solid #3f3f46' }}>⭐ {selectedGame.rating} / 5</span>
                  <span style={{ backgroundColor: '#000', padding: '5px 12px', borderRadius: '4px', border: '1px solid #3f3f46' }}>📅 {selectedGame.released || 'TBA'}</span>
                </div>
                {loadingDetails ? ( <p style={{ color: 'var(--text-muted)' }}>Fetching game data...</p> ) : (
                  <>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '20px' }}>
                      {gameDetails?.genres?.map(g => <span key={g.id} style={{ backgroundColor: 'rgba(34, 197, 94, 0.2)', color: 'var(--accent-color)', padding: '4px 10px', borderRadius: '20px', fontSize: '0.85rem' }}>{g.name}</span>)}
                    </div>
                    <h3 style={{ color: 'var(--text-muted)', fontSize: '1rem', textTransform: 'uppercase' }}>About</h3>
                    <p style={{ lineHeight: '1.6', color: '#e4e4e7', whiteSpace: 'pre-wrap' }}>{gameDetails?.description_raw || "No description available."}</p>
                  </>
                )}
                <div style={{ marginTop: '30px', display: 'flex', justifyContent: 'flex-end' }}>
                  <button onClick={() => addToLibrary(selectedGame)} className="btn-save" style={{ width: 'auto', padding: '15px 30px', fontSize: '1.1rem' }}>➕ Add to Library</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default Home;
