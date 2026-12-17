
import { useEffect, useMemo, useState } from 'react'
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Polyline,
  Polygon,
  Popup,
  ZoomControl,
  useMap
} from 'react-leaflet'

import 'leaflet/dist/leaflet.css'
import './InfrastructureMap.css'

const API_BASE = 'http://127.0.0.1:8000'

const departmentColors = {
  Roads: '#f59e0b',
  Water: '#38bdf8',
  Electricity: '#a78bfa',
  Drainage: '#34d399',
  Buildings: '#fb7185'
}

const departments = [
  'All',
  'Roads',
  'Water',
  'Electricity',
  'Drainage',
  'Buildings'
]

function FitMapToData({ features, projects }) {
  const map = useMap()

  useEffect(() => {
    const points = []

    features.forEach(feature => {
      const geometry = feature.geometry

      if (!geometry) return

      if (geometry.type === 'LineString') {
        geometry.coordinates.forEach(([lng, lat]) => {
          points.push([lat, lng])
        })
      }

      if (geometry.type === 'Polygon') {
        geometry.coordinates[0]?.forEach(([lng, lat]) => {
          points.push([lat, lng])
        })
      }
    })

    if (points.length) {
      map.fitBounds(points, { padding: [35, 35], maxZoom: 15 })
    } else if (projects.length) {
      map.setView(projects[0].location, 13)
    }
  }, [features, projects, map])

  return null
}

function InfrastructureMap() {
  const [projects, setProjects] = useState([])
  const [geoFeatures, setGeoFeatures] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedDepartment, setSelectedDepartment] = useState('All')
  const [selectedProject, setSelectedProject] = useState(null)
  const [showBuildings, setShowBuildings] = useState(true)

  useEffect(() => {
    let active = true

    async function loadData() {
      try {
        const [projectResponse, geometryResponse] = await Promise.all([
          fetch(`${API_BASE}/api/projects/`),
          fetch('/data/infrastructure.geojson')
        ])

        if (!projectResponse.ok) {
          throw new Error('Unable to load infrastructure projects.')
        }

        if (!geometryResponse.ok) {
          throw new Error('Unable to load GIS geometry data.')
        }

        const projectData = await projectResponse.json()
        const geometryData = await geometryResponse.json()

        if (!active) return

        setProjects(
          Array.isArray(projectData)
            ? projectData
            : projectData.projects || []
        )

        setGeoFeatures(
          Array.isArray(geometryData.features)
            ? geometryData.features
            : []
        )

        setError('')
      } catch (err) {
        if (active) setError(err.message)
      } finally {
        if (active) setLoading(false)
      }
    }

    loadData()

    return () => {
      active = false
    }
  }, [])

  const projectMap = useMemo(
    () => new Map(projects.map(project => [project.id, project])),
    [projects]
  )

  const filteredProjects = projects.filter(project =>
    selectedDepartment === 'All' ||
    project.department === selectedDepartment
  )

  const filteredFeatures = geoFeatures.filter(feature => {
    const department = feature.properties?.department
    const isBuilding = feature.geometry?.type === 'Polygon'

    if (isBuilding && !showBuildings) return false

    return (
      selectedDepartment === 'All' ||
      department === selectedDepartment ||
      (selectedDepartment === 'Buildings' && isBuilding)
    )
  })

  const validProjects = filteredProjects.filter(project =>
    Array.isArray(project.location) &&
    project.location.length === 2 &&
    project.location.every(Number.isFinite)
  )

  const lineCount = filteredFeatures.filter(
    feature => feature.geometry?.type === 'LineString'
  ).length

  const buildingCount = filteredFeatures.filter(
    feature => feature.geometry?.type === 'Polygon'
  ).length

  function getFeatureColor(feature) {
    return departmentColors[feature.properties?.department] || '#38bdf8'
  }

  function selectFeature(feature) {
    const id = feature.properties?.id
    const project = projectMap.get(id)

    setSelectedProject(
      project || {
        id,
        name: feature.properties?.name || 'Infrastructure feature',
        department: feature.properties?.department || 'Buildings',
        status: feature.properties?.status || 'existing',
        priority: 'Not specified',
        featureType: feature.properties?.feature_type || 'building'
      }
    )
  }

  return (
    <div className="infra-map-page">
      <div className="infra-map-header">
        <div>
          <div className="infra-eyebrow">
            GEOSPATIAL INTELLIGENCE
          </div>
          <h1>Infrastructure Network</h1>
          <p>
            Explore roads, underground utilities and building footprints
            across URBIX Demo City.
          </p>
        </div>

        <div className="infra-live-status">
          <span /> GIS DEMO DATA
        </div>
      </div>

      <div className="infra-map-toolbar">
        <div className="infra-filters">
          {departments.map(department => (
            <button
              key={department}
              className={
                selectedDepartment === department ? 'active' : ''
              }
              onClick={() => {
                setSelectedDepartment(department)
                setSelectedProject(null)
              }}
            >
              {department}
            </button>
          ))}
        </div>

        <div className="infra-project-count">
          {lineCount} ROUTES · {buildingCount} BUILDINGS
        </div>
      </div>

      <div className="infra-map-toolbar infra-layer-toolbar">
        <label className="infra-layer-toggle">
          <input
            type="checkbox"
            checked={showBuildings}
            onChange={event => setShowBuildings(event.target.checked)}
          />
          Show building footprints
        </label>
      </div>

      {error && (
        <div className="infra-error">
          {error}
          <button onClick={() => window.location.reload()}>
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="infra-loading">
          Loading infrastructure network...
        </div>
      ) : (
        <div className="infra-map-layout">
          <div className="infra-map-canvas">
            <MapContainer
              center={[28.367, 79.430]}
              zoom={13}
              scrollWheelZoom
              zoomControl={false}
              className="urbix-leaflet-map"
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              <ZoomControl position="bottomright" />

              <FitMapToData
                features={filteredFeatures}
                projects={validProjects}
              />

              {filteredFeatures.map((feature, index) => {
                const geometry = feature.geometry
                const properties = feature.properties || {}
                const color = getFeatureColor(feature)

                if (geometry?.type === 'LineString') {
                  const positions = geometry.coordinates.map(
                    ([lng, lat]) => [lat, lng]
                  )

                  if (positions.length < 2) return null

                  const firstPoint = positions[0]
                  const lastPoint = positions[positions.length - 1]

                  return (
                    <span key={`${properties.id}-${index}`}>
                      <Polyline
                        positions={positions}
                        pathOptions={{
                          color,
                          weight: 7,
                          opacity: 0.25,
                          lineCap: 'round'
                        }}
                      />

                      <Polyline
                        positions={positions}
                        pathOptions={{
                          color,
                          weight: 3.5,
                          opacity: 0.95,
                          lineCap: 'round'
                        }}
                        eventHandlers={{
                          click: () => selectFeature(feature)
                        }}
                      >
                        <Popup>
                          <strong>{properties.name}</strong>
                          <br />
                          {properties.department}
                          <br />
                          Type: {properties.feature_type}
                          <br />
                          Status: {properties.status}
                        </Popup>
                      </Polyline>

                      <CircleMarker
                        center={firstPoint}
                        radius={4}
                        pathOptions={{
                          color: '#ffffff',
                          fillColor: color,
                          fillOpacity: 1,
                          weight: 2
                        }}
                      >
                        <Popup>
                          Start: {properties.name}
                        </Popup>
                      </CircleMarker>

                      <CircleMarker
                        center={lastPoint}
                        radius={5}
                        pathOptions={{
                          color: '#ffffff',
                          fillColor: '#ef4444',
                          fillOpacity: 1,
                          weight: 2
                        }}
                      >
                        <Popup>
                          End: {properties.name}
                        </Popup>
                      </CircleMarker>
                    </span>
                  )
                }

                if (geometry?.type === 'Polygon') {
                  const rings = geometry.coordinates.map(ring =>
                    ring.map(([lng, lat]) => [lat, lng])
                  )

                  return (
                    <Polygon
                      key={`${properties.id}-${index}`}
                      positions={rings}
                      pathOptions={{
                        color,
                        fillColor: color,
                        fillOpacity: 0.28,
                        weight: 2
                      }}
                      eventHandlers={{
                        click: () => selectFeature(feature)
                      }}
                    >
                      <Popup>
                        <strong>{properties.name}</strong>
                        <br />
                        Building footprint
                        <br />
                        Status: {properties.status}
                      </Popup>
                    </Polygon>
                  )
                }

                return null
              })}

              {validProjects.map(project => (
                <CircleMarker
                  key={`project-${project.id}`}
                  center={project.location}
                  radius={selectedProject?.id === project.id ? 9 : 5}
                  pathOptions={{
                    color: '#ffffff',
                    fillColor:
                      departmentColors[project.department] || '#38bdf8',
                    fillOpacity: 0.95,
                    weight: 1.5
                  }}
                  eventHandlers={{
                    click: () => setSelectedProject(project)
                  }}
                >
                  <Popup>
                    <strong>{project.name}</strong>
                    <br />
                    {project.department}
                    <br />
                    Status: {project.status}
                  </Popup>
                </CircleMarker>
              ))}
            </MapContainer>
          </div>

          <aside className="infra-map-sidebar">
            <h3>Infrastructure Directory</h3>
            <p>
              {filteredFeatures.length} GIS features ·{' '}
              {validProjects.length} projects
            </p>

            <div className="infra-legend">
              {Object.entries(departmentColors).map(([name, color]) => (
                <div className="infra-legend-item" key={name}>
                  <span
                    className="infra-legend-color"
                    style={{ background: color }}
                  />
                  {name}
                </div>
              ))}
            </div>

            <h4 className="infra-section-title">GIS Features</h4>

            {filteredFeatures.map((feature, index) => {
              const properties = feature.properties || {}
              const isBuilding = feature.geometry?.type === 'Polygon'

              return (
                <button
                  key={`${properties.id}-${index}`}
                  className={`infra-project-item ${
                    selectedProject?.id === properties.id ? 'selected' : ''
                  }`}
                  onClick={() => selectFeature(feature)}
                >
                  <span
                    className="infra-project-dot"
                    style={{
                      background: getFeatureColor(feature)
                    }}
                  />

                  <span className="infra-project-info">
                    <strong>{properties.name}</strong>
                    <small>
                      {isBuilding ? 'Building footprint' : properties.department}
                      {' · '}
                      {properties.status}
                    </small>
                  </span>

                  <span className="infra-arrow">›</span>
                </button>
              )
            })}

            <h4 className="infra-section-title">Projects</h4>

            {validProjects.map(project => (
              <button
                key={project.id}
                className={`infra-project-item ${
                  selectedProject?.id === project.id ? 'selected' : ''
                }`}
                onClick={() => setSelectedProject(project)}
              >
                <span
                  className="infra-project-dot"
                  style={{
                    background:
                      departmentColors[project.department] || '#38bdf8'
                  }}
                />

                <span className="infra-project-info">
                  <strong>{project.name}</strong>
                  <small>{project.department} · {project.status}</small>
                </span>
              </button>
            ))}

            {selectedProject && (
              <div className="infra-selected-details">
                <h4>Selected Feature</h4>
                <strong>{selectedProject.name}</strong>
                <p>ID: {selectedProject.id}</p>
                <p>Department: {selectedProject.department}</p>
                <p>Priority: {selectedProject.priority}</p>
                <p>Status: {selectedProject.status}</p>

                {selectedProject.featureType && (
                  <p>Type: {selectedProject.featureType}</p>
                )}

                <button onClick={() => setSelectedProject(null)}>
                  Clear selection
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

      <div className="infra-map-disclaimer">
        Demonstration GIS visualization using simulated routes and building
        footprints. Coordinates and boundaries are synthetic and are not
        verified real-world infrastructure. Route intersections are visual
        only; they do not establish confirmed construction conflicts.
      </div>
    </div>
  )
}

export default InfrastructureMap
