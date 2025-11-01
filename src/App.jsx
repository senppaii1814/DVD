import { useState, useCallback } from 'react'
import TVScreen from './components/TVScreen'
import BettingPanel from './components/BettingPanel'
import Notification from './components/Notification'
import './App.css'

function App() {
  const [bounceCount, setBounceCount] = useState(0)
  const [cornerHits, setCornerHits] = useState(0)
  const [lastHitCorner, setLastHitCorner] = useState(null)
  const [notification, setNotification] = useState(null)
  const [isAnimating, setIsAnimating] = useState(true)
  const [viewCount, setViewCount] = useState(1000000)

  const showNotification = useCallback((message) => {
    setNotification(message)
    setTimeout(() => setNotification(null), 3000)
  }, [])

  const handleCornerHit = useCallback((corner) => {
    setCornerHits(prev => prev + 1)
    setLastHitCorner(corner)
    showNotification(`CORNER HIT! ${corner.toUpperCase()}`)
  }, [showNotification])

  const handleBounce = useCallback(() => {
    setBounceCount(prev => prev + 1)
  }, [])

  return (
    <div className="container">
      <header>
        <div className="bnb-logo-header">
          <img src="/binance-coin-bnb.svg" alt="BNB" />
          <h1>DVD CORNER PREDICTOR</h1>
          <img src="/binance-coin-bnb.svg" alt="BNB" />
        </div>
        <p className="tagline">Bet BNB on when the DVD logo hits the corner</p>
      </header>

      <div className="hero-section">
        <div className="tv-container">
          <TVScreen
            onCornerHit={handleCornerHit}
            onBounce={handleBounce}
            isAnimating={isAnimating}
            viewCount={viewCount}
          />
          <div className="betting-overlay">
            <BettingPanel
              bounceCount={bounceCount}
              cornerHits={cornerHits}
              lastHitCorner={lastHitCorner}
              onBetPlaced={showNotification}
              viewCount={viewCount}
              setViewCount={setViewCount}
            />
          </div>
        </div>
      </div>

      {notification && (
        <Notification message={notification} />
      )}
    </div>
  )
}

export default App

