
import { useEffect, useState } from 'react'
import {
  AnimatePresence,
  motion,
  useReducedMotion
} from 'framer-motion'

import './App.css'
import AmbientBackground from './AmbientBackground'
import ConflictDetection from './ConflictDetection'
import RiskAnalysis from './RiskAnalysis'
import InfrastructureMap from './InfrastructureMap'
import OverviewMap from './OverviewMap'
import SmartScheduling from './SmartScheduling'
import ScenarioSimulator from './scenario_simulator'

const API_BASE = 'http://127.0.0.1:8000'

const navigation = [
  { title: 'Overview', icon: '◉' },
  { title: 'Infrastructure Map', icon: '⌖' },
  { title: 'Conflict Detection', icon: '⚠' },
  { title: 'Risk Analysis', icon: '◈' },
  { title: 'Smart Scheduling', icon: '▦' },
  { title: 'Scenario Simulator', icon: '⟳' }
]

const pageTransition = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.3, ease: 'easeInOut' }
}

const staggerContainer = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.08 }
  }
}

const cardAnimation = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: 'easeOut' }
  }
}

function App() {
  const [active, setActive] = useState('Overview')
  const [showAlerts, setShowAlerts] = useState(true)

  const [projectData, setProjectData] = useState(null)
  const [conflictData, setConflictData] = useState(null)
  const [analyticsData, setAnalyticsData] = useState(null)

  const [loading, setLoading] = useState(true)
  const [apiError, setApiError] = useState('')

  const shouldReduceMotion = useReducedMotion()

  useEffect(() => {
    let mounted = true

    async function loadDashboard() {
      try {
        const [
          projectsResponse,
          conflictsResponse,
          analyticsResponse
        ] = await Promise.all([
          fetch(`${API_BASE}/api/projects/`),
          fetch(`${API_BASE}/api/conflicts/analyze`),
          fetch(`${API_BASE}/api/analytics/overview`)
        ])

        if (
          !projectsResponse.ok ||
          !conflictsResponse.ok ||
          !analyticsResponse.ok
        ) {
          throw new Error('Unable to fetch dashboard data')
        }

        const projects = await projectsResponse.json()
        const conflicts = await conflictsResponse.json()
        const analytics = await analyticsResponse.json()

        if (mounted) {
          setProjectData(projects)
          setConflictData(conflicts)
          setAnalyticsData(analytics)
          setApiError('')
        }
      } catch (error) {
        if (mounted) {
          setApiError(error.message)
        }
      } finally {
        if (mounted) {
          setLoading(false)
        }
      }
    }

    loadDashboard()

    return () => {
      mounted = false
    }
  }, [])

  const projects = Array.isArray(projectData)
    ? projectData
    : projectData?.projects || []

  const conflicts = Array.isArray(conflictData?.conflicts)
    ? conflictData.conflicts
    : []

  const overview = analyticsData?.overview
  const essentialAnalytics =
    analyticsData?.essential_services_analytics
  const schedulingAnalytics =
    analyticsData?.scheduling_analytics

  const highConflicts = conflicts.filter(
    item =>
      item.severity === 'HIGH' ||
      item.severity === 'CRITICAL'
  ).length

  const motionProps = shouldReduceMotion
    ? {}
    : {
        whileHover: { y: -4 },
        whileTap: { scale: 0.98 },
        transition: { duration: 0.2 }
      }

  return (
    <div className="app-shell">
      <AmbientBackground />

      {/* SIDEBAR */}

      <aside className="sidebar">
        <motion.div
          className="brand"
          initial={shouldReduceMotion ? false : { opacity: 0, x: -15 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="brand-icon">U</div>

          <div>
            <h2>URBIX<span>-AI</span></h2>
            <p>URBAN INTELLIGENCE</p>
          </div>
        </motion.div>

        <div className="workspace-label">WORKSPACE</div>

        <nav>
          {navigation.map((item, index) => (
            <motion.button
              key={item.title}
              className={`nav-item ${
                active === item.title ? 'active' : ''
              }`}
              onClick={() => setActive(item.title)}
              initial={
                shouldReduceMotion ? false : { opacity: 0, x: -12 }
              }
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.06, duration: 0.3 }}
              whileHover={shouldReduceMotion ? {} : { x: 4 }}
              whileTap={shouldReduceMotion ? {} : { scale: 0.97 }}
            >
              <span>{item.icon}</span>
              {item.title}

              {item.title === 'Conflict Detection' && (
                <small>{conflicts.length}</small>
              )}
            </motion.button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="system-status">
            <span className="status-dot"></span>
            SYSTEM OPERATIONAL
            <p>Prototype environment</p>
          </div>

          <div className="profile">
            <div className="avatar">UA</div>
            <div>
              <strong>Admin Console</strong>
              <p>City Administrator</p>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}

      <main className="main-content">
        <header className="topbar">
          <div>
            <div className="breadcrumb">
              URBIX-AI / <span>{active.toUpperCase()}</span>
            </div>

            <p className="topbar-subtitle">
              Urban Infrastructure Intelligence Platform
            </p>
          </div>

          <div className="topbar-right">
            <span className="environment">
              ● DEMO ENVIRONMENT
            </span>

            <motion.button
              className="notification"
              onClick={() => setShowAlerts(!showAlerts)}
              whileTap={shouldReduceMotion ? {} : { scale: 0.85 }}
              aria-label="Toggle alerts"
            >
              ♧
            </motion.button>

            <div className="top-avatar">A</div>
          </div>
        </header>

        {/* PAGE TRANSITIONS */}

        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            className="dashboard"
            initial={shouldReduceMotion ? false : pageTransition.initial}
            animate={pageTransition.animate}
            exit={shouldReduceMotion ? {} : pageTransition.exit}
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : pageTransition.transition
            }
          >
            <section className="welcome-row">
              <div>
                <p className="eyebrow">CITY OPERATIONS CENTER</p>

                <h1>
                  {active === 'Overview'
                    ? 'Infrastructure Overview'
                    : active}
                </h1>

                <p className="welcome-text">
                  Monitor projects, identify conflicts and coordinate
                  smarter urban development.
                </p>
              </div>

              <motion.button
                className="primary-btn"
                onClick={() => setActive('Scenario Simulator')}
                whileHover={shouldReduceMotion ? {} : { scale: 1.04 }}
                whileTap={shouldReduceMotion ? {} : { scale: 0.96 }}
              >
                + Run Scenario
              </motion.button>
            </section>

            {/* LOADING */}

            {loading && (
              <div className="panel loading-panel">
                <span className="loading-spinner"></span>
                Connecting to URBIX-AI backend...
              </div>
            )}

            {/* API ERROR */}

            {apiError && (
              <div className="panel" style={{ padding: '20px' }}>
                <strong>Backend connection error</strong>
                <p>{apiError}</p>
                <p>
                  Check whether FastAPI is running at 127.0.0.1:8000.
                </p>
              </div>
            )}

            {/* OVERVIEW PAGE */}

            {active === 'Overview' && (
              <OverviewPage
                projectData={projectData}
                conflictData={conflictData}
                projects={projects}
                conflicts={conflicts}
                overview={overview}
                essentialAnalytics={essentialAnalytics}
                schedulingAnalytics={schedulingAnalytics}
                highConflicts={highConflicts}
                showAlerts={showAlerts}
                setActive={setActive}
                shouldReduceMotion={shouldReduceMotion}
                motionProps={motionProps}
                loading={loading}
              />
            )}

            {/* CONFLICT DETECTION */}

            {active === 'Conflict Detection' && (
              <ConflictDetection
                conflicts={conflicts}
                loading={loading}
              />
            )}

            {/* RISK ANALYSIS */}

            {active === 'Risk Analysis' && (
              <RiskAnalysis
                conflicts={conflicts}
                loading={loading}
              />
            )}

            {/* INFRASTRUCTURE MAP */}

            {active === 'Infrastructure Map' && (
              <InfrastructureMap />
            )}

            {/* SMART SCHEDULING */}

            {active === 'Smart Scheduling' && (
              <SmartScheduling />
            )}

            {/* SCENARIO SIMULATOR */}

            {active === 'Scenario Simulator' && (
              <ScenarioSimulator />
            )}

            {/* OTHER PAGES */}

            {active !== 'Overview' &&
              active !== 'Infrastructure Map' &&
              active !== 'Conflict Detection' &&
              active !== 'Risk Analysis' &&
              active !== 'Smart Scheduling' &&
              active !== 'Scenario Simulator' && (
                <ComingSoonPage title={active} />
              )}

            <footer>
              <span>URBIX-AI © 2026</span>
              <span>
                Predict Conflicts. Prevent Disruptions. Build Smarter Cities.
              </span>
              <span>Prototype v0.3.0</span>
            </footer>
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  )
}

/* OVERVIEW PAGE */

function OverviewPage({
  projectData,
  conflictData,
  projects,
  conflicts,
  overview,
  essentialAnalytics,
  schedulingAnalytics,
  highConflicts,
  showAlerts,
  setActive,
  shouldReduceMotion,
  motionProps,
  loading
}) {
  return (
    <>
      {/* FIRST STATS ROW */}

      <motion.section
        className="stats-grid"
        variants={staggerContainer}
        initial={shouldReduceMotion ? false : 'hidden'}
        animate="visible"
      >
        <StatCard
          label="Total Projects"
          value={
            projectData?.total_projects ??
            projects.length ??
            '—'
          }
          change="Infrastructure dataset"
          icon="▦"
        />

        <StatCard
          label="Detected Conflicts"
          value={conflictData?.total_conflicts ?? '—'}
          change="Potential spatial + time overlaps"
          icon="⚠"
          color="orange"
        />

        <StatCard
          label="High Severity Conflicts"
          value={conflictData ? highConflicts : '—'}
          change="Requires coordination review"
          icon="◈"
          color="red"
        />

        <StatCard
          label="Essential Locations"
          value={essentialAnalytics?.total_services ?? '—'}
          change="Connected essential services"
          icon="⌖"
          color="green"
        />
      </motion.section>

      {/* SECOND STATS ROW */}

      <motion.section
        className="stats-grid"
        variants={staggerContainer}
        initial={shouldReduceMotion ? false : 'hidden'}
        animate="visible"
      >
        <StatCard
          label="Potential Service Impacts"
          value={overview?.total_potential_service_impacts ?? '—'}
          change="Potential access-zone overlaps"
          icon="⚠"
          color="orange"
        />

        <StatCard
          label="Adjusted Projects"
          value={overview?.total_adjusted_projects ?? '—'}
          change="Scheduling recommendations"
          icon="▦"
        />

        <StatCard
          label="Recommended Delay"
          value={
            overview
              ? `${overview.total_recommended_delay_days} days`
              : '—'
          }
          change="Combined schedule adjustment"
          icon="⟳"
          color="green"
        />

        <StatCard
          label="Average Delay"
          value={
            schedulingAnalytics
              ? `${schedulingAnalytics.average_delay_days} days`
              : '—'
          }
          change="Per adjusted project"
          icon="◷"
        />
      </motion.section>

      {/* MAP AND ALERTS */}

      <section className="content-grid">
        <motion.div
          className="panel map-panel"
          {...motionProps}
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
        >
          <div className="panel-heading">
            <div>
              <h3>Infrastructure Network</h3>
              <p>Interactive project locations</p>
            </div>

            <span className="live-tag">DEMO MAP</span>
          </div>

          <OverviewMap projects={projects} />

          <motion.button
            className="text-btn"
            onClick={() => setActive('Infrastructure Map')}
            whileHover={shouldReduceMotion ? {} : { x: 4 }}
          >
            Open full infrastructure map →
          </motion.button>
        </motion.div>

        {/* PRIORITY ALERTS */}

        <motion.div
          className="panel alerts-panel"
          initial={shouldReduceMotion ? false : { opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.25 }}
        >
          <div className="panel-heading">
            <div>
              <h3>Priority Alerts</h3>
              <p>Potential coordination issues</p>
            </div>

            <span className="alert-count">{conflicts.length}</span>
          </div>

          <AnimatePresence mode="wait">
            {showAlerts ? (
              <motion.div
                key="alerts-visible"
                className="alerts-list"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                {conflicts.slice(0, 4).map((conflict, index) => (
                  <Alert
                    key={`${conflict.project_1}-${conflict.project_2}`}
                    index={index}
                    type={
                      conflict.severity === 'HIGH' ||
                      conflict.severity === 'CRITICAL'
                        ? 'critical'
                        : 'warning'
                    }
                    title={`${conflict.department_1} – ${conflict.department_2} overlap`}
                    detail={`${conflict.project_1} / ${conflict.project_2}`}
                    time={`${conflict.severity} · ${conflict.distance_meters} m apart`}
                  />
                ))}

                {conflicts.length === 0 && (
                  <p className="empty-alerts">
                    No potential conflicts detected.
                  </p>
                )}
              </motion.div>
            ) : (
              <motion.p
                key="alerts-hidden"
                className="empty-alerts"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                Alerts hidden. Click the bell to view them again.
              </motion.p>
            )}
          </AnimatePresence>

          <motion.button
            className="text-btn"
            onClick={() => setActive('Conflict Detection')}
            whileHover={shouldReduceMotion ? {} : { x: 4 }}
          >
            View all conflicts →
          </motion.button>
        </motion.div>
      </section>

      {/* PROJECT TABLE */}

      <motion.section
        className="panel projects-panel"
        initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <div className="panel-heading">
          <div>
            <h3>Infrastructure Projects</h3>
            <p>Records from the prototype dataset</p>
          </div>

          <motion.button
            className="text-btn"
            onClick={() => setActive('Infrastructure Map')}
            whileHover={shouldReduceMotion ? {} : { x: 4 }}
          >
            View projects →
          </motion.button>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>PROJECT NAME</th>
                <th>DEPARTMENT</th>
                <th>STATUS</th>
                <th>PRIORITY</th>
                <th>LOCATION</th>
              </tr>
            </thead>

            <tbody>
              {projects.map(project => (
                <tr key={project.id}>
                  <td>
                    <strong>{project.name}</strong>
                    <small>{project.type} infrastructure</small>
                  </td>

                  <td>{project.department}</td>

                  <td>
                    <span className="status-pill">
                      {project.status}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`risk ${
                        (project.priority || 'normal').toLowerCase()
                      }`}
                    >
                      {project.priority || 'NORMAL'}
                    </span>
                  </td>

                  <td>
                    {Array.isArray(project.location)
                      ? project.location.map(value =>
                          Number(value).toFixed(4)
                        ).join(', ')
                      : 'Not available'}
                  </td>
                </tr>
              ))}

              {!loading && projects.length === 0 && (
                <tr>
                  <td colSpan="5">
                    No project records available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="data-note">
          * Project records and conflict results are prototype data.
          Potential overlaps are not confirmed real-world disruptions.
        </div>
      </motion.section>
    </>
  )
}

/* STAT CARD */

function StatCard({ label, value, change, icon, color = '' }) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <motion.div
      className="stat-card"
      variants={cardAnimation}
      whileHover={
        shouldReduceMotion
          ? {}
          : { y: -5, transition: { duration: 0.2 } }
      }
      whileTap={shouldReduceMotion ? {} : { scale: 0.98 }}
    >
      <div className={`stat-icon ${color}`}>
        {icon}
      </div>

      <p>{label}</p>
      <h2>{value}</h2>
      <small>{change}</small>
    </motion.div>
  )
}

/* ALERT ITEM */

function Alert({ type, title, detail, time, index = 0 }) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <motion.div
      className="alert-item"
      initial={shouldReduceMotion ? false : { opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 12 }}
      transition={{ duration: 0.3, delay: index * 0.07 }}
    >
      <div className={`alert-indicator ${type}`}></div>

      <div className="alert-copy">
        <strong>{title}</strong>
        <p>{detail}</p>
        <small>{time}</small>
      </div>
    </motion.div>
  )
}

/* TEMPORARY PAGE PLACEHOLDER */

function ComingSoonPage({ title }) {
  return (
    <motion.section
      className="panel"
      style={{ padding: '32px', marginTop: '20px' }}
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <p className="eyebrow">URBIX-AI WORKSPACE</p>
      <h2>{title}</h2>

      <p className="welcome-text">
        This module is planned for the next development phase.
        Its interface and functionality are not integrated yet.
      </p>

      <span className="live-tag">UNDER DEVELOPMENT</span>
    </motion.section>
  )
}

export default App
