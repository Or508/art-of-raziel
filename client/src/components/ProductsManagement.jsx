import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { Package, Edit, Plus, Search, Filter } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import './ProductsManagement.css';
import emblem from '../assets/emblem.svg';
import { apiUrl } from '../utils/api';
import { prepareProductPhoto } from '../utils/productPhoto';
import { normalizeProductFromDB } from '../utils/catalogProduct';
import { formatStorePrice } from '../utils/price';

const CATEGORIES = [
  { value: 'מזוזות', he: 'מזוזות', en: 'Mezuzahs' },
  { value: 'קמיעות', he: 'קמיעות', en: 'Amulets' },
  { value: 'חותמים', he: 'חותמים', en: 'Seals' },
];

const photoErrorMessage = (status, language) => {
  const he = language === 'he';
  if (status === 413) return he ? 'התמונה גדולה מדי' : 'The photo is too large';
  if (status === 415) return he ? 'אפשר להעלות רק JPG, PNG או WebP' : 'Only JPG, PNG or WebP';
  if (status === 401 || status === 403) return he ? 'צריך להתחבר מחדש כמנהל' : 'Please sign in again as admin';
  return he ? 'ההעלאה נכשלה, נסו שוב' : 'Upload failed, please try again';
};

const saveErrorMessage = (status, language) => {
  const he = language === 'he';
  if (status === 401 || status === 403) return he ? 'צריך להתחבר מחדש כמנהל' : 'Please sign in again as admin';
  if (status === 400) return he ? 'יש לתקן את השדות המסומנים' : 'Please fix the marked fields';
  return he ? 'השמירה נכשלה, נסו שוב' : 'Saving failed, please try again';
};

const emptyText = (value) => {
  const text = String(value ?? '').trim();
  return text ? text : null;
};

const productFields = (product) => ({
  title: product?.nameHe || '',
  title_en: emptyText(product?.nameEn),
  description: emptyText(product?.descriptionHe),
  description_en: emptyText(product?.descriptionEn),
  category: CATEGORIES.some((item) => item.value === product?.sourceCategory) ? product.sourceCategory : 'קמיעות',
  price_usd: Number(product?.price) || 0,
  stock: Number(product?.stock) || 0,
  allow_preorder: !!product?.allow_preorder,
});

const ProductPhotoCell = ({ product, language, busy, error, onUpload, onRemove }) => {
  const he = language === 'he';
  const title = product.name || product.nameHe || product.nameEn || '';
  const ownPhoto = Boolean(product.image_url);
  const imageSrc = product.image || null;
  const alt = product.imageIsIllustration
    ? `${title}${he ? ' (תמונה להמחשה)' : ' (illustration)'}`
    : title;

  return (
    <div className="product-image-cell">
      <div className="admin-photo" aria-busy={busy}>
        {imageSrc ? (
          <img src={imageSrc} alt={alt} />
        ) : (
          <img className="product-emblem" src={emblem} alt="" />
        )}
        {busy && <span className="photo-spinner" aria-hidden="true" />}
      </div>
      {product.imageIsIllustration && (
        <span className="illustration-label admin-illustration-label">
          {he ? 'תמונה להמחשה' : 'Illustration only'}
        </span>
      )}
      <div className="photo-actions">
        <button type="button" className="photo-btn" onClick={onUpload} disabled={busy}>
          {ownPhoto
            ? (he ? 'החלפת תמונה' : 'Replace photo')
            : (he ? 'העלאת תמונה' : 'Upload photo')}
        </button>
        {ownPhoto && (
          <button type="button" className="photo-btn" onClick={onRemove} disabled={busy}>
            {he ? 'הסרה' : 'Remove'}
          </button>
        )}
      </div>
      {error ? <p className="photo-error">{error}</p> : null}
    </div>
  );
};

const ProductsManagement = ({ language, refreshProducts }) => {
  const he = language === 'he';
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [managedProducts, setManagedProducts] = useState([]);
  const [loadError, setLoadError] = useState('');
  const [uploadingId, setUploadingId] = useState(null);
  const [imageErrors, setImageErrors] = useState({});
  const fileInputRef = useRef(null);
  const pendingProductRef = useRef(null);

  const loadProducts = useCallback(async () => {
    try {
      const token = localStorage.getItem('adminToken') || '';
      const response = await fetch(apiUrl('/api/admin/products'), {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.status === 401 || response.status === 403) {
        setLoadError(he ? 'צריך להתחבר מחדש כמנהל' : 'Please sign in again as admin');
        return;
      }
      if (!response.ok) {
        setLoadError(he ? 'השמירה נכשלה, נסו שוב' : 'Saving failed, please try again');
        return;
      }
      const data = await response.json();
      const rows = Array.isArray(data) ? data : [];
      setLoadError('');
      setManagedProducts(rows.map((row) => {
        const product = normalizeProductFromDB(row);
        return {
          ...product,
          name: he ? product.nameHe : product.nameEn,
          description: he ? product.descriptionHe : product.descriptionEn,
        };
      }));
    } catch {
      setLoadError(he ? 'השמירה נכשלה, נסו שוב' : 'Saving failed, please try again');
    }
  }, [he]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const refreshAll = async () => {
    await loadProducts();
    if (refreshProducts) await refreshProducts();
  };

  const filteredAndSortedProducts = useMemo(() => {
    const filtered = managedProducts.filter((product) => {
      const haystack = `${product.name || ''} ${product.nameHe || ''} ${product.nameEn || ''} ${product.description || ''}`.toLowerCase();
      const matchesSearch = haystack.includes(searchTerm.toLowerCase());
      const matchesCategory = categoryFilter === 'all' || product.sourceCategory === categoryFilter;
      const matchesStatus = statusFilter === 'all'
        || (statusFilter === 'visible' && product.is_active)
        || (statusFilter === 'hidden' && !product.is_active);
      return matchesSearch && matchesCategory && matchesStatus;
    });

    filtered.sort((a, b) => {
      let aVal;
      let bVal;
      if (sortBy === 'price') {
        aVal = a.price || 0;
        bVal = b.price || 0;
      } else if (sortBy === 'stock') {
        aVal = a.stock || 0;
        bVal = b.stock || 0;
      } else {
        aVal = (a.name || a.nameHe || '').toLowerCase();
        bVal = (b.name || b.nameHe || '').toLowerCase();
      }
      if (aVal === bVal) return 0;
      const order = aVal > bVal ? 1 : -1;
      return sortOrder === 'asc' ? order : -order;
    });
    return filtered;
  }, [managedProducts, searchTerm, categoryFilter, statusFilter, sortBy, sortOrder]);

  const handleSort = (column) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('asc');
    }
  };

  const stockColor = (stock) => {
    if (stock < 5) return '#E7A3A3';
    if (stock > 20) return 'var(--in-stock)';
    return 'var(--gold)';
  };

  const uploadPhoto = async (product, file) => {
    const productId = product._id || product.id;
    setUploadingId(productId);
    setImageErrors((prev) => ({ ...prev, [productId]: '' }));
    try {
      const blob = await prepareProductPhoto(file);
      const token = localStorage.getItem('adminToken') || '';
      const response = await fetch(apiUrl(`/api/products/${productId}/image`), {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'image/jpeg',
        },
        body: blob,
      });
      if (!response.ok) {
        setImageErrors((prev) => ({ ...prev, [productId]: photoErrorMessage(response.status, language) }));
        return;
      }
      await refreshAll();
    } catch (err) {
      const status = err && err.code === 415 ? 415 : 0;
      setImageErrors((prev) => ({ ...prev, [productId]: photoErrorMessage(status, language) }));
    } finally {
      setUploadingId(null);
    }
  };

  const removePhoto = async (product) => {
    const productId = product._id || product.id;
    const title = product.name || product.nameHe || product.nameEn || '';
    const confirmed = window.confirm(
      he ? `להסיר את התמונה של ${title}?` : `Remove the photo of ${title}?`
    );
    if (!confirmed) return;
    setUploadingId(productId);
    setImageErrors((prev) => ({ ...prev, [productId]: '' }));
    try {
      const token = localStorage.getItem('adminToken') || '';
      const response = await fetch(apiUrl(`/api/products/${productId}/image`), {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) {
        setImageErrors((prev) => ({ ...prev, [productId]: photoErrorMessage(response.status, language) }));
        return;
      }
      await refreshAll();
    } catch {
      setImageErrors((prev) => ({ ...prev, [productId]: photoErrorMessage(0, language) }));
    } finally {
      setUploadingId(null);
    }
  };

  const updateStockInline = async (productId, delta) => {
    try {
      const token = localStorage.getItem('adminToken') || '';
      const response = await fetch(apiUrl(`/api/products/${productId}/stock`), {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ delta }),
      });
      if (!response.ok) return;
      await refreshAll();
    } catch (err) {
      console.error('Error updating stock:', err);
    }
  };

  const setVisibility = async (product, active) => {
    const title = product.name || product.nameHe || product.nameEn || '';
    if (!active) {
      const confirmed = window.confirm(
        he
          ? `להסתיר את ${title} מהאתר? אפשר להחזיר אותו בכל רגע.`
          : `Hide ${title} from the site? You can show it again any time.`
      );
      if (!confirmed) return;
    }
    const token = localStorage.getItem('adminToken') || '';
    const response = await fetch(apiUrl(`/api/products/${product._id || product.id}`), {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ is_active: active }),
    });
    if (!response.ok) {
      setLoadError(saveErrorMessage(response.status, language));
      return;
    }
    await refreshAll();
  };

  const categoryLabel = (sourceCategory) => {
    const match = CATEGORIES.find((item) => item.value === sourceCategory);
    if (!match) return he ? 'אחר' : 'Other';
    return he ? match.he : match.en;
  };

  return (
    <div className="products-management">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif"
        hidden
        onChange={(event) => {
          const file = event.target.files && event.target.files[0];
          const product = pendingProductRef.current;
          event.target.value = '';
          if (file && product) uploadPhoto(product, file);
        }}
      />
      <div className="products-header">
        <div className="header-left">
          <h2 className="section-title">{he ? 'ניהול מוצרים' : 'Products Management'}</h2>
          <p className="section-subtitle">
            {filteredAndSortedProducts.length} {he ? 'מוצרים' : 'products'}
          </p>
        </div>
        <button className="add-product-btn" onClick={() => { setEditingProduct(null); setShowModal(true); }}>
          <Plus size={20} />
          <span>{he ? 'הוסף מוצר' : 'Add Product'}</span>
        </button>
      </div>

      {loadError ? <p className="photo-error">{loadError}</p> : null}

      <div className="products-filters">
        <div className="search-box">
          <Search size={20} />
          <input
            type="text"
            placeholder={he ? 'חפש מוצר...' : 'Search products...'}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        <div className="filter-group">
          <Filter size={18} />
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="filter-select">
            <option value="all">{he ? 'כל הקטגוריות' : 'All Categories'}</option>
            {CATEGORIES.map((item) => (
              <option key={item.value} value={item.value}>{he ? item.he : item.en}</option>
            ))}
          </select>
        </div>
        <div className="filter-group">
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="filter-select">
            <option value="all">{he ? 'הכל' : 'All'}</option>
            <option value="visible">{he ? 'באתר' : 'On the site'}</option>
            <option value="hidden">{he ? 'מוסתרים' : 'Hidden'}</option>
          </select>
        </div>
      </div>

      <div className="products-table-container">
        <table className="products-table">
          <thead>
            <tr>
              <th className="col-image">{he ? 'תמונה' : 'Image'}</th>
              <th className="col-name sortable" onClick={() => handleSort('name')}>
                {he ? 'שם מוצר' : 'Product Name'}
                {sortBy === 'name' && <span className="sort-indicator">{sortOrder === 'asc' ? '↑' : '↓'}</span>}
              </th>
              <th className="col-category">{he ? 'קטגוריה' : 'Category'}</th>
              <th className="col-price sortable" onClick={() => handleSort('price')}>
                {he ? 'מחיר' : 'Price'}
                {sortBy === 'price' && <span className="sort-indicator">{sortOrder === 'asc' ? '↑' : '↓'}</span>}
              </th>
              <th className="col-stock sortable" onClick={() => handleSort('stock')}>
                {he ? 'מלאי' : 'Stock'}
                {sortBy === 'stock' && <span className="sort-indicator">{sortOrder === 'asc' ? '↑' : '↓'}</span>}
              </th>
              <th className="col-status">{he ? 'סטטוס' : 'Status'}</th>
              <th className="col-actions">{he ? 'פעולות' : 'Actions'}</th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence>
              {filteredAndSortedProducts.map((product) => (
                <motion.tr
                  key={product.id}
                  className={`product-row ${product.is_active ? 'active' : 'hidden'}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                >
                  <td className="col-image">
                    <ProductPhotoCell
                      product={product}
                      language={language}
                      busy={uploadingId === (product._id || product.id)}
                      error={imageErrors[product._id || product.id]}
                      onUpload={() => {
                        pendingProductRef.current = product;
                        if (fileInputRef.current) {
                          fileInputRef.current.value = '';
                          fileInputRef.current.click();
                        }
                      }}
                      onRemove={() => removePhoto(product)}
                    />
                  </td>
                  <td className="col-name">
                    <div className="product-name-cell">
                      <span className="product-name">{product.name || product.nameHe}</span>
                    </div>
                  </td>
                  <td className="col-category">
                    <span className="category-badge">{categoryLabel(product.sourceCategory)}</span>
                  </td>
                  <td className="col-price">
                    <span className="price-value">${Number(product.price || 0).toLocaleString('en-US')}</span>
                    <span className="price-site">{formatStorePrice(product.price, 'he')}</span>
                  </td>
                  <td className="col-stock">
                    <div className="stock-indicator">
                      <div className="stock-bar-container">
                        <div
                          className="stock-bar"
                          style={{
                            width: `${Math.min((product.stock / 50) * 100, 100)}%`,
                            backgroundColor: stockColor(product.stock),
                          }}
                        />
                      </div>
                      <div className="stock-controls">
                        <button type="button" className="stock-btn stock-btn-minus" onClick={() => updateStockInline(product._id || product.id, -1)} title={he ? 'הפחת מלאי' : 'Decrease stock'}>−</button>
                        <span className="stock-value" style={{ color: stockColor(product.stock) }}>{product.stock}</span>
                        <button type="button" className="stock-btn stock-btn-plus" onClick={() => updateStockInline(product._id || product.id, 1)} title={he ? 'הוסף מלאי' : 'Increase stock'}>+</button>
                      </div>
                    </div>
                  </td>
                  <td className="col-status">
                    {!product.is_active && (
                      <span className="status-badge hidden">{he ? 'מוסתר' : 'Hidden'}</span>
                    )}
                  </td>
                  <td className="col-actions">
                    <div className="action-buttons">
                      <button type="button" className="action-btn edit-btn" onClick={() => { setEditingProduct(product); setShowModal(true); }} title={he ? 'ערוך' : 'Edit'}>
                        <Edit size={16} />
                      </button>
                      <button type="button" className="visibility-btn" onClick={() => setVisibility(product, !product.is_active)}>
                        {product.is_active
                          ? (he ? 'הסתרה מהאתר' : 'Hide from site')
                          : (he ? 'הצגה באתר' : 'Show on site')}
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </AnimatePresence>
          </tbody>
        </table>
        {filteredAndSortedProducts.length === 0 && (
          <div className="empty-state">
            <Package size={48} />
            <p>{he ? 'לא נמצאו מוצרים' : 'No products found'}</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {showModal && (
          <ProductModal
            product={editingProduct}
            language={language}
            onClose={() => { setShowModal(false); setEditingProduct(null); }}
            onSaved={async () => {
              setShowModal(false);
              setEditingProduct(null);
              await refreshAll();
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

const ProductModal = ({ product, onClose, onSaved, language }) => {
  const he = language === 'he';
  const initial = productFields(product);
  const [formData, setFormData] = useState(initial);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChange = (event) => {
    const { name, type, checked, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    setFieldErrors((prev) => ({ ...prev, [name]: false }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const errors = {};
    if (!String(formData.title || '').trim()) errors.title = true;
    const priceNumber = Number(formData.price_usd);
    if (formData.price_usd === '' || !Number.isFinite(priceNumber) || priceNumber < 0) errors.price_usd = true;
    const stockNumber = Number(formData.stock);
    if (formData.stock === '' || !Number.isInteger(stockNumber) || stockNumber < 0) errors.stock = true;
    if (!CATEGORIES.some((item) => item.value === formData.category)) errors.category = true;
    if (Object.keys(errors).length) {
      setFieldErrors(errors);
      setFormError(he ? 'יש לתקן את השדות המסומנים' : 'Please fix the marked fields');
      return;
    }

    const next = {
      title: String(formData.title).trim(),
      title_en: emptyText(formData.title_en),
      description: emptyText(formData.description),
      description_en: emptyText(formData.description_en),
      category: formData.category,
      price_usd: Math.round(priceNumber * 100) / 100,
      stock: stockNumber,
      allow_preorder: !!formData.allow_preorder,
    };

    let payload = next;
    if (product) {
      payload = {};
      Object.keys(next).forEach((key) => {
        if (next[key] !== initial[key]) payload[key] = next[key];
      });
      if (Object.keys(payload).length === 0) {
        onClose();
        return;
      }
    }

    setSaving(true);
    setFormError('');
    try {
      const token = localStorage.getItem('adminToken') || '';
      const response = await fetch(apiUrl(product ? `/api/products/${product._id || product.id}` : '/api/products'), {
        method: product ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (response.status === 400 && Array.isArray(data.fields)) {
          const marked = {};
          data.fields.forEach((field) => { marked[field] = true; });
          setFieldErrors(marked);
        }
        setFormError(saveErrorMessage(response.status, language));
        return;
      }
      await onSaved();
    } catch {
      setFormError(saveErrorMessage(0, language));
    } finally {
      setSaving(false);
    }
  };

  const pricePreview = Number(formData.price_usd);
  const invalid = (name) => fieldErrors[name] ? ' field-invalid' : '';

  return (
    <motion.div className="product-modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div className="product-modal" initial={{ scale: 0.96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.96, opacity: 0 }} onClick={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">{product ? (he ? 'ערוך מוצר' : 'Edit Product') : (he ? 'הוסף מוצר חדש' : 'Add New Product')}</h3>
          <button type="button" className="modal-close" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit} className="product-form">
          <div className="form-row">
            <label className="form-group">
              <span className="floating-label">{he ? 'שם מוצר (עברית)' : 'Product Name (Hebrew)'}</span>
              <input name="title" value={formData.title} onChange={handleChange} className={`floating-input${invalid('title')}`} required />
            </label>
            <label className="form-group">
              <span className="floating-label">{he ? 'שם מוצר (אנגלית)' : 'Product Name (English)'}</span>
              <input name="title_en" value={formData.title_en || ''} onChange={handleChange} className={`floating-input${invalid('title_en')}`} />
            </label>
          </div>
          <div className="form-row">
            <label className="form-group">
              <span className="floating-label">{he ? 'תיאור (עברית)' : 'Description (Hebrew)'}</span>
              <textarea name="description" value={formData.description || ''} onChange={handleChange} className={`floating-input floating-textarea${invalid('description')}`} rows="3" />
            </label>
            <label className="form-group">
              <span className="floating-label">{he ? 'תיאור (אנגלית)' : 'Description (English)'}</span>
              <textarea name="description_en" value={formData.description_en || ''} onChange={handleChange} className={`floating-input floating-textarea${invalid('description_en')}`} rows="3" />
            </label>
          </div>
          <div className="form-row">
            <label className="form-group">
              <span className="floating-label">{he ? 'קטגוריה' : 'Category'}</span>
              <select name="category" value={formData.category} onChange={handleChange} className={`floating-input floating-select${invalid('category')}`}>
                {CATEGORIES.map((item) => (
                  <option key={item.value} value={item.value}>{he ? item.he : item.en}</option>
                ))}
              </select>
            </label>
            <label className="form-group">
              <span className="floating-label">{he ? 'מחיר בדולרים (USD)' : 'Price (USD)'}</span>
              <input name="price_usd" type="number" min="0" step="0.01" value={formData.price_usd} onChange={handleChange} className={`floating-input${invalid('price_usd')}`} required />
              <span className="price-preview">
                {he
                  ? `באתר: ${formatStorePrice(Number.isFinite(pricePreview) ? pricePreview : 0, 'he')}`
                  : `On the site: ${formatStorePrice(Number.isFinite(pricePreview) ? pricePreview : 0, 'en')}`}
              </span>
            </label>
            <label className="form-group">
              <span className="floating-label">{he ? 'מלאי' : 'Stock'}</span>
              <input name="stock" type="number" min="0" step="1" value={formData.stock} onChange={handleChange} className={`floating-input${invalid('stock')}`} required />
            </label>
          </div>
          <label className="checkbox-label">
            <input type="checkbox" name="allow_preorder" checked={!!formData.allow_preorder} onChange={handleChange} />
            <span>{he ? 'אפשר הזמנה עתידית' : 'Allow Future Orders / Pre-order'}</span>
          </label>
          {formError ? <p className="photo-error">{formError}</p> : null}
          <div className="modal-footer">
            <button type="button" className="cancel-btn" onClick={onClose}>{he ? 'ביטול' : 'Cancel'}</button>
            <button type="submit" className="save-btn" disabled={saving}>{he ? 'שמור' : 'Save'}</button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

export default ProductsManagement;
