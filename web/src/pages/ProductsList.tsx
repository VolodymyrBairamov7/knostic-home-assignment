import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getProducts } from "../api";
import Pagination from "../components/Pagination";
import { EmptyPlaceholder } from "../components/EmptyPlaceholder";
import { Loading } from "../components/Loading";
import { ErrorMessage } from "../components/ErrorMessage";
import { categories } from "../constants";
import { useDebounce } from "../hooks/useDebounce";

type Product = {
  id: number;
  name: string;
  category: string;
  price: number;
  quantity: number;
  store?: {
    id: number;
    name: string;
  };
};

export default function ProductList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pages, setPages] = useState<number>(0);

  // Filter states
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const debouncedSearchTerm = useDebounce(searchTerm);

  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');

  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const debouncedMinPrice = useDebounce(minPrice);

  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const debouncedMaxPrice = useDebounce(maxPrice);

  const page = parseInt(searchParams.get('page') || '1');

  // Update URL when filters change
  const updateFilters = useCallback((updates: Record<string, any>) => {
    const newParams = new URLSearchParams(searchParams);
    
    Object.entries(updates).forEach(([key, value]) => {
      if (value === '' || value === null || value === undefined) {
        newParams.delete(key);
      } else {
        newParams.set(key, String(value));
      }
    });

    // Reset to page 1 when filters change (except when only page changes)
    if (!('page' in updates)) {
      newParams.set('page', '1');
    }

    setSearchParams(newParams);
  }, [searchParams, setSearchParams]);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      const params = {
        page,
        search: String(debouncedSearchTerm),
        category: selectedCategory,
        minPrice: debouncedMinPrice ? Number(debouncedMinPrice) : undefined,
        maxPrice: debouncedMaxPrice ? Number(debouncedMaxPrice) : undefined,
      };
      
      const { data: result } = await getProducts(params);
      setProducts(result.data);
      setPages(result.meta.pages);
    } catch {
      setError("Failed to load products");
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearchTerm, selectedCategory, debouncedMinPrice, debouncedMaxPrice]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    updateFilters({ search: value });
  };

  const handleCategoryChange = (value: string) => {
    setSelectedCategory(value);
    updateFilters({ category: value });
  };

  const handlePriceChange = (type: 'min' | 'max', value: string) => {
    if (type === 'min') {
      setMinPrice(value);
      updateFilters({ minPrice: value });
    } else {
      setMaxPrice(value);
      updateFilters({ maxPrice: value });
    }
  };

  const handlePageChange = (newPage: number) => {
    updateFilters({ page: newPage });
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('');
    setMinPrice('');
    setMaxPrice('');
    setSearchParams({});
  };

  const hasActiveFilters = searchTerm || selectedCategory || minPrice || maxPrice;

  if (loading && products.length === 0) return <Loading />;
  if (error) return <ErrorMessage message={error} />;

  return (
    <div className="products-page">
      <h1>Products</h1>

      {/* Filters Section */}
      <div className="filters-section">
        <div className="filters-row">
          {/* Search */}
          <div className="filter-group">
            <label htmlFor="seacrh">Search</label>
            <input
              id="search"
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="search-input"
            />
          </div>

          {/* Category Filter */}
          <div className="filter-group">
            <label htmlFor="category">Category</label>
            <select
              id="category"
              value={selectedCategory}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="filter-select"
            >
              <option value="">All Categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          {/* Price Range */}
          <div className="filter-group price-range">
            <label>Price Range</label>
            <div className="price-inputs">
              <input
                type="number"
                placeholder="Min"
                value={minPrice}
                onChange={(e) => handlePriceChange('min', e.target.value)}
                className="price-input"
                min="0"
                step="0.01"
              />
              <span>-</span>
              <input
                type="number"
                placeholder="Max"
                value={maxPrice}
                onChange={(e) => handlePriceChange('max', e.target.value)}
                className="price-input"
                min="0"
                step="0.01"
              />
            </div>
          </div>
        </div>

        {/* Clear Filters */}
        {hasActiveFilters && (
          <button onClick={clearFilters} className="clear-filters-btn">
            Clear All Filters
          </button>
        )}
      </div>

      <div>
        {products?.length ? (
          <div className="products-grid">
            {products.map((product) => (
              <div key={product.id} className="product-card">
                <h3>{product.name}</h3>
                <p className="price">${product.price}</p>
                <p className="category">{product.category}</p>
                {product.store && (
                  <p className="store">Store: {product.store.name}</p>
                )}
                <Link to={`/products/${product.id}`} className="details-btn">
                  View Details
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <EmptyPlaceholder message="No products found matching your filters." />
        )}

        {pages > 1 && (
          <Pagination page={page} pages={pages} onChange={handlePageChange} />
        )}
      </div>
    </div>
  );
}
