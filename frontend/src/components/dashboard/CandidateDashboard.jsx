import SummaryStatsRow from './SummaryStatsRow'
import CoreMatchSection from './CoreMatchSection'
import SkillBreakdownSection from './SkillBreakdownSection'
import EvaluationInsightsColumn from './EvaluationInsightsColumn'
import CareerBoostColumn from './CareerBoostColumn'
import FeatureRowList from './FeatureRowList'

const inputClass = 'w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100 sm:px-4 sm:py-3'

function AnalysisForm({
  analysisForm,
  isAnalyzing,
  analysisError,
  analysisMessage,
  onInputChange,
  onFileChange,
  onSubmit,
  inputId,
}) {
  return (
    <form className="space-y-4 sm:space-y-5" onSubmit={onSubmit}>
      <div>
        <label htmlFor={`jd-input-${inputId}`} className="mb-1 block text-sm font-semibold text-slate-700 sm:mb-1.5">
          Job Description
        </label>
        <textarea
          id={`jd-input-${inputId}`}
          name="jdText"
          rows={5}
          value={analysisForm.jdText}
          onChange={onInputChange}
          className={inputClass}
          placeholder="Paste complete job description here"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-semibold text-slate-700 sm:mb-1.5">Upload Resume</label>
        <label
          htmlFor={`resume-upload-${inputId}`}
          className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-white px-4 py-5 text-center transition hover:border-cyan-400 hover:bg-cyan-50/50 sm:py-6"
        >
          <p className="text-sm font-semibold text-slate-700">Click to upload your resume</p>
          <p className="mt-1 text-xs text-slate-500">PDF, DOC, DOCX, TXT</p>
          <p className="mt-2 rounded-full border border-cyan-100 bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-700">
            {analysisForm.resumeFile ? analysisForm.resumeFile.name : 'No file selected'}
          </p>
        </label>
        <input
          id={`resume-upload-${inputId}`}
          name="resume"
          type="file"
          accept=".pdf,.doc,.docx,.txt"
          className="sr-only"
          onChange={onFileChange}
        />
      </div>

      {analysisError ? <p className="text-sm font-semibold text-red-600">{analysisError}</p> : null}
      {analysisMessage ? <p className="text-sm font-semibold text-emerald-700">{analysisMessage}</p> : null}

      <button
        type="submit"
        disabled={isAnalyzing}
        className="h-11 w-full rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 text-sm font-bold text-white shadow-sm transition hover:brightness-110 disabled:opacity-60"
      >
        {isAnalyzing ? 'Analyzing...' : 'Run Core Analysis'}
      </button>
    </form>
  )
}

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

          <div className="mx-auto mt-8 max-w-3xl sm:mt-10">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 md:p-8">
              <div className="mb-5 flex flex-col items-start gap-2 sm:mb-6 sm:flex-row sm:items-center sm:justify-between">
                <h3 className="font-display text-lg font-bold text-slate-900 sm:text-xl">Analyze New Resume</h3>
                <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[10px] font-semibold text-slate-500 sm:text-xs">
                  PDF, DOC, DOCX, TXT
                </span>
              </div>
              <AnalysisForm
                analysisForm={analysisForm}
                isAnalyzing={isAnalyzing}
                analysisError={analysisError}
                analysisMessage={analysisMessage}
                onInputChange={onInputChange}
                onFileChange={onFileChange}
                onSubmit={onSubmit}
                inputId="fresh"
              />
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
        .map((line) => line.replace(/^[-\u2022*]\s*/, '').replace(/^\d+[).:\s-]+/, '').trim())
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
      .map((line) => line.replace(/^[-\u2022*]\s*/, '').replace(/^\d+[).:\s-]+/, '').trim())
      .filter(Boolean)
  })()

  const sectionLabelClass = 'mb-3 inline-flex rounded-full border border-cyan-100 bg-cyan-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-cyan-700 sm:px-3 sm:text-[11px]'
  const cardClass = 'rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:rounded-2xl sm:p-5'

  const improvement = Math.max(0, atsScoreAfter - atsScoreBefore)

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 to-teal-50/30 py-12 sm:py-14 md:py-20">
      <div className="mx-auto max-w-6xl px-3 sm:px-4">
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

        <div className="mx-auto mt-8 max-w-6xl space-y-5 sm:mt-10 sm:space-y-6">
          <div className="grid gap-4 sm:gap-5 lg:grid-cols-3">
            <CoreMatchSection safeScore={safeScore} />
            <SummaryStatsRow
              requiredCount={requiredSkills.length}
              matchedCount={matchedSkills.length}
              missingCount={missingSkills.length}
            />
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-bold text-slate-900 sm:text-base">ATS Improvement</p>
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                  {improvement > 0 ? `+${improvement} pts` : 'Optimized'}
                </span>
              </div>
              <div className="mt-5 space-y-3">
                <div className="rounded-xl border border-amber-100 bg-amber-50/60 p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-amber-700">Score Before</p>
                  <p className="font-display text-2xl font-bold text-amber-700 sm:text-3xl">{atsScoreBefore}%</p>
                </div>
                <div className="flex justify-center">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500 to-teal-500 text-white shadow-sm">
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </span>
                </div>
                <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-700">Score After</p>
                  <p className="font-display text-2xl font-bold text-emerald-700 sm:text-3xl">{atsScoreAfter}%</p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-full border border-cyan-100 bg-cyan-50 px-2 py-0.5 text-[10px] font-bold text-cyan-700">
                    {keywordsAdded || 0} keywords
                  </span>
                  <span className="rounded-full border border-teal-100 bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-teal-700">
                    {skillsAdded || 0} skills
                  </span>
                  {(sectionsUpdated || []).map((sec, i) => (
                    <span
                      key={`hero-sec-${i}`}
                      className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-slate-600"
                    >
                      {sec}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <SkillBreakdownSection
            sectionLabelClass={sectionLabelClass}
            cardClass={cardClass}
            requiredSkills={requiredSkills}
            matchedSkills={matchedSkills}
            missingSkills={missingSkills}
          />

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
              <div className="mb-1 flex items-center gap-2">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-teal-500 to-emerald-500 text-white shadow-sm">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                </span>
                <p className="text-sm font-bold text-slate-900 sm:text-base">Internship-focused Guidance</p>
              </div>
              <FeatureRowList
                items={internshipGuidanceItems}
                emptyText="No internship guidance generated."
                prefix="internship"
                titlePrefix="Guidance"
              />
            </div>
          ) : null}

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 md:p-8">
            <div className="mb-5 flex flex-col items-start gap-2 sm:mb-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900 sm:text-xl">Analyze New Resume</h3>
                <p className="mt-1 text-xs text-slate-500 sm:text-sm">Run another analysis to update the report.</p>
              </div>
              <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[10px] font-semibold text-slate-500 sm:text-xs">
                PDF, DOC, DOCX, TXT
              </span>
            </div>
            <AnalysisForm
              analysisForm={analysisForm}
              isAnalyzing={isAnalyzing}
              analysisError={analysisError}
              analysisMessage={analysisMessage}
              onInputChange={onInputChange}
              onFileChange={onFileChange}
              onSubmit={onSubmit}
              inputId="again"
            />
          </div>
        </div>
      </div>
    </section>
  )
}

export default CandidateDashboard