import { useState } from 'react'

function App() {
  const [file, setFile] = useState(null)
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState({ type: '', message: '' })
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!file || !email) {
      setStatus({ type: 'error', message: 'Please provide both a file and an email.' })
      return
    }

    setIsLoading(true)
    setStatus({ type: 'info', message: 'Analyzing data and generating your brief...' })
    
    const formData = new FormData()
    formData.append('file', file)
    formData.append('email', email)

    try {
      const response = await fetch('http://localhost:8000/generate-summary', {
        method: 'POST',
        body: formData,
      })
      
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to process the request.')
      }
      
      setStatus({ type: 'success', message: 'Success! Summary generated and sent to your inbox.' })
      setFile(null)
      setEmail('')
    } catch (error) {
      setStatus({ type: 'error', message: `Error: ${error.message}` })
    } finally {
      setIsLoading(false)
    }
  }

  // --- MODERN STYLES ---
  const pageStyle = {
    minHeight: '100vh',
    width: '100vw',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%)',
    fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    margin: 0,
    padding: 0,
  }

  const cardStyle = {
    background: 'rgba(255, 255, 255, 0.05)',
    backdropFilter: 'blur(16px)',
    WebkitBackdropFilter: 'blur(16px)',
    borderRadius: '20px',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    padding: '40px',
    width: '100%',
    maxWidth: '420px',
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
    color: '#ffffff'
  }

  const inputStyle = {
    width: '100%',
    padding: '14px',
    marginBottom: '20px',
    background: 'rgba(0, 0, 0, 0.2)',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    borderRadius: '10px',
    color: '#fff',
    fontSize: '14px',
    outline: 'none',
    boxSizing: 'border-box',
    transition: 'border 0.3s ease'
  }

  const buttonStyle = {
    width: '100%',
    padding: '14px',
    background: isLoading ? '#666' : 'linear-gradient(90deg, #4b6cb7 0%, #182848 100%)',
    color: '#fff',
    border: 'none',
    borderRadius: '10px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: isLoading ? 'not-allowed' : 'pointer',
    boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
    transition: 'transform 0.1s ease, box-shadow 0.1s ease',
  }

  return (
    <div style={pageStyle}>
      <div style={cardStyle}>
        
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <h2 style={{ margin: '0 0 10px 0', fontSize: '24px', fontWeight: '700', letterSpacing: '0.5px' }}>
            Insight Automator
          </h2>
          <p style={{ margin: 0, color: '#a0aec0', fontSize: '14px' }}>
            Upload Q1 data to instantly email an AI brief.
          </p>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: '500', color: '#cbd5e0' }}>
              Sales Data (.csv, .xlsx)
            </label>
            <input 
              type="file" 
              accept=".csv, .xlsx" 
              onChange={(e) => setFile(e.target.files[0])} 
              disabled={isLoading}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: '500', color: '#cbd5e0' }}>
              Executive Email
            </label>
            <input 
              type="email" 
              placeholder="recipient@example.com" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              disabled={isLoading}
              required 
              style={inputStyle}
            />
          </div>

          <button 
            type="submit" 
            disabled={isLoading}
            style={buttonStyle}
            onMouseOver={(e) => !isLoading && (e.currentTarget.style.transform = 'translateY(-2px)')}
            onMouseOut={(e) => !isLoading && (e.currentTarget.style.transform = 'translateY(0)')}
          >
            {isLoading ? 'Processing...' : 'Generate Insight'}
          </button>
        </form>

        {status.message && (
          <div style={{ 
            marginTop: '25px', 
            padding: '14px', 
            borderRadius: '10px',
            fontSize: '14px',
            textAlign: 'center',
            backgroundColor: status.type === 'error' ? 'rgba(255, 99, 71, 0.1)' : status.type === 'success' ? 'rgba(46, 204, 113, 0.1)' : 'rgba(52, 152, 219, 0.1)',
            border: `1px solid ${status.type === 'error' ? '#ff6347' : status.type === 'success' ? '#2ecc71' : '#3498db'}`,
            color: status.type === 'error' ? '#ffb3a7' : status.type === 'success' ? '#a8e6cf' : '#a4cbf3'
          }}>
            {status.message}
          </div>
        )}

      </div>
    </div>
  )
}

export default App