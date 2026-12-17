
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import './scenario_simulator.css'

const API_BASE = 'http://127.0.0.1:8000'

function ScenarioSimulator() {
  const [projects, setProjects] = useState([])
  const [projectId, setProjectId] = useState('')
  const [delayDays, setDelayDays] = useState(15)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)
  const [simulating, setSimulating] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadProjects() {
      try {
        const response = await fetch(`${API_BASE}/api/projects/`)

        if (!response.ok) {
          throw new Error('Unable to load projects.')
        }

        const data = await response.json()
        const list = Array.isArray(data)
          ? data
          : data.projects || []

        const available = list.filter(
          project => project.status?.toLowerCase() !== 'completed'
        )

        setProjects(available)

        if (available.length > 0) {
          setProjectId(String(available[0].id))
        }
      } catch (err) {
        setError(err.message || 'Something went wrong.')
      } finally {
        setLoading(false)
      }
    }

    loadProjects()
  }, [])

  async function runSimulation(event) {
    event.preventDefault()

    if (!projectId) {
      setError('Please select a project.')
      return
    }

    try {
      setSimulating(true)
      setError('')
      setResult(null)

      const response = await fetch(
        `${API_BASE}/api/scenarios/simulate`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            project_id: projectId,
            delay_days: Number(delayDays)
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Simulation failed.')
      }

      setResult(data)
    } catch (err) {
      setError(err.message || 'Simulation failed.')
    } finally {
      setSimulating(false)
    }
  }

  const selectedProject = projects.find(
    project => String(project.id) === projectId
  )

  return (
    <motion.div
      className="scenario-page"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="scenario-heading">
        <div>
          <p className="eyebrow">WHAT-IF ANALYSIS ENGINE</p>
          <h2>Scenario Simulator</h2>
          <p>
            Simulate project delays and analyze their potential impact.
          </p>
        </div>

        <span className="live-tag">SIMULATION MODE</span>
      </div>

      <form className="scenario-form" onSubmit={runSimulation}>
        <div className="scenario-form-heading">
          <div>
            <h3>Configure Scenario</h3>
            <p>Select a project and define a possible delay.</p>
          </div>

          <span className="scenario-step">01 / CONFIGURE</span>
        </div>

        {loading ? (
          <div className="scenario-loading">
            <span className="scenario-loader" />
            <p>Loading infrastructure projects...</p>
          </div>
        ) : projects.length === 0 ? (
          <div className="scenario-empty">
            <h4>No projects available</h4>
            <p>
              There are currently no active projects available for simulation.
            </p>
          </div>
        ) : (
          <>
            <div className="scenario-field">
              <label htmlFor="scenario-project">
                Select Infrastructure Project
              </label>

              <select
                id="scenario-project"
                value={projectId}
                onChange={event => {
                  setProjectId(event.target.value)
                  setResult(null)
                  setError('')
                }}
                required
              >
                <option value="">Choose a project</option>

                {projects.map(project => (
                  <option key={project.id} value={String(project.id)}>
                    {project.name} ({project.id})
                  </option>
                ))}
              </select>
            </div>

            {selectedProject && (
              <div className="scenario-project-info">
                <div>
                  <span>Department</span>
                  <strong>
                    {selectedProject.department || 'N/A'}
                  </strong>
                </div>

                <div>
                  <span>Current Status</span>
                  <strong>
                    {selectedProject.status || 'N/A'}
                  </strong>
                </div>
              </div>
            )}

            <div className="scenario-delay-section">
              <div className="scenario-delay-heading">
                <label htmlFor="scenario-delay">
                  Project Delay
                </label>

                <strong>{delayDays} Days</strong>
              </div>

              <input
                id="scenario-delay"
                type="range"
                min="0"
                max="365"
                step="1"
                value={delayDays}
                onChange={event => {
                  setDelayDays(Number(event.target.value))
                  setResult(null)
                }}
              />

              <div className="scenario-range-labels">
                <span>0 Days</span>
                <span>365 Days</span>
              </div>
            </div>

            <button
              className="scenario-run-button"
              type="submit"
              disabled={simulating || !projectId}
            >
              {simulating
                ? 'Analyzing Scenario...'
                : '⟳ Run Simulation'}
            </button>
          </>
        )}
      </form>

      {error && (
        <div className="scenario-error" role="alert">
          <strong>Simulation Error</strong>
          <p>{error}</p>
        </div>
      )}

      {result && (
        <motion.section
          className="scenario-results"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          aria-live="polite"
        >
          <div className="scenario-results-heading">
            <div>
              <p className="eyebrow">SIMULATION OUTPUT</p>
              <h3>{result.project_name}</h3>
              <p>Project ID: {result.project_id}</p>
            </div>

            <span className="live-tag">SIMULATED</span>
          </div>

          <div className="scenario-result-grid">
            <div className="scenario-result-card">
              <h4>Original Schedule</h4>

              <p>
                <span>Start:</span>
                {result.original_schedule?.start_date || '—'}
              </p>

              <p>
                <span>End:</span>
                {result.original_schedule?.end_date || '—'}
              </p>
            </div>

            <div className="scenario-result-card">
              <h4>Proposed Schedule</h4>

              <p>
                <span>Start:</span>
                {result.proposed_schedule?.start_date || '—'}
              </p>

              <p>
                <span>End:</span>
                {result.proposed_schedule?.end_date || '—'}
              </p>
            </div>
          </div>

          <div className="scenario-impact-grid">
            <ImpactCard
              title="Potential Conflicts"
              data={result.conflict_analysis}
            />

            <ImpactCard
              title="Essential Service Impacts"
              data={result.essential_services_analysis}
            />
          </div>

          <div className="scenario-outcome">
            <p className="eyebrow">SCENARIO OUTCOME</p>

            <h3>
              {result.scenario_result?.replaceAll('_', ' ') ||
                'Analysis Complete'}
            </h3>

            <p>
              The selected project was shifted by {result.delay_days} days.
            </p>
          </div>

          <div className="scenario-disclaimer">
            <strong>Simulation Limitations</strong>
            <p>
              {result.limitations ||
                'This is an illustrative simulation using available project data.'}
            </p>
          </div>
        </motion.section>
      )}
    </motion.div>
  )
}

function ImpactCard({ title, data }) {
  const change = Number(data?.change ?? 0)

  return (
    <div className="scenario-impact-card">
      <h4>{title}</h4>

      <div className="impact-values">
        <div>
          <span>Before</span>
          <strong>{data?.before ?? '—'}</strong>
        </div>

        <span className="impact-arrow">→</span>

        <div>
          <span>After</span>
          <strong>{data?.after ?? '—'}</strong>
        </div>
      </div>

      <p className={change > 0 ? 'impact-increase' : 'impact-neutral'}>
        Change: {change > 0 ? '+' : ''}{change}
      </p>
    </div>
  )
}

export default ScenarioSimulator
