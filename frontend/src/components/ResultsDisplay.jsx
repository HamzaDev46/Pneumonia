import React from 'react'

const ResultsDisplay = ({ prediction, patientInfo, onReset, onNewScan }) => {
  if (!prediction) return null

  const { 
    has_pneumonia, 
    confidence, 
    class: resultClass, 
    severity,
    normal_probability,
    pneumonia_probability
  } = prediction.prediction

  const getSeverityColor = (severity) => {
    switch(severity) {
      case 'HIGH': return '#ef4444'
      case 'MODERATE': return '#f59e0b'
      case 'LOW': return '#10b981'
      default: return '#6b7280'
    }
  }

  return (
    <div className="results-container">
      <div className="results-header">
        <h1>Analysis Results</h1>
        <div className="result-actions">
          <button className="btn btn-secondary" onClick={onNewScan}>
            New Scan
          </button>
          <button className="btn btn-secondary" onClick={onReset}>
            Reset All
          </button>
        </div>
      </div>

      <div className="results-grid">
        {/* Diagnosis Card */}
        <div className={`card diagnosis-card ${has_pneumonia ? 'pneumonia' : 'normal'}`}>
          <h2>AI Diagnosis</h2>
          <div className="diagnosis-content">
            <div className="diagnosis-main">
              <span className="diagnosis-icon">
                {has_pneumonia ? '⚠️' : '✅'}
              </span>
              <span className="diagnosis-text">
                {has_pneumonia ? 'PNEUMONIA DETECTED' : 'NORMAL CHEST X-RAY'}
              </span>
            </div>
            
            <div className="confidence-meter">
              <div className="meter-header">
                <span>Confidence Level:</span>
                <span className="confidence-value">{confidence}%</span>
              </div>
              <div className="meter-bar">
                <div 
                  className={`meter-fill ${has_pneumonia ? 'pneumonia' : 'normal'}`}
                  style={{ width: `${confidence}%` }}
                ></div>
              </div>
            </div>

            <div className="severity-indicator">
              <span>Severity:</span>
              <span 
                className="severity-badge"
                style={{ backgroundColor: getSeverityColor(severity) }}
              >
                {severity}
              </span>
            </div>
          </div>
        </div>

        {/* Probabilities Card */}
        <div className="card probabilities-card">
          <h2>Probability Distribution</h2>
          <div className="probability-bars">
            <div className="probability-item">
              <div className="probability-label">Normal</div>
              <div className="probability-bar-container">
                <div 
                  className="probability-bar normal"
                  style={{ width: `${normal_probability}%` }}
                ></div>
              </div>
              <div className="probability-value">{normal_probability}%</div>
            </div>
            
            <div className="probability-item">
              <div className="probability-label">Pneumonia</div>
              <div className="probability-bar-container">
                <div 
                  className="probability-bar pneumonia"
                  style={{ width: `${pneumonia_probability}%` }}
                ></div>
              </div>
              <div className="probability-value">{pneumonia_probability}%</div>
            </div>
          </div>
        </div>

        {/* Recommendations Card */}
        <div className="card recommendations-card">
          <h2>Medical Recommendations</h2>
          <ul className="recommendations-list">
            {prediction.recommendations?.map((rec, index) => (
              <li key={index} className="recommendation-item">
                <span className="recommendation-bullet">•</span>
                {rec}
              </li>
            ))}
          </ul>
          
          <div className="medical-disclaimer">
            <p><strong>⚠️ Important:</strong> This analysis is AI-assisted and should be verified by a qualified radiologist. False positives and negatives are possible.</p>
          </div>
        </div>

        {/* Patient Info Card */}
        <div className="card patient-info-card">
          <h2>Patient Summary</h2>
          <div className="patient-details">
            <div className="patient-detail">
              <span className="detail-label">Patient ID:</span>
              <span className="detail-value">{patientInfo.patientId}</span>
            </div>
            <div className="patient-detail">
              <span className="detail-label">Name:</span>
              <span className="detail-value">{patientInfo.name || 'Not provided'}</span>
            </div>
            <div className="patient-detail">
              <span className="detail-label">Age:</span>
              <span className="detail-value">{patientInfo.age || 'Not provided'}</span>
            </div>
            <div className="patient-detail">
              <span className="detail-label">Gender:</span>
              <span className="detail-value">{patientInfo.gender}</span>
            </div>
            {patientInfo.symptoms && (
              <div className="patient-detail">
                <span className="detail-label">Symptoms:</span>
                <span className="detail-value">{patientInfo.symptoms}</span>
              </div>
            )}
          </div>
        </div>

        {/* Image Preview */}
        {prediction.image_info && (
          <div className="card image-preview-card">
            <h2>Analyzed X-ray</h2>
            <div className="image-container">
              <img 
                src={`http://localhost:5000${prediction.image_info.url}`}
                alt="Analyzed X-ray"
                className="result-image"
                onError={(e) => {
                  e.target.onerror = null
                  e.target.src = 'placeholder.jpg'
                }}
              />
            </div>
            <div className="image-info">
              <p>Filename: {prediction.image_info.filename}</p>
              <p>Analysis Time: {prediction.timestamp}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default ResultsDisplay