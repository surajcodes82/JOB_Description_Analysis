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
  rewriteCopyMessage,
  onInputChange,
  onFileChange,
  onSubmit,
  onRewriteCopy,
}) {
  if (!analysisResult) {
    return (
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 to-teal-50/30 py-14 md:py-20">
        <div className="mx-auto max-w-5xl px-4">
          <div className="text-center">
            <p className="inline-flex rounded-full border border-cyan-200 bg-cyan-50/90 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-cyan-700">
              Resume Intelligence Workspace
            </p>
            <h2 className="mt-4 font-display text-4xl font-extrabold text-slate-900 md:text-6xl">
              Candidate Dashboard
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-slate-600">
              Paste a Job Description, upload your resume — if skills don't match, the resume auto-rewrites to fit the JD. Download the ready version.
            </p>
          </div>

          <div className="mx-auto mt-10 max-w-4xl">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
              <div className="mb-6 flex items-center justify-between">
                <h3 className="font-display text-xl font-bold text-slate-900">Analyze New Resume</h3>
                <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-500">
                  PDF, DOC, DOCX, TXT
                </span>
              </div>

              <form className="space-y-5" onSubmit={onSubmit}>
                <div>
                  <label htmlFor="jd-input" className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Job Description
                  </label>
                  <textarea
                    id="jd-input"
                    name="jdText"
                    rows={8}
                    value={analysisForm.jdText}
                    onChange={onInputChange}
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100"
                    placeholder="Paste complete job description here"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">Upload Resume</label>
                  <label
                    htmlFor="resume-upload"
                    className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-white px-6 py-8 text-center transition hover:border-cyan-400 hover:bg-cyan-50/50"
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
  const rewriteText = String(analysisResult?.rewrittenResume || analysisResult?.improvedResume || '').trim()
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

  const sectionLabelClass = 'mb-3 inline-flex rounded-full border border-cyan-100 bg-cyan-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-cyan-700'
  const cardClass = 'rounded-xl border border-slate-200 bg-white p-5 shadow-sm'

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 to-teal-50/30 py-14 md:py-20">
      <div className="mx-auto max-w-5xl px-4">
        <div className="text-center">
          <p className="inline-flex rounded-full border border-cyan-200 bg-cyan-50/90 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-cyan-700">
            Resume Intelligence Workspace
          </p>
          <h2 className="mt-4 font-display text-4xl font-extrabold text-slate-900 md:text-6xl">
            Candidate Dashboard
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-slate-600">
            Analysis complete. Here is your structured report.
          </p>
        </div>

        <div className="mx-auto mt-10 max-w-4xl space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
              <div className="mb-6 flex items-center justify-between">
                <h3 className="font-display text-xl font-bold text-slate-900">Analyze New Resume</h3>
                <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-500">
                  PDF, DOC, DOCX, TXT
                </span>
              </div>

              <form className="space-y-5" onSubmit={onSubmit}>
                <div>
                  <label htmlFor="jd-input" className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Job Description
                  </label>
                  <textarea
                    id="jd-input"
                    name="jdText"
                    rows={8}
                    value={analysisForm.jdText}
                    onChange={onInputChange}
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100"
                    placeholder="Paste complete job description here"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">Upload Resume</label>
                  <label
                    htmlFor="resume-upload-2"
                    className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-white px-6 py-8 text-center transition hover:border-cyan-400 hover:bg-cyan-50/50"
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

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
              <div className="mb-5 flex items-center justify-between">
                <h3 className="font-display text-xl font-bold text-slate-900">Analysis Output</h3>
                <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-500">
                  Structured View
                </span>
              </div>

              <div className="space-y-5">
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

          <div className="grid gap-6 lg:grid-cols-2">
            <EvaluationInsightsColumn
              sectionLabelClass={sectionLabelClass}
              cardClass={cardClass}
              atsFeatureItems={atsFeatureItems}
              rejectionInsights={rejectionInsights}
              rewriteText={rewriteText}
              rewriteCopyMessage={rewriteCopyMessage}
              onRewriteCopy={onRewriteCopy}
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
