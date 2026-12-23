export default function Footer() {
  return (
    <footer className="mt-20 border-t border-slate-800/80 bg-cinema-900/70">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <span className="text-base font-bold tracking-tight text-white">Movie Explorer Community</span>
            <p className="mt-1 max-w-md text-xs text-slate-400">
              A community-driven cinema discovery interface built with React and Tailwind CSS.
            </p>
          </div>
          <nav aria-label="Footer Navigation">
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-slate-300">
              <li><a href="#search-section" className="cinema-link hover:text-amber-400">Home &amp; Search</a></li>
              <li><a href="#movie-details-section" className="cinema-link hover:text-amber-400">Movie Details</a></li>
              <li><a href="#reviews-section" className="cinema-link hover:text-amber-400">Reviews</a></li>
              <li><a href="#community-section" className="cinema-link hover:text-amber-400">Community</a></li>
              <li><a href="#favorites-section" className="cinema-link hover:text-amber-400">Favorites</a></li>
              <li><a href="#auth-section" className="cinema-link hover:text-amber-400">Sign In / Register</a></li>
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
