import { useState } from "react";
import { Review } from "../models.js";
import { validateReview } from "../validation.js";
import { useValidatedForm } from "../hooks/useValidatedForm.js";
import { useAppState } from "../state.jsx";

const DEFAULT_AVATAR_CLASS =
  "flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-400/20 text-sm font-bold text-amber-300 ring-1 ring-amber-400/40";

function createInitialReviews() {
  const maya = new Review({
    username: "Maya Kowalski",
    rating: 9,
    reviewText:
      "Stunning sound design and wide-angle desert compositions. The second-act acoustic canyon sequence builds tension without relying on cheap exposition.",
    movieTitle: "",
    createdAt: new Date("2026-10-18T12:00:00Z"),
  });
  const devon = new Review({
    username: "Devon Lindqvist",
    rating: 8,
    reviewText:
      "Though the opening twenty minutes take their time establishing the orbital politics, the payoff in the final third is deeply rewarding.",
    movieTitle: "",
    createdAt: new Date("2026-10-12T12:00:00Z"),
  });
  devon.avatarClass =
    "flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky-400/20 text-sm font-bold text-sky-300 ring-1 ring-sky-400/40";
  return [maya, devon];
}

function ReviewCard({ review }) {
  return (
    <article className="review-item cinema-card cinema-animate-in min-w-0 space-y-3 p-5">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className={review.avatarClass ?? DEFAULT_AVATAR_CLASS} aria-hidden="true">{review.initials}</div>
          <div className="min-w-0">
            <h4 className="truncate text-sm font-bold text-white">{review.username}</h4>
            <time dateTime={review.isoDate} className="text-xs text-slate-400">{review.formattedDate}</time>
          </div>
        </div>
        <span className="cinema-tabular shrink-0 rounded-lg bg-amber-400/15 px-2.5 py-1 text-xs font-bold text-amber-300 ring-1 ring-amber-400/30">
          {review.ratingBadgeText}
        </span>
      </div>
      {review.movieTitle ? (
        <p className="text-xs font-semibold break-words text-amber-300">{review.movieTitle}</p>
      ) : null}
      <p className="text-sm leading-relaxed break-words text-slate-300">{review.reviewText}</p>
    </article>
  );
}

/**
 * Render the audience review form and the live community review list.
 * @param {{
 *   reviewUsernameRef: import("react").RefObject<HTMLInputElement>,
 *   reviewTextRef: import("react").RefObject<HTMLTextAreaElement>,
 * }} props
 */
export default function ReviewsSection({ reviewUsernameRef, reviewTextRef }) {
  const { state } = useAppState();
  const [reviews, setReviews] = useState(createInitialReviews);
  const activeMovie = state.activeMovie;

  const reviewForm = useValidatedForm({
    validate: validateReview,
    successMessage: "Your review has been added to the discussion!",
    onSuccess: (payload) => {
      const movie = state.activeMovie;
      if (!movie) return;
      const review = new Review({ ...payload, movieTitle: movie.titleWithYear });
      setReviews((previous) => [review, ...previous]);
    },
  });

  return (
    <section id="reviews-section" aria-labelledby="reviews-heading" className="space-y-8">
      <div className="cinema-section-header">
        <div>
          <h2 id="reviews-heading" className="text-2xl font-bold tracking-tight text-white">Reviews &amp; Comments</h2>
        </div>
        <p className="text-sm text-slate-400">Read community reviews or publish your own thoughts on the featured film.</p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5 lg:sticky lg:top-24 lg:self-start">
          <form id="review-form" action="#reviews-section" method="post" className="cinema-card space-y-4 p-6" noValidate onSubmit={reviewForm.handleSubmit}>
            <h3 className="text-lg font-bold text-white">Leave a Review or Comment</h3>
            <p className="text-xs text-slate-400">
              Reviewing: <strong id="review-target-movie" className="text-amber-300">{activeMovie?.titleWithYear ?? ""}</strong>
            </p>

            <div>
              <label htmlFor="review-username" className="cinema-label">Display Name <span className="text-amber-400">*</span></label>
              <input
                ref={reviewUsernameRef}
                id="review-username"
                name="username"
                type="text"
                maxLength={60}
                required
                placeholder="e.g., Alex Rivera"
                className="cinema-input"
                {...reviewForm.getFieldProps("username", "review-error")}
              />
            </div>

            <div>
              <label htmlFor="review-rating" className="cinema-label">Your Rating <span className="text-amber-400">*</span></label>
              <select
                id="review-rating"
                name="rating"
                required
                className="cinema-input"
                defaultValue="9"
                {...reviewForm.getFieldProps("rating", "review-error")}
              >
                <option value="">Select a rating (1-10)</option>
                <option value="10">10: Masterpiece</option>
                <option value="9">9: Superb</option>
                <option value="8">8: Great</option>
                <option value="7">7: Good</option>
                <option value="6">6: Worth Watching</option>
                <option value="5">5: Mixed</option>
                <option value="4">4: Below Average</option>
                <option value="3">3: Poor</option>
                <option value="2">2: Very Poor</option>
                <option value="1">1: Avoid</option>
              </select>
            </div>

            <div>
              <label htmlFor="review-text" className="cinema-label">Your Review <span className="text-amber-400">*</span></label>
              <textarea
                ref={reviewTextRef}
                id="review-text"
                name="reviewText"
                rows={4}
                maxLength={1000}
                required
                placeholder="Share your thoughts on cinematography, pacing, performances, and score..."
                className="cinema-input"
                {...reviewForm.getFieldProps("reviewText", "review-error")}
              ></textarea>
            </div>

            <div id="review-error" role="alert" className={`cinema-alert-error${reviewForm.error ? "" : " hidden"}`}>
              {reviewForm.errorMessage}
            </div>
            <div id="review-success" role="status" className={`cinema-alert-success${reviewForm.success ? "" : " hidden"}`}>
              {reviewForm.success ? reviewForm.successMessage : ""}
            </div>

            <button id="review-submit-btn" type="submit" className="cinema-btn-primary w-full">Publish Review</button>
          </form>
        </div>

        <div className="min-w-0 space-y-4 lg:col-span-7">
          <h3 className="sr-only">Community Reviews</h3>
          <div id="reviews-empty-state" className={`cinema-card p-8 text-center${reviews.length > 0 ? " hidden" : ""}`}>
            <p className="text-base font-semibold text-white">No reviews yet</p>
            <p className="mt-1 text-sm text-slate-400">Be the first viewer to share a review for this movie.</p>
          </div>

          <div id="reviews-list" className="space-y-4">
            {reviews.map((review, index) => (
              <ReviewCard key={`${review.username}-${review.isoDate}-${index}`} review={review} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
