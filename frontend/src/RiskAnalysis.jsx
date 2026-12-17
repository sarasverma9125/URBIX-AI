
import { motion } from 'framer-motion'

function RiskAnalysis({ conflicts = [], loading = false }) {
  const levels = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW']

  const getLevel = (item) =>
    (item.risk_level || item.severity || 'UNKNOWN').toUpperCase()

  const counts = levels.map((level) => ({
    level,
    count: conflicts.filter((item) => getLevel(item) === level).length,
    color: {
      CRITICAL: '#ef4444',
      HIGH: '#f97316',
      MEDIUM: '#eab308',
      LOW: '#22c55e'
    }[level]
  }))

  const scoredItems = conflicts.filter(
    (item) => typeof item.risk_score === 'number'
  )

  const averageRisk = scoredItems.length
    ? Math.round(
        scoredItems.reduce((sum, item) => sum + item.risk_score, 0) /
        scoredItems.length
      )
    : null

  const panel = {
    background: 'rgba(15, 25, 43, 0.88)',
    border: '1px solid rgba(148, 163, 184, 0.14)',
    borderRadius: '14px',
    padding: '20px'
  }

  const muted = { color: '#94a3b8', fontSize: '13px' }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      style={{ display: 'grid', gap: '20px' }}
    >
      <section>
        <p style={{ ...muted, letterSpacing: '2px' }}>
          URBAN INTELLIGENCE / RISK MONITORING
        </p>
        <h2>Infrastructure Risk Analysis</h2>
        <p style={muted}>
          Review risk indicators from the infrastructure coordination engine.
        </p>
      </section>

      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
          gap: '14px'
        }}
      >
        <div style={panel}>
          <p style={muted}>Potential conflict records</p>
          <h2>{conflicts.length}</h2>
        </div>

        <div style={panel}>
          <p style={muted}>Average risk score</p>
          <h2>{averageRisk === null ? '—' : `${averageRisk}/100`}</h2>
        </div>

        <div style={panel}>
          <p style={muted}>Scored records</p>
          <h2>{scoredItems.length}</h2>
        </div>
      </section>

      <section style={panel}>
        <h3>Risk distribution</h3>
        <p style={muted}>Based on available risk levels</p>

        <div style={{ display: 'grid', gap: '18px', marginTop: '22px' }}>
          {counts.map((item) => {
            const percentage = conflicts.length
              ? (item.count / conflicts.length) * 100
              : 0

            return (
              <div key={item.level}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: '8px'
                  }}
                >
                  <strong>{item.level}</strong>
                  <span style={muted}>{item.count} records</span>
                </div>

                <div
                  style={{
                    height: '9px',
                    background: '#263449',
                    borderRadius: '20px',
                    overflow: 'hidden'
                  }}
                >
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: 0.7 }}
                    style={{
                      height: '100%',
                      background: item.color,
                      borderRadius: '20px'
                    }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <section style={panel}>
        <h3>Risk assessment records</h3>
        <p style={muted}>
          Project pairs and their available risk scores
        </p>

        {loading ? (
          <p style={muted}>Loading risk data...</p>
        ) : conflicts.length === 0 ? (
          <p style={muted}>No risk records available.</p>
        ) : (
          <div style={{ overflowX: 'auto', marginTop: '16px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ textAlign: 'left', color: '#94a3b8' }}>
                  <th style={{ padding: '12px 8px' }}>PROJECT PAIR</th>
                  <th style={{ padding: '12px 8px' }}>RISK SCORE</th>
                  <th style={{ padding: '12px 8px' }}>RISK LEVEL</th>
                  <th style={{ padding: '12px 8px' }}>METHOD</th>
                </tr>
              </thead>

              <tbody>
                {conflicts.map((item, index) => {
                  const level = getLevel(item)
                  const color = {
                    CRITICAL: '#ef4444',
                    HIGH: '#f97316',
                    MEDIUM: '#eab308',
                    LOW: '#22c55e'
                  }[level] || '#94a3b8'

                  return (
                    <tr
                      key={`${item.project_1}-${item.project_2}-${index}`}
                      style={{ borderTop: '1px solid #263449' }}
                    >
                      <td style={{ padding: '14px 8px' }}>
                        <strong>{item.project_1 || 'Unknown'}</strong>
                        <p style={muted}>{item.project_2 || 'Unknown'}</p>
                      </td>

                      <td style={{ padding: '14px 8px' }}>
                        {typeof item.risk_score === 'number'
                          ? `${item.risk_score}/100`
                          : 'Not available'}
                      </td>

                      <td style={{ padding: '14px 8px', color }}>
                        {level}
                      </td>

                      <td style={{ padding: '14px 8px', ...muted }}>
                        {item.scoring_method || 'Prototype engine'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p style={{ ...muted, lineHeight: 1.7 }}>
        DEMO DATA: Risk indicators are generated using prototype rules
        and simulated infrastructure data. They are not validated
        real-world risk predictions.
      </p>
    </motion.div>
  )
}

export default RiskAnalysis
