        const apiKey = '9a63c5bd'; // <-- API Key
        const apiUrl = `https://www.omdbapi.com/?apikey=${apiKey}`;
        const searchForm = document.getElementById('search-form');
        const searchInput = document.getElementById('search-input');
        const movieGrid = document.getElementById('movie-grid');
        const resultsHeader = document.getElementById('results-header');
        const statusMessage = document.getElementById('status-message');
        const modal = document.getElementById('movie-details-modal');
        const modalBody = document.getElementById('modal-body');
        const modalCloseBtn = document.getElementById('modal-close-btn');
        document.addEventListener('DOMContentLoaded', () => fetchDefaultMovies('avengers'));
        searchForm.addEventListener('submit', handleSearch);
        modalCloseBtn.addEventListener('click', closeModal);
        window.addEventListener('click', (event) => {
            if (event.target == modal) {
                closeModal();
            }
        });
        function handleSearch(event) {
            event.preventDefault();
            const query = searchInput.value.trim();
            if (query) {
                fetchMoviesBySearch(query);
            } else {
                fetchDefaultMovies('avengers'); // Agar search khali hai to default movies dikhayein
            }
        }
        async function fetchDefaultMovies(defaultQuery) {
            resultsHeader.textContent = `Popular Results for "${defaultQuery}"`;
            await fetchMultiplePages(`&s=${encodeURIComponent(defaultQuery)}`);
        }

        async function fetchMoviesBySearch(query) {
            resultsHeader.textContent = `Results for "${query}"`;
            await fetchMultiplePages(`&s=${encodeURIComponent(query)}`);
        }

        async function fetchMultiplePages(baseParams) {
            showLoader();
            try {
                const page1Promise = fetch(`${apiUrl}${baseParams}&page=1`);
                const page2Promise = fetch(`${apiUrl}${baseParams}&page=2`);
                const responses = await Promise.all([page1Promise, page2Promise]);

                for (const response of responses) {
                    if (!response.ok) throw new Error('Network response was not ok');
                }

                const data1 = await responses[0].json();
                const data2 = await responses[1].json();

                let allMovies = [];
                if (data1.Response === "True" && data1.Search) allMovies.push(...data1.Search);
                if (data2.Response === "True" && data2.Search) allMovies.push(...data2.Search);

                if (allMovies.length > 0) {
                    displayMovies(allMovies);
                } else {
                    showError(data1.Error || "No movies found.");
                }

            } catch (error) {
                showError('Failed to fetch movies. Please try again later.');
                console.error('Error fetching data:', error);
            }
        }

        function displayMovies(movies) {
            hideStatus();
            movieGrid.innerHTML = '';
            
            movies.forEach(movie => {
                if (movie.Poster === 'N/A') {
                    return;
                    }

                const movieCard = document.createElement('div');
                movieCard.className = 'movie-card';
                
                const posterUrl = movie.Poster;
                
                movieCard.innerHTML = `
                    <img src="${posterUrl}" alt="${movie.Title} Poster" onerror="this.closest('.movie-card').style.display='none';">
                    <div class="movie-card-info">
                        <h3 class="movie-card-title">${movie.Title} (${movie.Year})</h3>
                    </div>
                `;
                
                movieCard.addEventListener('click', () => showMovieDetails(movie.imdbID));
                movieGrid.appendChild(movieCard);
            });
        }
        
        async function showMovieDetails(imdbId) {
            modalBody.innerHTML = '<div class="loader"></div>';
            modal.style.display = 'block';

            try {
                const response = await fetch(`${apiUrl}&i=${imdbId}`);
                if (!response.ok) throw new Error('Failed to fetch details');
                const movie = await response.json();
                
                const posterUrl = movie.Poster !== 'N/A' ? movie.Poster : 'https://placehold.co/500x750/1e293b/94a3b8?text=No+Image';
                const genres = movie.Genre.split(', ').map(g => `<span>${g}</span>`).join('');
                const youtubeSearchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(movie.Title + ' trailer')}`;

                modalBody.innerHTML = `
                    <div class="modal-poster">
                        <img src="${posterUrl}" alt="${movie.Title}" onerror="this.onerror=null;this.src='https://placehold.co/500x750/1e293b/94a3b8?text=No+Image';">
                    </div>
                    <div class="modal-details">
                        <h2>${movie.Title}</h2>
                        <div class="modal-meta">
                            <span><i class="fas fa-calendar-alt"></i> ${movie.Released}</span>
                            <span><i class="fas fa-clock"></i> ${movie.Runtime}</span>
                            <span><i class="fas fa-star"></i> ${movie.imdbRating} / 10</span>
                        </div>
                        <p class="modal-overview">${movie.Plot}</p>
                        <div class="modal-genres">
                            <strong>Genres:</strong> ${genres}
                        </div>
                        <a href="${youtubeSearchUrl}" target="_blank" class="btn-trailer">
                            <i class="fab fa-youtube"></i> Watch Trailer
                        </a>
                    </div>
                `;
            } catch (error) {
                modalBody.innerHTML = '<p>Sorry, details could not be loaded.</p>';
                console.error('Error fetching movie details:', error);
            }
        }
        
        function closeModal() {
            modal.style.display = 'none';
            modalBody.innerHTML = ''; 
        }

        function showLoader() {
            movieGrid.innerHTML = '';
            statusMessage.innerHTML = '<div class="loader"></div>';
            statusMessage.style.display = 'block';
        }

        function showError(message) {
            movieGrid.innerHTML = '';
            statusMessage.innerHTML = `<p>${message}</p>`;
            statusMessage.style.display = 'block';
        }

        function hideStatus() {
            statusMessage.innerHTML = '';
            statusMessage.style.display = 'none';
        }
