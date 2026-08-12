import { useCallback, useEffect, useState } from 'react'
import PageHeader from './PageHeader'
import { apiFetch } from '../../apiClient'

const inputClass = 'w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100 sm:px-4 sm:py-3'
const cardClass = 'rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 md:p-8'

function ResumeVersions({ apiBaseUrl }) {
  const [resumes, setResumes] = useState([])
  const [form, setForm] = useState({ title: '', role: '', resumeText: '' })
  const [editingId, setEditingId] = useState(null)
  const [editForm, setEditForm] = useState({ title: '', role: '', resumeText: '' })
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isDeletingId, setIsDeletingId] = useState(null)
  const [viewingId, setViewingId] = useState(null)

  const loadResumes = useCallback(async () => {
    try {
      const response = await apiFetch(`${apiBaseUrl}/api/resumes`)
      const payload = await response.json().catch(() => null)
      if (!response.ok) {
        throw new Error(payload?.message || 'Failed to load resumes.')
      }
      setResumes(Array.isArray(payload.data) ? payload.data : [])
    } catch (err) {
      setError(err.message || 'Failed to load resumes.')
    } finally {
      setIsLoading(false)
    }
  }, [apiBaseUrl])

  useEffect(() => {
    loadResumes()
  }, [loadResumes])

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleEditChange = (event) => {
    const { name, value } = event.target
    setEditForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleCreate = async (event) => {
    event.preventDefault()
    setError('')
    setMessage('')

    if (!form.title.trim() || !form.resumeText.trim()) {
      setError('Title and resume text are required.')
      return
    }

    try {
      setIsSaving(true)
      const response = await apiFetch(`${apiBaseUrl}/api/resumes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const payload = await response.json().catch(() => null)
      if (!response.ok) {
        throw new Error(payload?.message || 'Failed to save resume.')
      }
      setMessage('Resume version saved.')
      setForm({ title: '', role: '', resumeText: '' })
      await loadResumes()
    } catch (err) {
      setError(err.message || 'Failed to save resume.')
    } finally {
      setIsSaving(false)
    }
  }

  const startEdit = (resume) => {
    setEditingId(String(resume._id))
    setEditForm({ title: resume.title, role: resume.role || '', resumeText: resume.resumeText })
    setViewingId(null)
  }

  const handleUpdate = async (event) => {
    event.preventDefault()
    setError('')
    setMessage('')

    if (!editForm.title.trim() || !editForm.resumeText.trim()) {
      setError('Title and resume text are required.')
      return
    }

    try {
      setIsSaving(true)
      const response = await apiFetch(`${apiBaseUrl}/api/resumes/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm),
      })
      const payload = await response.json().catch(() => null)
      if (!response.ok) {
        throw new Error(payload?.message || 'Failed to update resume.')
      }
      setMessage('Resume version updated.')
      setEditingId(null)
      setEditForm({ title: '', role: '', resumeText: '' })
      await loadResumes()
    } catch (err) {
      setError(err.message || 'Failed to update resume.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this resume version? This cannot be undone.')) {
      return
    }
    setError('')
    setMessage('')
    try {
      setIsDeletingId(id)
      const response = await apiFetch(`${apiBaseUrl}/api/resumes/${id}`, {
        method: 'DELETE',
      })
      const payload = await response.json().catch(() => null)
      if (!response.ok) {
        throw new Error(payload?.message || 'Failed to delete resume.')
      }
      setMessage('Resume version deleted.')
      if (viewingId === id) setViewingId(null)
      if (editingId === id) setEditingId(null)
      await loadResumes()
    } catch (err) {
      setError(err.message || 'Failed to delete resume.')
    } finally {
      setIsDeletingId(null)
    }
  }

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 to-teal-50/30 py-12 sm:py-14 md:py-20">
      <div className="mx-auto max-w-5xl px-3 sm:px-4">
        <PageHeader
          badge="Multiple Resume Versions"
          title="Manage Every Resume You Need"
          subtitle="Save multiple targeted resumes like Frontend, Backend, or Java versions, then reuse them with the keyword optimizer and cover letter tools."
        />

        <div className="mx-auto mt-8 max-w-4xl sm:mt-10">
          {error ? <p className="mb-4 text-sm font-semibold text-red-600">{error}</p> : null}
          {message ? <p className="mb-4 text-sm font-semibold text-emerald-700">{message}</p> : null}

          <div className={cardClass}>
            <div className="mb-5 flex flex-col items-start gap-2 sm:mb-6 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="font-display text-lg font-bold text-slate-900 sm:text-xl">
                {editingId ? 'Edit Resume Version' : 'Create New Resume Version'}
              </h3>
              {editingId ? (
                <button
                  type="button"
                  onClick={() => { setEditingId(null); setEditForm({ title: '', role: '', resumeText: '' }) }}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-teal-300 hover:text-teal-700"
                >
                  Cancel Edit
                </button>
              ) : null}
            </div>

            <form
              className="space-y-4 sm:space-y-5"
              onSubmit={editingId ? handleUpdate : handleCreate}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="rv-title" className="mb-1 block text-sm font-semibold text-slate-700 sm:mb-1.5">
                    Title
                  </label>
                  <input
                    id="rv-title"
                    name="title"
                    type="text"
                    value={editingId ? editForm.title : form.title}
                    onChange={editingId ? handleEditChange : handleChange}
                    className={inputClass}
                    placeholder="Frontend Resume"
                  />
                </div>
                <div>
                  <label htmlFor="rv-role" className="mb-1 block text-sm font-semibold text-slate-700 sm:mb-1.5">
                    Target Role (optional)
                  </label>
                  <input
                    id="rv-role"
                    name="role"
                    type="text"
                    value={editingId ? editForm.role : form.role}
                    onChange={editingId ? handleEditChange : handleChange}
                    className={inputClass}
                    placeholder="React Frontend Developer"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="rv-text" className="mb-1 block text-sm font-semibold text-slate-700 sm:mb-1.5">
                  Resume Text
                </label>
                <textarea
                  id="rv-text"
                  name="resumeText"
                  rows={10}
                  value={editingId ? editForm.resumeText : form.resumeText}
                  onChange={editingId ? handleEditChange : handleChange}
                  className={inputClass}
                  placeholder="Paste the full resume text for this version"
                />
              </div>

              <button
                type="submit"
                disabled={isSaving}
                className="h-11 w-full rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 text-sm font-bold text-white shadow-sm transition hover:brightness-110 disabled:opacity-60"
              >
                {isSaving ? 'Saving...' : editingId ? 'Save Changes' : 'Save Resume Version'}
              </button>
            </form>
          </div>

          <div className={`${cardClass} mt-5 sm:mt-6`}>
            <div className="mb-4 flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
              <h3 className="font-display text-lg font-bold text-slate-900 sm:text-xl">Saved Versions</h3>
              <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[10px] font-semibold text-slate-500 sm:text-xs">
                {resumes.length} saved
              </span>
            </div>

            {isLoading ? (
              <p className="text-sm text-slate-500">Loading saved resumes...</p>
            ) : resumes.length === 0 ? (
              <p className="text-sm text-slate-500 sm:text-base">
                No resume versions saved yet. Create your first one above.
              </p>
            ) : (
              <div className="grid gap-3">
                {resumes.map((resume) => (
                  <article
                    key={String(resume._id)}
                    className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 sm:p-4"
                  >
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 sm:text-base">{resume.title}</h4>
                        {resume.role ? (
                          <p className="text-xs text-slate-500 sm:text-sm">Role: {resume.role}</p>
                        ) : null}
                        <p className="mt-0.5 text-[10px] text-slate-400 sm:text-xs">
                          Updated {new Date(resume.updatedAt).toLocaleString()}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => setViewingId(viewingId === String(resume._id) ? null : String(resume._id))}
                          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-teal-300 hover:text-teal-700"
                        >
                          {viewingId === String(resume._id) ? 'Hide' : 'View'}
                        </button>
                        <button
                          type="button"
                          onClick={() => startEdit(resume)}
                          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-cyan-300 hover:text-cyan-700"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(String(resume._id))}
                          disabled={isDeletingId === String(resume._id)}
                          className="rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-bold text-red-600 hover:border-red-300 hover:bg-red-50 disabled:opacity-40"
                        >
                          {isDeletingId === String(resume._id) ? 'Deleting...' : 'Delete'}
                        </button>
                      </div>
                    </div>

                    {viewingId === String(resume._id) ? (
                      <pre className="mt-3 max-h-72 overflow-y-auto whitespace-pre-wrap rounded-lg border border-slate-200 bg-white p-3 text-xs leading-relaxed text-slate-700 sm:text-sm">
                        {resume.resumeText}
                      </pre>
                    ) : null}
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default ResumeVersions
