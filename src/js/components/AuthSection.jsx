import { validateRegister, validateSignIn } from "../validation.js";
import { useValidatedForm } from "../hooks/useValidatedForm.js";

const SIGN_IN_SUCCESS_MESSAGE =
  "Demo sign-in validated locally (no data was sent). Welcome back to Movie Explorer Community.";
const REGISTER_SUCCESS_MESSAGE =
  "Demo account validated locally (no account was created or sent). Welcome to Movie Explorer Community.";

/**
 * Render the local demo sign-in and registration cards.
 * @param {{
 *   visible: boolean,
 *   onShowAuth: () => void,
 *   onScheduleHide: () => void,
 *   onCancelHide: () => void,
 * }} props
 */
export default function AuthSection({ visible, onShowAuth, onScheduleHide, onCancelHide }) {
  const signInForm = useValidatedForm({
    validate: validateSignIn,
    successMessage: SIGN_IN_SUCCESS_MESSAGE,
    onSuccess: () => onScheduleHide(),
    onInvalid: () => onCancelHide(),
  });

  const registerForm = useValidatedForm({
    validate: validateRegister,
    successMessage: REGISTER_SUCCESS_MESSAGE,
    onSuccess: () => onScheduleHide(),
    onInvalid: () => onCancelHide(),
  });

  return (
    <section id="auth-section" aria-labelledby="auth-heading" className={`space-y-8${visible ? "" : " hidden"}`}>
      <div className="cinema-section-header">
        <div>
          <h2 id="auth-heading" className="text-2xl font-bold tracking-tight text-white">Sign In or Create an Account</h2>
        </div>
        <p className="text-xs text-slate-400">Local demo forms: do not enter real personal passwords.</p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div id="signin-card" className="cinema-card flex flex-col justify-between p-6 sm:p-8">
          <div className="space-y-5">
            <div>
              <h3 className="text-xl font-bold text-white">Welcome Back</h3>
              <p className="mt-1 text-xs text-slate-400">Sign in to sync your saved favorites, ratings, and community submissions.</p>
            </div>

            <form id="signin-form" action="#auth-section" method="post" className="space-y-4" noValidate onSubmit={signInForm.handleSubmit}>
              <div>
                <label htmlFor="signin-email" className="cinema-label">Email Address <span className="text-amber-400">*</span></label>
                <input
                  id="signin-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  maxLength={254}
                  required
                  placeholder="you@example.com"
                  className="cinema-input"
                  {...signInForm.getFieldProps("email", "signin-error")}
                />
              </div>

              <div>
                <label htmlFor="signin-password" className="cinema-label">Password <span className="text-amber-400">*</span></label>
                <input
                  id="signin-password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  maxLength={128}
                  required
                  placeholder="••••••••"
                  className="cinema-input"
                  {...signInForm.getFieldProps("password", "signin-error")}
                />
              </div>

              <div id="signin-error" role="alert" className={`cinema-alert-error${signInForm.error ? "" : " hidden"}`}>
                {signInForm.errorMessage}
              </div>
              <div id="signin-success" role="status" className={`cinema-alert-success${signInForm.success ? "" : " hidden"}`}>
                {signInForm.success ? signInForm.successMessage : ""}
              </div>

              <button id="signin-submit-btn" type="submit" className="cinema-btn-primary w-full">Sign In</button>
            </form>
          </div>

          <p className="mt-6 border-t border-slate-800 pt-4 text-center text-xs text-slate-400">
            New to Movie Explorer Community?{" "}
            <a id="go-to-register-link" href="#register-card" className="cinema-link font-semibold text-amber-400 hover:underline" onClick={onShowAuth}>
              Create an account
            </a>
          </p>
        </div>

        <div id="register-card" className="cinema-card flex flex-col justify-between p-6 sm:p-8">
          <div className="space-y-5">
            <div>
              <h3 className="text-xl font-bold text-white">Create Account</h3>
              <p className="mt-1 text-xs text-slate-400">Join our community of film enthusiasts to rate titles, write reviews, and curate lists.</p>
            </div>

            <form id="register-form" action="#auth-section" method="post" className="space-y-4" noValidate onSubmit={registerForm.handleSubmit}>
              <div>
                <label htmlFor="register-username" className="cinema-label">Username <span className="text-amber-400">*</span></label>
                <input
                  id="register-username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  maxLength={40}
                  required
                  placeholder="cinephile_alex"
                  className="cinema-input"
                  {...registerForm.getFieldProps("username", "register-error")}
                />
              </div>

              <div>
                <label htmlFor="register-email" className="cinema-label">Email Address <span className="text-amber-400">*</span></label>
                <input
                  id="register-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  maxLength={254}
                  required
                  placeholder="alex@example.com"
                  className="cinema-input"
                  {...registerForm.getFieldProps("email", "register-error")}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="register-password" className="cinema-label">Password <span className="text-amber-400">*</span></label>
                  <input
                    id="register-password"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    maxLength={128}
                    required
                    placeholder="Min. 8 characters"
                    className="cinema-input"
                    {...registerForm.getFieldProps("password", "register-error")}
                  />
                </div>

                <div>
                  <label htmlFor="register-confirm-password" className="cinema-label">Confirm Password <span className="text-amber-400">*</span></label>
                  <input
                    id="register-confirm-password"
                    name="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    maxLength={128}
                    required
                    placeholder="Re-enter password"
                    className="cinema-input"
                    {...registerForm.getFieldProps("confirmPassword", "register-error")}
                  />
                </div>
              </div>

              <div id="register-error" role="alert" className={`cinema-alert-error${registerForm.error ? "" : " hidden"}`}>
                {registerForm.errorMessage}
              </div>
              <div id="register-success" role="status" className={`cinema-alert-success${registerForm.success ? "" : " hidden"}`}>
                {registerForm.success ? registerForm.successMessage : ""}
              </div>

              <button id="register-submit-btn" type="submit" className="cinema-btn-secondary w-full py-2.5 text-sm">Create Account</button>
            </form>
          </div>

          <p className="mt-6 border-t border-slate-800 pt-4 text-center text-xs text-slate-400">
            Already have a member account?{" "}
            <a id="go-to-signin-link" href="#signin-card" className="cinema-link font-semibold text-amber-400 hover:underline" onClick={onShowAuth}>
              Sign in here
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
