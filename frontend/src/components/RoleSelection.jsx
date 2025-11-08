import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Package, ShoppingCart, ArrowLeft } from 'lucide-react';

const RoleSelection = ({ account }) => {
  const navigate = useNavigate();

  const handleRoleSelect = (role) => {
    navigate(`/register/${role}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 left-1/3 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/3 right-1/3 w-96 h-96 bg-violet-600/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>

      <div className="relative z-10 max-w-5xl w-full">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-4 bg-gradient-to-r from-indigo-200 via-violet-200 to-indigo-200 bg-clip-text text-transparent">
            Choose Your Role
          </h1>
          <p className="text-lg text-indigo-200/80 mb-2">Select how you want to participate in the marketplace</p>
          <p className="text-sm text-indigo-300/60">Connected: {account?.slice(0, 6)}...{account?.slice(-4)}</p>
        </div>

        {/* Role Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          {/* Producer Card */}
          <div className="glass-effect rounded-3xl p-8 border border-indigo-500/20 hover:border-indigo-500/40 transition-all duration-300 product-card">
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg">
                <Package className="w-10 h-10 text-white" />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-indigo-100 text-center mb-4">Producer</h2>
            <p className="text-indigo-200/70 text-center mb-6 leading-relaxed">
              Add products to the marketplace, manage inventory, update quantities, and receive payments directly to your wallet
            </p>
            <ul className="space-y-3 mb-8">
              <li className="flex items-center text-indigo-200/80 text-sm">
                <span className="w-2 h-2 bg-indigo-400 rounded-full mr-3"></span>
                Add new products
              </li>
              <li className="flex items-center text-indigo-200/80 text-sm">
                <span className="w-2 h-2 bg-indigo-400 rounded-full mr-3"></span>
                Update product quantities
              </li>
              <li className="flex items-center text-indigo-200/80 text-sm">
                <span className="w-2 h-2 bg-indigo-400 rounded-full mr-3"></span>
                Deactivate products
              </li>
              <li className="flex items-center text-indigo-200/80 text-sm">
                <span className="w-2 h-2 bg-indigo-400 rounded-full mr-3"></span>
                Receive ETH payments
              </li>
            </ul>
            <Button
              data-testid="role-producer-btn"
              onClick={() => handleRoleSelect('producer')}
              className="w-full bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-semibold py-6 rounded-xl btn-primary border-0"
            >
              Continue as Producer
            </Button>
          </div>

          {/* Buyer Card */}
          <div className="glass-effect rounded-3xl p-8 border border-violet-500/20 hover:border-violet-500/40 transition-all duration-300 product-card">
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 bg-gradient-to-br from-violet-500 to-violet-600 rounded-2xl flex items-center justify-center shadow-lg">
                <ShoppingCart className="w-10 h-10 text-white" />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-violet-100 text-center mb-4">Buyer</h2>
            <p className="text-violet-200/70 text-center mb-6 leading-relaxed">
              Browse available products, filter by location, and purchase items securely using your MetaMask wallet
            </p>
            <ul className="space-y-3 mb-8">
              <li className="flex items-center text-violet-200/80 text-sm">
                <span className="w-2 h-2 bg-violet-400 rounded-full mr-3"></span>
                Browse all products
              </li>
              <li className="flex items-center text-violet-200/80 text-sm">
                <span className="w-2 h-2 bg-violet-400 rounded-full mr-3"></span>
                Filter by location
              </li>
              <li className="flex items-center text-violet-200/80 text-sm">
                <span className="w-2 h-2 bg-violet-400 rounded-full mr-3"></span>
                View product details
              </li>
              <li className="flex items-center text-violet-200/80 text-sm">
                <span className="w-2 h-2 bg-violet-400 rounded-full mr-3"></span>
                Secure ETH payments
              </li>
            </ul>
            <Button
              data-testid="role-buyer-btn"
              onClick={() => handleRoleSelect('buyer')}
              className="w-full bg-gradient-to-r from-violet-600 to-violet-700 hover:from-violet-500 hover:to-violet-600 text-white font-semibold py-6 rounded-xl btn-primary border-0"
            >
              Continue as Buyer
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoleSelection;
