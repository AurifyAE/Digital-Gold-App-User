import { useState, useEffect } from 'react';
import { Search, ShoppingCart, Heart, Star, Filter, Grid, List, Loader2 } from 'lucide-react';
import { getProducts } from '../api/api';
import useMarketData from '../components/MarketData';
import DirhamIcon from '../assets/images/Dirham_Greeen.png'

export default function Shop() {
  const [viewMode, setViewMode] = useState('grid');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [favorites, setFavorites] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(['All']);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { marketData } = useMarketData();

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getProducts();

      if (!response.success && response.data) {
        setProducts(response.data.data);

        const uniqueCategories = ['All', ...new Set(response.data.data.map(p => p.category_id?.name).filter(Boolean))];
        setCategories(uniqueCategories);
      }
    } catch (err) {
      setError('Failed to load products. Please try again later.');
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = (id) => {
    setFavorites(prev =>
      prev.includes(id) ? prev.filter(fav => fav !== id) : [...prev, id]
    );
  };

  const calculatePurityPower = (purityInput) => {
    if (!purityInput || isNaN(purityInput)) return 1;
    return purityInput / Math.pow(10, purityInput.toString().length);
  };

  const calculatePrice = (product) => {
    if (!marketData?.bid) return null;
    
    const weight = parseFloat(product.gold_weight_grams) || 0;
    const purity = parseFloat(product.metal_purity) || 0;
    const bid = marketData.bid || 0;
    
    // Formula: bid / 31.103 * 3.674 * weight * purity
    const bidToPerGramUSD = (bid / 31.103);
    const perGramAED = bidToPerGramUSD * 3.674;
    const price = perGramAED * weight * calculatePurityPower(purity);
    return price.toFixed(2);
  };

  const filteredProducts = products.filter(product => {
    const categoryName = product.category_id?.name || '';
    const matchesCategory = selectedCategory === 'all' || categoryName === selectedCategory;
    const matchesSearch = product.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin text-indigo-600 mx-auto mb-3" />
          <p className="text-sm text-gray-600">Loading products...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="text-5xl mb-3">⚠️</div>
          <h3 className="text-lg font-semibold text-gray-700 mb-2">{error}</h3>
          <button
            onClick={fetchProducts}
            className="mt-3 px-5 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Search and Filters */}
        <div className="mb-6 space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition bg-white"
            />
          </div>

          <div className="flex flex-wrap gap-3 items-center justify-between">
            <div className="flex flex-wrap gap-2">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat === 'All' ? 'all' : cat)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition ${(selectedCategory === 'all' && cat === 'All') || selectedCategory === cat
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                    }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex gap-1 bg-white rounded-md p-1 shadow-sm border border-gray-200">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded transition ${viewMode === 'grid' ? 'bg-indigo-100 text-indigo-600' : 'text-gray-600 hover:bg-gray-50'}`}
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded transition ${viewMode === 'list' ? 'bg-indigo-100 text-indigo-600' : 'text-gray-600 hover:bg-gray-50'}`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Products Grid/List */}
        <div className={viewMode === 'grid'
          ? 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3'
          : 'space-y-3'
        }>
          {filteredProducts.map(product => (
            <div
              key={product._id}
              className={`bg-white rounded-lg shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden group border border-gray-100 ${viewMode === 'list' ? 'flex' : ''
                }`}
            >
              <div className={`relative ${viewMode === 'list' ? 'w-32 h-32' : 'h-40'} bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center overflow-hidden`}>
                <img
                  src={product.image}
                  alt={product.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"%3E%3Crect fill="%23e5e7eb" width="100" height="100"/%3E%3Ctext fill="%239ca3af" font-family="sans-serif" font-size="10" x="50%25" y="50%25" text-anchor="middle" dominant-baseline="middle"%3ENo Image%3C/text%3E%3C/svg%3E';
                  }}
                />
                <button
                  onClick={() => toggleFavorite(product._id)}
                  className="absolute top-2 right-2 p-1.5 bg-white/90 backdrop-blur-sm rounded-full shadow-sm hover:scale-110 transition"
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${favorites.includes(product._id) ? 'fill-red-500 text-red-500' : 'text-gray-400'}`}
                  />
                </button>
                {!product.is_active && (
                  <div className="absolute top-2 left-2 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                    Out of Stock
                  </div>
                )}
                <div className="absolute bottom-2 left-2 bg-amber-500/90 backdrop-blur-sm text-white text-[10px] font-semibold px-2 py-0.5 rounded-full">
                  {product.metal_purity}
                </div>
              </div>

              <div className={`p-3 ${viewMode === 'list' ? 'flex-1' : ''}`}>
                <div className="flex items-center gap-1 mb-1.5 flex-wrap">
                  <span className="text-[10px] bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded font-medium">
                    {product.material}
                  </span>
                  <span className="text-[10px] bg-purple-50 text-purple-700 px-1.5 py-0.5 rounded font-medium">
                    {product.metal_color}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0 flex items-center">
                    <img src={DirhamIcon} className='w-3 h-3 mr-1'/>
                    <p className="text-sm font-bold text-green-600">
                      {calculatePrice(product) ? `${calculatePrice(product)}` : 'N/A'}
                    </p>
                  </div>
                  <button
                    disabled={!product.is_active}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition hover:scale-105 whitespace-nowrap ${product.is_active
                        ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm'
                        : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                      }`}
                  >
                    Add
                  </button>
                </div>

                <h3 className="text-sm font-semibold text-gray-900 mb-0.5 line-clamp-1">{product.title}</h3>
                <p className="text-xs text-gray-500 mb-2 line-clamp-1">{product.description}</p>
                <p className="text-[10px] text-gray-600 mb-2">
                  <span className="font-medium">Weight:</span> {product.gold_weight_grams}g |
                  <span className="font-medium ml-1">Finish:</span> {product.finish}
                </p>
              </div>
            </div>
          ))}
        </div>

        {filteredProducts.length === 0 && !loading && (
          <div className="text-center py-12">
            <div className="text-5xl mb-3">🔍</div>
            <h3 className="text-lg font-semibold text-gray-700 mb-1">No products found</h3>
            <p className="text-sm text-gray-500">Try adjusting your search terms or filters</p>
          </div>
        )}
      </div>
    </div>
  );
}