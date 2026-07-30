import SummaryStatsRow from './SummaryStatsRow'
import CoreMatchSection from './CoreMatchSection'
import SkillBreakdownSection from './SkillBreakdownSection'
import EvaluationInsightsColumn from './EvaluationInsightsColumn'
import CareerBoostColumn from './CareerBoostColumn'
import FeatureRowList from './FeatureRowList'

function CandidateDashboard({
  analysisResult,
  analysisForm,
  isAnalyzing,
  analysisError,
  analysisMessage,
  onInputChange,
  onFileChange,
  onSubmit,
  apiBaseUrl,
  atsScoreBefore,
  atsScoreAfter,
  keywordsAdded,
  skillsAdded,
  sectionsUpdated,
}) {
  if (!analysisResult) {
    return (
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 to-teal-50/30 py-12 sm:py-14 md:py-20">
        <div className="mx-auto max-w-5xl px-3 sm:px-4">
          <div className="text-center">
            <p className="inline-flex rounded-full border border-cyan-200 bg-cyan-50/90 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-700 sm:px-4 sm:py-1.5 sm:text-xs">
              Resume Intelligence Workspace
            </p>
            <h2 className="mt-3 font-display text-3xl font-extrabold text-slate-900 sm:text-4xl md:text-6xl">
              Candidate Dashboard
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-600 sm:mt-4 sm:text-base">
              Paste a Job Description, upload your resume — if skills don't match, the resume auto-rewrites to fit the JD. Download the ready version.
            </p>
          </div>

          <div className="mx-auto mt-8 max-w-4xl sm:mt-10">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 md:p-8">
              <div className="mb-5 flex flex-col items-start gap-2 sm:mb-6 sm:flex-row sm:items-center sm:justify-between">
                <h3 className="font-display text-lg font-bold text-slate-900 sm:text-xl">Analyze New Resume</h3>
                <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[10px] font-semibold text-slate-500 sm:text-xs">
                  PDF, DOC, DOCX, TXT
                </span>
              </div>

              <form className="space-y-4 sm:space-y-5" onSubmit={onSubmit}>
                <div>
                  <label htmlFor="jd-input" className="mb-1 block text-sm font-semibold text-slate-700 sm:mb-1.5">
                    Job Description
                  </label>
                  <textarea
                    id="jd-input"
                    name="jdText"
                    rows={6}
                    value={analysisForm.jdText}
                    onChange={onInputChange}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100 sm:px-4 sm:py-3"
                    placeholder="Paste complete job description here"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-semibold text-slate-700 sm:mb-1.5">Upload Resume</label>
                  <label
                    htmlFor="resume-upload"
                    className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-white px-4 py-6 text-center transition hover:border-cyan-400 hover:bg-cyan-50/50 sm:px-6 sm:py-8"
                  >
                    <p className="text-sm font-semibold text-slate-700">Click to upload your resume</p>
                    <p className="mt-1 text-xs text-slate-500">One file only</p>
                    <p className="mt-2 rounded-full border border-cyan-100 bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-700">
                      {analysisForm.resumeFile ? analysisForm.resumeFile.name : 'No file selected'}
                    </p>
                  </label>
                  <input
                    id="resume-upload"
                    name="resume"
                    type="file"
                    accept=".pdf,.doc,.docx,.txt"
                    className="sr-only"
                    onChange={onFileChange}
                  />
                </div>

                {analysisError ? (
                  <p className="text-sm font-semibold text-red-600">{analysisError}</p>
                ) : null}
                {analysisMessage ? (
                  <p className="text-sm font-semibold text-emerald-700">{analysisMessage}</p>
                ) : null}

                <button
                  type="submit"
                  disabled={isAnalyzing}
                  className="h-11 w-full rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 text-sm font-bold text-white shadow-sm transition hover:brightness-110 disabled:opacity-60"
                >
                  {isAnalyzing ? 'Analyzing...' : 'Run Core Analysis'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    )
  }

  const safeScore = Math.max(0, Math.min(100, Number(analysisResult?.matchScore || 0)))
  const projectIdeas = Array.isArray(analysisResult?.projectIdeas) ? analysisResult.projectIdeas : []
  const rejectionInsights = Array.isArray(analysisResult?.rejectionInsights) ? analysisResult.rejectionInsights : []
  const atsScoreExplanation = String(analysisResult?.atsScoreExplanation || '').trim()
  const indiaFocusedSuggestions = Array.isArray(analysisResult?.indiaFocusedSuggestions)
    ? analysisResult.indiaFocusedSuggestions
    : []
  const realExamples = Array.isArray(analysisResult?.realExamples) ? analysisResult.realExamples : []
  const internshipGuidance = String(analysisResult?.internshipGuidance || '').trim()
  const requiredSkills = Array.isArray(analysisResult?.requiredSkills) ? analysisResult.requiredSkills : []
  const matchedSkills = Array.isArray(analysisResult?.matchedSkills) ? analysisResult.matchedSkills : []
  const missingSkills = Array.isArray(analysisResult?.missingSkills) ? analysisResult.missingSkills : []

  const internshipGuidanceItems = internshipGuidance
    ? internshipGuidance
        .split(/[\r\n,]+/)
        .map((line) => line.trim())
        .map((line) => line.replace(/^[\-\u2022*]\s*/, '').replace(/^\d+[).:\-\s]+/, '').trim())
        .filter(Boolean)
    : []

  const atsFeatureItems = (() => {
    if (!atsScoreExplanation) return []
    let items = atsScoreExplanation
      .split(/\r?\n+/)
      .map((line) => line.trim())
      .filter(Boolean)
    if (items.length === 1) {
      items = atsScoreExplanation
        .split(/(?<=[.!?])\s+(?=[A-Z0-9])/)
        .map((line) => line.trim())
        .filter(Boolean)
    }
    return items
      .map((line) => line.replace(/^[\-\u2022*]\s*/, '').replace(/^\d+[).:\-\s]+/, '').trim())
      .filter(Boolean)
  })()

  const sectionLabelClass = 'mb-3 inline-flex rounded-full border border-cyan-100 bg-cyan-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-cyan-700 sm:px-3 sm:text-[11px]'
  const cardClass = 'rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5'

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 to-teal-50/30 py-12 sm:py-14 md:py-20">
      <div className="mx-auto max-w-5xl px-3 sm:px-4">
        <div className="text-center">
          <p className="inline-flex rounded-full border border-cyan-200 bg-cyan-50/90 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-700 sm:px-4 sm:py-1.5 sm:text-xs">
            Resume Intelligence Workspace
          </p>
          <h2 className="mt-3 font-display text-3xl font-extrabold text-slate-900 sm:text-4xl md:text-6xl">
            Candidate Dashboard
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-600 sm:mt-4 sm:text-base">
            Analysis complete. Here is your structured report.
          </p>
        </div>

        <div className="mx-auto mt-8 max-w-4xl space-y-5 sm:mt-10 sm:space-y-6">
          <div className="grid gap-5 sm:gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 md:p-8">
              <div className="mb-5 flex flex-col items-start gap-2 sm:mb-6 sm:flex-row sm:items-center sm:justify-between">
                <h3 className="font-display text-lg font-bold text-slate-900 sm:text-xl">Analyze New Resume</h3>
                <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[10px] font-semibold text-slate-500 sm:text-xs">
                  PDF, DOC, DOCX, TXT
                </span>
              </div>

              <form className="space-y-4 sm:space-y-5" onSubmit={onSubmit}>
                <div>
                  <label htmlFor="jd-input" className="mb-1 block text-sm font-semibold text-slate-700 sm:mb-1.5">
                    Job Description
                  </label>
                  <textarea
                    id="jd-input"
                    name="jdText"
                    rows={6}
                    value={analysisForm.jdText}
                    onChange={onInputChange}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100 sm:px-4 sm:py-3"
                    placeholder="Paste complete job description here"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-semibold text-slate-700 sm:mb-1.5">Upload Resume</label>
                  <label
                    htmlFor="resume-upload-2"
                    className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-white px-4 py-6 text-center transition hover:border-cyan-400 hover:bg-cyan-50/50 sm:px-6 sm:py-8"
                  >
                    <p className="text-sm font-semibold text-slate-700">Click to upload your resume</p>
                    <p className="mt-1 text-xs text-slate-500">One file only</p>
                    <p className="mt-2 rounded-full border border-cyan-100 bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-700">
                      {analysisForm.resumeFile ? analysisForm.resumeFile.name : 'No file selected'}
                    </p>
                  </label>
                  <input
                    id="resume-upload-2"
                    name="resume"
                    type="file"
                    accept=".pdf,.doc,.docx,.txt"
                    className="sr-only"
                    onChange={onFileChange}
                  />
                </div>

                {analysisError ? (
                  <p className="text-sm font-semibold text-red-600">{analysisError}</p>
                ) : null}
                {analysisMessage ? (
                  <p className="text-sm font-semibold text-emerald-700">{analysisMessage}</p>
                ) : null}

                <button
                  type="submit"
                  disabled={isAnalyzing}
                  className="h-11 w-full rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 text-sm font-bold text-white shadow-sm transition hover:brightness-110 disabled:opacity-60"
                >
                  {isAnalyzing ? 'Analyzing...' : 'Run Core Analysis'}
                </button>
              </form>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 md:p-8">
              <div className="mb-4 flex flex-col items-start gap-2 sm:mb-5 sm:flex-row sm:items-center sm:justify-between">
                <h3 className="font-display text-lg font-bold text-slate-900 sm:text-xl">Analysis Output</h3>
                <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[10px] font-semibold text-slate-500 sm:text-xs">
                  Structured View
                </span>
              </div>

              <div className="space-y-4 sm:space-y-5">
                <SummaryStatsRow
                  requiredCount={requiredSkills.length}
                  matchedCount={matchedSkills.length}
                  missingCount={missingSkills.length}
                />

                <CoreMatchSection sectionLabelClass={sectionLabelClass} safeScore={safeScore} />

                <SkillBreakdownSection
                  sectionLabelClass={sectionLabelClass}
                  cardClass={cardClass}
                  requiredSkills={requiredSkills}
                  matchedSkills={matchedSkills}
                  missingSkills={missingSkills}
                />
              </div>
            </div>
          </div>

          <div className="grid gap-5 sm:gap-6 lg:grid-cols-2">
            <EvaluationInsightsColumn
              sectionLabelClass={sectionLabelClass}
              cardClass={cardClass}
              atsFeatureItems={atsFeatureItems}
              rejectionInsights={rejectionInsights}
              apiBaseUrl={apiBaseUrl}
              fileId={analysisResult?.fileId}
              atsScoreBefore={atsScoreBefore}
              atsScoreAfter={atsScoreAfter}
              keywordsAdded={keywordsAdded}
              skillsAdded={skillsAdded}
              sectionsUpdated={sectionsUpdated}
              missingKeywords={analysisResult?.missingKeywords || []}
              missingTechnologies={analysisResult?.missingTechnologies || []}
              missingSkills={analysisResult?.missingSkills || []}
            />

            <CareerBoostColumn
              sectionLabelClass={sectionLabelClass}
              cardClass={cardClass}
              projectIdeas={projectIdeas}
              indiaFocusedSuggestions={indiaFocusedSuggestions}
              realExamples={realExamples}
              internshipGuidanceItems={internshipGuidanceItems}
              showInternship={false}
            />
          </div>

          {internshipGuidanceItems.length > 0 ? (
            <div className={cardClass}>
              <p className="text-sm font-bold text-slate-900">Internship-focused Guidance</p>
              <FeatureRowList
                items={internshipGuidanceItems}
                emptyText="No internship guidance generated."
                prefix="internship"
                titlePrefix="Guidance"
              />
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}

export default CandidateDashboard
