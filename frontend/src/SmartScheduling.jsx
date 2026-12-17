
import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import ScheduleTimeline from './ScheduleTimeline'
import './SmartScheduling.css'

const API_BASE = 'http://127.0.0.1:8000'

function SmartScheduling() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('ALL')
  const [search, setSearch] = useState('')

  async function fetchSchedule() {
    try {
      setLoading(true)
      setError('')

      const response = await fetch(
        `${API_BASE}/api/scheduling/recommendations`
      )

      if (!response.ok) {
        throw new Error('Unable to load scheduling recommendations.')
      }

      const result = await response.json()
      setData(result)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSchedule()
  }, [])

  const schedule = data?.schedule || []
  const adjustments = data?.adjustments || []
  const blockers = data?.blockers || []

  const filteredSchedule = useMemo(() => {
    return schedule.filter(project => {
      const status = project.schedule_status || 'UNCHANGED'

      const matchesFilter =
        filter === 'ALL' || status === filter

      const matchesSearch =
        (project.project_name || '')
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        (project.project_id || '')
          .toLowerCase()
          .includes(search.toLowerCase())

      return matchesFilter && matchesSearch
    })
  }, [schedule, filter, search])

  if (loading) {
    return (
      <div className="scheduling-loading">
        <div className="loading-spinner" />
        <h3>Analyzing project schedules...</h3>
        <p>Preparing scheduling recommendations.</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="scheduling-error">
        <h3>Scheduling data unavailable</h3>
        <p>{error}</p>
        <button onClick={fetchSchedule}>Retry</button>
      </div>
    )
  }

  return (
    <motion.div
      className="scheduling-page"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="scheduling-heading">
        <div>
          <p className="eyebrow">PROJECT COORDINATION ENGINE</p>
          <h2>Smart Scheduling</h2>
          <p>
            Review proposed project timelines and potential
            schedule adjustments.
          </p>
        </div>

        <button
          className="scheduling-refresh"
          onClick={fetchSchedule}
        >
          ↻ Refresh Data
        </button>
      </div>

      {/* SUMMARY CARDS */}

      <div className="scheduling-stats">
        <Stat
          label="Total Projects"
          value={data?.total_projects ?? schedule.length}
          icon="▦"
        />

        <Stat
          label="Adjusted Projects"
          value={data?.total_adjusted_projects ?? adjustments.length}
          icon="⟳"
        />

        <Stat
          label="Total Delay"
          value={`${data?.total_delay_days ?? 0} days`}
          icon="◷"
        />

        <Stat
          label="Blockers"
          value={blockers.length}
          icon="⚠"
        />
      </div>

      {/* METHOD */}

      <section className="scheduling-method">
        <div>
          <span className="method-indicator" />
          <strong>Scheduling Method</strong>
        </div>

        <p>
          {data?.method || 'Prototype scheduling recommendations'}
        </p>

        <span className="live-tag">
          {(data?.data_mode || 'simulated').toUpperCase()}
        </span>
      </section>

      {/* TIMELINE */}

      <ScheduleTimeline schedule={schedule} />

      {/* PROJECT SCHEDULE */}

      <section className="scheduling-table-panel">
        <div className="scheduling-section-heading">
          <div>
            <h3>Project Schedule</h3>
            <p>Proposed schedule for infrastructure projects</p>
          </div>

          <span>{filteredSchedule.length} Projects</span>
        </div>

        <div className="scheduling-controls">
          <input
            type="text"
            placeholder="Search project..."
            value={search}
            onChange={event => setSearch(event.target.value)}
          />

          <select
            value={filter}
            onChange={event => setFilter(event.target.value)}
          >
            <option value="ALL">All Projects</option>
            <option value="ADJUSTED">Adjusted</option>
            <option value="UNCHANGED">Unchanged</option>
          </select>
        </div>

        <div className="scheduling-table-wrap">
          <table className="scheduling-table">
            <thead>
              <tr>
                <th>PROJECT</th>
                <th>START DATE</th>
                <th>END DATE</th>
                <th>DELAY</th>
                <th>STATUS</th>
              </tr>
            </thead>

            <tbody>
              {filteredSchedule.map((project, index) => (
                <motion.tr
                  key={project.project_id || index}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: index * 0.035 }}
                >
                  <td>
                    <strong>{project.project_name}</strong>
                    <small>{project.project_id}</small>
                  </td>

                  <td>
                    {project.proposed_start_date || '—'}
                  </td>

                  <td>
                    {project.proposed_end_date || '—'}
                  </td>

                  <td>
                    {project.delay_days > 0
                      ? `+${project.delay_days} days`
                      : '0 days'}
                  </td>

                  <td>
                    <span
                      className={`schedule-status ${
                        (project.schedule_status || 'UNCHANGED')
                          .toLowerCase()
                      }`}
                    >
                      {project.schedule_status || 'UNCHANGED'}
                    </span>
                  </td>
                </motion.tr>
              ))}

              {filteredSchedule.length === 0 && (
                <tr>
                  <td colSpan="5">
                    No matching projects found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* ADJUSTMENTS */}

      <section className="scheduling-bottom-grid">
        <div className="scheduling-info-panel">
          <h3>Schedule Adjustments</h3>
          <p>Recommended project changes</p>

          {adjustments.length > 0 ? (
            adjustments.map((item, index) => (
              <div className="adjustment-item" key={index}>
                <div>
                  <strong>
                    {item.project_name || item.project_id}
                  </strong>
                  <small>
                    {item.reason || item.recommendation || 'Schedule adjustment'}
                  </small>
                </div>

                <span>
                  +{item.delay_days ?? item.additional_delay_days ?? 0}d
                </span>
              </div>
            ))
          ) : (
            <p>No adjustments available.</p>
          )}
        </div>

        <div className="scheduling-info-panel">
          <h3>Project Blockers</h3>
          <p>Potential scheduling dependencies</p>

          {blockers.length > 0 ? (
            blockers.map((item, index) => (
              <div className="adjustment-item" key={index}>
                <div>
                  <strong>
                    {item.project_name || item.project_id || 'Project dependency'}
                  </strong>
                  <small>
                    {item.blocker || item.blocking_project || item.reason || 'Potential blocker'}
                  </small>
                </div>

                <span className="blocker-tag">BLOCKER</span>
              </div>
            ))
          ) : (
            <p>No blockers available.</p>
          )}
        </div>
      </section>

      {/* LIMITATIONS */}

      <div className="scheduling-disclaimer">
        <strong>Prototype Notice</strong>
        <p>
          {data?.limitations ||
            'These recommendations use simulated data and are illustrative. They are not validated construction schedules.'}
        </p>
      </div>
    </motion.div>
  )
}

function Stat({ label, value, icon }) {
  return (
    <motion.div
      className="scheduling-stat"
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
    >
      <div className="scheduling-stat-icon">{icon}</div>
      <p>{label}</p>
      <h2>{value}</h2>
    </motion.div>
  )
}

export default SmartScheduling
