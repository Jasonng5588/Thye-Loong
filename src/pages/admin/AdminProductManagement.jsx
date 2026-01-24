import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import Icons from '../../icons';
import './AdminProductManagement.css';

export default function AdminProductManagement() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        name_en: '',
        description: '',
        price: '',
        original_price: '',
        category: 'drinks',
        image_url: '',
        stock: '',
        is_hot: false,
        is_sale: false,
        is_new: false,
    });

    // Fetch products from Supabase
    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('products')
                .select('*')
                .order('id', { ascending: false });

            if (error) throw error;
            setProducts(data || []);
        } catch (error) {
            console.error('Error fetching products:', error);
            alert('获取商品列表失败：' + error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const productData = {
                ...formData,
                price: parseFloat(formData.price),
                original_price: formData.original_price ? parseFloat(formData.original_price) : null,
                stock: parseInt(formData.stock) || 0,
            };

            if (editingProduct) {
                // Update existing product
                const { error } = await supabase
                    .from('products')
                    .update(productData)
                    .eq('id', editingProduct.id);

                if (error) throw error;
                alert('商品更新成功！');
            } else {
                // Create new product
                const { error } = await supabase
                    .from('products')
                    .insert([productData]);

                if (error) throw error;
                alert('商品添加成功！');
            }

            setShowModal(false);
            resetForm();
            fetchProducts();
        } catch (error) {
            console.error('Error saving product:', error);
            alert('保存失败：' + error.message);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('确定要删除这个商品吗？')) return;

        try {
            const { error } = await supabase
                .from('products')
                .delete()
                .eq('id', id);

            if (error) throw error;
            alert('删除成功！');
            fetchProducts();
        } catch (error) {
            console.error('Error deleting product:', error);
            alert('删除失败：' + error.message);
        }
    };

    const handleEdit = (product) => {
        setEditingProduct(product);
        setFormData({
            name: product.name,
            name_en: product.name_en || '',
            description: product.description || '',
            price: product.price,
            original_price: product.original_price || '',
            category: product.category,
            image_url: product.image_url || '',
            stock: product.stock,
            is_hot: product.is_hot,
            is_sale: product.is_sale,
            is_new: product.is_new,
        });
        setShowModal(true);
    };

    const resetForm = () => {
        setEditingProduct(null);
        setFormData({
            name: '',
            name_en: '',
            description: '',
            price: '',
            original_price: '',
            category: 'drinks',
            image_url: '',
            stock: '',
            is_hot: false,
            is_sale: false,
            is_new: false,
        });
    };

    const toggleStatus = async (id, field, currentValue) => {
        try {
            const { error } = await supabase
                .from('products')
                .update({ [field]: !currentValue })
                .eq('id', id);

            if (error) throw error;
            fetchProducts();
        } catch (error) {
            console.error('Error updating status:', error);
            alert('更新失败：' + error.message);
        }
    };

    return (
        <div className="admin-page">
            <div className="page-header">
                <div>
                    <h1>商品管理</h1>
                    <p>管理所有商品的信息、库存和状态</p>
                </div>
                <button
                    className="btn btn-primary"
                    onClick={() => {
                        resetForm();
                        setShowModal(true);
                    }}
                >
                    <Icons.ShoppingCart style={{ marginRight: '6px' }} />
                    添加商品
                </button>
            </div>

            <div className="page-content">
                {loading ? (
                    <div className="loading-state">
                        <p>加载中...</p>
                    </div>
                ) : products.length === 0 ? (
                    <div className="empty-state">
                        <Icons.ShoppingCart style={{ fontSize: '3rem', color: '#94a3b8' }} />
                        <h3>还没有商品</h3>
                        <p>点击上方"添加商品"按钮开始添加</p>
                    </div>
                ) : (
                    <div className="products-table-container">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>图片</th>
                                    <th>商品名称</th>
                                    <th>分类</th>
                                    <th>价格</th>
                                    <th>库存</th>
                                    <th>标签</th>
                                    <th>操作</th>
                                </tr>
                            </thead>
                            <tbody>
                                {products.map(product => (
                                    <tr key={product.id}>
                                        <td>#{product.id}</td>
                                        <td>
                                            {product.image_url ? (
                                                <img src={product.image_url} alt={product.name} className="product-thumb" />
                                            ) : (
                                                <div className="product-thumb-placeholder">无图</div>
                                            )}
                                        </td>
                                        <td>
                                            <div className="product-name">{product.name}</div>
                                            {product.name_en && <div className="product-name-en">{product.name_en}</div>}
                                        </td>
                                        <td><span className="category-badge">{product.category}</span></td>
                                        <td>
                                            <div className="price-col">
                                                <span className="price">RM {product.price.toFixed(2)}</span>
                                                {product.original_price && (
                                                    <span className="original-price">RM {product.original_price.toFixed(2)}</span>
                                                )}
                                            </div>
                                        </td>
                                        <td>
                                            <span className={`stock-badge ${product.stock > 10 ? 'sufficient' : 'low'}`}>
                                                {product.stock}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="tags-col">
                                                <label className="tag-toggle">
                                                    <input
                                                        type="checkbox"
                                                        checked={product.is_hot}
                                                        onChange={() => toggleStatus(product.id, 'is_hot', product.is_hot)}
                                                    />
                                                    <span className="tag hot">热卖</span>
                                                </label>
                                                <label className="tag-toggle">
                                                    <input
                                                        type="checkbox"
                                                        checked={product.is_sale}
                                                        onChange={() => toggleStatus(product.id, 'is_sale', product.is_sale)}
                                                    />
                                                    <span className="tag sale">特价</span>
                                                </label>
                                                <label className="tag-toggle">
                                                    <input
                                                        type="checkbox"
                                                        checked={product.is_new}
                                                        onChange={() => toggleStatus(product.id, 'is_new', product.is_new)}
                                                    />
                                                    <span className="tag new">新品</span>
                                                </label>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="action-buttons">
                                                <button
                                                    className="btn-edit"
                                                    onClick={() => handleEdit(product)}
                                                    title="编辑"
                                                >
                                                    编辑
                                                </button>
                                                <button
                                                    className="btn-delete"
                                                    onClick={() => handleDelete(product.id)}
                                                    title="删除"
                                                >
                                                    删除
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Add/Edit Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>{editingProduct ? '编辑商品' : '添加商品'}</h2>
                            <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
                        </div>
                        <form onSubmit={handleSubmit} className="product-form">
                            <div className="form-row">
                                <div className="form-group">
                                    <label>商品名称 *</label>
                                    <input
                                        type="text"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>英文名称</label>
                                    <input
                                        type="text"
                                        value={formData.name_en}
                                        onChange={(e) => setFormData({ ...formData, name_en: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>商品描述</label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    rows="3"
                                />
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>价格 (RM) *</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={formData.price}
                                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>原价 (RM)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={formData.original_price}
                                        onChange={(e) => setFormData({ ...formData, original_price: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>分类 *</label>
                                    <select
                                        value={formData.category}
                                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                        required
                                    >
                                        <option value="drinks">饮料</option>
                                        <option value="snacks">零食</option>
                                        <option value="instant">即食食品</option>
                                        <option value="daily">日用品</option>
                                        <option value="frozen">冷冻食品</option>
                                        <option value="bakery">面包糕点</option>
                                        <option value="dairy">乳制品</option>
                                        <option value="household">家居用品</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>库存 *</label>
                                    <input
                                        type="number"
                                        value={formData.stock}
                                        onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>图片URL</label>
                                <input
                                    type="url"
                                    value={formData.image_url}
                                    onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                                    placeholder="https://example.com/image.jpg"
                                />
                            </div>

                            <div className="form-group checkboxes">
                                <label className="checkbox-label">
                                    <input
                                        type="checkbox"
                                        checked={formData.is_hot}
                                        onChange={(e) => setFormData({ ...formData, is_hot: e.target.checked })}
                                    />
                                    <span>热卖商品</span>
                                </label>
                                <label className="checkbox-label">
                                    <input
                                        type="checkbox"
                                        checked={formData.is_sale}
                                        onChange={(e) => setFormData({ ...formData, is_sale: e.target.checked })}
                                    />
                                    <span>特价商品</span>
                                </label>
                                <label className="checkbox-label">
                                    <input
                                        type="checkbox"
                                        checked={formData.is_new}
                                        onChange={(e) => setFormData({ ...formData, is_new: e.target.checked })}
                                    />
                                    <span>新品</span>
                                </label>
                            </div>

                            <div className="modal-actions">
                                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>
                                    取消
                                </button>
                                <button type="submit" className="btn btn-primary">
                                    {editingProduct ? '保存更改' : '添加商品'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
