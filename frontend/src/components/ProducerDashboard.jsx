import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { Package, Plus, Edit, XCircle, LogOut, Loader2 } from 'lucide-react';
import { ethers } from 'ethers';

const ProducerDashboard = ({ account, contract, user }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    quantity: '',
    location: '',
    ipfsCid: '',
  });

  useEffect(() => {
    loadProducts();
  }, [contract]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const allProducts = await contract.getAllProducts();
      const myProducts = allProducts.filter(
        (p) => p.producer.toLowerCase() === account.toLowerCase()
      );
      setProducts(myProducts);
    } catch (error) {
      console.error('Error loading products:', error);
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.price || !formData.quantity || !formData.location) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      const priceInWei = ethers.parseEther(formData.price);
      const tx = await contract.addProduct(
        formData.name,
        formData.description,
        priceInWei,
        parseInt(formData.quantity),
        formData.location,
        formData.ipfsCid || ''
      );

      toast.info('Adding product...');
      await tx.wait();
      toast.success('Product added successfully!');

      setDialogOpen(false);
      resetForm();
      loadProducts();
    } catch (error) {
      console.error('Error adding product:', error);
      if (error.code === 'ACTION_REJECTED') {
        toast.error('Transaction rejected');
      } else {
        toast.error(error.reason || 'Failed to add product');
      }
    }
  };

  const handleUpdateQuantity = async (productId, currentQuantity) => {
    const newQuantity = prompt(`Update quantity for product #${productId}\nCurrent: ${currentQuantity}`, currentQuantity);
    if (!newQuantity || isNaN(newQuantity)) return;

    try {
      const tx = await contract.updateProductQuantity(productId, parseInt(newQuantity));
      toast.info('Updating quantity...');
      await tx.wait();
      toast.success('Quantity updated!');
      loadProducts();
    } catch (error) {
      console.error('Error updating quantity:', error);
      if (error.code === 'ACTION_REJECTED') {
        toast.error('Transaction rejected');
      } else {
        toast.error(error.reason || 'Failed to update quantity');
      }
    }
  };

  const handleDeactivate = async (productId) => {
    if (!window.confirm('Are you sure you want to deactivate this product?')) return;

    try {
      const tx = await contract.deactivateProduct(productId);
      toast.info('Deactivating product...');
      await tx.wait();
      toast.success('Product deactivated!');
      loadProducts();
    } catch (error) {
      console.error('Error deactivating product:', error);
      if (error.code === 'ACTION_REJECTED') {
        toast.error('Transaction rejected');
      } else {
        toast.error(error.reason || 'Failed to deactivate product');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      quantity: '',
      location: '',
      ipfsCid: '',
    });
  };

  const handleDisconnect = () => {
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950 p-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <div className="glass-effect rounded-2xl p-6 border border-indigo-500/20">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold text-indigo-100 mb-1">Producer Dashboard</h1>
              <p className="text-indigo-300/70 text-sm">Welcome, {user.displayName}</p>
              <p className="text-indigo-400/50 text-xs">{account?.slice(0, 10)}...{account?.slice(-8)}</p>
            </div>
            <div className="flex gap-3">
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button
                    data-testid="add-product-btn"
                    className="bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-xl btn-primary border-0"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Add Product
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-slate-900 border-indigo-500/30 text-indigo-100 max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle className="text-2xl text-indigo-100">Add New Product</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleAddProduct} className="space-y-4 mt-4">
                    <div className="space-y-2">
                      <Label htmlFor="name" className="text-indigo-200">Product Name *</Label>
                      <Input
                        id="name"
                        data-testid="product-name-input"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="bg-slate-800/50 border-indigo-500/30 text-indigo-100 rounded-lg"
                        placeholder="e.g., Fresh Apples"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="description" className="text-indigo-200">Description</Label>
                      <Textarea
                        id="description"
                        data-testid="product-description-input"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        className="bg-slate-800/50 border-indigo-500/30 text-indigo-100 rounded-lg min-h-[80px]"
                        placeholder="Product description..."
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="price" className="text-indigo-200">Price (ETH) *</Label>
                        <Input
                          id="price"
                          data-testid="product-price-input"
                          type="number"
                          step="0.001"
                          value={formData.price}
                          onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                          className="bg-slate-800/50 border-indigo-500/30 text-indigo-100 rounded-lg"
                          placeholder="0.01"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="quantity" className="text-indigo-200">Quantity *</Label>
                        <Input
                          id="quantity"
                          data-testid="product-quantity-input"
                          type="number"
                          value={formData.quantity}
                          onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                          className="bg-slate-800/50 border-indigo-500/30 text-indigo-100 rounded-lg"
                          placeholder="100"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="location" className="text-indigo-200">Location *</Label>
                      <Input
                        id="location"
                        data-testid="product-location-input"
                        value={formData.location}
                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                        className="bg-slate-800/50 border-indigo-500/30 text-indigo-100 rounded-lg"
                        placeholder="e.g., New York"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="ipfsCid" className="text-indigo-200">IPFS CID (optional)</Label>
                      <Input
                        id="ipfsCid"
                        data-testid="product-ipfs-input"
                        value={formData.ipfsCid}
                        onChange={(e) => setFormData({ ...formData, ipfsCid: e.target.value })}
                        className="bg-slate-800/50 border-indigo-500/30 text-indigo-100 rounded-lg"
                        placeholder="QmExample123..."
                      />
                    </div>
                    <Button
                      data-testid="product-submit-btn"
                      type="submit"
                      className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-lg btn-primary border-0"
                    >
                      Add Product
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
              <Button
                data-testid="disconnect-btn"
                variant="outline"
                onClick={handleDisconnect}
                className="border-indigo-500/30 text-indigo-200 hover:bg-indigo-900/30 rounded-xl"
              >
                <LogOut className="mr-2 h-4 w-4" />
                Disconnect
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <div className="max-w-7xl mx-auto">
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="h-10 w-10 text-indigo-400 animate-spin" />
          </div>
        ) : products.length === 0 ? (
          <div className="glass-effect rounded-2xl p-12 border border-indigo-500/20 text-center">
            <Package className="h-16 w-16 text-indigo-400/50 mx-auto mb-4" />
            <h3 className="text-xl text-indigo-200 mb-2">No Products Yet</h3>
            <p className="text-indigo-300/60 mb-6">Start by adding your first product to the marketplace</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
              <div
                key={Number(product.id)}
                data-testid={`product-card-${Number(product.id)}`}
                className="glass-effect rounded-2xl p-6 border border-indigo-500/20 product-card"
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
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-xl font-semibold text-indigo-100">{product.name}</h3>
                  {!product.isActive && (
                    <span className="text-xs bg-red-500/20 text-red-300 px-2 py-1 rounded-full">Inactive</span>
                  )}
                </div>
                {product.description && (
                  <p className="text-sm text-indigo-300/70 mb-4 line-clamp-2">{product.description}</p>
                )}
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-indigo-300/60">Price:</span>
                    <span className="text-indigo-200 font-semibold">{ethers.formatEther(product.priceInWei)} ETH</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-indigo-300/60">Quantity:</span>
                    <span className="text-indigo-200">{Number(product.quantity)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-indigo-300/60">Location:</span>
                    <span className="text-indigo-200">{product.location}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    data-testid={`update-qty-btn-${Number(product.id)}`}
                    size="sm"
                    onClick={() => handleUpdateQuantity(Number(product.id), Number(product.quantity))}
                    disabled={!product.isActive}
                    className="flex-1 bg-indigo-600/50 hover:bg-indigo-600 text-white border-0 rounded-lg"
                  >
                    <Edit className="mr-1 h-3 w-3" />
                    Update Qty
                  </Button>
                  <Button
                    data-testid={`deactivate-btn-${Number(product.id)}`}
                    size="sm"
                    onClick={() => handleDeactivate(Number(product.id))}
                    disabled={!product.isActive}
                    className="flex-1 bg-red-600/50 hover:bg-red-600 text-white border-0 rounded-lg"
                  >
                    <XCircle className="mr-1 h-3 w-3" />
                    Deactivate
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProducerDashboard;
