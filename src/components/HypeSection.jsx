import { useState, useEffect } from 'react'

const HypeSection = () => {
  const [hypeItems, setHypeItems] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchHype()
  }, [])

  const fetchHype = async () => {
    setLoading(true)
    try {
      // Simulated hype data - In production, you'd use real APIs
      // For example: Reddit API, Twitter API, or news APIs
      const mockHype = [
        {
          title: 'DVD Logo Corner Hit Goes Viral',
          description: 'The internet is obsessing over the rare moment when the DVD logo hits the corner. Mathematicians estimate it happens once every 1000 bounces!',
          source: 'Reddit r/memes',
          url: 'https://reddit.com'
        },
        {
          title: 'Why Everyone Is Watching The DVD Logo',
          description: 'Social media explodes as people share clips of the legendary DVD screensaver corner hit. Some are even betting crypto on when it happens!',
          source: 'Twitter',
          url: 'https://twitter.com'
        },
        {
          title: 'The Mathematics Behind The DVD Bounce',
          description: 'Researchers explain why hitting the corner is so rare - it requires perfect alignment of the logo position with corner coordinates.',
          source: 'Tech Blog',
          url: '#'
        },
        {
          title: 'Crypto Betting Takes Over DVD Meme',
          description: 'Traders are now betting BNB on when the DVD logo will hit the corner. The odds are 1:1000, making it the perfect viral betting challenge!',
          source: 'Crypto News',
          url: '#'
        },
        {
          title: 'DVD Screensaver: The Ultimate Waiting Game',
          description: 'Thousands of hours have been spent watching DVD logos bounce. Now you can bet on it happening in real-time!',
          source: 'Meme Culture',
          url: '#'
        },
        {
          title: 'When Will It Hit? The Eternal Question',
          description: 'The DVD corner hit is so rare that seeing it feels like winning the lottery. No wonder people are willing to bet crypto on it!',
          source: 'Internet Culture',
          url: '#'
        }
      ]

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500))
      
      setHypeItems(mockHype)
      
      // In production, you could use real APIs like:
      // - Reddit API: https://www.reddit.com/r/dvdlogo.json
      // - News API for "DVD corner" searches
      // - Twitter API for trending topics
      
    } catch (error) {
      console.error('Error fetching hype:', error)
      setHypeItems([{
        title: 'Error loading hype',
        description: 'Could not fetch hype data. Please check your connection.',
        source: 'System',
        url: '#'
      }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="hype-section">
      <h2>🔥 Internet Hype 🔥</h2>
      {loading ? (
        <div style={{ textAlign: 'center', color: '#ffd700' }}>Loading hype...</div>
      ) : (
        <div className="hype-content">
          {hypeItems.map((item, index) => (
            <div key={index} className="hype-item">
              <h4>{item.title}</h4>
              <p>{item.description}</p>
              <a href={item.url} target="_blank" rel="noopener noreferrer">
                Source: {item.source} →
              </a>
            </div>
          ))}
        </div>
      )}
      <button 
        onClick={fetchHype} 
        style={{
          marginTop: '20px',
          padding: '10px 20px',
          background: 'rgba(255, 215, 0, 0.2)',
          border: '2px solid #ffd700',
          borderRadius: '5px',
          color: '#ffd700',
          cursor: 'pointer',
          fontFamily: 'inherit',
          width: '100%'
        }}
      >
        Refresh Hype
      </button>
    </div>
  )
}

export default HypeSection

