require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose'); // <-- New: The Database Translator
const cors = require('cors');         // <-- New: The Security Bridge
const Log = require('./models/Log');

const app = express();
const PORT = 5000;

// Tell the server to use CORS and to understand JSON data
app.use(cors());
app.use(express.json()); 

// The link to your specific database (we will fill this in next)
const dbURI = process.env.MONGO_URI;
// Connect to the database
mongoose.connect(dbURI)
  .then(() => console.log('Connected to the QuestLog Database!'))
  .catch((err) => console.log('Database connection failed:', err));

app.get('/', (req, res) => {
  res.send('QuestLog backend is alive and running!');
});

// The door to receive new game logs
app.post('/api/logs', async (req, res) => {
  try {
    // 1. Read the data coming in from the user (the request body)
    // ADD STATUS HERE:
    const { gameTitle, rating, reviewText, status } = req.body;

    // 2. Package it using your blueprint
    const newLog = new Log({
      gameTitle: gameTitle,
      rating: rating,
      reviewText: reviewText,
      status: status // ADD STATUS HERE TOO:
    });

    // 3. Save it to MongoDB
    const savedLog = await newLog.save();

    // 4. Send a success message back
    res.status(201).json(savedLog);

  } catch (error) {
    console.log("Error saving game:", error);
    res.status(500).json({ error: "Failed to save the game log." });
  }
});

// 1. The DELETE route. It looks for the specific ID of the game in the URL.
app.delete('/api/logs/:id', async (req, res) => {
  try {
    // Finds the game by its unique MongoDB ID and deletes it
    await Log.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: 'Game deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete game' });
  }
});

// 1. The UPDATE route. It looks for the ID in the URL, and the new data in the body.
app.put('/api/logs/:id', async (req, res) => {
  try {
    const updatedLog = await Log.findByIdAndUpdate(
      req.params.id, 
      req.body, 
      { new: true } // This tells MongoDB to send us back the newly updated version
    );
    res.status(200).json(updatedLog);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update game' });
  }
});

// The door to retrieve all saved game logs
app.get('/api/logs', async (req, res) => {
  try {
    // Tell the database to find ALL logs
    const allLogs = await Log.find();
    
    // Send them back as a JSON list
    res.status(200).json(allLogs);
    
  } catch (error) {
    console.log("Error fetching games:", error);
    res.status(500).json({ error: "Failed to fetch game logs." });
  }
});

// NEW: Fetch a single game by its ID
app.get('/api/logs/:id', async (req, res) => {
  try {
    const game = await Log.findById(req.params.id);
    if (!game) {
      return res.status(404).json({ error: 'Game not found' });
    }
    res.status(200).json(game);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch game details' });
  }
});

// 1. The DELETE route. It looks for the specific ID of the game in the URL.
app.delete('/api/logs/:id', async (req, res) => {
  try {
    // Finds the game by its unique MongoDB ID and deletes it
    await Log.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: 'Game deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete game' });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});