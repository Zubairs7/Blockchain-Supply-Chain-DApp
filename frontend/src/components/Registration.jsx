import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

const Registration = ({ account, contract, onRegistration }) => {
  const { role } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    displayName: '',
    location: '',
  });

  const roleNumber = role === 'producer' ? 1 : 2;
  const roleName = role === 'producer' ? 'Producer' : 'Buyer';

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.displayName || !formData.location) {
      toast.error('Please fill in all fields');
      return;
    }

    setLoading(true);

    try {
      const tx = await contract.registerUser(
        roleNumber,
        formData.displayName,
        formData.location
      );

      toast.info('Transaction submitted. Waiting for confirmation...');
      await tx.wait();

      toast.success('Registration successful!');

      // Fetch updated user data
      const userData = await contract.getUser(account);
      onRegistration({
        address: userData.userAddress,
        role: Number(userData.role),
        displayName: userData.displayName,
        location: userData.location,
        isRegistered: userData.isRegistered,
      });

      // Navigate to appropriate dashboard
      navigate(role === 'producer' ? '/producer' : '/buyer');
    } catch (error) {
      console.error('Registration error:', error);
      if (error.code === 'ACTION_REJECTED') {
        toast.error('Transaction rejected by user');
      } else {
        toast.error(error.reason || 'Registration failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 left-1/3 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/3 right-1/3 w-96 h-96 bg-violet-600/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>

      <div className="relative z-10 max-w-xl w-full">
        <div className="glass-effect rounded-3xl p-10 shadow-2xl border border-indigo-500/20">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold mb-3 bg-gradient-to-r from-indigo-200 to-violet-200 bg-clip-text text-transparent">
              Register as {roleName}
            </h1>
            <p className="text-indigo-200/70">Complete your profile to get started</p>
            <p className="text-xs text-indigo-300/50 mt-2">Wallet: {account?.slice(0, 8)}...{account?.slice(-6)}</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="displayName" className="text-indigo-200 text-sm font-medium">
                Display Name
              </Label>
              <Input
                id="displayName"
                data-testid="registration-display-name"
                type="text"
                placeholder="Enter your display name"
                value={formData.displayName}
                onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                className="bg-slate-900/50 border-indigo-500/30 text-indigo-100 placeholder:text-indigo-400/40 focus:border-indigo-500 focus:ring-indigo-500/30 rounded-xl h-12 input-glow"
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="location" className="text-indigo-200 text-sm font-medium">
                Location
              </Label>
              <Input
                id="location"
                data-testid="registration-location"
                type="text"
                placeholder="Enter your location (e.g., New York, Tokyo)"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="bg-slate-900/50 border-indigo-500/30 text-indigo-100 placeholder:text-indigo-400/40 focus:border-indigo-500 focus:ring-indigo-500/30 rounded-xl h-12 input-glow"
                disabled={loading}
              />
            </div>

            <Button
              data-testid="registration-submit-btn"
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold py-6 rounded-xl btn-primary border-0 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Processing...
                </>
              ) : (
                `Register as ${roleName}`
              )}
            </Button>

            <Button
              data-testid="registration-back-btn"
              type="button"
              variant="outline"
              onClick={() => navigate('/role-selection')}
              disabled={loading}
              className="w-full bg-transparent border-indigo-500/30 text-indigo-200 hover:bg-indigo-900/30 hover:text-indigo-100 py-3 rounded-xl"
            >
              Back to Role Selection
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Registration;
