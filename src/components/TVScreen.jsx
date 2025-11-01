import { useState, useEffect, useRef } from 'react'

const TVScreen = ({ onCornerHit, onBounce, isAnimating, viewCount }) => {
  const [position, setPosition] = useState({ x: 50, y: 50 })
  const [logoColor, setLogoColor] = useState('#ff6b6b')
  const [explosion, setExplosion] = useState(null)
  const velocityRef = useRef({ x: 2, y: 2 })
  const [hitCorner, setHitCorner] = useState(null)
  const logoRef = useRef(null)
  const screenRef = useRef(null)
  const animationFrameRef = useRef(null)
  const colorHueRef = useRef(0)

  const LOGO_WIDTH = 120
  const LOGO_HEIGHT = 72

  // Corner hit probability: 1 in 25
  const CORNER_HIT_PROBABILITY = 0.04

  // Generate color based on position and time
  const updateLogoColor = (x, y, screenWidth, screenHeight) => {
    // Cycle through hues based on position and time
    const normalizedX = x / screenWidth
    const normalizedY = y / screenHeight
    const time = Date.now() * 0.0001
    
    // Combine position and time for smooth color transitions
    colorHueRef.current = (normalizedX * 360 + normalizedY * 180 + time * 60) % 360
    
    // Convert HSL to hex for the SVG fill
    const hue = colorHueRef.current
    const saturation = 70 + Math.sin(time * 2) * 20 // Vary saturation
    const lightness = 50 + Math.cos(time * 3) * 20 // Vary lightness
    
    const hsl = `hsl(${hue}, ${saturation}%, ${lightness}%)`
    setLogoColor(hsl)
  }

  useEffect(() => {
    if (!isAnimating) return

    const animate = () => {
      if (!screenRef.current) {
        animationFrameRef.current = requestAnimationFrame(animate)
        return
      }

      const screenRect = screenRef.current.getBoundingClientRect()
      const SCREEN_WIDTH = screenRect.width
      const SCREEN_HEIGHT = screenRect.height

      setPosition(prev => {
        let newX = prev.x + velocityRef.current.x
        let newY = prev.y + velocityRef.current.y
        let newVelX = velocityRef.current.x
        let newVelY = velocityRef.current.y

        // Update logo color based on position
        updateLogoColor(newX, newY, SCREEN_WIDTH, SCREEN_HEIGHT)

        // Check if logo is at or near a corner position
        const corners = {
          tl: { x: 0, y: 0 },
          tr: { x: SCREEN_WIDTH - LOGO_WIDTH, y: 0 },
          bl: { x: 0, y: SCREEN_HEIGHT - LOGO_HEIGHT },
          br: { x: SCREEN_WIDTH - LOGO_WIDTH, y: SCREEN_HEIGHT - LOGO_HEIGHT }
        }

        // Check each corner - if logo is at corner position, check for hit
        let cornerHitDetected = false
        for (const [corner, cornerPos] of Object.entries(corners)) {
          const distX = Math.abs(newX - cornerPos.x)
          const distY = Math.abs(newY - cornerPos.y)
          
          // Logo must be very close to corner position (within 10 pixels for better detection)
          if (distX <= 10 && distY <= 10) {
            // 1 in 25 chance it actually hits the corner
            if (Math.random() < CORNER_HIT_PROBABILITY) {
              // Snap logo to exact corner position
              newX = cornerPos.x
              newY = cornerPos.y
              
              // Calculate explosion center position
              const explosionX = cornerPos.x + LOGO_WIDTH / 2
              const explosionY = cornerPos.y + LOGO_HEIGHT / 2
              
              setHitCorner(corner)
              setExplosion({ x: explosionX, y: explosionY })
              
              // Call corner hit callback immediately
              onCornerHit(corner)
              
              setTimeout(() => {
                setHitCorner(null)
                setExplosion(null)
              }, 800)
              
              // Reverse velocity to bounce away
              newVelX = -newVelX
              newVelY = -newVelY
              
              cornerHitDetected = true
              // Break after hitting one corner
              break
            }
          }
        }

        // Bounce off walls - check corners first, then edges
        const atTopEdge = newY <= 0
        const atBottomEdge = newY >= SCREEN_HEIGHT - LOGO_HEIGHT
        const atLeftEdge = newX <= 0
        const atRightEdge = newX >= SCREEN_WIDTH - LOGO_WIDTH
        
        // Handle regular wall bounces (not corners)
        if (atLeftEdge && !(atTopEdge || atBottomEdge)) {
          newVelX = -newVelX
          newX = 0
          onBounce()
        } else if (atRightEdge && !(atTopEdge || atBottomEdge)) {
          newVelX = -newVelX
          newX = SCREEN_WIDTH - LOGO_WIDTH
          onBounce()
        }
        
        if (atTopEdge && !(atLeftEdge || atRightEdge)) {
          newVelY = -newVelY
          newY = 0
          onBounce()
        } else if (atBottomEdge && !(atLeftEdge || atRightEdge)) {
          newVelY = -newVelY
          newY = SCREEN_HEIGHT - LOGO_HEIGHT
          onBounce()
        }
        
        // Handle corner bounces (when at corner but no hit was triggered)
        if ((atLeftEdge || atRightEdge) && (atTopEdge || atBottomEdge)) {
          // This is a corner bounce (not a hit)
          if (atLeftEdge || atRightEdge) {
            newVelX = -newVelX
            newX = atLeftEdge ? 0 : SCREEN_WIDTH - LOGO_WIDTH
          }
          if (atTopEdge || atBottomEdge) {
            newVelY = -newVelY
            newY = atTopEdge ? 0 : SCREEN_HEIGHT - LOGO_HEIGHT
          }
          onBounce()
        }

        velocityRef.current = { x: newVelX, y: newVelY }

        return { x: newX, y: newY }
      })

      animationFrameRef.current = requestAnimationFrame(animate)
    }

    animationFrameRef.current = requestAnimationFrame(animate)

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    }
  }, [isAnimating, onBounce, onCornerHit])

  return (
    <div className="tv-frame">
      <div className="tv-screen">
        <div className="screen-content" ref={screenRef}>
          <div
            ref={logoRef}
            className={`dvd-logo ${hitCorner ? 'hit' : ''}`}
            style={{
              left: `${position.x}px`,
              top: `${position.y}px`,
              filter: `drop-shadow(0 0 12px ${logoColor})`,
            }}
          >
            <svg 
              version="1.1" 
              xmlns="http://www.w3.org/2000/svg" 
              x="0" 
              y="0" 
              viewBox="0 0 500 300" 
              style={{ 
                width: '100%',
                height: '100%',
              }}
            >
              <defs>
                <filter id="glow">
                  <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                  <feMerge>
                    <feMergeNode in="coloredBlur"/>
                    <feMergeNode in="SourceGraphic"/>
                  </feMerge>
                </filter>
              </defs>
              <path 
                fill={logoColor}
                fillRule="evenodd"
                clipRule="evenodd"
                d="M469.9 212.1h-14.7l-.4 2.2h6.2l-2.2 17.3h2.6l2.3-17.3h5.7zM480.1 224.9l-3.1-12.8h-1.8l-6.7 19.5h2.2l5.4-15.1 3.1 15.1 8-15.1v15.1h2.6v-19.5h-2.6zM76.2 282.1 59 249.7H44.3l27.1 49.7h8.4l27.5-49.7H92.2zM141 275.4v24h13.3v-49.7H141zM285 299.4h36.8V291h-23v-13.3h21.7v-8.5h-21.7v-11h23v-8.5H285zM472 188.1c0-18.6-105.6-33.7-236-33.7S0 169.5 0 188.1s105.7 33.7 236 33.7 236-15 236-33.7zm-298.7.5c0-6.2 24.2-11.1 54.1-11.1s54 5 54 11-24.1 11.1-54 11.1-54-5-54-11zM392.3 249.5c-19.3 0-35 11.1-35 24.8s15.7 24.8 35 24.8 35-11 35-24.8c0-13.7-15.7-24.8-35-24.8zm0 40.6c-11.5 0-20.8-7-20.8-15.8 0-8.7 9.3-15.7 20.8-15.7s20.8 7 20.8 15.7-9.3 15.8-20.8 15.8zM214.8 249.7h-21v49.7h21s33.4 0 33.4-24.6-33.4-25-33.4-25zm-7 41.2v-32.7s26.2-1.7 26.2 16.5c0 18.1-26.1 16.2-26.1 16.2zM192 54.3a78 78 0 0 0-4-26.2h1.7L234.5 154 344.5 28h59.3S450 26.8 450 56.5s-38.4 41.2-63 41.2h-10.6l13.8-59.4h-48.3l-20.4 86.4h65.8c63 0 112.8-34.6 112.8-70.4C500 1.3 418.9.6 418.9.6h-102l-64.7 81.6L227 .6H43l-6.7 27.5h61.5c8.7.2 44 2.4 44 28.4 0 29.7-38.4 41.2-62.9 41.2H68.3L82 38.3H33.7l-20.4 86.4h65.8c63 0 112.8-34.6 112.8-70.4z"
                style={{ transition: 'fill 0.15s ease-out' }}
              />
            </svg>
          </div>
          
          {/* Corner Indicators */}
          <div className={`corner-indicator corner-tl ${hitCorner === 'tl' ? 'hit' : ''}`}></div>
          <div className={`corner-indicator corner-tr ${hitCorner === 'tr' ? 'hit' : ''}`}></div>
          <div className={`corner-indicator corner-bl ${hitCorner === 'bl' ? 'hit' : ''}`}></div>
          <div className={`corner-indicator corner-br ${hitCorner === 'br' ? 'hit' : ''}`}></div>
          
          {/* Explosion Effect */}
          {explosion && (
            <div 
              className="explosion"
              style={{
                left: `${explosion.x}px`,
                top: `${explosion.y}px`,
              }}
            >
              <div className="explosion-particle"></div>
              <div className="explosion-particle"></div>
              <div className="explosion-particle"></div>
              <div className="explosion-particle"></div>
              <div className="explosion-particle"></div>
              <div className="explosion-particle"></div>
              <div className="explosion-particle"></div>
              <div className="explosion-particle"></div>
            </div>
          )}
          
          <div className="scanlines"></div>
        </div>
      </div>
      <div className="tv-controls">
        <div className="tv-knob"></div>
        <div className="tv-speaker"></div>
      </div>
      {viewCount && (
        <div className="tv-viewer-count">
          <span className="viewer-label">LIVE</span>
          <span className="viewer-number">{viewCount.toLocaleString()}</span>
        </div>
      )}
    </div>
  )
}

export default TVScreen

