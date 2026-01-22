import React from 'react'

const HistoryPanel = ({ scans, onSelectScan, onClearHistory }) => {
  if (scans.length === 0) {
    return (
      <div className="history-empty">
        <div className="empty-icon">📜</div>
        <h2>No Scan History</h2>
        <p>Upload and analyze X-ray images to see history here.</p>
      </div>
    )
  }

  return (
    <div className="history-panel">
      <div className="history-header">
        <h1>Scan History</h1>
        <button 
          className="btn btn-secondary"
          onClick={onClearHistory}
        >
          Clear History
        </button>
      </div>

      <div className="history-grid">
        {scans.map((scan) => (
          <div 
            key={scan.id} 
            className={`history-card ${scan.prediction.has_pneumonia ? 'pneumonia' : 'normal'}`}
            onClick={() => onSelectScan(scan)}
          >
            <div className="history-card-header">
              <div className="history-status">
                <span className={`status-dot ${scan.prediction.has_pneumonia ? 'pneumonia' : 'normal'}`}></span>
                <span className="status-text">
                  {scan.prediction.has_pneumonia ? 'PNEUMONIA' : 'NORMAL'}
                </span>
              </div>
              <span className="history-date">
                {new Date(scan.date).toLocaleDateString()}
              </span>
            </div>

            <div className="history-content">
              <div className="history-patient">
                <strong>Patient:</strong> {scan.patientInfo?.name || 'Unknown'}
              </div>
              <div className="history-confidence">
                <strong>Confidence:</strong> {scan.prediction.confidence}%
              </div>
              <div className="history-severity">
                <strong>Severity:</strong> {scan.prediction.severity}
              </div>
            </div>

            <div className="history-actions">
              <button 
                className="btn btn-secondary btn-small"
                onClick={(e) => {
                  e.stopPropagation()
                  onSelectScan(scan)
                }}
              >
                View Details
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default HistoryPanel