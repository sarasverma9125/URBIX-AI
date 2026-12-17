
function ScheduleTimeline({ schedule = [] }) {
  const validProjects = schedule.filter(
    project =>
      project.proposed_start_date &&
      project.proposed_end_date
  )

  if (!validProjects.length) {
    return <p>No timeline data available.</p>
  }

  const dates = validProjects.flatMap(project => [
    new Date(project.proposed_start_date).getTime(),
    new Date(project.proposed_end_date).getTime()
  ])

  const minDate = Math.min(...dates)
  const maxDate = Math.max(...dates)
  const totalDuration = Math.max(maxDate - minDate, 1)

  const getPosition = date =>
    ((new Date(date).getTime() - minDate) / totalDuration) * 100

  const getWidth = (start, end) =>
    Math.max(
      ((new Date(end).getTime() - new Date(start).getTime()) /
        totalDuration) * 100,
      1
    )

  return (
    <div className="schedule-timeline">
      <div className="timeline-heading">
        <div>
          <h3>Project Timeline</h3>
          <p>Proposed construction schedule · Gantt view</p>
        </div>
        <span className="live-tag">PROPOSED</span>
      </div>

      <div className="timeline-scale">
        <span>{new Date(minDate).toLocaleDateString()}</span>
        <span>{new Date(maxDate).toLocaleDateString()}</span>
      </div>

      {validProjects.map(project => {
        const start = getPosition(project.proposed_start_date)
        const width = getWidth(
          project.proposed_start_date,
          project.proposed_end_date
        )

        const color =
          project.schedule_status === 'ADJUSTED'
            ? '#f59e0b'
            : '#38bdf8'

        return (
          <div className="timeline-row" key={project.project_id}>
            <div className="timeline-project">
              <strong>{project.project_name}</strong>
              <small>{project.project_id}</small>
            </div>

            <div className="timeline-track">
              <div
                className="timeline-bar"
                style={{
                  left: `${start}%`,
                  width: `${Math.min(width, 100 - start)}%`,
                  background: color
                }}
                title={`${project.proposed_start_date} to ${project.proposed_end_date}`}
              >
                {project.delay_days > 0
                  ? `+${project.delay_days}d`
                  : 'Original'}
              </div>
            </div>
          </div>
        )
      })}

      <div className="timeline-legend">
        <span><i className="timeline-blue" /> Unchanged</span>
        <span><i className="timeline-orange" /> Adjusted</span>
      </div>
    </div>
  )
}

export default ScheduleTimeline
