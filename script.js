//Github : https://github.com/Rinmochi/Movie-Finder
//Discord : Rinmochi 

// Movie Finder app script
/*
 This file contains the complete client-side logic for a movie search
 interface powered by the OMDB API.

 The script is responsible for:
 - enhancing the page appearance through injected CSS,
 - binding interactive behavior for search controls,
 - performing API requests with proper asynchronous handling,
 - rendering results dynamically into the DOM,
 - reporting status and error messages to the user,
 - and keeping the UI responsive while requests are in progress.
*/

const API_KEY = "5ce6e17b"; // OMDB API key used for all search requests

// Cache main DOM elements once so they can be reused efficiently.
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const resultsDiv = document.getElementById("results");
const statusText = document.getElementById("status");

// initializeUI is the entry point for page enhancements.
// It wires together styling, event handling, and any startup text updates.
function initializeUI() {
  injectDynamicStyles();
  setupEventListeners();
  enhanceElements();
}

// injectDynamicStyles creates a <style> block at runtime and appends it to <head>.
// This allows the entire UI polish to be delivered from JavaScript without
// requiring separate stylesheet files.
function injectDynamicStyles() {
  const style = document.createElement("style");
  style.textContent = `
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    body {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      min-height: 100vh;
      padding: 20px;
    }

    .app {
      max-width: 1200px;
      margin: 0 auto;
      background: rgba(255, 255, 255, 0.95);
      border-radius: 20px;
      padding: 40px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
      backdrop-filter: blur(10px);
    }

    h1 {
      text-align: center;
      color: #333;
      margin-bottom: 30px;
      font-size: 2.5em;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      animation: slideDown 0.6s ease-out;
    }

    @keyframes slideDown {
      from {
        opacity: 0;
        transform: translateY(-20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .search-box {
      display: flex;
      gap: 10px;
      margin-bottom: 30px;
      animation: slideUp 0.6s ease-out 0.2s both;
    }

    @keyframes slideUp {
      from {
        opacity: 0;
        transform: translateY(20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    #searchInput {
      flex: 1;
      padding: 15px 20px;
      border: 2px solid #e0e0e0;
      border-radius: 10px;
      font-size: 1em;
      transition: all 0.3s ease;
      outline: none;
    }

    #searchInput:focus {
      border-color: #667eea;
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
      transform: translateY(-2px);
    }

    #searchBtn {
      padding: 15px 35px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      border-radius: 10px;
      font-size: 1em;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
    }

    #searchBtn:hover {
      transform: translateY(-3px);
      box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6);
    }

    #searchBtn:active {
      transform: translateY(-1px);
    }

    #searchBtn.loading {
      opacity: 0.7;
      cursor: not-allowed;
    }

    #status {
      text-align: center;
      margin-bottom: 20px;
      min-height: 20px;
      color: #667eea;
      font-weight: 500;
      animation: fadeIn 0.3s ease;
    }

    @keyframes fadeIn {
      from {
        opacity: 0;
      }
      to {
        opacity: 1;
      }
    }

    #status.error {
      color: #e74c3c;
    }

    #status.success {
      color: #27ae60;
    }

    .loading-spinner {
      display: inline-block;
      width: 20px;
      height: 20px;
      border: 3px solid rgba(102, 126, 234, 0.3);
      border-radius: 50%;
      border-top-color: #667eea;
      animation: spin 0.8s linear infinite;
      margin-right: 8px;
    }

    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }

    #results {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 20px;
      animation: fadeIn 0.5s ease;
    }

    .movie {
      background: white;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
      transition: all 0.3s ease;
      cursor: pointer;
      border: 2px solid transparent;
      animation: movieEntry 0.4s ease;
    }

    @keyframes movieEntry {
      from {
        opacity: 0;
        transform: scale(0.95);
      }
      to {
        opacity: 1;
        transform: scale(1);
      }
    }

    .movie:hover {
      transform: translateY(-8px);
      box-shadow: 0 12px 30px rgba(0, 0, 0, 0.2);
      border-color: #667eea;
    }

    .movie img {
      width: 100%;
      height: 300px;
      object-fit: cover;
      background: linear-gradient(135deg, #f5f5f5 0%, #e0e0e0 100%);
    }

    .movie h3 {
      padding: 15px;
      color: #333;
      font-size: 1.1em;
      margin: 0;
      word-break: break-word;
      min-height: 50px;
      display: flex;
      align-items: center;
    }

    .movie p {
      padding: 0 15px 15px;
      color: #767676;
      margin: 0;
      font-size: 0.95em;
      font-weight: 500;
    }

    .movie:hover h3 {
      color: #667eea;
    }

    .empty-state {
      text-align: center;
      padding: 60px 20px;
      color: #999;
    }

    .empty-state-icon {
      font-size: 4em;
      margin-bottom: 20px;
      opacity: 0.5;
    }

    .empty-state h2 {
      color: #666;
      margin-bottom: 10px;
    }

    .clear-btn {
      display: inline-block;
      padding: 10px 20px;
      background: #e0e0e0;
      color: #333;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      margin-top: 10px;
      font-weight: 500;
      transition: all 0.3s ease;
    }

    .clear-btn:hover {
      background: #d0d0d0;
      transform: scale(1.05);
    }

    @media (max-width: 768px) {
      .app {
        padding: 20px;
      }

      h1 {
        font-size: 1.8em;
        margin-bottom: 20px;
      }

      .search-box {
        flex-direction: column;
      }

      #results {
        grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
        gap: 15px;
      }

      .movie h3 {
        font-size: 0.95em;
        padding: 10px;
      }
    }
  `;
  document.head.appendChild(style);
}

// setupEventListeners attaches the interactive behavior for the search UI.
// It supports both button clicks and pressing Enter inside the search field.
function setupEventListeners() {
  searchBtn.addEventListener("click", performSearch);
  searchInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") performSearch();
  });
  searchInput.addEventListener("focus", () => {
    searchInput.style.borderColor = "#667eea";
  });
}

// performSearch validates input and prevents empty searches.
// It also updates the button state so users know the request is in progress.
function performSearch() {
  const query = searchInput.value.trim();

  if (!query) {
    setStatus("⚠️ Please enter a movie title to search", "error");
    return;
  }

  searchBtn.classList.add("loading");
  searchBtn.disabled = true;
  fetchMovies(query);
}

// fetchMovies performs the OMDB search call and processes response data.
// It keeps the UI responsive by showing status updates and by managing the
// loading state of the search button.
async function fetchMovies(query) {
  try {
    setStatus("🔍 Searching for movies...");

    const response = await fetch(
      `https://www.omdbapi.com/?apikey=${API_KEY}&s=${query}`
    );

    const data = await response.json();

    if (data.Response === "False") {
      // OMDB API returns Response: "False" when no matches are found.
      setStatus("🎬 No movies found. Try a different search!", "error");
      renderMovies([]);
      return;
    }

    // When results are available, display the count and render the movie cards.
    setStatus(`✅ Found ${data.Search.length} movie(s)!`, "success");
    renderMovies(data.Search);

  } catch (error) {
    // A network or JSON parsing error is handled gracefully.
    console.error(error);
    setStatus("❌ Error fetching data. Please try again.", "error");
    renderMovies([]);
  } finally {
    // Always clear the loading state after the request finishes.
    searchBtn.classList.remove("loading");
    searchBtn.disabled = false;
  }
}

// setStatus updates the visible status bar and applies semantic styling.
// It separates the display message from the status type so the same helper
// can show neutral, success, or error information consistently.
function setStatus(message, type = "") {
  statusText.innerText = message;
  statusText.className = type ? type : "";
}

// renderMovies is responsible for turning the movie data into DOM cards.
// It clears previous results, renders an empty-state message when there are no
// movies, and creates an animated card for each found movie.
function renderMovies(movies) {
  resultsDiv.innerHTML = "";

  if (movies.length === 0) {
    resultsDiv.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <div class="empty-state-icon">🍿</div>
        <h2>No Movies Found</h2>
        <p>Try searching for your favorite movie or actor</p>
      </div>
    `;
    return;
  }

  movies.forEach((movie, index) => {
    const div = document.createElement("div");
    div.className = "movie";
    div.style.animationDelay = `${index * 0.05}s`;

    const posterUrl = movie.Poster !== "N/A" ? movie.Poster : "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='150'%3E%3Crect fill='%23ddd' width='100' height='150'/%3E%3Ctext x='50' y='75' text-anchor='middle' dy='.3em' fill='%23999' font-size='12'%3ENo Poster%3C/text%3E%3C/svg%3E";

    div.innerHTML = `
      <img src="${posterUrl}" alt="${movie.Title}">
      <h3>${movie.Title}</h3>
      <p>${movie.Year}</p>
    `;

    div.addEventListener("mouseenter", () => {
      div.style.transform = "translateY(-8px)";
    });

    div.addEventListener("mouseleave", () => {
      div.style.transform = "translateY(0)";
    });

    resultsDiv.appendChild(div);
  });
}

// enhanceElements updates the initial text and placeholder hints.
// This helper ensures the interface is user-friendly from the first render,
// with clear guidance on how to use the search input.
function enhanceElements() {
  searchInput.placeholder = "Search for a movie, actor, or director...";
  searchBtn.textContent = "🔍 Search";
}

// Initialize when DOM is ready
document.addEventListener("DOMContentLoaded", initializeUI);