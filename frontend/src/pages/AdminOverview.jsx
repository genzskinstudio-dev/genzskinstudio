import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Spinner, Table, Button, Badge } from 'react-bootstrap';
import { motion } from 'framer-motion';
import api from '../services/api';

const AdminOverview = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const { data } = await api.get('/orders/stats');
      setStats(data);
    } catch (err) {
      console.error('Failed to load dashboard statistics:', err);
      setError(err.response?.data?.message || 'Error connecting to analytics database.');
    } finally {
      setLoading(false);
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: (i) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: i * 0.08,
        duration: 0.4,
        ease: 'easeOut',
      },
    }),
  };

  const getStatusBadge = (status) => {
    const styles = {
      pending: { bg: '#fff3cd', color: '#856404', text: 'PENDING' },
      dispatched: { bg: '#cce5ff', color: '#004085', text: 'IN TRANSIT' },
      delivered: { bg: '#d4edda', color: '#155724', text: 'COMPLETED' },
    };
    const current = styles[status] || styles.pending;
    return (
      <span className="px-3 py-1 rounded-pill fw-bold text-uppercase" style={{ backgroundColor: current.bg, color: current.color, fontSize: '9px', letterSpacing: '0.5px' }}>
        {current.text}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center py-5">
        <div className="text-center py-5">
          <Spinner animation="border" variant="dark" />
          <p className="mt-3 text-uppercase tracking-wider small fw-bold">Loading Business Metrics...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="border-0 shadow-sm rounded-0 p-4 text-center my-4">
        <h5 className="text-danger fw-bold text-uppercase mb-2">Error Connecting</h5>
        <p className="text-muted small mb-3">{error}</p>
        <Button variant="dark" className="rounded-0 text-uppercase fw-bold mx-auto px-4" onClick={fetchStats} style={{ width: 'fit-content', fontSize: '12px' }}>
          Retry
        </Button>
      </Card>
    );
  }

  const kpis = [
    {
      title: 'Total Revenue',
      value: `PKR ${stats.totalRevenue.toLocaleString()}`,
      subtitle: 'All completed & pending sales',
      gradient: 'linear-gradient(135deg, #1e1e1e 0%, #3e3e3e 100%)',
      textColor: '#ffffff',
      metaColor: 'rgba(255,255,255,0.6)'
    },
    {
      title: 'Total Orders',
      value: stats.totalOrders.toLocaleString(),
      subtitle: 'Gross package transactions',
      gradient: 'linear-gradient(135deg, #ffffff 0%, #f7f7f5 100%)',
      textColor: '#000000',
      metaColor: '#777777',
      border: '1px solid #eaeaea'
    },
    {
      title: 'Avg Order Value (AOV)',
      value: `PKR ${Math.round(stats.aov).toLocaleString()}`,
      subtitle: 'Average spending per basket',
      gradient: 'linear-gradient(135deg, #ffffff 0%, #f7f7f5 100%)',
      textColor: '#000000',
      metaColor: '#777777',
      border: '1px solid #eaeaea'
    },
    {
      title: 'Newsletter Squad',
      value: stats.subscribersCount.toLocaleString(),
      subtitle: 'Active e-mail subscribers',
      gradient: 'linear-gradient(135deg, #ffffff 0%, #f7f7f5 100%)',
      textColor: '#000000',
      metaColor: '#777777',
      border: '1px solid #eaeaea'
    }
  ];

  return (
    <div>
      {/* KPI CARDS GRID */}
      <Row className="g-4 mb-5">
        {kpis.map((kpi, idx) => (
          <Col key={idx} xs={12} sm={6} lg={3}>
            <motion.div
              custom={idx}
              initial="hidden"
              animate="visible"
              variants={cardVariants}
              whileHover={{ y: -3, transition: { duration: 0.15 } }}
            >
              <Card 
                className="h-100 rounded-3 border-0 overflow-hidden shadow-sm"
                style={{ 
                  background: kpi.gradient, 
                  color: kpi.textColor,
                  border: kpi.border || 'none'
                }}
              >
                <Card.Body className="p-4 d-flex flex-column justify-content-between">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <span className="text-uppercase fw-bold tracking-wider" style={{ fontSize: '10px', color: kpi.metaColor }}>
                      {kpi.title}
                    </span>
                    <span className="rounded-pill px-2 py-1 fw-bold text-uppercase" style={{ fontSize: '9px', background: kpi.textColor === '#ffffff' ? 'rgba(255,255,255,0.14)' : '#f0f0f0', color: kpi.metaColor }}>
                      Live
                    </span>
                  </div>
                  <div>
                    <h3 className="fw-black mb-1 m-0 tracking-tight" style={{ fontSize: '26px' }}>{kpi.value}</h3>
                    <small className="small fw-semibold mt-1 d-block" style={{ fontSize: '10px', color: kpi.metaColor }}>
                      {kpi.subtitle}
                    </small>
                  </div>
                </Card.Body>
              </Card>
            </motion.div>
          </Col>
        ))}
      </Row>

      <Row className="g-4">
        {/* RECENT ORDERS TABLE */}
        <Col lg={8}>
          <Card className="border-0 shadow-sm rounded-3 overflow-hidden">
            <Card.Header className="bg-white border-0 py-3 ps-4 d-flex justify-content-between align-items-center">
              <h5 className="fw-black text-uppercase tracking-tighter mb-0" style={{ fontSize: '14px' }}>
                Recent E-Commerce Drops
              </h5>
              <span className="badge bg-dark rounded-pill fw-bold" style={{ fontSize: '10px' }}>NEW ORDERS</span>
            </Card.Header>
            <Table hover responsive className="mb-0 align-middle border-0" style={{ fontSize: '13px' }}>
              <thead className="bg-light">
                <tr className="small text-uppercase fw-bold tracking-wider text-muted">
                  <th className="py-3 ps-4">Order ID</th>
                  <th className="py-3">Client</th>
                  <th className="py-3">Amount</th>
                  <th className="py-3">Status</th>
                  <th className="py-3 text-end pe-4">Fulfillment</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentOrders.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center py-4 text-muted">
                      No orders registered yet. Set up checkout to test!
                    </td>
                  </tr>
                ) : (
                  stats.recentOrders.map(order => (
                    <tr key={order._id} className="border-bottom">
                      <td className="ps-4 fw-bold font-monospace text-muted" style={{ fontSize: '11px' }}>
                        #{order._id.slice(-6).toUpperCase()}
                      </td>
                      <td className="fw-bold">{order.shippingDetails?.firstName} {order.shippingDetails?.lastName || ''}</td>
                      <td className="fw-black">PKR {order.totalPrice.toLocaleString()}</td>
                      <td>{getStatusBadge(order.status)}</td>
                      <td className="text-end pe-4">
                        <Button
                          variant="outline-secondary"
                          className="rounded-0 px-2 py-1 align-items-center"
                          style={{ fontSize: '11px', borderColor: '#eaeaea' }}
                          onClick={() => window.open(`/admin/invoice/${order._id}`, '_blank')}
                          title="Print Packing Slip"
                        >
                          Print
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </Table>
          </Card>
        </Col>

        {/* FULFILLMENT BREAKDOWN & STOCK STATUS */}
        <Col lg={4}>
          <Card className="border-0 shadow-sm rounded-3 mb-4 p-4 h-100">
            <h5 className="fw-black text-uppercase tracking-tighter mb-4" style={{ fontSize: '14px' }}>
              Order Fulfillment Ratios
            </h5>
            
            <div className="mb-4">
              <div className="d-flex justify-content-between mb-1 small fw-bold">
                <span className="text-uppercase text-muted">Pending Verification</span>
                <span className="text-warning">{stats.statusCounts.pending} Orders</span>
              </div>
              <div className="progress rounded-pill" style={{ height: '7px' }}>
                <div 
                  className="progress-bar bg-warning rounded-pill" 
                  role="progressbar" 
                  style={{ width: `${stats.totalOrders > 0 ? (stats.statusCounts.pending / stats.totalOrders) * 100 : 0}%` }}
                ></div>
              </div>
            </div>

            <div className="mb-4">
              <div className="d-flex justify-content-between mb-1 small fw-bold">
                <span className="text-uppercase text-muted">Dispatched (In Transit)</span>
                <span className="text-primary">{stats.statusCounts.dispatched} Orders</span>
              </div>
              <div className="progress rounded-pill" style={{ height: '7px' }}>
                <div 
                  className="progress-bar bg-primary rounded-pill" 
                  role="progressbar" 
                  style={{ width: `${stats.totalOrders > 0 ? (stats.statusCounts.dispatched / stats.totalOrders) * 100 : 0}%` }}
                ></div>
              </div>
            </div>

            <div className="mb-4">
              <div className="d-flex justify-content-between mb-1 small fw-bold">
                <span className="text-uppercase text-muted">Delivered (Completed)</span>
                <span className="text-success">{stats.statusCounts.delivered} Orders</span>
              </div>
              <div className="progress rounded-pill" style={{ height: '7px' }}>
                <div 
                  className="progress-bar bg-success rounded-pill" 
                  role="progressbar" 
                  style={{ width: `${stats.totalOrders > 0 ? (stats.statusCounts.delivered / stats.totalOrders) * 100 : 0}%` }}
                ></div>
              </div>
            </div>

            <div className="bg-light p-3 border rounded-3 mt-auto text-center">
              <span className="d-block text-uppercase fw-bold text-muted mb-1" style={{ fontSize: '9px', letterSpacing: '0.5px' }}>
                Product SKU Inventory
              </span>
              <h4 className="fw-black m-0 text-dark">{stats.productsCount} Unique Items</h4>
              <small className="text-muted small">Registered in database</small>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default AdminOverview;
