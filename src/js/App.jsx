import { useEffect, useRef, useState } from "react";
import { AppStateProvider } from "./state.jsx";
import Header from "./components/Header.jsx";
import CatalogSection from "./components/CatalogSection.jsx";
import MovieDetailsSection from "./components/MovieDetailsSection.jsx";
import ReviewsSection from "./components/ReviewsSection.jsx";
import CommunitySection from "./components/CommunitySection.jsx";
import FavoritesSection from "./components/FavoritesSection.jsx";
import AuthSection from "./components/AuthSection.jsx";
import Footer from "./components/Footer.jsx";

const AUTH_HIDE_DELAY_MS = 1000;

function MovieExplorerShell() {
  const [authVisible, setAuthVisible] = useState(true);
  const authHideTimerRef = useRef(null);
  const reviewUsernameRef = useRef(null);
  const reviewTextRef = useRef(null);

  const cancelAuthHide = () => {
    if (authHideTimerRef.current === null) return;
    clearTimeout(authHideTimerRef.current);
    authHideTimerRef.current = null;
  };

  const showAuthSection = () => {
    cancelAuthHide();
    setAuthVisible(true);
  };

  const scheduleAuthHide = () => {
    cancelAuthHide();
    authHideTimerRef.current = setTimeout(() => {
      authHideTimerRef.current = null;
      setAuthVisible(false);
    }, AUTH_HIDE_DELAY_MS);
  };

  useEffect(
    () => () => {
      if (authHideTimerRef.current !== null) clearTimeout(authHideTimerRef.current);
    },
    [],
  );

  const transferQuickComment = (draft) => {
    const reviewText = reviewTextRef.current;
    if (draft && reviewText) reviewText.value = draft;

    const reviewUser = reviewUsernameRef.current;
    if (reviewUser && !reviewUser.value.trim()) {
      reviewUser.focus();
      return;
    }
    reviewText?.focus();
  };

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-amber-400 focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold text-slate-950"
      >
        Skip to main content
      </a>

      <Header onShowAuth={showAuthSection} />

      <main id="main-content" className="mx-auto max-w-7xl space-y-20 px-4 py-10 sm:px-6 lg:px-8">
        <CatalogSection />
        <MovieDetailsSection onTransferQuickComment={transferQuickComment} />
        <ReviewsSection reviewUsernameRef={reviewUsernameRef} reviewTextRef={reviewTextRef} />
        <CommunitySection />
        <FavoritesSection />
        <AuthSection
          visible={authVisible}
          onShowAuth={showAuthSection}
          onScheduleHide={scheduleAuthHide}
          onCancelHide={cancelAuthHide}
        />
      </main>

      <Footer />
    </>
  );
}

/**
 * Application root providing the observable cinema state store to the React tree.
 * @param {{ state?: import("./models.js").AppState | null }} [props]
 */
export default function App({ state = null } = {}) {
  return (
    <AppStateProvider state={state}>
      <MovieExplorerShell />
    </AppStateProvider>
  );
}
