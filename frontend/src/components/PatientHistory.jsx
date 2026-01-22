import React, { useState, useMemo } from 'react'

const PatientHistory = ({ scans, onSelectPatient }) => {
  const [searchTerm, setSearchTerm] = useState('')

  // Group scans by patient
  const patients = useMemo(() => {
    const patientMap = {}
    
    scans.forEach(scan => {
      const patientId = scan.patientInfo?.patientId
      if (!patientId) return
      
      if (!patientMap[patientId]) {
        patientMap[patientId] = {
          ...scan.patientInfo,
          scans: [],
          latestScan: scan.date,
          pneumoniaCount: 0
        }
      }
      
      patientMap[patientId].scans.push(scan)
      if (scan.prediction?.has_pneumonia) {
        patientMap[patientId].pneumoniaCount++
      }
      
      if (new Date(scan.date) > new Date(patientMap[patientId].latestScan)) {
        patientMap[patientId].latestScan = scan.date
      }
    })
    
    return Object.values(patientMap)
  }, [scans])

  const filteredPatients = patients.filter(patient =>
    patient.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.patientId?.includes(searchTerm)
  )

  return (
    <div className="patient-history">
      <div className="history-header">
        <h1>Patient History</h1>
        <div className="search-box">
          <input
            type="text"
            placeholder="Search by name or patient ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
      </div>

      {filteredPatients.length === 0 ? (
        <div className="no-patients">
          <div className="empty-icon">👥</div>
          <h2>No Patient Records</h2>
          <p>Start analyzing X-rays to create patient records.</p>
        </div>
      ) : (
        <div className="patients-grid">
          {filteredPatients.map((patient) => (
            <div 
              key={patient.patientId} 
              className="patient-card"
              onClick={() => onSelectPatient(patient.patientId)}
            >
              <div className="patient-card-header">
                <div className="patient-id">ID: {patient.patientId}</div>
                <div className={`patient-status ${patient.pneumoniaCount > 0 ? 'has-pneumonia' : 'normal'}`}>
                  {patient.pneumoniaCount > 0 ? '⚠️' : '✅'}
                </div>
              </div>

              <div className="patient-info">
                <h3>{patient.name || 'Unnamed Patient'}</h3>
                <div className="patient-details">
                  <p><strong>Age:</strong> {patient.age || 'Not specified'}</p>
                  <p><strong>Gender:</strong> {patient.gender || 'Not specified'}</p>
                  <p><strong>Total Scans:</strong> {patient.scans.length}</p>
                  <p><strong>Pneumonia Cases:</strong> {patient.pneumoniaCount}</p>
                </div>
              </div>

              <div className="patient-actions">
                <button 
                  className="btn btn-secondary btn-small"
                  onClick={(e) => {
                    e.stopPropagation()
                    onSelectPatient(patient.patientId)
                  }}
                >
                  View All Scans
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default PatientHistory