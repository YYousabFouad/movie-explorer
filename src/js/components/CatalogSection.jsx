import { useState } from "react";
import { useAppState } from "../state.jsx";

const GENRE_OPTIONS = [
  { value: "", label: "All Genres" },
  { value: "sci-fi", label: "Science Fiction" },
  { value: "drama", label: "Drama" },
  { value: "mystery", label: "Mystery" },
  { value: "thriller", label: "Thriller" },
  { value: "adventure", label: "Adventure" },
];

function MovieCard({ movie, isSelected, isVisible, isFirst }) {
  const { state } = useAppState();
  return (
    <article
      data-movie-id={movie.id}
      data-selected={String(isSelected)}
      className={`movie-card cinema-card group flex flex-col overflow-hidden${isVisible ? "" : " hidden"}`}
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-cinema-950">
        <img
          src={movie.posterOrFallback}
          alt={`Poster for ${movie.title}`}
          width={400}
          height={600}
          decoding="async"
          fetchPriority={isFirst ? "high" : undefined}
          loading={isFirst ? undefined : "lazy"}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <span className="cinema-badge absolute top-3 right-3">{movie.badgeText}</span>
      </div>
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <p className="cinema-tabular text-xs font-medium text-slate-400">
            {movie.year} • <span className="text-slate-300">{movie.genreLabel.replace(/ • /g, " / ")}</span>
          </p>
          <h3 className="mt-2 text-base font-bold text-white transition-colors duration-150 group-hover:text-amber-400">
            {movie.title}
          </h3>
        </div>
        <div className="mt-4 border-t border-slate-800/80 pt-3">
          <a
            href="#movie-details-section"
            data-movie-id={movie.id}
            className="view-details-btn cinema-btn-secondary w-full"
            onClick={() => state.selectMovie(movie.id)}
          >
            View Movie Details &rarr;
          </a>
        </div>
      </div>
    </article>
  );
}

export default function CatalogSection() {
  const { state } = useAppState();
  const [query, setQuery] = useState("");
  const [genre, setGenre] = useState("");

  const movies = [...state.movies.values()];
  const normalizedQuery = query.trim().toLowerCase();
  const normalizedGenre = genre.trim().toLowerCase();
  const entries = movies.map((movie) => ({
    movie,
    visible: movie.matchesFilter(normalizedQuery, normalizedGenre),
  }));
  const visibleCount = entries.filter((entry) => entry.visible).length;
  const totalCount = movies.length;
  const summaryText =
    visibleCount === totalCount && !normalizedQuery && !normalizedGenre
      ? `Showing all ${totalCount} curated films in the catalog.`
      : `Showing ${visibleCount} of ${totalCount} curated films.`;

  return (
    <section id="search-section" aria-labelledby="hero-heading" className="space-y-12">
      <div className="relative overflow-hidden rounded-3xl border border-slate-800/90 bg-gradient-to-b from-cinema-850/95 via-cinema-900/95 to-cinema-950 p-6 shadow-2xl sm:p-10 lg:p-14">
        <div className="mx-auto max-w-4xl space-y-6 text-center">
          <h1 id="hero-heading" className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Discover, Rate &amp; <span className="text-amber-400">Discuss Cinema</span>
          </h1>
          <p className="mx-auto max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Explore curated releases, filter by genre, rate titles live, and build your personal watchlist.
          </p>

          <form id="search-form" action="#search-results-section" method="get" className="mt-8 text-left" noValidate onSubmit={(event) => event.preventDefault()}>
            <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-700/80 bg-cinema-950/90 p-3.5 shadow-lg sm:grid-cols-12">
              <div className="sm:col-span-7">
                <label htmlFor="search-input" className="cinema-label">Search by movie title, director, or keyword</label>
                <input
                  id="search-input"
                  name="query"
                  type="search"
                  maxLength={120}
                  placeholder="Search Chronicles of the Dune Horizon, Sci-Fi, 2025..."
                  autoComplete="off"
                  className="cinema-input"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </div>
              <div className="sm:col-span-3">
                <label htmlFor="search-genre" className="cinema-label">Filter by genre</label>
                <select
                  id="search-genre"
                  name="genre"
                  className="cinema-input"
                  value={genre}
                  onChange={(event) => setGenre(event.target.value)}
                >
                  {GENRE_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-end sm:col-span-2">
                <button id="search-submit-btn" type="submit" className="cinema-btn-primary w-full">Search Catalog</button>
              </div>
            </div>
          </form>
        </div>
      </div>

      <div id="search-results-section" className="space-y-6">
        <div className="cinema-section-header">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white">Movie Catalog &amp; Search Results</h2>
            <p id="search-results-summary" aria-live="polite" className="cinema-tabular text-sm text-slate-400">
              {summaryText}
            </p>
          </div>
          <p className="text-xs font-medium text-slate-400">Select any card to inspect details and submit a rating.</p>
        </div>

        <div id="search-loading" role="status" aria-live="polite" className="hidden rounded-2xl border border-slate-800 bg-cinema-900/80 p-8 text-center">
          <p className="text-base font-semibold text-white">Searching movie database...</p>
          <p className="mt-1 text-sm text-slate-400">Fetching matching titles, ratings, and poster metadata.</p>
        </div>

        <div id="search-error" role="alert" className="hidden rounded-2xl border border-rose-500/40 bg-rose-950/30 p-5 text-rose-200">
          <h3 className="text-sm font-semibold text-rose-200">Unable to load movie search results</h3>
          <p id="search-error-message" className="mt-1 text-sm text-rose-300/90">
            A network error occurred while communicating with the movie service. Please check your connection and try again.
          </p>
        </div>

        <div id="search-no-results" className={`rounded-2xl border border-slate-800 bg-cinema-900/60 p-10 text-center${visibleCount === 0 ? "" : " hidden"}`}>
          <h3 className="text-lg font-semibold text-white">No matching movies found</h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-400">
            We couldn't find any movies matching your search query. Try broadening your keywords or suggest a missing title below.
          </p>
        </div>

        <div id="search-results" className={`grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4${visibleCount === 0 ? " hidden" : ""}`}>
          {entries.map(({ movie, visible }, index) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              isSelected={state.activeMovieId === movie.id}
              isVisible={visible}
              isFirst={index === 0}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
