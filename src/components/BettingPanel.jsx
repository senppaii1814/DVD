import { useState, useEffect } from 'react'
import { ethers } from 'ethers'

const BettingPanel = ({ bounceCount, cornerHits, lastHitCorner, onBetPlaced, viewCount, setViewCount }) => {
  const [provider, setProvider] = useState(null)
  const [signer, setSigner] = useState(null)
  const [account, setAccount] = useState(null)
  const [betAmount, setBetAmount] = useState('0.001')
  const [predictedCorner, setPredictedCorner] = useState('tl')
  const [bets, setBets] = useState([])
  const [balance, setBalance] = useState('0')
  const [viewTrend, setViewTrend] = useState('neutral')

  useEffect(() => {
    // Load saved bets from localStorage
    const savedBets = localStorage.getItem('dvdBets')
    if (savedBets) {
      setBets(JSON.parse(savedBets))
    }

    // Initialize view counter around 1 million with base value
    if (!viewCount || viewCount === 0) {
      const baseViews = 1000000
      const randomVariation = Math.floor(Math.random() * 50000) - 25000 // ±25k
      if (setViewCount) {
        setViewCount(baseViews + randomVariation)
      }
    }

    // Check if wallet is already connected
    if (window.ethereum) {
      checkWalletConnection()
    }
  }, [])

  useEffect(() => {
    // Fluctuate view counter (simulating people joining/leaving)
    if (!setViewCount) return
    
    const fluctuateViews = setInterval(() => {
      setViewCount(prev => {
        const change = Math.floor(Math.random() * 200) - 100 // ±100 viewers
        const newCount = Math.max(950000, prev + change) // Minimum 950k
        const finalCount = Math.min(newCount, 1050000) // Maximum 1.05M
        
        // Set trend for visual feedback
        if (change > 0) {
          setViewTrend('increasing')
          setTimeout(() => setViewTrend('neutral'), 500)
        } else if (change < 0) {
          setViewTrend('decreasing')
          setTimeout(() => setViewTrend('neutral'), 500)
        }
        
        return finalCount
      })
    }, 2000) // Update every 2 seconds

    return () => clearInterval(fluctuateViews)
  }, [setViewCount])

  useEffect(() => {
    // Auto-generate fake bets
    const generateFakeBets = () => {
      const interval = setInterval(() => {
        // Random chance to add a new bet
        if (Math.random() < 0.3) {
          const fakeBets = []
          const numBets = Math.floor(Math.random() * 3) + 1 // 1-3 new bets
          
          for (let i = 0; i < numBets; i++) {
            const corners = ['tl', 'tr', 'bl', 'br']
            const randomCorner = corners[Math.floor(Math.random() * corners.length)]
            const betAmount = (Math.random() * 0.5 + 0.001).toFixed(3)
            
            const fakeBet = {
              id: `fake-${Date.now()}-${i}`,
              amount: parseFloat(betAmount),
              predictedCorner: randomCorner,
              account: `0x${Math.random().toString(16).substr(2, 10)}${Math.random().toString(16).substr(2, 10)}`,
              timestamp: new Date().toISOString(),
              status: 'active',
              winner: false,
              isFake: true
            }
            
            fakeBets.push(fakeBet)
          }
          
          setBets(prev => {
            const updated = [...prev, ...fakeBets]
            localStorage.setItem('dvdBets', JSON.stringify(updated))
            return updated
          })
        }
      }, 5000)

      return () => clearInterval(interval)
    }

    const cleanup = generateFakeBets()
    return cleanup
  }, [])
  
  // Create winners only when there's an actual corner hit
  useEffect(() => {
    if (lastHitCorner) {
      // When a corner is hit, find bets that predicted this corner and make them winners
      setBets(prev => {
        const activeBetsForCorner = prev.filter(
          b => b.status === 'active' && 
          !b.winner && 
          b.predictedCorner === lastHitCorner
        )
        
        if (activeBetsForCorner.length > 0) {
          // Make all matching bets winners, or randomly pick 1-2 for variety
          const numWinners = Math.min(activeBetsForCorner.length, Math.floor(Math.random() * 2) + 1)
          const winners = activeBetsForCorner.slice(0, numWinners)
          
          winners.forEach(winner => {
            winner.winner = true
            winner.status = 'won'
          })
          
          const updated = [...prev]
          localStorage.setItem('dvdBets', JSON.stringify(updated))
          
          // Show notification for first winner
          if (winners.length > 0) {
            onBetPlaced(`Winner! ${winners[0].amount} BNB won on ${cornerLabels[lastHitCorner]}`)
          }
          
          return updated
        }
        return prev
      })
    }
  }, [lastHitCorner, onBetPlaced])

  useEffect(() => {
    if (account && provider) {
      updateBalance()
    }
  }, [account, provider])

  const checkWalletConnection = async () => {
    try {
      const accounts = await window.ethereum.request({ method: 'eth_accounts' })
      if (accounts.length > 0) {
        await connectWallet()
      }
    } catch (error) {
      console.error('Error checking wallet:', error)
    }
  }

  const connectWallet = async () => {
    try {
      if (!window.ethereum) {
        alert('Please install MetaMask or another Web3 wallet')
        return
      }

      const provider = new ethers.BrowserProvider(window.ethereum)
      await provider.send('eth_requestAccounts', [])
      const signer = await provider.getSigner()
      const address = await signer.getAddress()

      setProvider(provider)
      setSigner(signer)
      setAccount(address)

      onBetPlaced('Wallet connected successfully')
    } catch (error) {
      console.error('Error connecting wallet:', error)
      onBetPlaced('Error connecting wallet')
    }
  }

  const updateBalance = async () => {
    try {
      const balance = await provider.getBalance(account)
      setBalance(ethers.formatEther(balance))
    } catch (error) {
      console.error('Error updating balance:', error)
    }
  }

  const placeBet = async () => {
    if (!signer) {
      onBetPlaced('Please connect your wallet first')
      return
    }

    const amount = parseFloat(betAmount)
    if (isNaN(amount) || amount <= 0) {
      onBetPlaced('Please enter a valid bet amount')
      return
    }

    try {
      // In a real implementation, this would interact with a smart contract
      // For now, we'll simulate the bet placement
      const betId = Date.now().toString()
      const newBet = {
        id: betId,
        amount: amount,
        predictedCorner: predictedCorner,
        account: account,
        timestamp: new Date().toISOString(),
        status: 'active',
        winner: false
      }

      const updatedBets = [...bets, newBet]
      setBets(updatedBets)
      localStorage.setItem('dvdBets', JSON.stringify(updatedBets))

      // Check if this bet wins (if corner just hit matches prediction)
      if (lastHitCorner === predictedCorner) {
        setTimeout(() => {
          const winningBet = updatedBets.find(b => b.id === betId)
          if (winningBet) {
            winningBet.winner = true
            winningBet.status = 'won'
            setBets([...updatedBets])
            localStorage.setItem('dvdBets', JSON.stringify(updatedBets))
            onBetPlaced(`YOU WIN! ${lastHitCorner.toUpperCase()} hit!`)
          }
        }, 100)
      }

      onBetPlaced(`Bet placed: ${amount} BNB on ${predictedCorner.toUpperCase()}`)
      
      // Reset form
      setBetAmount('0.001')
    } catch (error) {
      console.error('Error placing bet:', error)
      onBetPlaced('Error placing bet')
    }
  }

  const cornerLabels = {
    tl: 'Top Left',
    tr: 'Top Right',
    bl: 'Bottom Left',
    br: 'Bottom Right'
  }

  return (
    <div className="betting-panel">
      <div className="stats-panel">
        <div className="stat">
          <span className="stat-label">Bounces:</span>
          <span className="stat-value">{bounceCount}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Corner Hits:</span>
          <span className="stat-value">{cornerHits}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Odds:</span>
          <span className="stat-value">1:25</span>
        </div>
      </div>

      <div className="bet-form">
        <h3>Place Your Bet</h3>
        <div className="input-group">
          <label>BNB Amount:</label>
          <input
            type="number"
            id="betAmount"
            min="0.001"
            step="0.001"
            value={betAmount}
            onChange={(e) => setBetAmount(e.target.value)}
            placeholder="0.001"
          />
        </div>
        <div className="input-group">
          <label>Predicted Corner:</label>
          <select
            id="predictedCorner"
            value={predictedCorner}
            onChange={(e) => setPredictedCorner(e.target.value)}
          >
            <option value="tl">Top Left</option>
            <option value="tr">Top Right</option>
            <option value="bl">Bottom Left</option>
            <option value="br">Bottom Right</option>
          </select>
        </div>
        {!account ? (
          <button className="btn btn-primary" onClick={connectWallet}>
            Connect Wallet
          </button>
        ) : (
          <>
            <button className="btn btn-bet" onClick={placeBet}>
              <div className="bet-amount-display">
                <img src="/binance-coin-bnb.svg" alt="BNB" />
                Place Bet ({betAmount} BNB)
              </div>
            </button>
            <div className="wallet-info">
              <div>Connected: {account.slice(0, 6)}...{account.slice(-4)}</div>
              <div className="bnb-badge">
                <img src="/bnb-logo.svg" alt="BNB" />
                Balance: {parseFloat(balance).toFixed(4)} BNB
              </div>
            </div>
          </>
        )}
      </div>

      <div className="active-bets">
        <h3>Active Bets ({bets.filter(b => b.status === 'active').length})</h3>
        <div className="bets-list">
          {bets.length === 0 ? (
            <p style={{ color: '#888', textAlign: 'center' }}>No bets yet</p>
          ) : (
            bets.slice().reverse().map(bet => (
              <div key={bet.id} className={`bet-item ${bet.winner ? 'winner' : ''}`}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <img src="/binance-coin-bnb.svg" alt="BNB" style={{ width: '20px', height: '20px' }} />
                  <div><strong>{bet.amount} BNB</strong> on {cornerLabels[bet.predictedCorner]}</div>
                </div>
                <div style={{ fontSize: '0.85em', color: '#aaa', marginTop: '5px' }}>
                  {bet.account.slice(0, 6)}...{bet.account.slice(-4)} • {bet.status}
                </div>
                {bet.winner && <div style={{ color: '#4ade80', marginTop: '5px', fontWeight: 'bold' }}>WINNER!</div>}
              </div>
            ))
          )}
        </div>
      </div>

      <div className="winners-section">
        <h3>Recent Winners</h3>
        <div className="winners-list">
          {bets.filter(b => b.winner).length === 0 ? (
            <p style={{ color: '#888', textAlign: 'center' }}>No winners yet</p>
          ) : (
            bets.filter(b => b.winner).slice().reverse().slice(0, 5).map(bet => (
              <div key={bet.id} className="winner-item">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <img src="/binance-coin-bnb.svg" alt="BNB" style={{ width: '18px', height: '18px' }} />
                  <div>
                    <strong>{bet.amount} BNB</strong> won on {cornerLabels[bet.predictedCorner]}
                  </div>
                </div>
                <div style={{ fontSize: '0.8em', color: '#888', marginTop: '4px' }}>
                  {bet.account.slice(0, 6)}...{bet.account.slice(-4)}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  )
}

export default BettingPanel

