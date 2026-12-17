
import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import './ConflictDetection.css'

const API_BASE = 'http://127.0.0.1:8000'

function getSeverity(severity) {
  return String(severity || 'UNKNOWN').toUpperCase()
}

function formatDistance(distance) {
  if (typeof distance !== 'number') return 'N/A'
  return distance >= 1000
    ? `${(distance / 1000).toFixed(2)} km`
    : `${distance.toFixed(0)} m`
}

function StatCard({ label, value, detail, color }) {
  return (
    <motion.div
      className="conflict-stat-card"
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
    >
      <span className="conflict-stat-label">{label}</span>
      <strong className={`conflict-stat-value ${color || ''}`}>
        {value}
      </strong>
      <span className="conflict-stat-detail">{detail}</span>
    </motion.div>
  )
}

function ConflictDetection() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [severityFilter, setSeverityFilter] = useState('ALL')

  async function fetchConflicts() {
    try {
      setLoading(true)
      setError('')

      const response = await fetch(`${API_BASE}/api/conflicts/analyze`)

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`)
      }

      const result = await response.json()
      setData(result)
    } catch (err) {
      setError(err.message || 'Unable to load conflict analysis.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchConflicts()
  }, [])

  const conflicts = data?.conflicts || []

  const counts = useMemo(() => {
    return conflicts.reduce(
      (result, conflict) => {
        const severity = getSeverity(conflict.severity)

        if (severity === 'CRITICAL') result.critical++
        else if (severity === 'HIGH') result.high++
        else if (severity === 'MEDIUM') result.medium++
        else if (severity === 'LOW') result.low++

        return result
      },
      { critical: 0, high: 0, medium: 0, low: 0 }
    )
  }, [conflicts])

  const filteredConflicts = useMemo(() => {
    return conflicts.filter((conflict) => {
      const severity = getSeverity(conflict.severity)

      const matchesSeverity =
        severityFilter === 'ALL' || severity === severityFilter

      const searchableText = [
        conflict.project_1,
        conflict.project_2,
        conflict.department_1,
        conflict.department_2,
        conflict.conflict_type
      ]
        .join(' ')
        .toLowerCase()

      return (
        matchesSeverity &&
        searchableText.includes(search.toLowerCase().trim())
      )
    })
  }, [conflicts, severityFilter, search])

  if (loading) {
    return (
      <div className="conflict-state">
        <div className="conflict-loader" />
        <h2>Analyzing Infrastructure Conflicts</h2>
        <p>Checking project locations, schedules and risk levels...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="conflict-state conflict-error">
        <h2>Conflict Analysis Unavailable</h2>
        <p>{error}</p>
        <button onClick={fetchConflicts}>Retry Analysis</button>
      </div>
    )
  }

  return (
    <section className="conflict-page">
      <div className="conflict-heading">
        <div>
          <span className="conflict-eyebrow">
            URBIX AI / INTELLIGENCE ENGINE
          </span>
          <h1>Conflict Detection</h1>
          <p>
            Identify potential spatial and schedule overlaps between
            infrastructure projects.
          </p>
        </div>

        <button
          className="conflict-refresh-btn"
          onClick={fetchConflicts}
        >
          ↻ Refresh Analysis
        </button>
      </div>

      <div className="conflict-data-notice">
        <span className="conflict-status-dot" />
        Data mode: {data?.data_mode || 'Unknown'} · Rule-based prototype
      </div>

      <div className="conflict-stats-grid">
        <StatCard
          label="Total Projects"
          value={data?.total_projects ?? 0}
          detail="Projects analyzed"
        />
        <StatCard
          label="Total Conflicts"
          value={data?.total_conflicts ?? conflicts.length}
          detail="Potential overlaps detected"
          color="warning"
        />
        <StatCard
          label="Critical Risk"
          value={counts.critical}
          detail="Risk score 75–100"
          color="critical"
        />
        <StatCard
          label="High Risk"
          value={counts.high}
          detail="Risk score 50–74"
          color="high"
        />
      </div>

      <div className="conflict-secondary-stats">
        <div>
          <span className="severity-dot medium-dot" />
          Medium Risk: <strong>{counts.medium}</strong>
        </div>
        <div>
          <span className="severity-dot low-dot" />
          Low Risk: <strong>{counts.low}</strong>
        </div>
      </div>

      <div className="conflict-list-header">
        <div>
          <h2>Detected Conflicts</h2>
          <p>
            {filteredConflicts.length} of {conflicts.length} conflicts shown
          </p>
        </div>

        <div className="conflict-filters">
          <input
            type="search"
            placeholder="Search projects or departments..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search conflicts"
          />

          <select
            value={severityFilter}
            onChange={(event) => setSeverityFilter(event.target.value)}
            aria-label="Filter by severity"
          >
            <option value="ALL">All Severity</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>
        </div>
      </div>

      {filteredConflicts.length === 0 ? (
        <div className="conflict-empty">
          <h3>No conflicts found</h3>
          <p>
            No conflicts match your search and severity filters.
          </p>
        </div>
      ) : (
        <div className="conflict-cards">
          {filteredConflicts.map((conflict, index) => {
            const severity = getSeverity(conflict.severity)

            return (
              <motion.article
                className="conflict-card"
                key={`${conflict.project_1}-${conflict.project_2}-${index}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(index * 0.04, 0.4) }}
              >
                <div className="conflict-card-top">
                  <span className="conflict-number">
                    CONFLICT #{String(index + 1).padStart(2, '0')}
                  </span>
                  <span className={`severity-badge ${severity.toLowerCase()}`}>
                    {severity}
                  </span>
                </div>

                <h3>{conflict.conflict_type || 'Potential Project Conflict'}</h3>

                <div className="conflict-project-pair">
                  <div>
                    <span>PROJECT 01</span>
                    <strong>{conflict.project_1 || 'Unknown project'}</strong>
                    <small>{conflict.department_1 || 'Unknown department'}</small>
                  </div>

                  <span className="conflict-versus">VS</span>

                  <div>
                    <span>PROJECT 02</span>
                    <strong>{conflict.project_2 || 'Unknown project'}</strong>
                    <small>{conflict.department_2 || 'Unknown department'}</small>
                  </div>
                </div>

                <div className="conflict-metrics">
                  <div>
                    <span>Distance</span>
                    <strong>{formatDistance(conflict.distance_meters)}</strong>
                  </div>
                  <div>
                    <span>Schedule Overlap</span>
                    <strong>{conflict.overlap_days ?? 0} days</strong>
                  </div>
                  <div>
                    <span>Risk Score</span>
                    <strong>{conflict.risk_score ?? 'N/A'}/100</strong>
                  </div>
                </div>

                {conflict.risk_breakdown && (
                  <div className="conflict-breakdown">
                    <h4>Risk Score Breakdown</h4>

                    {[
                      ['Proximity', conflict.risk_breakdown.proximity_score],
                      ['Schedule', conflict.risk_breakdown.schedule_score],
                      ['Priority', conflict.risk_breakdown.priority_score],
                      ['Department', conflict.risk_breakdown.department_score]
                    ].map(([label, value]) => (
                      <div className="risk-factor" key={label}>
                        <div>
                          <span>{label}</span>
                          <strong>{value ?? 0}%</strong>
                        </div>
                        <div className="risk-track">
                          <div
                            className="risk-fill"
                            style={{
                              width: `${Math.min(100, Math.max(0, Number(value) || 0))}%`
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="conflict-recommendation">
                  <strong>Recommended Action</strong>
                  <p>
                    {conflict.recommendation ||
                      'Coordinate project schedules and review the shared work zone.'}
                  </p>
                </div>
              </motion.article>
            )
          })}
        </div>
      )}

      <div className="conflict-disclaimer">
        <strong>Prototype Notice</strong>
        <p>
          Conflict results are potential overlaps calculated from the
          configured project dataset using geographical distance,
          schedule overlap and illustrative rule-based risk weights.
          They are not verified real-world infrastructure conflicts.
        </p>
      </div>
    </section>
  )
}

export default ConflictDetection
