import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render } from "@testing-library/react";
import App from "../src/js/App.jsx";
import {
  AppState,
  CommunitySubmission,
  Movie,
  MovieSuggestion,
  ProblemReport,
  Review,
  createAppState,
} from "../src/js/models.js";
import {
  FormValidator,
  ValidationRule,
  validateRegister,
  validateReport,
  validateReview,
  validateSignIn,
  validateSuggestion,
} from "../src/js/validation.js";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const movieCard = (movieId) =>
  document.querySelector(`#search-results .movie-card[data-movie-id="${movieId}"]`);

describe("validateSignIn", () => {
  it("accepts valid email and non-empty password", () => {
    expect(validateSignIn({ email: "user@example.com", password: "secret" })).toEqual({
      isValid: true,
      message: "",
      field: null,
    });
  });

  it("accepts passwords shorter than registration minimum at sign-in", () => {
    expect(
      validateSignIn({ email: "user@example.com", password: "123" }).isValid,
    ).toBe(true);
  });

  it("trims surrounding whitespace on email", () => {
    expect(
      validateSignIn({ email: "  user@example.com  ", password: "ok" }).isValid,
    ).toBe(true);
  });

  it("handles null or undefined payloads safely without throwing", () => {
    for (const payload of [null, undefined]) {
      const result = validateSignIn(payload);
      expect(result.isValid).toBe(false);
      expect(result.field).toBe("email");
    }
  });

  it("rejects whitespace-only email and malformed emails with field 'email'", () => {
    for (const email of ["   ", "invalid", "a@b", "a@b.c<script>"]) {
      const result = validateSignIn({ email, password: "password123" });
      expect(result.isValid).toBe(false);
      expect(result.field).toBe("email");
    }
  });

  it("rejects whitespace-only password with field 'password'", () => {
    const result = validateSignIn({
      email: "user@example.com",
      password: "        ",
    });
    expect(result.isValid).toBe(false);
    expect(result.field).toBe("password");
  });
});

describe("validateRegister", () => {
  const validPayload = {
    username: "cinephile",
    email: "alex@example.com",
    password: "password123",
    confirmPassword: "password123",
  };

  it("accepts a valid registration payload", () => {
    expect(validateRegister(validPayload)).toEqual({
      isValid: true,
      message: "",
      field: null,
    });
  });

  it("handles null/undefined and missing required fields with matching field keys", () => {
    expect(validateRegister(null).field).toBe("username");
    expect(validateRegister({ ...validPayload, username: "  " }).field).toBe("username");
    expect(validateRegister({ ...validPayload, email: "" }).field).toBe("email");
    expect(validateRegister({ ...validPayload, password: "   " }).field).toBe("password");
    expect(validateRegister({ ...validPayload, confirmPassword: "" }).field).toBe(
      "confirmPassword",
    );
  });

  it("rejects short username, invalid email, short password, and mismatched confirmation", () => {
    expect(validateRegister({ ...validPayload, username: "ab " }).field).toBe("username");
    expect(validateRegister({ ...validPayload, email: "bad@" }).field).toBe("email");
    expect(validateRegister({ ...validPayload, password: "short" }).field).toBe("password");
    expect(validateRegister({ ...validPayload, confirmPassword: "other" }).field).toBe(
      "confirmPassword",
    );
  });
});

describe("validateReview, validateSuggestion, and validateReport", () => {
  it("validates audience review payloads cleanly", () => {
    expect(
      validateReview({ username: "", rating: "9", reviewText: "Great sound design." }).field,
    ).toBe("username");
    expect(
      validateReview({ username: "Maya", rating: "0", reviewText: "Great sound design." }).field,
    ).toBe("rating");
    expect(
      validateReview({ username: "Maya", rating: "9", reviewText: "Too short" }).field,
    ).toBe("reviewText");
    expect(
      validateReview({
        username: "Maya",
        rating: "9",
        reviewText: "Wide desert frames and stellar pacing.",
      }).isValid,
    ).toBe(true);
  });

  it("validates community movie suggestions including optional release year bounds", () => {
    expect(
      validateSuggestion({ title: "", year: "", reason: "A seminal classic." }).field,
    ).toBe("title");
    expect(
      validateSuggestion({ title: "Arrival", year: "1800", reason: "A seminal classic." }).field,
    ).toBe("year");
    expect(
      validateSuggestion({ title: "Arrival", year: "2016", reason: "short" }).field,
    ).toBe("reason");
    expect(
      validateSuggestion({
        title: "Arrival",
        year: "",
        reason: "Thoughtful linguistic sci-fi film.",
      }).isValid,
    ).toBe(true);
  });

  it("validates problem reports", () => {
    expect(
      validateReport({
        movieTitle: "",
        problemType: "other",
        description: "Detailed issue report.",
      }).field,
    ).toBe("movieTitle");
    expect(
      validateReport({
        movieTitle: "Dune",
        problemType: "",
        description: "Detailed issue report.",
      }).field,
    ).toBe("problemType");
    expect(
      validateReport({ movieTitle: "Dune", problemType: "other", description: "short" }).field,
    ).toBe("description");
    expect(
      validateReport({
        movieTitle: "Dune",
        problemType: "missing-poster",
        description: "Poster SVG fails to load on card.",
      }).isValid,
    ).toBe(true);
  });

  it("rejects boolean ratings, out-of-bounds numeric years, and oversized inputs", () => {
    expect(
      validateReview({
        username: "Maya",
        rating: true,
        reviewText: "Wide desert frames and stellar pacing.",
      }).field,
    ).toBe("rating");
    expect(
      validateSuggestion({
        title: "Arrival",
        year: 1500,
        reason: "Thoughtful linguistic sci-fi film.",
      }).field,
    ).toBe("year");
    expect(
      validateSuggestion({
        title: "Arrival",
        year: 2016,
        reason: "Thoughtful linguistic sci-fi film.",
      }).isValid,
    ).toBe(true);
    expect(
      validateRegister({
        username: "a".repeat(41),
        email: "alex@example.com",
        password: "password123",
        confirmPassword: "password123",
      }).field,
    ).toBe("username");
  });
});

describe("FormValidator, ValidationRule, and suggestion description length", () => {
  it("evaluates rules in order and enforces max 500 characters on optional suggestion descriptions", () => {
    const customValidator = new FormValidator([
      new ValidationRule(
        "code",
        (value) => typeof value === "string" && value.length > 0,
        "Missing code.",
      ),
      new ValidationRule("code", (value) => value === "OK", "Code must equal OK."),
    ]);

    expect(customValidator.validate(null)).toEqual({
      isValid: false,
      message: "Missing code.",
      field: "code",
    });
    expect(customValidator.validate({ code: "BAD" })).toEqual({
      isValid: false,
      message: "Code must equal OK.",
      field: "code",
    });
    expect(customValidator.validate({ code: "OK" })).toEqual({
      isValid: true,
      message: "",
      field: null,
    });

    expect(
      validateSuggestion({
        title: "Arrival",
        year: "2016",
        description: "x".repeat(500),
        reason: "Thoughtful linguistic sci-fi film.",
      }).isValid,
    ).toBe(true);
    expect(
      validateSuggestion({
        title: "Arrival",
        year: "2016",
        description: "x".repeat(501),
        reason: "Thoughtful linguistic sci-fi film.",
      }).field,
    ).toBe("description");
  });
});

describe("Movie, AppState, and domain entities", () => {
  it("normalizes filters, rejects non-integer/boolean ratings, and sanitizes poster URLs", () => {
    const safeMovie = new Movie({
      id: "safe-film",
      title: "Dune Echoes",
      year: 2025,
      genres: ["sci-fi"],
      genreLabel: "Sci-Fi",
      runtime: "120 min",
      director: "Ava Chen",
      rating: 8.0,
      votes: 10,
      poster: "./assets/images/poster-dune-horizon.svg",
      plot: "Test plot",
    });
    expect(safeMovie.matchesFilter(" DUNE ", " Sci-Fi ")).toBe(true);
    expect(safeMovie.recordRating(true)).toBe(false);
    expect(safeMovie.recordRating("")).toBe(false);
    expect(safeMovie.recordRating(11)).toBe(false);
    expect(safeMovie.votes).toBe(10);

    const unsafePosterMovie = new Movie({ ...safeMovie, poster: "javascript:alert(1)" });
    expect(unsafePosterMovie.poster).toBe("");
  });

  it("filters phantom initial favorites and falls back when initialActiveId is unknown", () => {
    const state = new AppState(undefined, "missing-id", ["dune-horizon", "ghost-id"]);
    expect(state.activeMovieId).toBe("dune-horizon");
    expect(state.favoritesCount).toBe(1);
    expect(state.isFavorite("ghost-id")).toBe(false);
  });

  it("freezes Movie.genres while keeping spread compatibility", () => {
    const state = createAppState();
    const movie = state.getMovie("dune-horizon");

    expect(Object.isFrozen(movie.genres)).toBe(true);
    expect(() => movie.genres.push("comedy")).toThrow(TypeError);

    const clonedWithUnsafePoster = new Movie({
      ...movie,
      poster: "javascript:alert(1)",
    });
    expect(clonedWithUnsafePoster.poster).toBe("");
    expect(clonedWithUnsafePoster.posterOrFallback).toMatch(
      /^data:image\/svg\+xml;charset=utf-8,/,
    );
  });

  it("formats Review initials, dates, and rating badges cleanly", () => {
    const review = new Review({
      username: "  Maya Kowalski ",
      rating: "9",
      reviewText: "  Wide-angle desert cinematography. ",
      movieTitle: "Chronicles of the Dune Horizon (2025)",
      createdAt: new Date("2026-10-18T12:00:00Z"),
    });

    expect(review.username).toBe("Maya Kowalski");
    expect(review.reviewText).toBe("Wide-angle desert cinematography.");
    expect(review.initials).toBe("MK");
    expect(review.ratingBadgeText).toBe("★ 9 / 10");
    expect(review.isoDate).toBe("2026-10-18");

    const blankUserReview = new Review({
      username: "   ",
      rating: 7,
      reviewText: "Solid score.",
      movieTitle: "Test (2026)",
    });
    expect(blankUserReview.initials).toBe("ME");
  });

  it("normalizes numeric years and omitted descriptions in MovieSuggestion and report labels", () => {
    const suggestion = new MovieSuggestion({
      title: "  Arrival ",
      year: 2016,
      description: undefined,
      reason: "  Seminal linguistic sci-fi drama. ",
    });
    const report = new ProblemReport({
      movieTitle: " The Glass Labyrinth ",
      problemType: "unknown-code",
      description: "  Missing archival poster image. ",
    });

    expect(suggestion instanceof CommunitySubmission).toBe(true);
    expect(report instanceof CommunitySubmission).toBe(true);
    expect(suggestion.title).toBe("Arrival (2016)");
    expect(suggestion.detailLabel).toBe("");
    expect(suggestion.summaryText).toBe("Reason: Seminal linguistic sci-fi drama.");
    expect(report.detailLabel).toBe("Other Data Issue");
  });

  it("returns defensive copies for movies and favorites while emitting state events", () => {
    const state = createAppState();
    state.movies.clear();
    state.favorites.add("midnight-sonata");

    expect(state.getMovie("dune-horizon")).not.toBeNull();
    expect(state.favoritesCount).toBe(2);
    expect(state.isFavorite("midnight-sonata")).toBe(false);

    const events = [];
    const unsubscribe = state.subscribe((event) => events.push(event.type));

    expect(state.selectMovie("midnight-sonata").id).toBe("midnight-sonata");
    expect(state.toggleFavorite()).toEqual({
      isFavorite: true,
      movie: state.activeMovie,
    });
    expect(state.toggleFavorite()).toEqual({
      isFavorite: false,
      movie: state.activeMovie,
    });
    expect(state.rateActiveMovie(10)).toBe(true);
    expect(state.rateActiveMovie(0)).toBe(false);
    expect(events).toEqual([
      "movieSelected",
      "favoritesChanged",
      "favoritesChanged",
      "movieRated",
    ]);

    unsubscribe();
    state.selectMovie("dune-horizon");
    expect(events).toHaveLength(4);

    const matches = state.filterMovies("vienna", "mystery");
    expect(matches.map((movie) => movie.id)).toEqual(["midnight-sonata"]);
  });
});

describe("index.html shell contract", () => {
  it("serves a React root with strict production CSP and no legacy CSS link", () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), "index.html"), "utf8");
    expect(html).toContain('<div id="root"></div>');
    expect(html).toContain('src="/src/main.jsx"');
    expect(html).toContain(
      `content="default-src 'self'; base-uri 'self'; form-action 'self'; img-src 'self' data:; object-src 'none'; style-src 'self'; script-src 'self';"`,
    );
    expect(html).not.toContain("dist/output.css");
  });
});

describe("React application integration", () => {
  it("renders initial catalog, spotlight, reviews, submissions, and favorites", () => {
    render(<App />);

    expect(document.getElementById("search-results-summary")).toHaveTextContent(
      "Showing all 5 curated films in the catalog.",
    );
    expect(document.querySelectorAll("#search-results .movie-card")).toHaveLength(5);
    expect(movieCard("dune-horizon")).toHaveAttribute("data-selected", "true");
    expect(document.getElementById("details-title")).toHaveTextContent(
      "Chronicles of the Dune Horizon",
    );
    expect(document.getElementById("details-favorite-btn")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(document.getElementById("nav-favorites-count")).toHaveTextContent("2");
    expect(document.querySelectorAll("#reviews-list .review-item")).toHaveLength(2);
    expect(document.querySelector('#reviews-list time[datetime="2026-10-18"]')).not.toBeNull();
    expect(document.getElementById("reviews-list")).toHaveTextContent("Maya Kowalski");
    expect(document.getElementById("reviews-list")).toHaveTextContent("Devon Lindqvist");
    expect(document.querySelectorAll("#community-submissions-list .submission-card")).toHaveLength(
      3,
    );
    expect(document.getElementById("community-submissions-list")).toHaveTextContent(
      "La Chimera (2023)",
    );
    expect(document.querySelectorAll("#favorites-list .favorite-card")).toHaveLength(2);
  });

  it("filters catalog cards by genre and search query with summary and empty state", () => {
    render(<App />);
    const dune = movieCard("dune-horizon");
    const midnight = movieCard("midnight-sonata");
    const summary = document.getElementById("search-results-summary");

    fireEvent.change(document.getElementById("search-genre"), {
      target: { value: "mystery" },
    });
    expect(dune).toHaveClass("hidden");
    expect(midnight).not.toHaveClass("hidden");
    expect(document.getElementById("search-no-results")).toHaveClass("hidden");
    expect(summary).toHaveTextContent("Showing 1 of 5 curated films.");

    fireEvent.change(document.getElementById("search-input"), {
      target: { value: "nonexistent" },
    });
    fireEvent.submit(document.getElementById("search-form"));
    expect(document.getElementById("search-results")).toHaveClass("hidden");
    expect(document.getElementById("search-no-results")).not.toHaveClass("hidden");
    expect(summary).toHaveTextContent("Showing 0 of 5 curated films.");

    fireEvent.change(document.getElementById("search-genre"), { target: { value: "" } });
    fireEvent.change(document.getElementById("search-input"), { target: { value: "vienna" } });
    expect(midnight).not.toHaveClass("hidden");
    expect(dune).toHaveClass("hidden");
    expect(document.getElementById("search-results")).not.toHaveClass("hidden");
    expect(summary).toHaveTextContent("Showing 1 of 5 curated films.");
  });

  it("selects a movie, records ratings, transfers quick comments, and publishes reviews", () => {
    const state = createAppState();
    render(<App state={state} />);

    const reviewForm = document.getElementById("review-form");
    const reviewUsername = document.getElementById("review-username");
    const reviewText = document.getElementById("review-text");

    fireEvent.click(
      document.querySelector(
        '#search-results .view-details-btn[data-movie-id="midnight-sonata"]',
      ),
    );
    expect(state.activeMovieId).toBe("midnight-sonata");
    expect(document.getElementById("details-title")).toHaveTextContent(
      "Midnight Sonata in Vienna",
    );
    expect(movieCard("midnight-sonata")).toHaveAttribute("data-selected", "true");
    expect(movieCard("dune-horizon")).toHaveAttribute("data-selected", "false");
    expect(document.getElementById("details-favorite-btn")).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    expect(document.getElementById("review-target-movie")).toHaveTextContent(
      "Midnight Sonata in Vienna (2024)",
    );

    fireEvent.click(
      document.querySelector('#rating-form input[name="user-rating"][value="10"]'),
    );
    fireEvent.submit(document.getElementById("rating-form"));
    expect(state.movies.get("midnight-sonata").votes).toBe(961);
    expect(document.getElementById("rating-feedback")).not.toHaveClass("hidden");
    expect(document.getElementById("rating-feedback")).toHaveTextContent(
      "Recorded your 10/10 rating for Midnight Sonata in Vienna.",
    );
    expect(document.getElementById("details-vote-count")).toHaveTextContent(
      "8.4 / 10 from 961 ratings",
    );

    fireEvent.submit(reviewForm);
    expect(document.getElementById("review-error")).not.toHaveClass("hidden");
    expect(document.getElementById("review-error")).toHaveTextContent(
      "Please enter your display name.",
    );
    expect(reviewUsername).toHaveAttribute("aria-invalid", "true");
    expect(reviewUsername).toHaveAttribute("aria-describedby", "review-error");
    expect(document.activeElement).toBe(reviewUsername);

    const quickComment = document.getElementById("details-quick-comment");
    fireEvent.change(quickComment, { target: { value: "  Masterful violin motif.  " } });
    fireEvent.click(document.getElementById("quick-comment-link"));
    expect(reviewText.value).toBe("Masterful violin motif.");
    expect(document.activeElement).toBe(reviewUsername);
    expect(quickComment.value).toBe("");

    fireEvent.change(reviewUsername, { target: { value: "Maya" } });
    fireEvent.change(document.getElementById("review-rating"), { target: { value: "8" } });
    fireEvent.submit(reviewForm);

    const items = document.querySelectorAll("#reviews-list .review-item");
    expect(items).toHaveLength(3);
    expect(items[0]).toHaveTextContent("Midnight Sonata in Vienna (2024)");
    expect(items[0]).toHaveTextContent("Masterful violin motif.");
    expect(items[0]).toHaveTextContent("★ 8 / 10");
    expect(document.getElementById("review-success")).not.toHaveClass("hidden");
    expect(document.getElementById("review-success")).toHaveTextContent(
      "Your review has been added to the discussion!",
    );
    expect(reviewUsername).not.toHaveAttribute("aria-invalid");
    expect(reviewUsername.value).toBe("");
    expect(reviewText.value).toBe("");
  });

  it("validates and prepends community suggestions and problem reports", () => {
    render(<App />);
    const suggestionForm = document.getElementById("community-suggestion-form");
    fireEvent.submit(suggestionForm);
    const suggestionError = document.getElementById("suggestion-error");
    expect(suggestionError).not.toHaveClass("hidden");
    expect(suggestionError).toHaveTextContent("Please enter a movie title.");
    expect(document.getElementById("suggest-title")).toHaveAttribute("aria-invalid", "true");
    expect(document.getElementById("suggest-title")).toHaveAttribute(
      "aria-describedby",
      "suggestion-error",
    );
    expect(document.activeElement).toBe(document.getElementById("suggest-title"));

    fireEvent.change(document.getElementById("suggest-title"), {
      target: { value: "Arrival" },
    });
    fireEvent.change(document.getElementById("suggest-year"), {
      target: { value: "2016" },
    });
    fireEvent.change(document.getElementById("suggest-description"), {
      target: { value: "A linguist deciphers an alien language." },
    });
    fireEvent.change(document.getElementById("suggest-reason"), {
      target: { value: "Its thoughtful take on communication deserves a place." },
    });
    fireEvent.submit(suggestionForm);
    expect(document.getElementById("suggestion-feedback")).not.toHaveClass("hidden");
    expect(document.getElementById("suggest-title")).not.toHaveAttribute("aria-invalid");

    let cards = document.querySelectorAll("#community-submissions-list .submission-card");
    expect(cards).toHaveLength(4);
    expect(cards[0]).toHaveTextContent("Arrival (2016)");
    expect(cards[0]).toHaveTextContent("Synopsis: A linguist deciphers an alien language.");
    expect(cards[0]).toHaveTextContent(
      "Reason: Its thoughtful take on communication deserves a place.",
    );
    expect(cards[0]).toHaveTextContent("Submitted just now");
    expect(cards[0]).toHaveTextContent("0 comments");

    fireEvent.change(document.getElementById("report-movie-title"), {
      target: { value: "Dune" },
    });
    fireEvent.change(document.getElementById("report-problem-type"), {
      target: { value: "missing-poster" },
    });
    fireEvent.change(document.getElementById("report-description"), {
      target: { value: "The poster image is missing from the details panel." },
    });
    fireEvent.submit(document.getElementById("problem-report-form"));
    expect(document.getElementById("report-feedback")).not.toHaveClass("hidden");
    expect(document.getElementById("report-feedback")).toHaveTextContent(
      "Problem report logged! Thank you for helping keep our catalog accurate.",
    );

    cards = document.querySelectorAll("#community-submissions-list .submission-card");
    expect(cards).toHaveLength(5);
    expect(cards[0]).toHaveTextContent("Problem Report");
    expect(cards[0]).toHaveTextContent("Dune");
    expect(cards[0]).toHaveTextContent("Missing or Low-Resolution Poster");
    expect(cards[0]).toHaveTextContent(
      "The poster image is missing from the details panel.",
    );
  });

  it("removes favorites, toggles spotlight favorites, and selects movies from favorites", () => {
    const state = createAppState();
    render(<App state={state} />);
    const favoritesList = document.getElementById("favorites-list");
    const favoriteButton = document.getElementById("details-favorite-btn");

    fireEvent.click(
      favoritesList.querySelector('.remove-favorite-btn[data-movie-id="dune-horizon"]'),
    );
    expect(state.favorites.size).toBe(1);
    expect(document.getElementById("nav-favorites-count")).toHaveTextContent("1");
    expect(favoritesList.querySelectorAll(".favorite-card")).toHaveLength(1);

    fireEvent.click(
      favoritesList.querySelector('.remove-favorite-btn[data-movie-id="solaris-echo"]'),
    );
    expect(state.favorites.size).toBe(0);
    expect(document.getElementById("nav-favorites-count")).toHaveTextContent("0");
    expect(document.getElementById("favorites-empty-state")).not.toHaveClass("hidden");
    expect(favoritesList.querySelectorAll(".favorite-card")).toHaveLength(0);

    fireEvent.click(favoriteButton);
    expect(favoriteButton).toHaveAttribute("aria-pressed", "true");
    expect(state.favorites.size).toBe(1);
    expect(document.getElementById("nav-favorites-count")).toHaveTextContent("1");
    expect(document.getElementById("favorites-empty-state")).toHaveClass("hidden");
    expect(favoritesList.querySelectorAll(".favorite-card")).toHaveLength(1);

    fireEvent.click(
      document.querySelector(
        '#search-results .view-details-btn[data-movie-id="midnight-sonata"]',
      ),
    );
    expect(favoriteButton).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(favoriteButton);
    expect(state.favorites.size).toBe(2);

    fireEvent.click(
      favoritesList.querySelector(
        '.favorite-card[data-movie-id="dune-horizon"] .view-details-btn',
      ),
    );
    expect(state.activeMovieId).toBe("dune-horizon");
    expect(document.getElementById("details-title")).toHaveTextContent(
      "Chronicles of the Dune Horizon",
    );
    expect(favoriteButton).toHaveAttribute("aria-pressed", "true");
  });

  it("highlights navigation clicks and respects the 650ms scroll-spy lock", () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    const observed = [];
    let observerCallback = null;
    class MockIntersectionObserver {
      constructor(callback) {
        observerCallback = callback;
      }
      observe(target) {
        observed.push(target);
      }
      disconnect() {}
    }
    vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);

    render(<App />);
    expect(observed.map((node) => node.id)).toEqual([
      "search-section",
      "movie-details-section",
      "community-section",
      "favorites-section",
    ]);

    const navSearch = document.getElementById("nav-search");
    const navDetails = document.getElementById("nav-details");
    fireEvent.click(navDetails);
    expect(navDetails).toHaveAttribute("aria-current", "location");
    expect(navDetails).toHaveClass("bg-amber-400/10");
    expect(navSearch).not.toHaveAttribute("aria-current");

    act(() => {
      observerCallback([{ target: document.getElementById("search-section"), isIntersecting: true }]);
    });
    expect(navDetails).toHaveAttribute("aria-current", "location");
    expect(navSearch).not.toHaveAttribute("aria-current");

    act(() => {
      vi.advanceTimersByTime(650);
    });
    act(() => {
      observerCallback([{ target: document.getElementById("search-section"), isIntersecting: true }]);
    });
    expect(navSearch).toHaveAttribute("aria-current", "location");
    expect(navDetails).not.toHaveAttribute("aria-current");
  });

  it("binds click navigation highlighting when IntersectionObserver is unavailable", () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    render(<App />);
    const navSearch = document.getElementById("nav-search");
    const navCommunity = document.getElementById("nav-community");
    fireEvent.click(navCommunity);
    expect(navCommunity).toHaveAttribute("aria-current", "location");
    expect(navSearch).not.toHaveAttribute("aria-current");
  });

  it("validates auth forms, links fields, hides auth after 1000ms, and cancels on sibling invalid submit", () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    render(<App />);
    const authSection = document.getElementById("auth-section");
    const signInForm = document.getElementById("signin-form");
    const signInEmail = document.getElementById("signin-email");
    const signInPassword = document.getElementById("signin-password");

    fireEvent.submit(signInForm);
    expect(document.getElementById("signin-error")).not.toHaveClass("hidden");
    expect(document.getElementById("signin-error")).toHaveTextContent(
      "Please enter your email address.",
    );
    expect(signInEmail).toHaveAttribute("aria-invalid", "true");
    expect(signInEmail).toHaveAttribute("aria-describedby", "signin-error");
    expect(document.activeElement).toBe(signInEmail);

    fireEvent.change(signInEmail, { target: { value: "alex@example.com" } });
    fireEvent.change(signInPassword, { target: { value: "secret" } });
    fireEvent.submit(signInForm);
    expect(signInEmail).not.toHaveAttribute("aria-invalid");
    expect(document.getElementById("signin-success")).not.toHaveClass("hidden");
    expect(document.getElementById("signin-success")).toHaveTextContent(
      /Demo sign-in validated locally/,
    );
    expect(signInEmail.value).toBe("");
    expect(authSection).not.toHaveClass("hidden");

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(authSection).toHaveClass("hidden");

    fireEvent.click(document.getElementById("nav-register-btn"));
    expect(authSection).not.toHaveClass("hidden");

    fireEvent.change(signInEmail, { target: { value: "alex@example.com" } });
    fireEvent.change(signInPassword, { target: { value: "secret" } });
    fireEvent.submit(signInForm);

    act(() => {
      vi.advanceTimersByTime(500);
    });
    fireEvent.submit(document.getElementById("register-form"));
    expect(document.getElementById("register-error")).not.toHaveClass("hidden");
    expect(document.getElementById("register-error")).toHaveTextContent(
      "Please enter a username.",
    );

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(authSection).not.toHaveClass("hidden");
  });

  it("validates registration mismatch and confirms successful account demo locally", () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    render(<App />);
    const registerForm = document.getElementById("register-form");
    const confirmPassword = document.getElementById("register-confirm-password");

    fireEvent.change(document.getElementById("register-username"), {
      target: { value: "cinephile" },
    });
    fireEvent.change(document.getElementById("register-email"), {
      target: { value: "alex@example.com" },
    });
    fireEvent.change(document.getElementById("register-password"), {
      target: { value: "password123" },
    });
    fireEvent.change(confirmPassword, { target: { value: "mismatch" } });
    fireEvent.submit(registerForm);

    expect(document.getElementById("register-error")).not.toHaveClass("hidden");
    expect(document.getElementById("register-error")).toHaveTextContent(
      "Passwords do not match. Please verify both password entries.",
    );
    expect(confirmPassword).toHaveAttribute("aria-invalid", "true");
    expect(document.activeElement).toBe(confirmPassword);

    fireEvent.change(confirmPassword, { target: { value: "password123" } });
    fireEvent.submit(registerForm);
    expect(document.getElementById("register-success")).not.toHaveClass("hidden");
    expect(document.getElementById("register-success")).toHaveTextContent(
      "Demo account validated locally (no account was created or sent). Welcome to Movie Explorer Community.",
    );
    expect(document.getElementById("register-username").value).toBe("");

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(document.getElementById("auth-section")).toHaveClass("hidden");
  });
});
