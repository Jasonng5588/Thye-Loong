import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { products, categories } from '../data/products';
import ProductCard from '../components/ProductCard';
import './ProductsPage.css';

export default function ProductsPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const [sortBy, setSortBy] = useState('default');

    const categoryFilter = searchParams.get('category');
    const searchQuery = searchParams.get('search');
    const saleFilter = searchParams.get('sale') === 'true';
    const newFilter = searchParams.get('new') === 'true';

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
                p.nameEn.toLowerCase().includes(query) ||
                p.description.toLowerCase().includes(query)
            );
        }

        // Sale filter
        if (saleFilter) {
            result = result.filter(p => p.isSale);
        }

        // New filter
        if (newFilter) {
            result = result.filter(p => p.isNew);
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
                result.sort((a, b) => (b.isHot ? 1 : 0) - (a.isHot ? 1 : 0));
        }

        return result;
    }, [categoryFilter, searchQuery, saleFilter, newFilter, sortBy]);

    const currentCategory = categories.find(c => c.id === categoryFilter);
    const pageTitle = currentCategory
        ? `${currentCategory.icon} ${currentCategory.name}`
        : saleFilter
            ? '🔥 特价优惠'
            : newFilter
                ? '✨ 新品上架'
                : searchQuery
                    ? `搜索: "${searchQuery}"`
                    : '🛒 所有商品';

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
                                        🏪 所有商品
                                    </button>
                                </li>
                                {categories.map(category => (
                                    <li key={category.id}>
                                        <button
                                            className={`category-btn ${categoryFilter === category.id ? 'active' : ''}`}
                                            onClick={() => handleCategoryClick(category.id)}
                                        >
                                            {category.icon} {category.name}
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
                                        🔥 特价商品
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
                                        ✨ 新品上架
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
                        {filteredProducts.length > 0 ? (
                            <div className="products-grid">
                                {filteredProducts.map(product => (
                                    <ProductCard key={product.id} product={product} />
                                ))}
                            </div>
                        ) : (
                            <div className="no-products">
                                <div className="no-products-icon">🔍</div>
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
