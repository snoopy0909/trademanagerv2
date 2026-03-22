# TradeManager

A premium dashboard for manual binary option trade tracking, session management, and performance analysis.

## Features
- **Dashboard**: Overview of trading performance.
- **Active Session**: Track trades in real-time.
- **Trade Journal**: Detailed log of all trades.
- **Reports**: Analyze your trading history.
- **Settings**: Configure your trading preferences.

## Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd <repository-directory>
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   Copy `.env.example` to `.env` and fill in your Gemini API key if required.
   ```bash
   cp .env.example .env
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

## Deployment

### Vercel
This project is ready to be deployed on Vercel. 
1. Push your code to a GitHub repository.
2. Import the project in Vercel.
3. Vercel will automatically detect the Vite framework and configure the build settings (`npm run build` and `dist` output directory).
4. Add your environment variables (e.g., `GEMINI_API_KEY`) in the Vercel project settings.
5. Deploy!

The included `vercel.json` ensures that client-side routing works correctly.
