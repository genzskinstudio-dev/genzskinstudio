import React, { useState, useEffect } from 'react';
import { Card, Form, Button, Row, Col, Alert, Image } from 'react-bootstrap';
import { motion } from 'framer-motion';
import api from '../services/api';

const AdminHero = () => {
  const [formData, setFormData] = useState({
    tagline: '',
    titleLine1: '',
    titleLine2Outline: '',
    titleLine3: '',
    subtitle: '',
    buttonText: '',
  });
  const [currentBgImage, setCurrentBgImage] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchHeroData();
  }, []);

  const fetchHeroData = async () => {
    try {
      const { data } = await api.get('/hero');
      if (data) {
        setFormData({
          tagline: data.tagline || '',
          titleLine1: data.titleLine1 || '',
          titleLine2Outline: data.titleLine2Outline || '',
          titleLine3: data.titleLine3 || '',
          subtitle: data.subtitle || '',
          buttonText: data.buttonText || '',
        });
        setCurrentBgImage(data.bgImage || '');
      }
    } catch (err) {
      console.error('Error fetching hero data:', err);
      setError('Failed to fetch Hero settings.');
    } finally {
      setFetching(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    const formDataToSend = new FormData();
    Object.keys(formData).forEach((key) => {
      formDataToSend.append(key, formData[key]);
    });
    if (imageFile) {
      formDataToSend.append('image', imageFile);
    }

    try {
      const config = { headers: { 'Content-Type': 'multipart/form-data' } };
      const { data } = await api.put('/hero', formDataToSend, config);
      setSuccess('Hero section settings updated successfully!');
      if (data) {
        setCurrentBgImage(data.bgImage || '');
        setImageFile(null);
        setImagePreview('');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update Hero settings.');
    } finally {
      setLoading(false);
    }
  };

  const getFullImageUrl = (path) => {
    if (!path) return '';
    const base = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    return `${base}${cleanPath}`;
  };

  if (fetching) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-dark" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <div className="d-flex justify-content-between align-items-end mb-4">
        <div>
          <h4 className="fw-black text-uppercase tracking-tighter m-0">Hero Section CRUD</h4>
          <p className="text-muted small mb-0 uppercase tracking-widest">Configure your main homepage presentation</p>
        </div>
      </div>

      {error && <Alert variant="danger" className="rounded-0 small">{error}</Alert>}
      {success && <Alert variant="success" className="rounded-0 small">{success}</Alert>}

      <Row className="g-4">
        {/* Form Column */}
        <Col lg={7}>
          <Card className="border-0 shadow-sm rounded-0 p-4">
            <Form onSubmit={handleSubmit}>
              <Form.Group className="mb-4">
                <Form.Label className="small fw-bold text-uppercase text-muted">Tagline</Form.Label>
                <Form.Control
                  className="rounded-0 border-dark"
                  type="text"
                  placeholder="e.g. Est. 2025 — Skincare Reimagined"
                  value={formData.tagline}
                  onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                  required
                />
              </Form.Group>

              <Row>
                <Col md={4}>
                  <Form.Group className="mb-4">
                    <Form.Label className="small fw-bold text-uppercase text-muted">Title Line 1</Form.Label>
                    <Form.Control
                      className="rounded-0 border-dark"
                      type="text"
                      placeholder="e.g. GLOW UP"
                      value={formData.titleLine1}
                      onChange={(e) => setFormData({ ...formData, titleLine1: e.target.value })}
                      required
                    />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group className="mb-4">
                    <Form.Label className="small fw-bold text-uppercase text-muted">Title Line 2 (Outline)</Form.Label>
                    <Form.Control
                      className="rounded-0 border-dark"
                      type="text"
                      placeholder="e.g. WITH GENZ"
                      value={formData.titleLine2Outline}
                      onChange={(e) => setFormData({ ...formData, titleLine2Outline: e.target.value })}
                      required
                    />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group className="mb-4">
                    <Form.Label className="small fw-bold text-uppercase text-muted">Title Line 3</Form.Label>
                    <Form.Control
                      className="rounded-0 border-dark"
                      type="text"
                      placeholder="e.g. SKIN STUDIO"
                      value={formData.titleLine3}
                      onChange={(e) => setFormData({ ...formData, titleLine3: e.target.value })}
                      required
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Form.Group className="mb-4">
                <Form.Label className="small fw-bold text-uppercase text-muted">Subtitle Description</Form.Label>
                <Form.Control
                  className="rounded-0 border-dark"
                  as="textarea"
                  rows={3}
                  placeholder="Describe your skincare philosophy..."
                  value={formData.subtitle}
                  onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                  required
                />
              </Form.Group>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-4">
                    <Form.Label className="small fw-bold text-uppercase text-muted">Button Action Text</Form.Label>
                    <Form.Control
                      className="rounded-0 border-dark"
                      type="text"
                      placeholder="e.g. Shop Now"
                      value={formData.buttonText}
                      onChange={(e) => setFormData({ ...formData, buttonText: e.target.value })}
                      required
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-4">
                    <Form.Label className="small fw-bold text-uppercase text-muted">Hero Background Image</Form.Label>
                    <Form.Control
                      className="rounded-0 border-dark"
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                    />
                    <Form.Text className="text-muted">
                      Recommended: High resolution, dark/grayscale aesthetic
                    </Form.Text>
                  </Form.Group>
                </Col>
              </Row>

              <div className="d-flex justify-content-end gap-2 mt-2">
                <Button
                  type="submit"
                  variant="dark"
                  className="rounded-0 px-5 py-2 fw-bold text-uppercase small"
                  disabled={loading}
                >
                  {loading ? 'Saving Changes...' : 'Update Hero Section'}
                </Button>
              </div>
            </Form>
          </Card>
        </Col>

        {/* Live Preview Column */}
        <Col lg={5}>
          <Card className="border-0 shadow-sm rounded-0 p-4 bg-dark text-white min-vh-50 d-flex flex-column justify-content-between position-relative overflow-hidden" style={{ minHeight: '400px' }}>
            {/* Background image container inside Card */}
            <div 
              style={{
                position: 'absolute',
                inset: 0,
                backgroundImage: `url(${imagePreview || getFullImageUrl(currentBgImage) || '/final.png'})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                opacity: 0.3,
                zIndex: 0,
              }}
            />
            
            <div className="position-relative" style={{ zIndex: 1 }}>
              <div className="border border-secondary p-1 px-3 d-inline-block rounded-pill text-uppercase mb-3" style={{ fontSize: '9px', letterSpacing: '2px', color: '#ffc107', borderColor: '#ffc107' }}>
                {formData.tagline || 'Tagline Placeholder'}
              </div>
              <h2 className="fw-black text-uppercase m-0 tracking-tighter" style={{ fontSize: '2.2rem', lineHeight: '1.1' }}>
                {formData.titleLine1 || 'GLOW UP'}
                <br />
                <span style={{ WebkitTextStroke: '1px #white', color: 'transparent' }}>
                  {formData.titleLine2Outline || 'WITH GENZ'}
                </span>
                <br />
                {formData.titleLine3 || 'SKIN STUDIO'}
              </h2>
              <p className="text-muted small mt-3" style={{ maxWidth: '300px', lineHeight: 1.6 }}>
                {formData.subtitle || 'Subtitle content will appear here...'}
              </p>
            </div>

            <div className="mt-4 position-relative" style={{ zIndex: 1 }}>
              <Button 
                variant="warning" 
                className="rounded-pill px-4 fw-bold text-uppercase text-dark"
                style={{ fontSize: '10px', backgroundColor: '#ffc107', border: 'none' }}
              >
                {formData.buttonText || 'Shop Now'}
              </Button>
            </div>
            
            <div className="position-absolute bottom-2 end-2 text-white-50" style={{ fontSize: '9px', zIndex: 1, bottom: '15px', right: '15px' }}>
              LIVE PREVIEW AESTHETIC
            </div>
          </Card>
        </Col>
      </Row>
    </motion.div>
  );
};

export default AdminHero;
