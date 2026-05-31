// ProductDetail.jsx
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Container, Row, Col, Image } from 'react-bootstrap';
import { Helmet } from 'react-helmet-async';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import SideCart from '../components/SideCart';
import api from '../services/api';
import Footer from "../components/Footer";

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState('');
  const { addToCart } = useCart();
  const { user } = useAuth();

  // Reviews state
  const [reviews, setReviews] = useState([]);
  const [avgRating, setAvgRating] = useState(0);
  const [reviewsCount, setReviewsCount] = useState(0);
  const [userRating, setUserRating] = useState(5);
  const [userComment, setUserComment] = useState('');
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewMessage, setReviewMessage] = useState('');

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const { data } = await api.get(`/products/${id}`);
      setProduct(data);
      setSelectedImage(data.images?.[0] || data.image || '');
      await fetchReviews(data._id);
    } catch (error) {
      console.error('Error fetching product:', error);
    }
  };

  const fetchReviews = async (productId) => {
    try {
      const { data } = await api.get(`/products/${productId}/reviews`);
      setReviews(data.reviews || []);
      setAvgRating(data.avgRating || 0);
      setReviewsCount(data.reviewsCount || 0);
    } catch (err) {
      console.error('Failed to load reviews', err);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();

    if (!userComment.trim()) {
      setReviewMessage('Please write a review');
      setTimeout(() => setReviewMessage(''), 3000);
      return;
    }

    setReviewSubmitting(true);

    // Prepare review data
    const reviewData = {
      rating: userRating,
      comment: userComment,
    };

    if (user) {
      reviewData.userId = user._id;
    } else {
      if (guestName.trim()) reviewData.name = guestName.trim();
      if (guestEmail.trim()) reviewData.email = guestEmail.trim();
    }

    try {
      const config = user
        ? { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
        : {};

      // Log request for debugging
      console.log('Submitting review:', { productId: product._id, reviewData });

      const response = await api.post(`/products/${product._id}/reviews`, reviewData, config);
      
      console.log('Server response:', response.data);
      
      setReviewMessage('Review submitted! Thank you.');
      setUserComment('');
      setUserRating(5);
      setGuestName('');
      setGuestEmail('');
      await fetchReviews(product._id);
      setTimeout(() => setReviewMessage(''), 3000);
    } catch (err) {
      console.error('Review submission error:', err);
      
      // Extract detailed error message from server response
      let errorMsg = 'Error submitting review. Please try again.';
      if (err.response) {
        // Server responded with error status
        errorMsg = err.response.data?.error || err.response.data?.message || `Server error: ${err.response.status}`;
        console.error('Server error response:', err.response.data);
      } else if (err.request) {
        errorMsg = 'No response from server. Please check your network.';
      } else {
        errorMsg = err.message;
      }
      
      setReviewMessage(errorMsg);
      setTimeout(() => setReviewMessage(''), 5000);
    } finally {
      setReviewSubmitting(false);
    }
  };

  const getImageUrl = (raw) => {
    if (!raw) return 'https://via.placeholder.com/600x600?text=No+Image';
    if (raw.startsWith('http')) return raw;
    let baseUrl = api.defaults?.baseURL || '';
    if (baseUrl.endsWith('/api')) {
      baseUrl = baseUrl.slice(0, -4);
    } else if (baseUrl.endsWith('/api/')) {
      baseUrl = baseUrl.slice(0, -5);
    }
    const cleanPath = raw.startsWith('/') ? raw : `/${raw}`;
    return `${baseUrl}${cleanPath}`;
  };

  if (!product) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
      <div className="genz-loader">
        <span></span><span></span><span></span>
      </div>
    </div>
  );

  const productImages = (product.images?.length ? product.images : [product.image]).filter(Boolean);
  const detailImages = productImages.slice(0, 4);

  return (
    <>
      <Helmet>
        <title>{product.name} | GENZ Studio</title>
        <meta name="description" content={product.description} />
      </Helmet>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;600&display=swap');

        .pd-page {
          background: #ffffff;
          min-height: 100vh;
          padding: 60px 0 80px;
          font-family: 'DM Sans', sans-serif;
        }

        .pd-breadcrumb {
          font-size: 11px;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: #aaa;
          margin-bottom: 40px;
        }
        .pd-breadcrumb span { color: #555; }
        .pd-breadcrumb a { color: #aaa; text-decoration: none; }
        .pd-breadcrumb a:hover { color: #1a202c; }

        .pd-img-col {
          display: flex;
          align-items: flex-start;
          justify-content: center;
          gap: 14px;
        }
        .pd-img-frame {
          position: relative;
          width: 340px;
          max-width: 100%;
          border-radius: 16px;
          overflow: hidden;
          background: #f5f5f5;
          border: 1px solid #e8e8e8;
        }
        .pd-img-frame img {
          width: 100%;
          height: 340px;
          object-fit: cover;
          display: block;
          transition: transform 0.4s ease;
        }
        .pd-img-frame:hover img { transform: scale(1.03); }

        .pd-thumbs {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .pd-thumb-btn {
          width: 54px;
          height: 54px;
          border-radius: 50%;
          border: 2px solid #e8e8e8;
          padding: 2px;
          background: #fff;
          cursor: pointer;
          overflow: hidden;
          transition: border-color 0.2s, transform 0.2s;
        }
        .pd-thumb-btn.active { border-color: #1a202c; }
        .pd-thumb-btn:hover { transform: translateY(-1px); border-color: #1a202c; }
        .pd-thumb-btn img {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          object-fit: cover;
          display: block;
        }

        .pd-badge {
          position: absolute;
          top: 14px;
          left: 14px;
          background: #1a202c;
          color: #fff;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 0.15em;
          text-transform: uppercase;
          padding: 4px 10px;
          border-radius: 4px;
        }

        .pd-info-col { padding-left: 20px; }

        .pd-tag {
          display: inline-block;
          font-size: 10px;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: #999;
          margin-bottom: 12px;
        }

        .pd-name {
          font-family: 'Bebas Neue', sans-serif;
          font-size: clamp(2.2rem, 4vw, 3.2rem);
          color: #1a202c;
          letter-spacing: 0.04em;
          line-height: 1.05;
          margin: 0 0 16px;
        }

        .pd-price-row {
          display: flex;
          align-items: baseline;
          gap: 8px;
          margin-bottom: 20px;
        }
        .pd-price {
          font-size: 1.6rem;
          font-weight: 600;
          color: #1a202c;
          letter-spacing: 0.01em;
        }
        .pd-currency {
          font-size: 0.9rem;
          color: #999;
          font-weight: 400;
          letter-spacing: 0.06em;
          text-transform: uppercase;
        }

        .pd-divider {
          height: 1px;
          background: #ebebeb;
          margin: 20px 0;
        }

        .pd-desc {
          font-size: 0.92rem;
          color: #666;
          line-height: 1.75;
          margin-bottom: 24px;
          font-weight: 300;
        }

        .pd-info-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          margin-bottom: 28px;
        }
        .pd-info-card {
          background: #fafafa;
          border: 1px solid #ebebeb;
          border-radius: 12px;
          padding: 14px 16px;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .pd-info-card:hover { border-color: #d0d0d0; box-shadow: 0 2px 8px rgba(0,0,0,0.04); }
        .pd-info-card.full-width { grid-column: 1 / -1; }
        .pd-info-card-label {
          font-size: 9px;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: #1a202c;
          font-weight: 700;
          margin-bottom: 6px;
          display: flex;
          align-items: center;
          gap: 7px;
        }
        .pd-info-card-label svg { flex-shrink: 0; color: #1a202c; }
        .pd-info-card p {
          font-size: 0.8rem;
          color: #777;
          margin: 0;
          line-height: 1.6;
          font-weight: 300;
        }

        .pd-actions {
          display: flex;
          align-items: center;
          gap: 16px;
          margin-top: 28px;
          flex-wrap: wrap;
        }

        .pd-qty-wrap {
          display: flex;
          align-items: center;
          background: #fff;
          border: 1px solid #e0e0e0;
          border-radius: 40px;
          overflow: hidden;
        }
        .pd-qty-btn {
          width: 38px;
          height: 38px;
          background: transparent;
          border: none;
          color: #888;
          font-size: 1.1rem;
          cursor: pointer;
          transition: background 0.15s, color 0.15s;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .pd-qty-btn:hover { background: #f5f5f5; color: #1a202c; }
        .pd-qty-num {
          min-width: 34px;
          text-align: center;
          font-size: 0.88rem;
          font-weight: 500;
          color: #1a202c;
          border-left: 1px solid #e0e0e0;
          border-right: 1px solid #e0e0e0;
          height: 38px;
          line-height: 38px;
        }

        .pd-cart-btn {
          flex: 1;
          min-width: 160px;
          background: #1a202c;
          color: #fff;
          border: none;
          border-radius: 40px;
          padding: 0 28px;
          height: 44px;
          font-family: 'DM Sans', sans-serif;
          font-size: 0.82rem;
          font-weight: 700;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          cursor: pointer;
          transition: background 0.2s, transform 0.15s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }
        .pd-cart-btn:hover { background: #2d3748; transform: translateY(-1px); }
        .pd-cart-btn:active { transform: translateY(0); }
        .pd-cart-btn svg { width: 15px; height: 15px; }

        .pd-trust {
          display: flex;
          gap: 20px;
          margin-top: 28px;
          flex-wrap: wrap;
        }
        .pd-trust-item {
          display: flex;
          align-items: center;
          gap: 7px;
          font-size: 0.75rem;
          color: #999;
          font-weight: 400;
        }
        .pd-trust-item svg { color: #1a202c; flex-shrink: 0; }

        .review-section {
          margin-top: 48px;
          border-top: 1px solid #ebebeb;
          padding-top: 48px;
        }
        .review-summary {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          flex-wrap: wrap;
          margin-bottom: 24px;
        }
        .review-form {
          background: #fafafa;
          padding: 24px;
          border-radius: 16px;
          margin-bottom: 32px;
        }
        .guest-fields {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          margin-bottom: 16px;
        }
        .guest-fields input {
          padding: 10px 14px;
          border: 1px solid #e0e0e0;
          border-radius: 40px;
          font-family: 'DM Sans', sans-serif;
          font-size: 0.85rem;
        }
        .review-list {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .review-item {
          border-bottom: 1px solid #f0f0f0;
          padding-bottom: 20px;
        }
        .review-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 8px;
          flex-wrap: wrap;
        }
        .review-stars {
          display: flex;
          gap: 2px;
        }
        .review-stars span {
          font-size: 14px;
          color: #f5a623;
        }
        .review-date {
          font-size: 0.7rem;
          color: #aaa;
          margin-left: auto;
        }
        .review-comment {
          font-size: 0.88rem;
          color: #555;
          line-height: 1.6;
          margin-top: 8px;
        }
        .review-user {
          font-weight: 600;
          font-size: 0.8rem;
          color: #1a202c;
        }
        .star-input {
          display: inline-flex;
          gap: 8px;
          margin-bottom: 16px;
        }
        .star-input span {
          cursor: pointer;
          font-size: 24px;
          color: #ddd;
          transition: color 0.1s;
        }
        .star-input span.selected {
          color: #f5a623;
        }
        .rating-input-label {
          font-size: 0.8rem;
          font-weight: 600;
          margin-right: 12px;
        }

        .genz-loader { display: flex; gap: 6px; }
        .genz-loader span {
          width: 8px; height: 8px;
          background: #1a202c;
          border-radius: 50%;
          animation: ldot 0.8s infinite ease-in-out;
        }
        .genz-loader span:nth-child(2) { animation-delay: 0.15s; }
        .genz-loader span:nth-child(3) { animation-delay: 0.3s; }
        @keyframes ldot {
          0%, 80%, 100% { transform: scale(0.6); opacity: 0.3; }
          40% { transform: scale(1); opacity: 1; }
        }

        @media (max-width: 768px) {
          .pd-page { padding: 34px 0 58px; overflow-x: hidden; }
          .pd-page .container { padding-left: 18px; padding-right: 18px; max-width: 100%; }
          .pd-breadcrumb { margin-bottom: 24px; word-break: break-word; line-height: 1.8; }
          .pd-info-col { padding-left: 12px; padding-right: 12px; margin-top: 28px; }
          .pd-img-col { flex-direction: column-reverse; align-items: stretch; }
          .pd-thumbs { flex-direction: row; justify-content: center; }
          .pd-img-frame { width: 100%; }
          .pd-img-frame img { height: 280px; }
          .pd-name { font-size: 2rem; word-break: break-word; }
          .pd-desc { word-break: break-word; }
          .pd-info-grid { grid-template-columns: 1fr; }
          .pd-info-card { padding: 14px; }
          .pd-actions { gap: 12px; }
          .pd-cart-btn { width: 100%; flex-basis: 100%; }
          .guest-fields { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="pd-page">
        <Container>
          <div className="pd-breadcrumb">
            <a href="/">Home</a> &nbsp;/&nbsp; <a href="/shop">Shop</a> &nbsp;/&nbsp; <span>{product.name}</span>
          </div>

          <Row className="g-4 align-items-start">
            <Col md={5} className="pd-img-col">
              {detailImages.length > 1 && (
                <div className="pd-thumbs">
                  {detailImages.map((image, index) => (
                    <button
                      key={`${image}-${index}`}
                      type="button"
                      className={`pd-thumb-btn ${selectedImage === image ? 'active' : ''}`}
                      onClick={() => setSelectedImage(image)}
                      aria-label={`View product image ${index + 1}`}
                    >
                      <img src={getImageUrl(image)} alt={`${product.name} ${index + 1}`} />
                    </button>
                  ))}
                </div>
              )}
              <div className="pd-img-frame">
                <Image src={getImageUrl(selectedImage || productImages[0])} fluid alt={product.name} />
                <div className="pd-badge">New</div>
              </div>
            </Col>

            <Col md={7} className="pd-info-col">
              <div className="pd-tag">GENZ Skin Studio</div>
              <h1 className="pd-name">{product.name}</h1>
              <div className="pd-price-row">
                <span className="pd-currency">PKR</span>
                <span className="pd-price">{product.price.toLocaleString()}</span>
              </div>
              <div className="pd-divider" />
              <p className="pd-desc">{product.description}</p>

              {(product.whyYoullLoveIt || product.perfectFor || product.ingredients || product.howToUse) && (
                <div className="pd-info-grid">
                  {product.whyYoullLoveIt && (
                    <div className="pd-info-card">
                      <div className="pd-info-card-label">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
                        Why You'll Love It
                      </div>
                      <p>{product.whyYoullLoveIt}</p>
                    </div>
                  )}
                  {product.perfectFor && (
                    <div className="pd-info-card">
                      <div className="pd-info-card-label">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>
                        Perfect For
                      </div>
                      <p>{product.perfectFor}</p>
                    </div>
                  )}
                  {product.ingredients && (
                    <div className={`pd-info-card ${!product.howToUse ? 'full-width' : ''}`}>
                      <div className="pd-info-card-label">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2v-4M9 21H5a2 2 0 0 1-2-2v-4m0 0h18"/></svg>
                        Ingredients
                      </div>
                      <p>{product.ingredients}</p>
                    </div>
                  )}
                  {product.howToUse && (
                    <div className={`pd-info-card ${!product.ingredients ? 'full-width' : ''}`}>
                      <div className="pd-info-card-label">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2a7 7 0 0 1 7 7c0 4-3 6-4 9H9c-1-3-4-5-4-9a7 7 0 0 1 7-7z"/><path d="M9 17v1a3 3 0 0 0 6 0v-1"/></svg>
                        How to Use
                      </div>
                      <p>{product.howToUse}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Real-time Stock Inventory Indicator */}
              <div style={{ marginTop: '20px', fontSize: '0.88rem', fontWeight: 600 }}>
                {product.stock === 0 ? (
                  <span style={{ color: '#dc3545', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <span style={{ width: '8px', height: '8px', backgroundColor: '#dc3545', borderRadius: '50%', display: 'inline-block' }} /> Out of Stock
                  </span>
                ) : product.stock <= 10 ? (
                  <span style={{ color: '#ffc107', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <span style={{ width: '8px', height: '8px', backgroundColor: '#ffc107', borderRadius: '50%', display: 'inline-block' }} /> 🔥 Only {product.stock} units remaining!
                  </span>
                ) : (
                  <span style={{ color: '#198754', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <span style={{ width: '8px', height: '8px', backgroundColor: '#198754', borderRadius: '50%', display: 'inline-block' }} /> {product.stock} units in stock
                  </span>
                )}
              </div>

              <div className="pd-actions">
                <div className="pd-qty-wrap">
                  <button className="pd-qty-btn" onClick={() => setQuantity(Math.max(1, quantity - 1))} disabled={product.stock === 0}>−</button>
                  <span className="pd-qty-num">{product.stock === 0 ? 0 : quantity}</span>
                  <button className="pd-qty-btn" onClick={() => setQuantity(Math.min(product.stock, quantity + 1))} disabled={product.stock === 0 || quantity >= product.stock}>+</button>
                </div>
                <button 
                  className="pd-cart-btn" 
                  onClick={() => addToCart(quantity)}
                  disabled={product.stock === 0}
                  style={product.stock === 0 ? { backgroundColor: '#888', cursor: 'not-allowed' } : {}}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
                  {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                </button>
              </div>

              <div className="pd-trust">
                <div className="pd-trust-item"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg> Clean Ingredients</div>
                <div className="pd-trust-item"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg> Dermatologist Tested</div>
                <div className="pd-trust-item"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="1" y="3" width="15" height="13" rx="1"/><path d="M16 8h4l3 5v3h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg> Fast Delivery</div>
                <div className="pd-trust-item"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg> Made in Pakistan</div>
              </div>

              {/* REVIEWS SECTION (guest-friendly) */}
              <div className="review-section">
                <div className="review-summary">
                  <h3 style={{ fontFamily: 'Bebas Neue', fontSize: '1.8rem', letterSpacing: '0.03em', margin: 0 }}>CUSTOMER REVIEWS</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ display: 'flex', gap: '2px' }}>
                      {[1,2,3,4,5].map(star => (
                        <span key={star} style={{ fontSize: '20px', color: star <= avgRating ? '#f5a623' : '#ddd' }}>★</span>
                      ))}
                    </div>
                    <span style={{ fontWeight: 500 }}>{avgRating.toFixed(1)} out of 5</span>
                    <span style={{ color: '#888' }}>({reviewsCount} reviews)</span>
                  </div>
                </div>

                <div className="review-form">
                  <form onSubmit={handleSubmitReview}>
                    <div style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                      <span className="rating-input-label">Your Rating:</span>
                      <div className="star-input">
                        {[1,2,3,4,5].map(star => (
                          <span
                            key={star}
                            onClick={() => setUserRating(star)}
                            className={star <= userRating ? 'selected' : ''}
                          >★</span>
                        ))}
                      </div>
                    </div>

                    {!user && (
                      <div className="guest-fields">
                        <input
                          type="text"
                          placeholder="Your name (optional, default: Guest)"
                          value={guestName}
                          onChange={(e) => setGuestName(e.target.value)}
                        />
                        <input
                          type="email"
                          placeholder="Your email (optional)"
                          value={guestEmail}
                          onChange={(e) => setGuestEmail(e.target.value)}
                        />
                      </div>
                    )}

                    <textarea
                      rows="3"
                      placeholder="Write your review..."
                      value={userComment}
                      onChange={(e) => setUserComment(e.target.value)}
                      required
                      style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #e0e0e0', fontFamily: 'DM Sans, sans-serif', marginBottom: '16px' }}
                    />

                    <button
                      type="submit"
                      disabled={reviewSubmitting}
                      style={{ background: '#1a202c', color: '#fff', border: 'none', borderRadius: '40px', padding: '10px 24px', fontWeight: 600, cursor: 'pointer' }}
                    >
                      {reviewSubmitting ? 'Submitting...' : 'Submit Review'}
                    </button>

                    {reviewMessage && (
                      <p style={{ marginTop: '12px', fontSize: '0.8rem', color: reviewMessage.includes('Thank') ? '#2e7d32' : '#d32f2f' }}>
                        {reviewMessage}
                      </p>
                    )}
                  </form>
                </div>

                <div className="review-list">
                  {reviews.length === 0 ? (
                    <p style={{ textAlign: 'center', color: '#888', padding: '20px' }}>No reviews yet. Be the first to review!</p>
                  ) : (
                    reviews.map((review, idx) => (
                      <div key={idx} className="review-item">
                        <div className="review-header">
                          <div className="review-stars">
                            {[1,2,3,4,5].map(star => (
                              <span key={star} style={{ color: star <= review.rating ? '#f5a623' : '#ddd' }}>★</span>
                            ))}
                          </div>
                          <span className="review-user">{review.name || review.user?.name || 'Guest'}</span>
                          <span className="review-date">{new Date(review.createdAt).toLocaleDateString()}</span>
                        </div>
                        <p className="review-comment">{review.comment}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </Col>
          </Row>
        </Container>
      </div>

      <SideCart />
      <Footer />
    </>
  );
};

export default ProductDetail;
