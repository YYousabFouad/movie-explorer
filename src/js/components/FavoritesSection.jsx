import { useAppState } from "../state.jsx";

function FavoriteCard({ movie }) {
  const { state } = useAppState();
  return (
    <article data-movie-id={movie.id} className="favorite-card cinema-card cinema-animate-in group flex flex-col overflow-hidden">
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-cinema-950">
        <img
          src={movie.posterOrFallback}
          alt={`Poster for ${movie.title}`}
          width={400}
          height={600}
          decoding="async"
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <span className="cinema-badge absolute top-3 left-3 text-amber-300">Saved</span>
      </div>
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <p className="cinema-tabular text-xs text-slate-400">
            {movie.year} • {movie.genreLabel.replace(/ • /g, " / ")}
          </p>
          <h3 className="mt-1 text-base font-bold text-white">{movie.title}</h3>
        </div>
        <div className="mt-4 flex flex-col gap-2 border-t border-slate-800 pt-3">
          <a
            href="#movie-details-section"
            data-movie-id={movie.id}
            className="view-details-btn cinema-btn-secondary w-full text-slate-200"
            onClick={() => state.selectMovie(movie.id)}
          >
            View Details
          </a>
          <button
            type="button"
            data-movie-id={movie.id}
            aria-label={`Remove ${movie.title} from favorites`}
            className="remove-favorite-btn cinema-btn-danger"
            onClick={() => state.removeFavorite(movie.id)}
          >
            Remove from Favorites
          </button>
        </div>
      </div>
    </article>
  );
}

export default function FavoritesSection() {
  const { state } = useAppState();
  const favorites = state.favorites;
  const favoriteMovies = [...favorites]
    .map((movieId) => state.getMovie(movieId))
    .filter(Boolean);

  return (
    <section id="favorites-section" aria-labelledby="favorites-heading" className="space-y-6">
      <div className="cinema-section-header">
        <div>
          <h2 id="favorites-heading" className="text-2xl font-bold tracking-tight text-white">Your Saved Favorites</h2>
        </div>
        <p className="text-sm text-slate-400">Movies you have bookmarked for quick access and rewatch nights.</p>
      </div>

      <div id="favorites-empty-state" className={`rounded-2xl border border-dashed border-slate-700 bg-cinema-900/50 p-10 text-center${favorites.size > 0 ? " hidden" : ""}`}>
        <h3 className="text-lg font-semibold text-white">Your favorites list is currently empty</h3>
        <p className="mx-auto mt-1 max-w-md text-sm text-slate-400">
          Explore the movie catalog above and click "Add to Favorites" on any title to build your personal collection.
        </p>
        <a href="#search-section" className="cinema-btn-primary mt-4 text-xs">Browse Movie Catalog</a>
      </div>

      <div id="favorites-list" className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {favoriteMovies.map((movie) => (
          <FavoriteCard key={movie.id} movie={movie} />
        ))}
      </div>
    </section>
  );
}
