
import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import './SmartScheduling.css'
import ScheduleTimeline from './ScheduleTimeline'

const API_BASE = 'http://127.0.0.1:8000'

function SmartScheduling() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('ALL')
  const [search, setSearch] = useState('')

  async function loadSchedule() {
    try {
      setLoading(true)
      setError('')

      const response = await fetch(
        `${API_BASE}/api/scheduling/recommendations`
      )

      if (!response.ok) {
        throw new Error('Unable to load scheduling recommendations')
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
    loadSchedule()
  }, [])

  const schedule = data?.schedule || []

  const filteredSchedule = useMemo(() => {
    return schedule.filter(project => {
      const matchesFilter =
        filter === 'ALL' ||
        project.schedule_status === filter

      const searchText = search.toLowerCase()

      const matchesSearch =
        project.project_name?.toLowerCase().includes(searchText) ||
        project.project_id?.toLowerCase().includes(searchText) ||
        project.department?.toLowerCase().includes(searchText)

      return matchesFilter && matchesSearch
    })
  }, [schedule, filter, search])

  if (loading) {
    return (
      <div className="panel scheduling-loading">
        Loading scheduling recommendations...
      </div>
    )
  }

  if (error) {
    return (
      <div className="panel scheduling-error">
        <h3>Scheduling API Error</h3>
        <p>{error}</p>
        <button onClick={loadSchedule}>Retry</button>
      </div>
    )
  }

  if (!data) return null

  return (
    <motion.div
      className="scheduling-page"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >

      {/* PAGE HEADING */}

      <div className="scheduling-heading">
        <div>
          <p className="eyebrow">PROJECT COORDINATION ENGINE</p>
          <h2>Smart Scheduling</h2>
          <p>
            Review recommended project timelines and potential blockers.
          </p>
        </div>

        <button
          className="primary-btn"
          onClick={loadSchedule}
        >
          ↻ Refresh Recommendations
        </button>
      </div>

      {/* SUMMARY CARDS */}

      <div className="scheduling-stats">

        <div className="panel scheduling-stat">
          <span>Total Projects</span>
          <h2>{data.total_projects}</h2>
          <small>Projects analysed</small>
        </div>

        <div className="panel scheduling-stat">
          <span>Adjusted Projects</span>
          <h2>{data.total_adjusted_projects}</h2>
          <small>Require schedule changes</small>
        </div>

        <div className="panel scheduling-stat">
          <span>Total Delay</span>
          <h2>{data.total_delay_days} days</h2>
          <small>Combined recommended delay</small>
        </div>

        <div className="panel scheduling-stat">
          <span>Unchanged Projects</span>
          <h2>
            {data.total_projects - data.total_adjusted_projects}
          </h2>
          <small>Original timeline retained</small>
        </div>

      </div>

      {/* SCHEDULING METHOD */}

      <div className="panel scheduling-method">
        <div>
          <span className="live-tag">RECOMMENDATION ENGINE</span>
          <h3>Scheduling Method</h3>
          <p>{data.method}</p>
        </div>

        <span className="scheduling-mode">
          {data.data_mode?.toUpperCase() || 'DEMO'}
        </span>
      </div>

      {/* PROJECT TIMELINE */}

      <ScheduleTimeline schedule={schedule} />

      {/* PROJECT SCHEDULE TABLE */}

      <div className="panel scheduling-table-panel">

        <div className="panel-heading">
          <div>
            <h3>Project Schedule</h3>
            <p>Original and recommended project timelines</p>
          </div>

          <span className="alert-count">
            {filteredSchedule.length} Projects
          </span>
        </div>

        {/* SEARCH AND FILTER */}

        <div className="scheduling-controls">

          <input
            type="text"
            placeholder="Search project, ID or department..."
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

        {/* TABLE */}

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>PROJECT</th>
                <th>DEPARTMENT</th>
                <th>PRIORITY</th>
                <th>ORIGINAL START</th>
                <th>PROPOSED START</th>
                <th>DELAY</th>
                <th>STATUS</th>
              </tr>
            </thead>

            <tbody>

              {filteredSchedule.map(project => (
                <tr key={project.project_id}>

                  <td>
                    <strong>{project.project_name}</strong>
                    <small>{project.project_id}</small>
                  </td>

                  <td>{project.department}</td>

                  <td>
                    <span className={`risk ${project.priority}`}>
                      {project.priority?.toUpperCase()}
                    </span>
                  </td>

                  <td>{project.original_start_date}</td>

                  <td>{project.proposed_start_date}</td>

                  <td>
                    <strong>{project.delay_days} days</strong>
                  </td>

                  <td>
                    <span
                      className={`schedule-status ${
                        project.schedule_status?.toLowerCase()
                      }`}
                    >
                      {project.schedule_status}
                    </span>
                  </td>

                </tr>
              ))}

              {filteredSchedule.length === 0 && (
                <tr>
                  <td colSpan="7">
                    No matching projects found.
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>
      </div>

      {/* SCHEDULE ADJUSTMENTS */}

      <div className="panel scheduling-adjustments">

        <div className="panel-heading">
          <div>
            <h3>Schedule Adjustments</h3>
            <p>Why certain projects have been delayed</p>
          </div>
        </div>

        {(data.adjustments || []).map(item => (
          <div className="adjustment-item" key={item.project_id}>

            <div>
              <strong>{item.project_name}</strong>
              <p>{item.reason}</p>
              <small>Project ID: {item.project_id}</small>
            </div>

            <span className="adjustment-delay">
              +{item.delay_days} days
            </span>

          </div>
        ))}

        {(data.adjustments || []).length === 0 && (
          <p>No schedule adjustments recommended.</p>
        )}

      </div>

      {/* PROJECT BLOCKERS */}

      <div className="panel scheduling-adjustments">

        <div className="panel-heading">
          <div>
            <h3>Project Blockers</h3>
            <p>Projects responsible for potential scheduling overlaps</p>
          </div>
        </div>

        {schedule
          .filter(project => project.blockers?.length > 0)
          .map(project => (
            <div className="adjustment-item" key={project.project_id}>

              <div>
                <strong>{project.project_name}</strong>

                <p>
                  Blocked by:{' '}
                  {project.blockers
                    .map(blocker => blocker.project_name)
                    .join(', ')}
                </p>
              </div>

              <span className="schedule-status adjusted">
                {project.blockers.length} Blocker(s)
              </span>

            </div>
          ))}

        {schedule.every(project => !project.blockers?.length) && (
          <p>No project blockers found.</p>
        )}

      </div>

      {/* PROTOTYPE LIMITATIONS */}

      <div className="scheduling-disclaimer">
        <strong>Prototype limitation</strong>
        <p>{data.limitations}</p>
      </div>

    </motion.div>
  )
}

export default SmartScheduling
