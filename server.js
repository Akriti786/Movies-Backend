import express from "express";
import axios from "axios";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());

const TMDB_BASE = "https://api.themoviedb.org/3";
const API_KEY = process.env.TMDB_KEY;

// TMDB helper
async function tmdb(path, params = {}) {
  try {
    const res = await axios.get(`${TMDB_BASE}${path}`, {
      params: { api_key: API_KEY, ...params },
    });
    return res.data;
  } catch (e) {
    throw e.response?.data || new Error(e.message);
  }
}

// Trending movies (all languages)
app.get("/api/trending", async (req, res) => {
  try {
    const data = await tmdb("/trending/movie/week", { language: "en-US" });
    res.json(data);
  } catch (e) {
    console.error("Trending error:", e);
    res.status(500).json({ error: "Failed to fetch trending" });
  }
});

// Movies by category/language
app.get("/api/movies", async (req, res) => {
  const { language, page = 1 } = req.query; // e.g., language=hi-IN
  try {
    const data = await tmdb("/discover/movie", {
      with_original_language: language || "en",
      sort_by: "popularity.desc",
      page,
    });
    res.json(data);
  } catch (e) {
    console.error("Movies error:", e);
    res.status(500).json({ error: "Failed to fetch movies" });
  }
});

// Search movies
app.get("/api/search", async (req, res) => {
  const { query, page = 1 } = req.query;
  if (!query) return res.json({ results: [] });

  try {
    const data = await tmdb("/search/movie", { query, page });
    res.json(data);
  } catch (e) {
    console.error("Search error:", e);
    res.status(500).json({ error: "Search failed" });
  }
});

// Movie details
app.get("/api/movie/:id", async (req, res) => {
  try {
    const data = await tmdb(`/movie/${req.params.id}`);
    res.json(data);
  } catch (e) {
    console.error("Movie details error:", e);
    res.status(500).json({ error: "Movie details error" });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Backend running on LAN IP http://<your-ip>:${PORT}`);
});
