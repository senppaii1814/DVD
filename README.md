# DVD Corner Predictor 🎯📺

A viral crypto betting website where users can bet BNB on when the classic DVD logo will hit one of the four corners of the screen. The corner hit happens with a 1 in 1000 probability, making it an exciting and rare event!

## Features

- 🎮 **Interactive DVD Logo Animation**: Watch the DVD logo bounce around an old-school TV screen
- 🎯 **1:1000 Corner Hit Odds**: Extremely rare corner hits that trigger celebrations
- 💰 **BNB Betting**: Connect your Web3 wallet and bet BNB on which corner will be hit next
- 🔥 **Internet Hype Feed**: See what the internet is saying about the DVD corner meme
- 📺 **Retro TV Aesthetic**: Beautiful vintage TV design with scanlines and CRT effects

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- MetaMask or another Web3 wallet (for betting)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser and navigate to `http://localhost:5173`

### Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## How It Works

1. **The Animation**: The DVD logo bounces around the screen continuously
2. **Corner Detection**: When the logo gets within 5 pixels of a corner, there's a 1 in 1000 chance it will "hit" that corner
3. **Betting**: Users can place bets on which corner they think will be hit next
4. **Winners**: If your predicted corner gets hit, you win! (In a full implementation, this would interact with a smart contract for payouts)

## Tech Stack

- **React 18**: UI framework
- **Vite**: Build tool and dev server
- **Ethers.js**: Web3 integration for BNB betting
- **CSS3**: Custom styling with animations and retro effects

## Notes

- The betting system currently uses localStorage for demo purposes
- For production, you would need to deploy a smart contract on BSC (Binance Smart Chain) to handle actual BNB transactions
- The hype feed currently uses mock data - you can integrate real APIs (Reddit, Twitter, News APIs) for live updates

## License

MIT

