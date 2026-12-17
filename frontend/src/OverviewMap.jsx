
import { useEffect } from 'react'
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  ZoomControl,
  useMap
} from 'react-leaflet'

import 'leaflet/dist/leaflet.css'

const departmentColors = {
  Roads: '#f59e0b',
  Water: '#38bdf8',
  Electricity: '#a78bfa',
  Drainage: '#34d399'
}

function MapAutoFit({ projects }) {
  const map = useMap()

  useEffect(() => {
    if (projects.length > 0) {
      const bounds = projects.map(project => project.location)
      map.fitBounds(bounds, {
        padding: [35, 35],
        maxZoom: 13
      })
    }
  }, [projects, map])

  return null
}

function OverviewMap({ projects = [] }) {
  const validProjects = projects.filter(project =>
    Array.isArray(project.location) &&
    project.location.length === 2 &&
    project.location.every(value =>
      typeof value === 'number' && Number.isFinite(value)
    )
  )

  return (
    <div className="overview-map-wrapper">
      <MapContainer
        center={[28.6139, 77.2090]}
        zoom={12}
        scrollWheelZoom={true}
        zoomControl={false}
        className="overview-leaflet-map"
        style={{
          width: '100%',
          height: '360px',
          borderRadius: '12px',
          background: '#101827'
        }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <ZoomControl position="bottomright" />

        <MapAutoFit projects={validProjects} />

        {validProjects.map(project => {
          const color =
            departmentColors[project.department] || '#38bdf8'

          return (
            <CircleMarker
              key={project.id}
              center={project.location}
              radius={7}
              pathOptions={{
                color,
                fillColor: color,
                fillOpacity: 0.9,
                weight: 2
              }}
            >
              <Popup>
                <div>
                  <strong>{project.name}</strong>
                  <br />
                  Department: {project.department}
                  <br />
                  Status: {project.status}
                  <br />
                  Priority: {project.priority}
                </div>
              </Popup>
            </CircleMarker>
          )
        })}
      </MapContainer>

      <div className="overview-map-footer">
        <span>PROJECT LOCATIONS</span>

        <div className="overview-map-legend">
          {Object.entries(departmentColors).map(([department, color]) => (
            <span key={department}>
              <i style={{ background: color }} />
              {department}
            </span>
          ))}
        </div>
      </div>

      {validProjects.length === 0 && (
        <div className="overview-map-empty">
          No project coordinates available.
        </div>
      )}
    </div>
  )
}

export default OverviewMap
