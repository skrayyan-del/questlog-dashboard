import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import '../App.css';

function Library() {
  const [gameTitle, setGameTitle] = useState('');
  const [rating, setRating] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [status, setStatus] = useState('Completed');
  const [editingId, setEditingId] = useState(null); 
  const [gamesList, setGamesList] = useState([]);
  
  // NEW: Search memory
  const [searchTerm, setSearchTerm] = useState('');

  const fetchGames = async () => {
    try {
      const response = await fetch('https://questlog-backend-xk7u.onrender.com/api/logs');
      const data = await response.json();
      setGamesList(data);
    } catch (error) {
      console.error('Error fetching games:', error);
    }
  };

  useEffect(() => { fetchGames(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault(); 
    const logData = { gameTitle, rating, reviewText, status }; 
    try {
      if (editingId) {
        await fetch(`https://questlog-backend-xk7u.onrender.com/api/logs/${editingId}`, {
          method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(logData),
        });
        setEditingId(null);
      } else {
        await fetch('https://questlog-backend-xk7u.onrender.com/api/logs', {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(logData),
        });
      }
      setGameTitle(''); setRating(''); setReviewText(''); setStatus('Completed');
      fetchGames();
    } catch (error) { console.error('Error:', error); }
  };

  const handleDelete = async (id) => {
    try {
      const response = await fetch(`https://questlog-backend-xk7u.onrender.com/api/logs/${id}`, { method: 'DELETE' });
      if (response.ok) fetchGames();
    } catch (error) { console.error('Error deleting game:', error); }
  };

  const handleEditClick = (game) => {
    setGameTitle(game.gameTitle); setRating(game.rating); setReviewText(game.reviewText); setStatus(game.status);
    setEditingId(game._id); 
  };

  // NEW: The magic filter! It only keeps games that match what you typed in the search box.
  const filteredGames = gamesList.filter(game => 
    game.gameTitle.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalGames = gamesList.length;
  const avgRating = totalGames > 0 ? (gamesList.reduce((acc, game) => acc + Number(game.rating), 0) / totalGames).toFixed(1) : 0;
  const completedGames = gamesList.filter(g => g.status === 'Completed').length;

  return (
    <div className="app-container">
      <header className="header">
        <h1>QuestLog Dashboard</h1>
        <p>{editingId ? "✨ Editing save file..." : "Log your latest adventure"}</p>
      </header>
        {/* NEW: Analytics Dashboard */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '40px' }}>
        <div style={{ backgroundColor: 'var(--card-bg)', padding: '20px', borderRadius: '12px', borderBottom: '4px solid var(--accent-color)', textAlign: 'center' }}>
          <h3 style={{ margin: '0 0 10px 0', color: 'var(--text-muted)', fontSize: '0.9rem', textTransform: 'uppercase' }}>Total Games</h3>
          <span style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'white' }}>{totalGames}</span>
        </div>
        <div style={{ backgroundColor: 'var(--card-bg)', padding: '20px', borderRadius: '12px', borderBottom: '4px solid var(--warning)', textAlign: 'center' }}>
          <h3 style={{ margin: '0 0 10px 0', color: 'var(--text-muted)', fontSize: '0.9rem', textTransform: 'uppercase' }}>Average Rating</h3>
          <span style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'white' }}>⭐ {avgRating}</span>
        </div>
        <div style={{ backgroundColor: 'var(--card-bg)', padding: '20px', borderRadius: '12px', borderBottom: '4px solid var(--success)', textAlign: 'center' }}>
          <h3 style={{ margin: '0 0 10px 0', color: 'var(--text-muted)', fontSize: '0.9rem', textTransform: 'uppercase' }}>Completed</h3>
          <span style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'white' }}>✅ {completedGames}</span>
        </div>
      </div>
      <form className="log-form" onSubmit={handleSubmit}>
        <div className="input-group">
          <input type="text" placeholder="Game Title" value={gameTitle} onChange={(e) => setGameTitle(e.target.value)} required />
          <input type="number" placeholder="Rating (1-10)" min="1" max="10" value={rating} onChange={(e) => setRating(e.target.value)} required />
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="Currently Playing">Currently Playing</option>
          <option value="Completed">Completed</option>
          <option value="Dropped">Dropped</option>
        </select>
        <textarea placeholder="Your review..." value={reviewText} onChange={(e) => setReviewText(e.target.value)} rows="4" />
        <div className="form-actions">
          <button type="submit" className={editingId ? "btn-update" : "btn-save"}>{editingId ? "Update Save" : "Save to Log"}</button>
          {editingId && <button type="button" className="btn-cancel" onClick={() => { setEditingId(null); setGameTitle(''); setRating(''); setReviewText(''); setStatus('Completed'); }}>Cancel</button>}
        </div>
      </form>

      {/* NEW: The Search Bar UI */}
      <div className="search-container">
        <h2>My Library</h2>
        <input 
          type="text" 
          placeholder="🔍 Search your games..." 
          value={searchTerm} 
          onChange={(e) => setSearchTerm(e.target.value)} 
          className="search-bar"
        />
      </div>

      <div className="games-grid">
        {/* WE USE filteredGames HERE INSTEAD OF gamesList */}
        {filteredGames.length === 0 ? (
          <div className="empty-state">No games found!</div>
        ) : (
          filteredGames.map((game) => (
            <div key={game._id} className="game-card">
              <div className="card-header">
                <h3>{game.gameTitle}</h3>
                <span className="rating-badge">{game.rating}/10</span>
              </div>
              <span className={`status-tag status-${game.status.replace(/\s+/g, '-').toLowerCase()}`}>{game.status}</span>
              <p className="review-text">{game.reviewText}</p>
              <div className="card-actions">
                <Link to={`/game/${game._id}`} className="btn-edit" style={{ backgroundColor: 'var(--accent-color)', textDecoration: 'none' }}>View Details</Link>
                <button className="btn-edit" onClick={() => handleEditClick(game)}>Edit</button>
                <button className="btn-delete" onClick={() => handleDelete(game._id)}>Delete</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Library;