import React, { useState, useRef, useEffect } from 'react'
import ImageUpload from "./components/imageupload";
import ResultsDisplay from "./components/ResultsDisplay";
import HistoryPanel from "./components/Historypanel";
import PatientHistory from "./components/PatientHistory";

import './App.css'

function App() {
  const [currentView, setCurrentView] = useState('upload')
  const [prediction, setPrediction] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [patientInfo, setPatientInfo] = useState({
    name: '',
    age: '',
    gender: 'male',
    symptoms: '',
    patientId: Date.now().toString().slice(-6)
  })
  const [scanHistory, setScanHistory] = useState([])

  // Check backend connection on load
  useEffect(() => {
    checkBackendConnection()
  }, [])

  const checkBackendConnection = async () => {
    try {
      const response = await fetch('/api/health')
      if (!response.ok) throw new Error('Backend not responding')
      console.log('✅ Backend connected')
    } catch (err) {
      console.warn('⚠️ Backend connection failed:', err.message)
    }
  }

  const handleImageUpload = async (file) => {
    if (!file) {
      setError('Please select an image first')
      return
    }

    setLoading(true)
    setError('')

    const formData = new FormData()
    formData.append('file', file)
    
    // Add patient info
    Object.keys(patientInfo).forEach(key => {
      if (patientInfo[key]) {
        formData.append(key, patientInfo[key])
      }
    })

    try {
      const response = await fetch('/api/predict', {
        method: 'POST',
        body: formData,
      })

      const data = await response.json()

      if (data.success) {
        const newScan = {
          ...data,
          id: Date.now(),
          date: new Date().toISOString(),
          patientInfo: { ...patientInfo }
        }
        
        setPrediction(data)
        setScanHistory(prev => [newScan, ...prev.slice(0, 9)]) // Keep last 10 scans
        setCurrentView('results')
      } else {
        setError(data.error || 'Prediction failed')
      }
    } catch (err) {
      setError('Failed to connect to server. Make sure Flask is running on port 5000.')
      console.error('Prediction error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handlePatientInfoChange = (field, value) => {
    setPatientInfo(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const resetForm = () => {
    setPrediction(null)
    setError('')
    setPatientInfo({
      name: '',
      age: '',
      gender: 'male',
      symptoms: '',
      patientId: Date.now().toString().slice(-6)
    })
    setCurrentView('upload')
  }

  const getStatus = () => {
    if (prediction) {
      return prediction.prediction.has_pneumonia ? 'pneumonia' : 'normal'
    }
    return 'idle'
  }

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <div className="header-content">
          <div className="logo-section">
            <div className="logo-icon">🫁</div>
            <div className="logo-text">
              <h1>Pneumonia Detection System</h1>
              <p>AI-powered Chest X-ray Analysis</p>
            </div>
          </div>

          <div className={`status-indicator ${getStatus()}`}>
            <div className={`status-dot ${getStatus()}`}></div>
            <span>
              {prediction 
                ? (prediction.prediction.has_pneumonia ? 'PNEUMONIA DETECTED' : 'NORMAL')
                : 'READY FOR ANALYSIS'}
            </span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="navigation-tabs">
          <button 
            className={`tab ${currentView === 'upload' ? 'active' : ''}`}
            onClick={() => setCurrentView('upload')}
          >
            📤 Upload Scan
          </button>
          <button 
            className={`tab ${currentView === 'results' ? 'active' : ''}`}
            onClick={() => prediction && setCurrentView('results')}
            disabled={!prediction}
          >
            📊 Results
          </button>
          <button 
            className={`tab ${currentView === 'history' ? 'active' : ''}`}
            onClick={() => setCurrentView('history')}
          >
            📜 History
          </button>
          <button 
            className={`tab ${currentView === 'patients' ? 'active' : ''}`}
            onClick={() => setCurrentView('patients')}
          >
            👥 Patients
          </button>
        </nav>
      </header>

      {/* Main Content */}
      <main className="app-main">
        {loading && (
          <div className="loading-overlay">
            <div className="loading-spinner"></div>
            <p>Analyzing X-ray Image...</p>
            <p className="loading-text">This may take a few seconds</p>
          </div>
        )}

        {error && (
          <div className="error-alert">
            <span>❌ {error}</span>
            <button onClick={() => setError('')}>✕</button>
          </div>
        )}

        {currentView === 'upload' && (
          <div className="upload-view">
            <div className="content-grid">
              {/* Patient Form */}
              <div className="card">
                <h2>Patient Information</h2>
                <div className="form-group">
                  <label>Patient ID</label>
                  <input
                    type="text"
                    className="form-input"
                    value={patientInfo.patientId}
                    readOnly
                  />
                </div>
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={patientInfo.name}
                    onChange={(e) => handlePatientInfoChange('name', e.target.value)}
                    placeholder="Enter patient name"
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Age</label>
                    <input
                      type="number"
                      className="form-input"
                      value={patientInfo.age}
                      onChange={(e) => handlePatientInfoChange('age', e.target.value)}
                      placeholder="Age"
                      min="0"
                      max="120"
                    />
                  </div>
                  <div className="form-group">
                    <label>Gender</label>
                    <select
                      className="form-input"
                      value={patientInfo.gender}
                      onChange={(e) => handlePatientInfoChange('gender', e.target.value)}
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label>Symptoms (Optional)</label>
                  <textarea
                    className="form-input"
                    value={patientInfo.symptoms}
                    onChange={(e) => handlePatientInfoChange('symptoms', e.target.value)}
                    placeholder="Cough, fever, breathing difficulty..."
                    rows="3"
                  />
                </div>
              </div>

              {/* Image Upload */}
              <div className="card">
                <h2>Upload Chest X-ray</h2>
                <ImageUpload 
                  onUpload={handleImageUpload}
                  disabled={loading}
                />
                <div className="upload-instructions">
                  <h3>Instructions:</h3>
                  <ul>
                    <li>Upload clear PA chest X-ray images</li>
                    <li>Supported formats: JPG, PNG, BMP</li>
                    <li>Maximum file size: 16MB</li>
                    <li>Ensure proper lung field coverage</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {currentView === 'results' && prediction && (
          <ResultsDisplay 
            prediction={prediction}
            patientInfo={patientInfo}
            onReset={resetForm}
            onNewScan={() => setCurrentView('upload')}
          />
        )}

        {currentView === 'history' && (
          <HistoryPanel 
            scans={scanHistory}
            onSelectScan={(scan) => {
              setPrediction(scan)
              setCurrentView('results')
            }}
            onClearHistory={() => setScanHistory([])}
          />
        )}

        {currentView === 'patients' && (
          <PatientHistory 
            scans={scanHistory}
            onSelectPatient={(patientId) => {
              const patientScans = scanHistory.filter(scan => 
                scan.patientInfo.patientId === patientId
              )
              if (patientScans.length > 0) {
                setPrediction(patientScans[0])
                setCurrentView('results')
              }
            }}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="app-footer">
        <div className="footer-content">
          <p>⚠️ This tool is for educational and research purposes only. Always consult healthcare professionals for medical diagnosis.</p>
          <div className="footer-links">
            <span>API Status: <span className="api-status">● Online</span></span>
            <span>Backend: http://localhost:5000</span>
            <span>Model: Pneumonia Detection v1.0</span>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App