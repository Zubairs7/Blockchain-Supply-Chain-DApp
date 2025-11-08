import { Wallet } from 'lucide-react';
import { Button } from '@/components/ui/button';

const ConnectWallet = ({ onConnect }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-violet-600/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>

      <div className="relative z-10 max-w-2xl w-full">
        <div className="glass-effect rounded-3xl p-12 shadow-2xl border border-indigo-500/20">
          {/* Logo/Icon */}
          <div className="flex justify-center mb-8">
            <div className="w-24 h-24 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/50">
              <Wallet className="w-12 h-12 text-white" />
            </div>
          </div>

          {/* Title */}
          <h1 className="text-5xl sm:text-6xl font-bold text-center mb-4 bg-gradient-to-r from-indigo-200 via-violet-200 to-indigo-200 bg-clip-text text-transparent">
            SupplyChain
          </h1>
          <p className="text-xl text-indigo-200/80 text-center mb-12">
            Decentralized Marketplace on Blockchain
          </p>

          {/* Features */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12">
            <div className="bg-indigo-900/20 rounded-xl p-4 border border-indigo-500/20">
              <div className="text-3xl mb-2 text-center">🔒</div>
              <p className="text-sm text-indigo-200 text-center">Secure & Transparent</p>
            </div>
            <div className="bg-indigo-900/20 rounded-xl p-4 border border-indigo-500/20">
              <div className="text-3xl mb-2 text-center">⚡</div>
              <p className="text-sm text-indigo-200 text-center">Fast Transactions</p>
            </div>
            <div className="bg-indigo-900/20 rounded-xl p-4 border border-indigo-500/20">
              <div className="text-3xl mb-2 text-center">🌐</div>
              <p className="text-sm text-indigo-200 text-center">Decentralized</p>
            </div>
          </div>

          {/* Connect Button */}
          <Button
            data-testid="connect-wallet-btn"
            onClick={onConnect}
            size="lg"
            className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold py-6 text-lg rounded-xl shadow-lg shadow-indigo-500/30 btn-primary border-0"
          >
            <Wallet className="mr-2 h-5 w-5" />
            Connect MetaMask Wallet
          </Button>

          <p className="text-sm text-indigo-300/60 text-center mt-6">
            Make sure you have MetaMask installed and connected to Ganache
          </p>
        </div>

        {/* Info section */}
        <div className="mt-8 text-center">
          <p className="text-indigo-300/80 text-sm">
            Powered by Ethereum Smart Contracts • Built with React & Solidity
          </p>
        </div>
      </div>
    </div>
  );
};

export default ConnectWallet;
