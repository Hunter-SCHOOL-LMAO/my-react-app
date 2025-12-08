import { useState, useEffect } from 'react'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { auth } from './firebase'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts'
import Login from './components/Login'
import './App.css'

// Helper function to get ISO week number
function getWeekNumber(date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  const dayNum = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() + 4 - dayNum)
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  return Math.ceil((((d - yearStart) / 86400000) + 1) / 7)
}

// Helper to get the Monday of a given week
function getWeekStart(year, week) {
  const jan1 = new Date(year, 0, 1)
  const days = (week - 1) * 7
  const weekStart = new Date(jan1.getTime() + days * 86400000)
  // Adjust to Monday
  const dayOfWeek = weekStart.getDay()
  const diff = weekStart.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1)
  return new Date(weekStart.setDate(diff))
}

function App() {
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [weeklyData, setWeeklyData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [totalOutages, setTotalOutages] = useState(0)

  // Listen for auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      setAuthLoading(false)
    })

    return () => unsubscribe()
  }, [])

  // Handle sign out
  const handleSignOut = async () => {
    try {
      await signOut(auth)
    } catch (error) {
      console.error('Error signing out:', error)
    }
  }

  useEffect(() => {
    // Only fetch data if user is authenticated
    if (!user) return

    const fetchData = async () => {
      try {
        const response = await fetch('/Power_Outages_-_Zipcode.csv')
        const text = await response.text()
        
        const lines = text.split('\n')
        const weeklyOutages = {}
        let total = 0
        
        // Skip header, process each line
        for (let i = 1; i < lines.length; i++) {
          const line = lines[i].trim()
          if (!line) continue
          
          const parts = line.split(',')
          if (parts.length >= 4) {
            const outages = parseInt(parts[2], 10)
            const dateStr = parts[3] // Format: "11/14/2025 09:45:44 PM"
            
            if (!isNaN(outages) && dateStr) {
              // Parse the date
              const dateParts = dateStr.split(' ')[0].split('/')
              if (dateParts.length === 3) {
                const month = parseInt(dateParts[0], 10) - 1 // JS months are 0-indexed
                const day = parseInt(dateParts[1], 10)
                const year = parseInt(dateParts[2], 10)
                
                const date = new Date(year, month, day)
                const weekNum = getWeekNumber(date)
                const weekKey = `${year}-W${String(weekNum).padStart(2, '0')}`
                
                if (!weeklyOutages[weekKey]) {
                  weeklyOutages[weekKey] = { outages: 0, year, week: weekNum }
                }
                weeklyOutages[weekKey].outages += outages
                total += outages
              }
            }
          }
        }
        
        // Convert to array and sort by date
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 
                           'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
        
        const chartData = Object.entries(weeklyOutages)
          .map(([key, value]) => {
            const weekStart = getWeekStart(value.year, value.week)
            const weekEnd = new Date(weekStart)
            weekEnd.setDate(weekEnd.getDate() + 6)
            
            const startLabel = `${monthNames[weekStart.getMonth()]} ${weekStart.getDate()}`
            const endLabel = `${monthNames[weekEnd.getMonth()]} ${weekEnd.getDate()}`
            
            return {
              weekKey: key,
              week: `${startLabel} - ${endLabel}`,
              shortLabel: `W${value.week}`,
              outages: value.outages
            }
          })
          .sort((a, b) => a.weekKey.localeCompare(b.weekKey))
        
        setWeeklyData(chartData)
        setTotalOutages(total)
        setLoading(false)
      } catch (err) {
        setError('Failed to load outage data')
        setLoading(false)
        console.error(err)
      }
    }
    
    fetchData()
  }, [user])

  // Custom colors for bars
  const getBarColor = (index, total) => {
    const colors = [
      '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', 
      '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F',
      '#BB8FCE', '#85C1E9', '#F8B500', '#FF8C00'
    ]
    return colors[index % colors.length]
  }

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="custom-tooltip">
          <p className="tooltip-label">{label}</p>
          <p className="tooltip-value">
            <span className="tooltip-icon">⚡</span>
            {payload[0].value.toLocaleString()} outages
          </p>
        </div>
      )
    }
    return null
  }

  // Show loading state while checking auth
  if (authLoading) {
    return (
      <div className="app-container">
        <div className="loading">
          <div className="loading-spinner"></div>
          <p>Loading...</p>
        </div>
      </div>
    )
  }

  // Show login page if not authenticated
  if (!user) {
    return <Login />
  }

  if (loading) {
    return (
      <div className="app-container">
        <div className="loading">
          <div className="loading-spinner"></div>
          <p>Loading outage data...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="app-container">
        <div className="error">
          <p>{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="app-container">
      <header className="header">
        <div className="header-content">
          <div className="header-title">
            <h1>⚡ Power Outages Dashboard</h1>
            <p className="subtitle">Weekly outage frequency analysis</p>
          </div>
          <div className="user-info">
            <span className="user-email">{user.displayName || user.email}</span>
            <button className="sign-out-btn" onClick={handleSignOut}>
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="stats-container">
        <div className="stat-card">
          <span className="stat-icon">📊</span>
          <div className="stat-info">
            <span className="stat-value">{totalOutages.toLocaleString()}</span>
            <span className="stat-label">Total Outages</span>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon">📅</span>
          <div className="stat-info">
            <span className="stat-value">{weeklyData.length}</span>
            <span className="stat-label">Weeks Tracked</span>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon">📈</span>
          <div className="stat-info">
            <span className="stat-value">
              {weeklyData.length > 0 
                ? Math.round(totalOutages / weeklyData.length).toLocaleString()
                : 0}
            </span>
            <span className="stat-label">Avg per Week</span>
          </div>
        </div>
      </div>

      <div className="chart-container">
        <h2>Weekly Power Outages</h2>
        <div className="chart-wrapper">
          <ResponsiveContainer width="100%" height={400}>
            <BarChart
              data={weeklyData}
              margin={{ top: 20, right: 30, left: 20, bottom: 80 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis 
                dataKey="week" 
                tick={{ fill: '#e0e0e0', fontSize: 11 }}
                angle={-45}
                textAnchor="end"
                height={80}
                interval={0}
              />
              <YAxis 
                tick={{ fill: '#e0e0e0' }}
                tickFormatter={(value) => value.toLocaleString()}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar 
                dataKey="outages" 
                radius={[8, 8, 0, 0]}
                animationDuration={1500}
              >
                {weeklyData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={getBarColor(index, weeklyData.length)} 
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="data-table-container">
        <h2>Weekly Breakdown</h2>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Week</th>
                <th>Outages</th>
                <th>% of Total</th>
              </tr>
            </thead>
            <tbody>
              {weeklyData.map((item, index) => (
                <tr key={item.weekKey}>
                  <td>
                    <span 
                      className="color-dot" 
                      style={{ backgroundColor: getBarColor(index, weeklyData.length) }}
                    ></span>
                    {item.week}
                  </td>
                  <td>{item.outages.toLocaleString()}</td>
                  <td>{((item.outages / totalOutages) * 100).toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <footer className="footer">
        <p>Data source: Power Outages by Zipcode Dataset</p>
      </footer>
    </div>
  )
}

export default App
