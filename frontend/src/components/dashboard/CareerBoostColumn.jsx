import FeatureRowList from './FeatureRowList'

function CareerBoostColumn({
  sectionLabelClass,
  cardClass,
  projectIdeas,
  indiaFocusedSuggestions,
  realExamples,
  internshipGuidanceItems,
  showInternship = true,
}) {
  return (
    <div className="space-y-5 self-start">
      <div>
        <p className={sectionLabelClass}>Career Boost</p>
        <div className={cardClass}>
          <p className="text-base font-bold text-slate-900">Real Project Ideas</p>
          <FeatureRowList
            items={projectIdeas}
            emptyText="No project ideas generated."
            prefix="project"
            titlePrefix="Idea"
          />
        </div>

        <div className={`${cardClass} mt-4`}>
          <p className="text-base font-bold text-slate-900">Suggestions</p>
          <FeatureRowList
            items={indiaFocusedSuggestions}
            emptyText="No suggestions generated."
            prefix="india"
            titlePrefix="Tip"
          />
        </div>

        <div className={`${cardClass} mt-4`}>
          <p className="text-base font-bold text-slate-900">Real Examples (Not Generic)</p>
          <FeatureRowList
            items={realExamples}
            emptyText="No real examples generated."
            prefix="example"
            titlePrefix="Example"
          />
        </div>

        {showInternship ? (
          <div className={`${cardClass} mt-4`}>
            <p className="text-base font-bold text-slate-900">Internship-focused Guidance</p>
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
  )
}

export default CareerBoostColumn
