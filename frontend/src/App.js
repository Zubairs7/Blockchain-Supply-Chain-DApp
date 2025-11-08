import { useState, useEffect } from 'react';
import '@/App.css';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from '@/components/ui/sonner';
import ConnectWallet from './components/ConnectWallet';
import RoleSelection from './components/RoleSelection';
import Registration from './components/Registration';
import ProducerDashboard from './components/ProducerDashboard';
import BuyerDashboard from './components/BuyerDashboard';
import { ethers } from 'ethers';
import contractInfo from './contractInfo.json';

function App() {
  const [account, setAccount] = useState(null);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [contract, setContract] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (window.ethereum) {
      const initProvider = async () => {
        try {
          const web3Provider = new ethers.BrowserProvider(window.ethereum);
          setProvider(web3Provider);
          
          // Check if already connected
          const accounts = await window.ethereum.request({ method: 'eth_accounts' });
          if (accounts.length > 0) {
            await handleAccountsChanged(accounts, web3Provider);
          }
          setLoading(false);
        } catch (error) {
          console.error('Error initializing provider:', error);
          setLoading(false);
        }
      };
      initProvider();

      // Listen for account changes
      window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length === 0) {
          // User disconnected wallet
          setAccount(null);
          setUser(null);
          setSigner(null);
          setContract(null);
        } else {
          window.location.reload();
        }
      });

      window.ethereum.on('chainChanged', () => {
        window.location.reload();
      });
    } else {
      setLoading(false);
    }
  }, []);

  const handleAccountsChanged = async (accounts, web3Provider) => {
    const currentProvider = web3Provider || provider;
    if (!currentProvider) return;

    const userSigner = await currentProvider.getSigner();
    const address = accounts[0];
    setAccount(address);
    setSigner(userSigner);

    // Initialize contract
    const marketplaceContract = new ethers.Contract(
      contractInfo.address,
      contractInfo.abi,
      userSigner
    );
    setContract(marketplaceContract);

    // Check if user is registered
    try {
      const userData = await marketplaceContract.getUser(address);
      if (userData.isRegistered) {
        setUser({
          address: userData.userAddress,
          role: Number(userData.role),
          displayName: userData.displayName,
          location: userData.location,
          isRegistered: userData.isRegistered,
        });
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  };

  const connectWallet = async () => {
    if (!window.ethereum) {
      alert('Please install MetaMask to use this dApp!');
      return;
    }

    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      await handleAccountsChanged(accounts);
    } catch (error) {
      console.error('Error connecting wallet:', error);
    }
  };

  const handleRegistration = (userData) => {
    setUser(userData);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950 flex items-center justify-center">
        <div className="text-indigo-200 text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="App">
      <Toaster position="top-right" richColors />
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={
              !account ? (
                <ConnectWallet onConnect={connectWallet} />
              ) : !user ? (
                <Navigate to="/role-selection" replace />
              ) : user.role === 1 ? (
                <Navigate to="/producer" replace />
              ) : (
                <Navigate to="/buyer" replace />
              )
            }
          />
          <Route
            path="/role-selection"
            element={
              account && !user ? (
                <RoleSelection account={account} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/register/:role"
            element={
              account && !user ? (
                <Registration
                  account={account}
                  contract={contract}
                  onRegistration={handleRegistration}
                />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/producer"
            element={
              account && user && user.role === 1 ? (
                <ProducerDashboard account={account} contract={contract} user={user} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/buyer"
            element={
              account && user && user.role === 2 ? (
                <BuyerDashboard account={account} contract={contract} user={user} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
