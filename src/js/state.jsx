import { createContext, useContext, useEffect, useMemo, useReducer, useRef } from "react";
import { createAppState } from "./models.js";

const AppStateContext = createContext(null);

/**
 * Provide a single observable AppState instance to the React tree and force a
 * re-render whenever the store emits a domain event.
 * @param {{ state?: import("./models.js").AppState | null, children: import("react").ReactNode }} props
 */
export function AppStateProvider({ state: providedState = null, children }) {
  const stateRef = useRef(null);
  if (stateRef.current === null) {
    stateRef.current = providedState ?? createAppState();
  }
  const state = stateRef.current;

  const [snapshot, dispatch] = useReducer(
    (previous, event) => ({ revision: previous.revision + 1, lastEvent: event }),
    { revision: 0, lastEvent: null },
  );

  useEffect(() => state.subscribe((event) => dispatch(event)), [state]);

  const contextValue = useMemo(
    () => ({ state, revision: snapshot.revision, lastEvent: snapshot.lastEvent }),
    [state, snapshot.revision, snapshot.lastEvent],
  );

  return <AppStateContext.Provider value={contextValue}>{children}</AppStateContext.Provider>;
}

/**
 * Access the AppState store and last emitted domain event from context.
 * @returns {{ state: import("./models.js").AppState, revision: number, lastEvent: { type: string, [key: string]: unknown } | null }}
 */
export function useAppState() {
  const context = useContext(AppStateContext);
  if (!context) {
    throw new Error("useAppState must be used within an AppStateProvider.");
  }
  return context;
}
