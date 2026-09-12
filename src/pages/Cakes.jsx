import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { getProducts } from '../services/db';
import { useCart } from '../context/CartContext';
import { ShoppingBag, Star, X } from 'lucide-react';
import toast from 'react-hot-toast';
import SEO from '../components/SEO';

const Cakes = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const searchQuery = searchParams.get('q') || '';
  const [cakes, setCakes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { addToCart } = useCart();
  const [activeFilter, setActiveFilter] = useState('All');
  const [priceRange, setPriceRange] = useState(5000);

  const filters = ['All', 'Birthdays', 'Weddings', 'Engagement parties', 'Anniversaries', 'Baby showers', 'Job promotions', 'Passing an exam', 'Completing a major project', 'Opening a new business', 'Buying a new home'];

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [productOptions, setProductOptions] = useState({});

  useEffect(() => {
    setIsLoading(true);
    getProducts().then(products => {
      const activeProducts = products.filter(p => p.isActive !== false);
      setCakes(activeProducts.map(p => ({
        ...p,
        tags: p.tags && p.tags.length > 0 && p.tags[0] ? p.tags : (p.occasion && p.occasion !== 'General / Any' ? [p.occasion] : [])
      })));
      setIsLoading(false);
    }).catch(() => setIsLoading(false));
  }, []);

  const handleAddToCartClick = (product) => {
    const hasOptions = product.options && Object.values(product.options).some(v => v);
    
    if (hasOptions) {
      setSelectedProduct(product);
      setProductOptions({
        size: product.options.sizes ? 'Regular' : null,
        temp: product.options.temps ? 'Hot' : null,
        box: product.options.boxes ? 'Single' : null,
        sliced: product.options.sliced ? 'No' : null,
        wrapping: product.options.wrapping ? 'No' : null,
        messageCard: product.options.messageCard ? '' : null,
      });
    } else {
      addToCart({
        ...product,
        id: `${product.id}-1`,
        price: typeof product.price === 'string' ? parseFloat(product.price.replace(/,/g, '')) : product.price,
        messageOnCake: '',
        flavor: product.category === 'Cakes' ? 'Default' : undefined,
        shape: product.category === 'Cakes' ? 'Round' : undefined
      });
      toast.success('Added to cart!');
    }
  };

  const confirmAddToCart = () => {
    const optionsString = JSON.stringify(productOptions);
    const hash = btoa(optionsString).replace(/=/g, '').substring(0, 10);
    
    addToCart({
      ...selectedProduct,
      id: `${selectedProduct.id}-${hash}`,
      price: typeof selectedProduct.price === 'string' ? parseFloat(selectedProduct.price.replace(/,/g, '')) : selectedProduct.price,
      selectedOptions: productOptions
    });
    toast.success('Added to cart!');
    setSelectedProduct(null);
  };

  const filteredCakes = cakes.filter(cake => {
    const matchesFilter = activeFilter === 'All' || (cake.tags && cake.tags.includes(activeFilter));
    const cakePrice = parseFloat(String(cake.price).replace(/,/g, '')) || 0;
    const matchesPrice = cakePrice <= priceRange;
    const matchesSearch = !searchQuery || 
      cake.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      (cake.description && cake.description.toLowerCase().includes(searchQuery.toLowerCase()));
      
    return matchesFilter && matchesPrice && matchesSearch;
  });

  return (
    <div className="pt-24 pb-16 min-h-screen bg-[#FDFBF7] dark:bg-[#12041C]">
      <SEO 
        title="Premium Cakes in Nepal" 
        description="Browse our collection of fresh, premium cakes for birthdays, weddings, and special occasions. Order the best cake in Nepal online." 
        keywords="premium cakes, best cake in Nepal, anniversary cake, birthday cake Kathmandu, wedding cakes Nepal, custom cakes"
      />
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h1 className="font-headline-xl text-3xl md:text-5xl text-[#0D47A1] font-bold mb-4">
            {searchQuery ? `Search Results for "${searchQuery}"` : "Our Delicious Cakes"}
          </h1>
          <p className="text-[#6B1FA6] max-w-2xl mx-auto">Explore our wide variety of premium cakes perfect for any celebration.</p>
        </div>

        <div className="flex flex-col items-center gap-6 bg-white dark:bg-[#1D0A2D] p-6 rounded-2xl shadow-sm border border-[#0D47A1]/10 mb-12">
          {/* Filters */}
          <div className="flex flex-wrap justify-center gap-2">
            {filters.map(filter => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`px-6 py-2 rounded-full text-sm font-bold transition-all ${activeFilter === filter ? 'bg-[#0D47A1] text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-[#F5C242] hover:text-[#0D47A1] dark:bg-[#201026] dark:text-gray-300 dark:hover:bg-[#4A1646]'}`}
              >
                {filter}
              </button>
            ))}
          </div>
          
          {/* Price Range Slider */}
          <div className="w-full max-w-md">
            <div className="flex justify-between text-sm font-medium text-[#6B1FA6] dark:text-gray-300 mb-2">
              <span>Price Range</span>
              <span>Up to Rs. {priceRange}</span>
            </div>
            <input 
              type="range" 
              min="500" 
              max="5000" 
              step="100"
              value={priceRange}
              onChange={(e) => setPriceRange(Number(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#F5C242] dark:bg-gray-700"
            />
          </div>
        </div>
        
        {/* Cakes Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {filteredCakes.map((cake) => (
            <div key={cake.id} className="group flex flex-col bg-white dark:bg-[#1D0A2D] rounded-2xl p-4 shadow-sm hover:shadow-xl transition-all border border-gray-100 dark:border-[#201026] h-full relative overflow-hidden">
              <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
                {cake.isBestSeller && (
                  <span className="bg-[#F5C242] text-[#0D47A1] text-xs font-black px-3 py-1.5 rounded-full shadow-sm uppercase tracking-wider">
                    Best Seller
                  </span>
                )}
                {cake.tags && cake.tags[0] && !cake.isBestSeller && (
                  <span className="bg-[#6B1FA6]/10 text-[#6B1FA6] dark:bg-[#4A1646] dark:text-[#F9A8D4] text-xs font-bold px-3 py-1.5 rounded-full backdrop-blur-md">
                    {cake.tags[0]}
                  </span>
                )}
              </div>
              <Link to={`/cake/${cake.id}`} className="block relative aspect-square overflow-hidden rounded-xl mb-4">
                <img 
                  src={cake.image || 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800&q=80'} 
                  alt={cake.name} 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
              </Link>
              <Link to={`/cake/${cake.id}`} className="block">
                <h3 className="font-headline text-lg font-bold text-[#0D47A1] dark:text-white mb-2 leading-tight group-hover:text-[#6B1FA6] transition-colors">{cake.name}</h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm mb-4 line-clamp-2">{cake.description}</p>
              </Link>
              <div className="flex items-center justify-between mb-4 mt-auto">
                <span className="font-bold text-lg text-[#6B1FA6] whitespace-nowrap">Rs. {cake.price}</span>
                <div className="flex items-center gap-1 text-[#F5C242] text-sm">
                  <Star size={14} fill="currentColor" />
                  <span className="text-[#0D47A1] font-medium">{cake.rating || '4.8'}</span>
                </div>
              </div>
              <button 
                onClick={() => handleAddToCartClick(cake)}
                className="w-full py-3 rounded-xl bg-[#0D47A1] text-white font-bold text-sm hover:bg-[#6B1FA6] transition-all shadow-sm flex items-center justify-center gap-2 active:scale-95"
              >
                <ShoppingBag size={16} />
                <span>Add to Cart</span>
              </button>
            </div>
          ))}
          {filteredCakes.length === 0 && !isLoading && (
            <div className="col-span-full text-center py-12">
              <p className="text-[#6B1FA6] text-xl font-medium">No cakes found matching your criteria.</p>
              <button 
                onClick={() => { setActiveFilter('All'); setPriceRange(5000); }}
                className="mt-4 px-6 py-2 bg-[#F5C242] text-[#0D47A1] font-bold rounded-full hover:bg-[#0D47A1] hover:text-white transition-colors"
              >
                Clear Filters
              </button>
            </div>
          )}
          {isLoading && (
            <div className="col-span-full text-center py-12">
              <p className="text-[#0D47A1] text-xl font-medium animate-pulse">Loading delicious cakes...</p>
            </div>
          )}
        </div>
      </section>

      {/* Product Options Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#1D0A2D] rounded-2xl w-full max-w-md shadow-2xl overflow-hidden relative">
            <button 
              onClick={() => setSelectedProduct(null)}
              className="absolute right-4 top-4 text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white bg-gray-100 dark:bg-[#201026] p-2 rounded-full transition-colors z-10"
            >
              <X size={20} />
            </button>
            
            <div className="p-6">
              <div className="flex items-center gap-4 mb-6">
                <img src={selectedProduct.image} alt="" className="w-20 h-20 rounded-xl object-cover shadow-sm" />
                <div>
                  <h3 className="font-bold text-xl text-[#0D47A1] dark:text-white">{selectedProduct.name}</h3>
                  <p className="text-[#6B1FA6] font-semibold">Rs. {selectedProduct.price}</p>
                </div>
              </div>

              <div className="space-y-4">
                {selectedProduct.options.sizes && (
                  <div>
                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Size</label>
                    <select 
                      value={productOptions.size || 'Regular'} 
                      onChange={e => setProductOptions({...productOptions, size: e.target.value})}
                      className="w-full p-3 rounded-xl bg-gray-50 dark:bg-[#201026] border border-gray-200 dark:border-white/10 outline-none focus:border-[#0D47A1]"
                    >
                      <option value="Small">Small</option>
                      <option value="Regular">Regular</option>
                      <option value="Large">Large</option>
                    </select>
                  </div>
                )}
                
                {selectedProduct.options.temps && (
                  <div>
                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Temperature</label>
                    <select 
                      value={productOptions.temp || 'Hot'} 
                      onChange={e => setProductOptions({...productOptions, temp: e.target.value})}
                      className="w-full p-3 rounded-xl bg-gray-50 dark:bg-[#201026] border border-gray-200 dark:border-white/10 outline-none focus:border-[#0D47A1]"
                    >
                      <option value="Hot">Hot</option>
                      <option value="Iced">Iced</option>
                    </select>
                  </div>
                )}

                {selectedProduct.options.boxes && (
                  <div>
                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Quantity</label>
                    <select 
                      value={productOptions.box || 'Single'} 
                      onChange={e => setProductOptions({...productOptions, box: e.target.value})}
                      className="w-full p-3 rounded-xl bg-gray-50 dark:bg-[#201026] border border-gray-200 dark:border-white/10 outline-none focus:border-[#0D47A1]"
                    >
                      <option value="Single">Single Piece</option>
                      <option value="Box of 6">Box of 6</option>
                      <option value="Box of 12">Box of 12</option>
                    </select>
                  </div>
                )}

                {selectedProduct.options.sliced && (
                  <div>
                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Sliced?</label>
                    <select 
                      value={productOptions.sliced || 'No'} 
                      onChange={e => setProductOptions({...productOptions, sliced: e.target.value})}
                      className="w-full p-3 rounded-xl bg-gray-50 dark:bg-[#201026] border border-gray-200 dark:border-white/10 outline-none focus:border-[#0D47A1]"
                    >
                      <option value="No">Whole Loaf</option>
                      <option value="Yes">Sliced</option>
                    </select>
                  </div>
                )}

                {selectedProduct.options.wrapping && (
                  <div>
                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Gift Wrapping?</label>
                    <select 
                      value={productOptions.wrapping || 'No'} 
                      onChange={e => setProductOptions({...productOptions, wrapping: e.target.value})}
                      className="w-full p-3 rounded-xl bg-gray-50 dark:bg-[#201026] border border-gray-200 dark:border-white/10 outline-none focus:border-[#0D47A1]"
                    >
                      <option value="No">No Wrapping</option>
                      <option value="Yes">Yes, wrap it beautifully (+ Rs. 50)</option>
                    </select>
                  </div>
                )}
                
                {selectedProduct.options.messageCard && (
                  <div>
                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Message Card (Optional)</label>
                    <input 
                      type="text" 
                      placeholder="E.g., Happy Anniversary!"
                      value={productOptions.messageCard || ''} 
                      onChange={e => setProductOptions({...productOptions, messageCard: e.target.value})}
                      className="w-full p-3 rounded-xl bg-gray-50 dark:bg-[#201026] border border-gray-200 dark:border-white/10 outline-none focus:border-[#0D47A1]"
                    />
                  </div>
                )}
              </div>

              <div className="mt-8">
                <button 
                  onClick={confirmAddToCart}
                  className="w-full py-4 rounded-xl bg-[#0D47A1] text-white font-bold hover:bg-[#6B1FA6] transition-all shadow-md flex items-center justify-center gap-2 active:scale-95"
                >
                  <ShoppingBag size={18} />
                  <span>Confirm & Add to Cart</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cakes;
