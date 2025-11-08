import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { ShoppingCart, Filter, LogOut, Loader2, MapPin } from 'lucide-react';
import { ethers } from 'ethers';

const BuyerDashboard = ({ account, contract, user }) => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [locations, setLocations] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState('all');
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [purchaseQuantity, setPurchaseQuantity] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    loadProducts();
  }, [contract]);

  useEffect(() => {
    filterProducts();
  }, [selectedLocation, products]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const allProducts = await contract.getAllProducts();
      const activeProducts = allProducts.filter((p) => p.isActive && Number(p.quantity) > 0);
      setProducts(activeProducts);

      // Extract unique locations
      const uniqueLocations = [...new Set(activeProducts.map((p) => p.location))];
      setLocations(uniqueLocations);
    } catch (error) {
      console.error('Error loading products:', error);
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const filterProducts = () => {
    if (selectedLocation === 'all') {
      setFilteredProducts(products);
    } else {
      setFilteredProducts(products.filter((p) => p.location === selectedLocation));
    }
  };

  const handleBuyClick = (product) => {
    setSelectedProduct(product);
    setPurchaseQuantity(1);
    setDialogOpen(true);
  };

  const handlePurchase = async () => {
    if (!selectedProduct) return;

    if (purchaseQuantity < 1 || purchaseQuantity > Number(selectedProduct.quantity)) {
      toast.error(`Quantity must be between 1 and ${Number(selectedProduct.quantity)}`);
      return;
    }

    try {
      const totalPrice = selectedProduct.priceInWei * BigInt(purchaseQuantity);

      const tx = await contract.buyProduct(Number(selectedProduct.id), purchaseQuantity, {
        value: totalPrice,
      });

      toast.info('Processing purchase...');
      await tx.wait();
      toast.success('Purchase successful!');

      setDialogOpen(false);
      setSelectedProduct(null);
      setPurchaseQuantity(1);
      loadProducts();
    } catch (error) {
      console.error('Error purchasing product:', error);
      if (error.code === 'ACTION_REJECTED') {
        toast.error('Transaction rejected');
      } else if (error.message.includes('insufficient funds')) {
        toast.error('Insufficient funds in your wallet');
      } else {
        toast.error(error.reason || 'Purchase failed');
      }
    }
  };

  const handleDisconnect = () => {
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950 p-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <div className="glass-effect rounded-2xl p-6 border border-violet-500/20">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold text-violet-100 mb-1">Buyer Dashboard</h1>
              <p className="text-violet-300/70 text-sm">Welcome, {user.displayName}</p>
              <p className="text-violet-400/50 text-xs">{account?.slice(0, 10)}...{account?.slice(-8)}</p>
            </div>
            <Button
              data-testid="disconnect-btn"
              variant="outline"
              onClick={handleDisconnect}
              className="border-violet-500/30 text-violet-200 hover:bg-violet-900/30 rounded-xl"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Disconnect
            </Button>
          </div>
        </div>
      </div>

      {/* Filter Section */}
      <div className="max-w-7xl mx-auto mb-6">
        <div className="glass-effect rounded-2xl p-6 border border-violet-500/20">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="flex items-center gap-2">
              <Filter className="h-5 w-5 text-violet-300" />
              <Label className="text-violet-200 font-medium">Filter by Location:</Label>
            </div>
            <Select value={selectedLocation} onValueChange={setSelectedLocation}>
              <SelectTrigger
                data-testid="location-filter"
                className="w-full sm:w-64 bg-slate-900/50 border-violet-500/30 text-violet-100 rounded-xl"
              >
                <SelectValue placeholder="Select location" />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-violet-500/30 text-violet-100">
                <SelectItem value="all">All Locations</SelectItem>
                {locations.map((location) => (
                  <SelectItem key={location} value={location}>
                    {location}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <span className="text-sm text-violet-300/60">
              Showing {filteredProducts.length} of {products.length} products
            </span>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <div className="max-w-7xl mx-auto">
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="h-10 w-10 text-violet-400 animate-spin" />
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="glass-effect rounded-2xl p-12 border border-violet-500/20 text-center">
            <ShoppingCart className="h-16 w-16 text-violet-400/50 mx-auto mb-4" />
            <h3 className="text-xl text-violet-200 mb-2">No Products Available</h3>
            <p className="text-violet-300/60">There are no active products matching your filter</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => (
              <div
                key={Number(product.id)}
                data-testid={`product-card-${Number(product.id)}`}
                className="glass-effect rounded-2xl p-6 border border-violet-500/20 product-card"
              >
                {product.ipfsCid && (
                  <div className="w-full h-48 bg-slate-800/50 rounded-xl mb-4 overflow-hidden">
                    <img
                      src={`https://ipfs.io/ipfs/${product.ipfsCid}`}
                      alt={product.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  </div>
                )}
                <h3 className="text-xl font-semibold text-violet-100 mb-3">{product.name}</h3>
                {product.description && (
                  <p className="text-sm text-violet-300/70 mb-4 line-clamp-2">{product.description}</p>
                )}
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-violet-300/60">Price:</span>
                    <span className="text-violet-200 font-semibold text-lg">
                      {ethers.formatEther(product.priceInWei)} ETH
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-violet-300/60">Available:</span>
                    <span className="text-violet-200">{Number(product.quantity)} units</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="h-4 w-4 text-violet-400" />
                    <span className="text-violet-200">{product.location}</span>
                  </div>
                </div>
                <Button
                  data-testid={`buy-btn-${Number(product.id)}`}
                  onClick={() => handleBuyClick(product)}
                  className="w-full bg-gradient-to-r from-violet-600 to-violet-700 hover:from-violet-500 hover:to-violet-600 text-white rounded-xl btn-primary border-0"
                >
                  <ShoppingCart className="mr-2 h-4 w-4" />
                  Buy Now
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Purchase Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-slate-900 border-violet-500/30 text-violet-100">
          <DialogHeader>
            <DialogTitle className="text-2xl text-violet-100">Purchase Product</DialogTitle>
          </DialogHeader>
          {selectedProduct && (
            <div className="space-y-6 mt-4">
              <div className="bg-violet-900/20 rounded-xl p-4 border border-violet-500/20">
                <h3 className="text-lg font-semibold text-violet-100 mb-2">{selectedProduct.name}</h3>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-violet-300/60">Price per unit:</span>
                    <span className="text-violet-200 font-semibold">
                      {ethers.formatEther(selectedProduct.priceInWei)} ETH
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-violet-300/60">Available:</span>
                    <span className="text-violet-200">{Number(selectedProduct.quantity)} units</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-violet-300/60">Location:</span>
                    <span className="text-violet-200">{selectedProduct.location}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="quantity" className="text-violet-200">Quantity</Label>
                <Input
                  id="quantity"
                  data-testid="purchase-quantity-input"
                  type="number"
                  min="1"
                  max={Number(selectedProduct.quantity)}
                  value={purchaseQuantity}
                  onChange={(e) => setPurchaseQuantity(parseInt(e.target.value) || 1)}
                  className="bg-slate-800/50 border-violet-500/30 text-violet-100 rounded-lg"
                />
              </div>

              <div className="bg-violet-900/30 rounded-xl p-4 border border-violet-500/30">
                <div className="flex justify-between items-center">
                  <span className="text-violet-200 font-semibold">Total Price:</span>
                  <span className="text-2xl font-bold text-violet-100">
                    {ethers.formatEther(selectedProduct.priceInWei * BigInt(purchaseQuantity))} ETH
                  </span>
                </div>
              </div>

              <Button
                data-testid="confirm-purchase-btn"
                onClick={handlePurchase}
                className="w-full bg-gradient-to-r from-violet-600 to-violet-700 hover:from-violet-500 hover:to-violet-600 text-white py-6 rounded-xl btn-primary border-0"
              >
                Confirm Purchase
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BuyerDashboard;
