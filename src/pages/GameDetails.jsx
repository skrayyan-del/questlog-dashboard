import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import '../App.css';

function GameDetails() {
  const { id } = useParams();
  const [game, setGame] = useState(null);
  const [apiData, setApiData] = useState(null); 
  const [loading, setLoading] = useState(true);

  // 🔑 1. PASTE YOUR RAWG API KEY RIGHT HERE:
  const RAWG_API_KEY = 'e18a94bd8b0a4281bc951856d34c65ed';

  useEffect(() => {
    const fetchGameData = async () => {
      try {
        // 2. Fetch YOUR personal data from your MongoDB database
        const dbResponse = await fetch(`https://questlog-backend-xk7u.onrender.com/api/logs/${id}`);
        const dbData = await dbResponse.json();
        setGame(dbData);

        // 3. Simultaneously ask the RAWG API for the official game art!
        if (dbData.gameTitle && RAWG_API_KEY !== 'PASTE_YOUR_API_KEY_HERE') {
          const rawgResponse = await fetch(`https://api.rawg.io/api/games?search=${dbData.gameTitle}&key=${RAWG_API_KEY}`);
          const rawgData = await rawgResponse.json();
          
          // Grab the best match (the first result)
          if (rawgData.results && rawgData.results.length > 0) {
            setApiData(rawgData.results[0]);
          }
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchGameData();
  }, [id]);

  if (loading) return <div className="app-container"><h2 style={{color: 'var(--text-muted)', textAlign: 'center'}}>Loading database...</h2></div>;
  if (!game) return <div className="app-container"><h2 style={{color: 'var(--danger)', textAlign: 'center'}}>Game not found.</h2></div>;

  return (
    <div className="app-container" style={{ maxWidth: '1000px' }}>
      <Link to="/" className="btn-cancel" style={{ display: 'inline-block', marginBottom: '20px', textDecoration: 'none', padding: '10px 15px', borderRadius: '8px' }}>
        ← Back to Library
      </Link>

      {/* --- THE CINEMATIC HERO BANNER --- */}
      <div style={{ 
        position: 'relative', height: '400px', borderRadius: '16px', overflow: 'hidden',
        marginBottom: '30px', boxShadow: '0 10px 25px rgba(0,0,0,0.5)'
      }}>
        <img 
          src={apiData?.background_image || 'https://images.unsplash.com/photo-1552820728-8b83bb6b773f?q=80&w=1000&auto=format&fit=crop'} 
          alt={game.gameTitle}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        {/* Dark gradient so the text pops */}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, #0f172a 0%, transparent 100%)' }}></div>
        
        {/* Title floating over the image */}
        <div style={{ position: 'absolute', bottom: '30px', left: '30px' }}>
          <h1 style={{ fontSize: '4rem', margin: '0', color: 'white', textShadow: '2px 2px 4px rgba(0,0,0,0.8)' }}>
            {game.gameTitle}
          </h1>
          {apiData && (
            <p style={{ color: '#cbd5e1', fontSize: '1.2rem', margin: '10px 0 0 0', textShadow: '1px 1px 2px rgba(0,0,0,0.8)' }}>
              Released: {apiData.released || 'Unknown'} • Global Rating: {apiData.rating}/5
            </p>
          )}
        </div>
      </div>

      {/* --- THE DATA GRID --- */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '30px' }}>
        
        {/* Left Column: YOUR Database Data */}
        <div style={{ backgroundColor: 'var(--card-bg)', padding: '25px', borderRadius: '12px', height: 'fit-content' }}>
          <h3 style={{ color: 'var(--accent-color)', marginTop: 0 }}>My Playthrough</h3>
          <div style={{ marginBottom: '20px' }}>
            <span style={{ fontSize: '2.5rem', fontWeight: 'bold' }}>⭐ {game.rating}<span style={{fontSize: '1.2rem', color: 'var(--text-muted)'}}>/10</span></span>
          </div>
          <span className={`status-tag status-${game.status.replace(/\s+/g, '-').toLowerCase()}`} style={{ fontSize: '1.1rem' }}>
            {game.status}
          </span>
        </div>

        {/* Right Column: Review & API Info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ backgroundColor: 'var(--card-bg)', padding: '25px', borderRadius: '12px' }}>
            <h3 style={{ color: 'var(--accent-color)', marginTop: 0 }}>My Review</h3>
            <p style={{ color: 'var(--text-main)', lineHeight: '1.6', whiteSpace: 'pre-wrap', margin: 0, fontSize: '1.1rem' }}>
              {game.reviewText || "No review written yet."}
            </p>
          </div>

          {apiData && apiData.genres && (
            <div style={{ backgroundColor: 'var(--card-bg)', padding: '25px', borderRadius: '12px' }}>
              <h3 style={{ color: 'var(--text-muted)', marginTop: 0, fontSize: '1rem', textTransform: 'uppercase' }}>Official Genres</h3>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {apiData.genres.map(genre => (
                  <span key={genre.id} style={{ backgroundColor: '#334155', color: 'white', padding: '6px 14px', borderRadius: '20px', fontSize: '0.9rem' }}>
                    {genre.name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default GameDetails;