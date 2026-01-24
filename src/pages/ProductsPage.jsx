import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import ProductCard from '../components/ProductCard';
import Icons from '../icons';
import './ProductsPage.css';

// Manual category mapping for display
const categoriesList = [
    { id: 'drinks', name: '饮料', icon: '🥤' },
    { id: 'snacks', name: '零食', icon: '🍿' },
    { id: 'instant', name: '即食', icon: '🍜' },
    { id: 'daily', name: '日用品', icon: '🧴' },
    { id: 'frozen', name: '冷冻', icon: '🧊' },
    { id: 'bakery', name: '烘焙', icon: '🥖' },
    { id: 'dairy', name: '乳品', icon: '🥛' },
    { id: 'household', name: '家居', icon: '🏠' },
];

export default function ProductsPage() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchParams, setSearchParams] = useSearchParams();
    const [sortBy, setSortBy] = useState('default');

    const categoryFilter = searchParams.get('category');
    const searchQuery = searchParams.get('search');
    const saleFilter = searchParams.get('sale') === 'true';
    const newFilter = searchParams.get('new') === 'true';

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('products')
                .select('*')
                .eq('status', 'active'); // Only fetch active products

            if (error) throw error;
            setProducts(data || []);
        } catch (error) {
            console.error('Error fetching products:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredProducts = useMemo(() => {
        let result = [...products];

        // Category filter
        if (categoryFilter) {
            result = result.filter(p => p.category === categoryFilter);
        }

        // Search filter
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            result = result.filter(p =>
                p.name.toLowerCase().includes(query) ||
                (p.name_en && p.name_en.toLowerCase().includes(query)) || // Use name_en from DB
                (p.description && p.description.toLowerCase().includes(query))
            );
        }

        // Sale filter
        if (saleFilter) {
            result = result.filter(p => p.is_sale); // is_sale (DB column)
        }

        // New filter
        if (newFilter) {
            result = result.filter(p => p.is_new); // is_new (DB column)
        }

        // Sorting
        switch (sortBy) {
            case 'price-low':
                result.sort((a, b) => a.price - b.price);
                break;
            case 'price-high':
                result.sort((a, b) => b.price - a.price);
                break;
            case 'name':
                result.sort((a, b) => a.name.localeCompare(b.name));
                break;
            default:
                // Keep default order (hot items first)
                result.sort((a, b) => (b.is_hot ? 1 : 0) - (a.is_hot ? 1 : 0));
        }

        return result;
    }, [products, categoryFilter, searchQuery, saleFilter, newFilter, sortBy]);

    const currentCategory = categoriesList.find(c => c.id === categoryFilter);
    const pageTitle = currentCategory
        ? <>{currentCategory.icon} {currentCategory.name}</>
        : saleFilter
            ? <><Icons.Fire style={{ marginRight: '8px', verticalAlign: 'middle', color: '#f59e0b' }} /> 特价优惠</>
            : newFilter
                ? <><Icons.Sparkles style={{ marginRight: '8px', verticalAlign: 'middle', color: '#8b5cf6' }} /> 新品上架</>
                : searchQuery
                    ? `搜索: "${searchQuery}"`
                    : <><Icons.ShoppingCart style={{ marginRight: '8px', verticalAlign: 'middle' }} /> 所有商品</>;

    const handleCategoryClick = (categoryId) => {
        if (categoryId === categoryFilter) {
            searchParams.delete('category');
        } else {
            searchParams.set('category', categoryId);
        }
        searchParams.delete('sale');
        searchParams.delete('new');
        setSearchParams(searchParams);
    };

    const clearFilters = () => {
        setSearchParams({});
    };

    return (
        <div className="products-page">
            {/* Page Header */}
            <div className="page-header">
                <div className="container">
                    <h1 className="page-title">{pageTitle}</h1>
                    <p className="page-subtitle">
                        共 {filteredProducts.length} 件商品
                    </p>
                </div>
            </div>

            <div className="container">
                <div className="products-layout">
                    {/* Sidebar */}
                    <aside className="products-sidebar">
                        <div className="sidebar-section">
                            <h3>商品分类</h3>
                            <ul className="category-list">
                                <li>
                                    <button
                                        className={`category-btn ${!categoryFilter && !saleFilter && !newFilter ? 'active' : ''}`}
                                        onClick={clearFilters}
                                    >
                                        <Icons.Store style={{ marginRight: '6px', verticalAlign: 'middle' }} /> 所有商品
                                    </button>
                                </li>
                                {categoriesList.map(category => (
                                    <li key={category.id}>
                                        <button
                                            className={`category-btn ${categoryFilter === category.id ? 'active' : ''}`}
                                            onClick={() => handleCategoryClick(category.id)}
                                        >
                                            <span style={{ marginRight: '6px' }}>{category.icon}</span> {category.name}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="sidebar-section">
                            <h3>特殊筛选</h3>
                            <ul className="filter-list">
                                <li>
                                    <button
                                        className={`filter-btn ${saleFilter ? 'active' : ''}`}
                                        onClick={() => {
                                            if (saleFilter) {
                                                searchParams.delete('sale');
                                            } else {
                                                searchParams.set('sale', 'true');
                                                searchParams.delete('new');
                                                searchParams.delete('category');
                                            }
                                            setSearchParams(searchParams);
                                        }}
                                    >
                                        <Icons.Fire style={{ marginRight: '6px', verticalAlign: 'middle', color: '#f59e0b' }} /> 特价商品
                                    </button>
                                </li>
                                <li>
                                    <button
                                        className={`filter-btn ${newFilter ? 'active' : ''}`}
                                        onClick={() => {
                                            if (newFilter) {
                                                searchParams.delete('new');
                                            } else {
                                                searchParams.set('new', 'true');
                                                searchParams.delete('sale');
                                                searchParams.delete('category');
                                            }
                                            setSearchParams(searchParams);
                                        }}
                                    >
                                        <Icons.Sparkles style={{ marginRight: '6px', verticalAlign: 'middle', color: '#8b5cf6' }} /> 新品上架
                                    </button>
                                </li>
                            </ul>
                        </div>
                    </aside>

                    {/* Products Grid */}
                    <main className="products-main">
                        {/* Toolbar */}
                        <div className="products-toolbar">
                            <div className="toolbar-info">
                                显示 {filteredProducts.length} 件商品
                            </div>
                            <div className="toolbar-sort">
                                <label>排序:</label>
                                <select
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value)}
                                    className="sort-select"
                                >
                                    <option value="default">推荐</option>
                                    <option value="price-low">价格: 低到高</option>
                                    <option value="price-high">价格: 高到低</option>
                                    <option value="name">名称</option>
                                </select>
                            </div>
                        </div>

                        {/* Products */}
                        {loading ? (
                            <div className="loading-grid">加载中...</div>
                        ) : filteredProducts.length > 0 ? (
                            <div className="products-grid">
                                {filteredProducts.map(product => (
                                    <ProductCard key={product.id} product={product} />
                                ))}
                            </div>
                        ) : (
                            <div className="no-products">
                                <div className="no-products-icon"><Icons.Search style={{ fontSize: '3rem', color: '#94a3b8' }} /></div>
                                <h3>没有找到商品</h3>
                                <p>尝试更换筛选条件或搜索其他关键词</p>
                                <button className="btn btn-primary" onClick={clearFilters}>
                                    查看所有商品
                                </button>
                            </div>
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
}
