import { useEffect, useRef, useState } from "react";
import { useAppState } from "../state.jsx";

const RATING_VALUES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

/**
 * Render the spotlight movie panel with favorite toggle, live rating form,
 * quick reaction transfer, and selection swap animation.
 * @param {{ onTransferQuickComment: (draft: string) => void }} props
 */
export default function MovieDetailsSection({ onTransferQuickComment }) {
  const { state, lastEvent } = useAppState();
  const activeMovie = state.activeMovie;
  const panelRef = useRef(null);
  const [rating, setRating] = useState("9");
  const [quickComment, setQuickComment] = useState("");
  const [ratingFeedback, setRatingFeedback] = useState({
    visible: false,
    message: "Thank you! Your rating has been recorded.",
  });

  useEffect(() => {
    if (lastEvent?.type !== "movieSelected") return undefined;
    setRatingFeedback((previous) => ({ ...previous, visible: false }));

    const panel = panelRef.current;
    if (!panel) return undefined;
    panel.classList.remove("cinema-spotlight-swap");
    if (typeof requestAnimationFrame === "function") {
      const frameId = requestAnimationFrame(() => panel.classList.add("cinema-spotlight-swap"));
      return () => cancelAnimationFrame(frameId);
    }
    panel.classList.add("cinema-spotlight-swap");
    return undefined;
  }, [lastEvent]);

  if (!activeMovie) return null;

  const isFavorite = state.isFavorite();

  const handleRatingSubmit = (event) => {
    event.preventDefault();
    const score = Number(rating);
    if (state.rateActiveMovie(score)) {
      setRatingFeedback({
        visible: true,
        message: `Recorded your ${score}/10 rating for ${activeMovie.title}.`,
      });
    }
  };

  const handleQuickCommentClick = () => {
    const draft = quickComment.trim();
    onTransferQuickComment(draft);
    if (draft) setQuickComment("");
  };

  return (
    <section id="movie-details-section" aria-labelledby="movie-details-heading" className="space-y-6">
      <div className="cinema-section-header">
        <div>
          <h2 id="movie-details-heading" className="text-2xl font-bold tracking-tight text-white">Movie Details &amp; Rating</h2>
        </div>
        <p className="text-xs text-slate-400">Select any movie card above to inspect its full synopsis and submit a rating.</p>
      </div>

      <div id="details-loading" role="status" className="hidden rounded-2xl border border-slate-800 bg-cinema-900 p-8 text-center">
        <p className="text-sm font-medium text-slate-300">Loading movie details...</p>
      </div>
      <div id="details-error" role="alert" className="cinema-alert-error hidden p-5 text-sm">
        Could not load details for the selected movie. Please try again.
      </div>

      <article ref={panelRef} id="movie-details" className="cinema-panel overflow-hidden p-6 sm:p-8 lg:p-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4 xl:col-span-3">
            <div className="mx-auto max-w-xs overflow-hidden rounded-2xl border border-slate-700/80 bg-cinema-950 shadow-lg">
              <img
                id="details-poster"
                src={activeMovie.posterOrFallback}
                alt={`Poster for ${activeMovie.title}`}
                width={400}
                height={600}
                decoding="async"
                className="aspect-[2/3] w-full object-cover"
              />
            </div>
          </div>

          <div className="flex min-w-0 flex-col justify-between space-y-6 lg:col-span-8 xl:col-span-9">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="cinema-tabular flex flex-wrap items-center gap-2 text-xs font-semibold">
                  <span id="details-year" className="rounded-lg bg-amber-400/15 px-2.5 py-1 text-amber-300 ring-1 ring-amber-400/30">{activeMovie.year}</span>
                  <span id="details-genre" className="rounded-lg bg-slate-800 px-2.5 py-1 text-slate-200">{activeMovie.genreLabel}</span>
                  <span id="details-runtime" className="rounded-lg bg-slate-800/70 px-2.5 py-1 text-slate-400">{activeMovie.runtime}</span>
                </div>

                <button
                  id="details-favorite-btn"
                  type="button"
                  aria-pressed={String(isFavorite)}
                  className="cinema-btn-favorite"
                  onClick={() => state.toggleFavorite()}
                >
                  <span>{isFavorite ? "♥ Saved in Favorites" : "♥ Add to Favorites"}</span>
                </button>
              </div>

              <h3 id="details-title" className="text-2xl font-extrabold tracking-tight break-words text-white sm:text-4xl">{activeMovie.title}</h3>

              <div id="details-rating" className="flex flex-wrap items-center gap-6 rounded-2xl border border-slate-800 bg-cinema-950/75 px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <span id="details-score-badge" className="cinema-tabular flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400 text-base font-extrabold text-slate-950">{activeMovie.formattedRating}</span>
                  <div>
                    <span className="block text-xs font-semibold text-white">Community Rating</span>
                    <span id="details-vote-count" className="cinema-tabular block text-xs text-slate-400">{activeMovie.voteSummary}</span>
                  </div>
                </div>
                <div className="hidden h-8 w-px bg-slate-800 sm:block" aria-hidden="true"></div>
                <div className="text-xs text-slate-300">
                  <span className="block font-semibold text-white">Director</span>
                  <span id="details-director" className="text-slate-400">{activeMovie.director}</span>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-slate-200">Plot Overview</h4>
                <p id="details-plot" className="max-w-[65ch] text-sm leading-relaxed break-words text-slate-300 sm:text-base">
                  {activeMovie.plot}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 border-t border-slate-800 pt-6 xl:grid-cols-12">
              <form id="rating-form" action="#movie-details-section" method="post" className="space-y-3 xl:col-span-7" noValidate onSubmit={handleRatingSubmit}>
                <fieldset>
                  <legend className="text-sm font-semibold text-white">
                    Rate This Movie <span className="text-xs font-normal text-slate-400">(Select 1 to 10 stars)</span>
                  </legend>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {RATING_VALUES.map((value) => (
                      <label key={value} className="cursor-pointer">
                        <input
                          type="radio"
                          name="user-rating"
                          value={value}
                          checked={rating === String(value)}
                          onChange={() => setRating(String(value))}
                          className="peer sr-only"
                        />
                        <span className="cinema-rating-pill">{value}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button id="rating-submit-btn" type="submit" className="cinema-btn-primary py-2 text-xs">Submit Rating</button>
                  <a href="#review-form" className="cinema-link rounded-xl border border-slate-700 bg-cinema-950 px-4 py-2 text-xs font-medium text-slate-200 transition-colors duration-150 hover:border-slate-500 hover:text-white">Write a Full Review Below</a>
                </div>

                <p id="rating-feedback" role="status" className={`${ratingFeedback.visible ? "" : "hidden "}text-xs font-medium text-emerald-400`}>
                  {ratingFeedback.message}
                </p>
              </form>

              <div className="rounded-2xl border border-slate-800 bg-cinema-950/60 p-4 xl:col-span-5">
                <h4 className="text-xs font-semibold text-amber-400">Quick Reaction Note</h4>
                <p className="mt-1 text-xs text-slate-400">Jot down a quick reaction and transfer it directly to the review form below.</p>
                <div className="mt-3 space-y-2.5">
                  <label htmlFor="details-quick-comment" className="sr-only">Quick comment on selected movie</label>
                  <textarea
                    id="details-quick-comment"
                    rows={2}
                    maxLength={1000}
                    placeholder={`What stood out to you in ${activeMovie.title}?`}
                    className="cinema-input"
                    value={quickComment}
                    onChange={(event) => setQuickComment(event.target.value)}
                  ></textarea>
                  <a id="quick-comment-link" href="#reviews-section" className="cinema-btn-secondary w-full" onClick={handleQuickCommentClick}>Post to Discussion Thread</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </article>
    </section>
  );
}
