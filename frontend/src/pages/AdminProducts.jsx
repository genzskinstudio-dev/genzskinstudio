import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Alert, Image, Card, Row, Col } from 'react-bootstrap';
import { motion } from 'framer-motion';
import api from '../services/api';

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '', price: '', description: '', category: '',
    featured: false, newArrival: false, stock: 10,
    // NEW FIELDS
    whyYoullLoveIt: '',
    perfectFor: '',
    ingredients: '',
    howToUse: '',
  });
  const [imageFiles, setImageFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [productsRes, categoriesRes] = await Promise.all([
        api.get('/products'),
        api.get('/categories'),
      ]);
      setProducts(productsRes.data);
      setCategories(categoriesRes.data);
    } catch (error) { console.error(error); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const formDataToSend = new FormData();
    // Append all form fields, including the new ones
    Object.keys(formData).forEach(key => formDataToSend.append(key, formData[key]));
    imageFiles.forEach(file => formDataToSend.append('images', file));

    try {
      const config = { headers: { 'Content-Type': 'multipart/form-data' } };
      if (editingProduct) {
        await api.put(`/products/${editingProduct._id}`, formDataToSend, config);
      } else {
        await api.post('/products', formDataToSend, config);
      }
      fetchData();
      handleCloseModal();
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to save product');
    } finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Remove this product from inventory?')) {
      await api.delete(`/products/${id}`);
      fetchData();
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      price: product.price,
      description: product.description,
      category: product.category?._id || product.category,
      featured: product.featured,
      newArrival: product.newArrival,
      stock: product.stock,
      // NEW FIELDS - fallback to empty string if not present
      whyYoullLoveIt: product.whyYoullLoveIt || '',
      perfectFor: product.perfectFor || '',
      ingredients: product.ingredients || '',
      howToUse: product.howToUse || '',
    });
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingProduct(null);
    setFormData({
      name: '', price: '', description: '', category: '',
      featured: false, newArrival: false, stock: 10,
      whyYoullLoveIt: '',
      perfectFor: '',
      ingredients: '',
      howToUse: '',
    });
    setImageFiles([]);
  };

  const imageUrl = (product) => {
    const raw = product.image || product.images?.[0];
    return `${import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000'}${raw}`;
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="d-flex justify-content-between align-items-end mb-4">
        <div>
          <h4 className="fw-black text-uppercase tracking-tighter m-0">Inventory Manage</h4>
          <p className="text-muted small mb-0 uppercase tracking-widest">Total Products: {products.length}</p>
        </div>
        <Button variant="dark" className="rounded-0 px-4 fw-bold small text-uppercase" onClick={() => setShowModal(true)}>
          + Add Product
        </Button>
      </div>

      <Card className="border-0 shadow-sm rounded-0 overflow-hidden">
        <Table hover responsive className="mb-0 align-middle border-0">
          <thead className="bg-light border-bottom">
            <tr className="text-uppercase small fw-black tracking-widest text-muted">
              <th className="py-3 ps-4">Ref</th>
              <th className="py-3">Details</th>
              <th className="py-3">Category</th>
              <th className="py-3">Stock</th>
              <th className="py-3">Flags</th>
              <th className="py-3 text-end pe-4">Actions</th>
             </tr>
          </thead>
          <tbody>
            {products.map(product => (
              <tr key={product._id} className="border-bottom">
                <td className="ps-4">
                  <Image src={imageUrl(product)} width="50" height="55" className="rounded-1 border shadow-sm" style={{ objectFit: 'cover' }} />
                 </td>
                <td>
                  <div className="fw-bold text-dark mb-0">{product.name}</div>
                  <div className="text-muted small fw-black">PKR {product.price.toLocaleString()}</div>
                 </td>
                <td className="small text-uppercase fw-semibold">{product.category?.name || 'Uncategorized'}</td>
                <td>
                  <span className={`fw-bold small ${product.stock < 5 ? 'text-danger' : 'text-dark'}`}>
                    {product.stock} Units
                  </span>
                 </td>
                <td>
                  <div className="d-flex gap-1">
                    {product.featured && <span className="badge bg-dark rounded-0 px-2" style={{fontSize:'8px'}}>FEATURED</span>}
                    {product.newArrival && <span className="badge bg-outline-dark border border-dark text-dark rounded-0 px-2" style={{fontSize:'8px'}}>NEW</span>}
                  </div>
                 </td>
                <td className="text-end pe-4">
                  <Button variant="link" className="text-dark p-0 me-3 fw-bold small uppercase text-decoration-none" onClick={() => handleEdit(product)}>Edit</Button>
                  <Button variant="link" className="text-danger p-0 fw-bold small uppercase text-decoration-none" onClick={() => handleDelete(product._id)}>Delete</Button>
                 </td>
               </tr>
            ))}
          </tbody>
        </Table>
      </Card>

      <Modal show={showModal} onHide={handleCloseModal} size="lg" centered>
        <div className="p-3">
          <Modal.Header closeButton className="border-0 pb-0">
            <Modal.Title className="fw-black text-uppercase tracking-tighter">
              {editingProduct ? 'Modify Product' : 'Register New Item'}
            </Modal.Title>
          </Modal.Header>
          <Form onSubmit={handleSubmit}>
            <Modal.Body className="py-4">
              {error && <Alert variant="danger" className="rounded-0 small">{error}</Alert>}
              <Row>
                <Col md={8}>
                  <Form.Group className="mb-3">
                    <Form.Label className="small fw-bold uppercase text-muted">Product Name</Form.Label>
                    <Form.Control className="rounded-0 border-dark" type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label className="small fw-bold uppercase text-muted">Price (PKR)</Form.Label>
                    <Form.Control className="rounded-0 border-dark" type="number" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} required />
                  </Form.Group>
                </Col>
              </Row>
              <Form.Group className="mb-3">
                <Form.Label className="small fw-bold uppercase text-muted">Full Description</Form.Label>
                <Form.Control className="rounded-0 border-dark" as="textarea" rows={3} value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} required />
              </Form.Group>

              {/* NEW SECTION: additional product details */}
              <Form.Group className="mb-3">
                <Form.Label className="small fw-bold uppercase text-muted">Why You’ll Love It</Form.Label>
                <Form.Control className="rounded-0 border-dark" as="textarea" rows={2} value={formData.whyYoullLoveIt} onChange={(e) => setFormData({ ...formData, whyYoullLoveIt: e.target.value })} />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label className="small fw-bold uppercase text-muted">Perfect For</Form.Label>
                <Form.Control className="rounded-0 border-dark" as="textarea" rows={2} value={formData.perfectFor} onChange={(e) => setFormData({ ...formData, perfectFor: e.target.value })} />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label className="small fw-bold uppercase text-muted">Ingredients</Form.Label>
                <Form.Control className="rounded-0 border-dark" as="textarea" rows={2} value={formData.ingredients} onChange={(e) => setFormData({ ...formData, ingredients: e.target.value })} />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label className="small fw-bold uppercase text-muted">How to Use</Form.Label>
                <Form.Control className="rounded-0 border-dark" as="textarea" rows={2} value={formData.howToUse} onChange={(e) => setFormData({ ...formData, howToUse: e.target.value })} />
              </Form.Group>

              <Row>
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label className="small fw-bold uppercase text-muted">Category</Form.Label>
                    <Form.Select className="rounded-0 border-dark" value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} required>
                      <option value="">Select Category</option>
                      {categories.map(cat => <option key={cat._id} value={cat._id}>{cat.name}</option>)}
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label className="small fw-bold uppercase text-muted">Stock Quantity</Form.Label>
                    <Form.Control className="rounded-0 border-dark" type="number" min="0" value={formData.stock} onChange={(e) => setFormData({ ...formData, stock: parseInt(e.target.value) || 0 })} required />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label className="small fw-bold uppercase text-muted">Product Media</Form.Label>
                    <Form.Control
                      className="rounded-0 border-dark"
                      type="file"
                      onChange={(e) => setImageFiles(Array.from(e.target.files || []))}
                      accept="image/*"
                      multiple
                      required={!editingProduct}
                    />
                    <Form.Text className="text-muted small">
                      Upload 6 images. Existing images stay unchanged while editing unless you choose new files.
                    </Form.Text>
                  </Form.Group>
                </Col>
              </Row>
              <div className="d-flex gap-4 mt-2">
                <Form.Check type="checkbox" label={<span className="small fw-bold uppercase">Featured</span>} checked={formData.featured} onChange={(e) => setFormData({ ...formData, featured: e.target.checked })} />
                <Form.Check type="checkbox" label={<span className="small fw-bold uppercase">New Arrival</span>} checked={formData.newArrival} onChange={(e) => setFormData({ ...formData, newArrival: e.target.checked })} />
              </div>
            </Modal.Body>
            <Modal.Footer className="border-0">
              <Button variant="light" className="rounded-0 px-4 fw-bold uppercase small" onClick={handleCloseModal}>Cancel</Button>
              <Button type="submit" variant="dark" className="rounded-0 px-4 fw-bold uppercase small" disabled={loading}>{loading ? 'Uploading...' : 'Confirm Inventory'}</Button>
            </Modal.Footer>
          </Form>
        </div>
      </Modal>
    </motion.div>
  );
};

export default AdminProducts;
