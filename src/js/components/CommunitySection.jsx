import { useState } from "react";
import { CommunitySubmission, MovieSuggestion, ProblemReport } from "../models.js";
import { validateReport, validateSuggestion } from "../validation.js";
import { useValidatedForm } from "../hooks/useValidatedForm.js";

const SUBMISSION_KIND_CLASSES = {
  suggestion: "font-semibold text-amber-300",
  report: "font-semibold text-rose-300",
};

function createInitialSubmissions() {
  return [
    new CommunitySubmission({
      kind: "suggestion",
      kindLabel: "Movie Suggestion",
      title: "La Chimera (2023)",
      summaryText:
        "Suggested by @cine_archivist: Alice Rohrwacher's lyrical archaeological drama deserves a spot in our international cinema spotlight.",
      statusLabel: "Status: Pending",
      submittedLabel: "Submitted 2 days ago",
      commentsLabel: "7 comments",
    }),
    new CommunitySubmission({
      kind: "report",
      kindLabel: "Problem Report",
      title: "The Glass Labyrinth: Poster Missing",
      summaryText:
        "Reported by @velvet_reel: The high-resolution theatrical poster is currently missing and displaying the fallback placeholder card.",
      statusLabel: "Status: Reviewed",
      submittedLabel: "Submitted 5 days ago",
      commentsLabel: "3 comments",
    }),
    new CommunitySubmission({
      kind: "suggestion",
      kindLabel: "Movie Suggestion",
      title: "Echoes of the Silent Star (2023)",
      summaryText:
        "Suggested by @solaris_fan: Deep-space chamber drama featuring an acclaimed orchestral score and practical miniature photography.",
      statusLabel: "Status: Reviewed",
      submittedLabel: "Submitted 1 week ago",
      commentsLabel: "12 comments",
    }),
  ];
}

function SubmissionCard({ submission }) {
  const kindClass = SUBMISSION_KIND_CLASSES[submission.kind] ?? SUBMISSION_KIND_CLASSES.suggestion;
  const statusClass =
    submission.statusLabel === "Status: Reviewed"
      ? "font-medium text-emerald-300"
      : "font-medium text-amber-200";

  return (
    <article className="submission-card cinema-card cinema-animate-in flex min-w-0 flex-col justify-between space-y-4 p-5">
      <div className="min-w-0 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className={kindClass}>{submission.kindLabel}</span>
          <span className={statusClass}>{submission.statusLabel ?? "Status: Pending"}</span>
        </div>
        <h4 className="text-base font-bold break-words text-white">{submission.title}</h4>
        {submission.detailLabel ? (
          <p className="text-xs font-semibold break-words text-amber-200">{submission.detailLabel}</p>
        ) : null}
        <p className="text-xs leading-relaxed break-words text-slate-300">{submission.summaryText}</p>
      </div>
      <div className="cinema-tabular flex items-center justify-between border-t border-slate-800 pt-3 text-xs text-slate-400">
        <span>{submission.submittedLabel ?? "Submitted just now"}</span>
        <span className="font-medium text-slate-300">{submission.commentsLabel ?? "0 comments"}</span>
      </div>
    </article>
  );
}

export default function CommunitySection() {
  const [submissions, setSubmissions] = useState(createInitialSubmissions);

  const suggestionForm = useValidatedForm({
    validate: validateSuggestion,
    successMessage: "Movie suggestion submitted! Our community moderators will review it shortly.",
    onSuccess: (payload) => {
      setSubmissions((previous) => [new MovieSuggestion(payload), ...previous]);
    },
  });

  const reportForm = useValidatedForm({
    validate: validateReport,
    successMessage: "Problem report logged! Thank you for helping keep our catalog accurate.",
    onSuccess: (payload) => {
      setSubmissions((previous) => [new ProblemReport(payload), ...previous]);
    },
  });

  return (
    <section id="community-section" aria-labelledby="community-heading" className="space-y-10">
      <div className="cinema-section-header">
        <div>
          <h2 id="community-heading" className="text-2xl font-bold tracking-tight text-white">Community Contributions</h2>
        </div>
        <p className="text-sm text-slate-400">Help expand our cinema database by suggesting missing films or reporting metadata issues.</p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div className="cinema-card space-y-5 p-6 sm:p-8">
          <div>
            <h3 className="text-lg font-bold text-white">Suggest a Movie</h3>
            <p className="text-xs text-slate-400">Recommend an indie gem, international classic, or new release.</p>
          </div>

          <form id="community-suggestion-form" action="#community-section" method="post" className="space-y-4" noValidate onSubmit={suggestionForm.handleSubmit}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label htmlFor="suggest-title" className="cinema-label">Movie Title <span className="text-amber-400">*</span></label>
                <input
                  id="suggest-title"
                  name="title"
                  type="text"
                  maxLength={120}
                  required
                  placeholder="e.g., Afterglow of Sapporo"
                  className="cinema-input"
                  {...suggestionForm.getFieldProps("title", "suggestion-error")}
                />
              </div>
              <div>
                <label htmlFor="suggest-year" className="cinema-label">Release Year <span className="text-slate-400">(Optional)</span></label>
                <input
                  id="suggest-year"
                  name="year"
                  type="number"
                  min="1888"
                  max="2035"
                  placeholder="2024"
                  className="cinema-input"
                  {...suggestionForm.getFieldProps("year", "suggestion-error")}
                />
              </div>
            </div>

            <div>
              <label htmlFor="suggest-description" className="cinema-label">Movie Description / Synopsis <span className="text-slate-400">(Optional)</span></label>
              <textarea
                id="suggest-description"
                name="description"
                rows={2}
                maxLength={500}
                placeholder="Brief overview of the plot, director, or genre..."
                className="cinema-input"
                {...suggestionForm.getFieldProps("description", "suggestion-error")}
              ></textarea>
            </div>

            <div>
              <label htmlFor="suggest-reason" className="cinema-label">Reason for Suggesting <span className="text-amber-400">*</span></label>
              <textarea
                id="suggest-reason"
                name="reason"
                rows={3}
                maxLength={1000}
                required
                placeholder="Why should this movie be added to the catalog?"
                className="cinema-input"
                {...suggestionForm.getFieldProps("reason", "suggestion-error")}
              ></textarea>
            </div>

            <div id="suggestion-error" role="alert" className={`cinema-alert-error${suggestionForm.error ? "" : " hidden"}`}>
              {suggestionForm.errorMessage}
            </div>
            <div id="suggestion-feedback" role="status" className={`cinema-alert-success${suggestionForm.success ? "" : " hidden"}`}>
              {suggestionForm.success ? suggestionForm.successMessage : ""}
            </div>

            <button id="suggest-submit-btn" type="submit" className="cinema-btn-primary w-full">Submit Suggestion</button>
          </form>
        </div>

        <div className="cinema-card space-y-5 p-6 sm:p-8">
          <div>
            <h3 className="text-lg font-bold text-white">Report a Problem</h3>
            <p className="text-xs text-slate-400">Flag inaccurate release years, broken posters, or duplicate entries.</p>
          </div>

          <form id="problem-report-form" action="#community-section" method="post" className="space-y-4" noValidate onSubmit={reportForm.handleSubmit}>
            <div>
              <label htmlFor="report-movie-title" className="cinema-label">Movie Title or Reference ID <span className="text-amber-400">*</span></label>
              <input
                id="report-movie-title"
                name="movieTitle"
                type="text"
                maxLength={120}
                required
                placeholder="e.g., The Glass Labyrinth (2022)"
                className="cinema-input"
                {...reportForm.getFieldProps("movieTitle", "report-error")}
              />
            </div>

            <div>
              <label htmlFor="report-problem-type" className="cinema-label">Problem Type <span className="text-amber-400">*</span></label>
              <select
                id="report-problem-type"
                name="problemType"
                required
                className="cinema-input"
                {...reportForm.getFieldProps("problemType", "report-error")}
              >
                <option value="">Select issue category...</option>
                <option value="incorrect-metadata">Incorrect Release Year, Cast, or Genre</option>
                <option value="missing-poster">Missing or Low-Resolution Poster</option>
                <option value="plot-error">Inaccurate Plot Overview or Spoiler</option>
                <option value="duplicate-entry">Duplicate Catalog Entry</option>
                <option value="other">Other Data Issue</option>
              </select>
            </div>

            <div>
              <label htmlFor="report-description" className="cinema-label">Issue Description &amp; Correction Details <span className="text-amber-400">*</span></label>
              <textarea
                id="report-description"
                name="description"
                rows={4}
                maxLength={1000}
                required
                placeholder="Describe what needs to be corrected..."
                className="cinema-input"
                {...reportForm.getFieldProps("description", "report-error")}
              ></textarea>
            </div>

            <div id="report-error" role="alert" className={`cinema-alert-error${reportForm.error ? "" : " hidden"}`}>
              {reportForm.errorMessage}
            </div>
            <div id="report-feedback" role="status" className={`cinema-alert-success${reportForm.success ? "" : " hidden"}`}>
              {reportForm.success ? reportForm.successMessage : ""}
            </div>

            <button id="report-submit-btn" type="submit" className="cinema-btn-secondary w-full py-2.5 text-sm">Submit Report</button>
          </form>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-white">Recent Community Submissions</h3>
          <span className="text-xs text-slate-400">Showing latest suggestions &amp; data reports</span>
        </div>

        <div id="community-empty-state" className={`cinema-card p-8 text-center${submissions.length > 0 ? " hidden" : ""}`}>
          <p className="text-sm text-slate-400">No community submissions have been posted yet.</p>
        </div>

        <div id="community-submissions-list" className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {submissions.map((submission, index) => (
            <SubmissionCard key={`${submission.title}-${submission.kind}-${index}`} submission={submission} />
          ))}
        </div>
      </div>
    </section>
  );
}
