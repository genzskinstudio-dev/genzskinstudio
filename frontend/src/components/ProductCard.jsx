import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useWishlist } from '../contexts/WishlistContext';
import { motion } from 'framer-motion';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const getImageUrl = (raw) => {
    if (!raw) return 'https://via.placeholder.com/300x200?text=No+Image';
    if (raw.startsWith('http')) return raw;
    const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    let baseUrl = apiBase;
    if (baseUrl.endsWith('/api')) baseUrl = baseUrl.slice(0, -4);
    else if (baseUrl.endsWith('/api/')) baseUrl = baseUrl.slice(0, -5);
    const cleanPath = raw.startsWith('/') ? raw : `/${raw}`;
    return `${baseUrl}${cleanPath}`;
  };

  const primaryImage = product.images?.[0] || product.image;
  const hoverImage = product.images?.[1] || primaryImage;
  const imageUrl = getImageUrl(primaryImage);
  const hoverImageUrl = getImageUrl(hoverImage);
  const rating = product.avgRating || 0;
  const reviewsCount = product.reviewsCount || 0;
  const isFavorite = isInWishlist(product._id);

  return (
    <>
      <style>{`
        .gz-card {background:#fff;border:1px solid #e8e8e8;border-radius:16px;overflow:hidden;transition:all 0.3s cubic-bezier(0.16,1,0.3,1);height:100%;display:flex;flex-direction:column;position:relative;}
        .gz-card:hover{border-color:#0f0f0f;transform:translateY(-6px);box-shadow:6px 6px 0px #0f0f0f,0 12px 30px rgba(0,0,0,0.05);}
        .gz-card-tag{position:absolute;top:12px;left:12px;background:#0f0f0f;color:#fff;font-size:0.65rem;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;padding:4px 10px;border-radius:20px;z-index:2;}
        .out-of-stock-badge{position:absolute;top:12px;right:50px;background:#dc3545;color:#fff;font-size:0.6rem;font-weight:700;padding:4px 10px;border-radius:12px;z-index:3;letter-spacing:0.05em;text-transform:uppercase;}
        .gz-wishlist-btn{position:absolute;top:12px;right:12px;background:rgba(255,255,255,0.9);border:none;border-radius:50%;width:32px;height:32px;display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:4;box-shadow:0 2px 8px rgba(0,0,0,0.1);transition:all 0.2s ease;color:#888;padding:0;}
        .gz-wishlist-btn:hover{transform:scale(1.1);background:#fff;color:#ff3f6c;}
        .gz-wishlist-btn.active{color:#ff3f6c;background:#fff;}
        .gz-card-img-wrap{width:100% !important;height:180px;overflow:hidden;background:#f7f7f5;position:relative;display:block;}
        .gz-card-img{width:100% !important;height:100% !important;object-fit:cover;display:block;transition:transform 0.6s cubic-bezier(0.16,1,0.3,1),opacity 0.25s ease;}
        .gz-card-img-hover{position:absolute;inset:0;opacity:0;}
        .gz-card:hover .gz-card-img{transform:scale(1.06);}
        .gz-card:hover .gz-card-img-hover{opacity:1;}
        .gz-card-body{padding:16px;display:flex;flex-direction:column;flex-grow:1;}
        .gz-card-body-link{text-decoration:none;display:contents;}
        .gz-card-category{font-size:0.7rem;text-transform:uppercase;letter-spacing:0.08em;color:#aaa;margin-bottom:6px;font-weight:500;}
        .gz-card-name{font-size:0.9rem;font-weight:600;color:#0f0f0f;line-height:1.4;margin-bottom:8px;text-decoration:none;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;height:2.8em;transition:color 0.2s ease;}
        .gz-card-name:hover{color:#555;}
        .gz-card-rating{display:flex;align-items:center;gap:6px;margin-bottom:12px;}
        .gz-stars{display:flex;gap:2px;}
        .gz-star{font-size:11px;}
        .gz-star.filled{color:#ffb800;}
        .gz-star.empty{color:#e0e0e0;}
        .gz-reviews-count{font-size:0.7rem;color:#888;}
        .gz-stock-line{font-size:0.68rem;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#777;margin-bottom:10px;}
        .gz-stock-line.low{color:#b7791f;}
        .gz-stock-line.out{color:#dc3545;}
        .gz-card-footer{margin-top:auto;display:flex;align-items:center;justify-content:space-between;gap:8px;padding-top:12px;border-top:1px solid #f3f3f3;}
        .gz-card-price{font-size:1.25rem;letter-spacing:0.03em;color:#0f0f0f;margin:0;}
        .gz-card-price-currency{font-size:0.7rem;color:#888;margin-right:2px;}
        .gz-btn-add{background:#0f0f0f;color:#fff;border:none;font-size:0.75rem;font-weight:700;letter-spacing:0.05em;text-transform:uppercase;padding:8px 14px;border-radius:30px;cursor:pointer;transition:all 0.2s ease;}
        .gz-btn-add:hover{background:#333333;transform:scale(1.03);}
        @media (max-width:768px){.gz-card-img-wrap{height:130px;}.gz-card-body{padding:12px;}.gz-card-name{font-size:0.82rem;height:2.8em;}.gz-card-price{font-size:1.1rem;}.gz-btn-add{padding:6px 10px;font-size:0.65rem;}}
      `}</style>
      <motion.div className="gz-card" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <div className="gz-card-tag">{product.category?.name || 'Glow'}</div>
        {/* Out of stock badge */}
        {product.stock === 0 && (
          <div className="out-of-stock-badge">Out of Stock</div>
        )}
        
        {/* Wishlist toggle button */}
        <button 
          className={`gz-wishlist-btn ${isFavorite ? 'active' : ''}`}
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleWishlist(product); }}
          title={isFavorite ? "Remove from Wishlist" : "Add to Wishlist"}
          aria-label={isFavorite ? "Remove from Wishlist" : "Add to Wishlist"}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill={isFavorite ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
          </svg>
        </button>

        <Link to={`/product/${product._id}`} className="gz-card-img-wrap">
          <img src={imageUrl} alt={product.name} className="gz-card-img" onError={(e) => { e.target.src = 'https://via.placeholder.com/300x200?text=No+Image'; }} />
          {hoverImageUrl !== imageUrl && (
            <img src={hoverImageUrl} alt={product.name} className="gz-card-img gz-card-img-hover" onError={(e) => { e.target.style.display = 'none'; }} />
          )}
        </Link>
        <div className="gz-card-body">
          <div className="gz-card-category">{product.category?.name || 'Skincare'}</div>
          <Link to={`/product/${product._id}`} className="gz-card-name">{product.name}</Link>
          <div className="gz-card-rating">
            <div className="gz-stars">
              {[1,2,3,4,5].map(star => (
                <span key={star} className={`gz-star ${star <= rating ? 'filled' : 'empty'}`}>★</span>
              ))}
            </div>
            <span className="gz-reviews-count">({reviewsCount})</span>
          </div>
          {/* Real‑time Stock Indicator – hidden numeric stock, only badge shown above */}
          <div className={`gz-stock-line ${product.stock === 0 ? 'out' : product.stock <= 10 ? 'low' : ''}`}>
            {product.stock === 0 ? 'Out of stock' : `${product.stock} in stock`}
          </div>
          <div className="gz-card-footer">
            <h5 className="gz-card-price"><span className="gz-card-price-currency">PKR</span>{product.price.toLocaleString()}</h5>
            <button className="gz-btn-add" disabled={product.stock === 0} style={product.stock === 0 ? { backgroundColor: '#888', cursor: 'not-allowed' } : {}} onClick={(e) => { e.preventDefault(); addToCart(product); }}>
              {product.stock === 0 ? 'Sold' : 'Add'}
            </button>
          </div>
        </div>
      </motion.div>
    </>
  );
};

export default ProductCard;
