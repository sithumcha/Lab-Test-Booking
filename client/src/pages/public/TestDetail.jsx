import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import testApi from '../../api/testApi';
import { useBooking } from '../../hooks/useBooking';
import formatLKR from '../../utils/formatLKR';
import { ArrowLeft, Clock, ShieldAlert, FlaskConical, Stethoscope, ShoppingBag } from 'lucide-react';

const TestDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addTest, chooseLab, selectedTests } = useBooking();
  const [testData, setTestData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTestDetails = async () => {
      setLoading(true);
      try {
        const res = await testApi.getTestDetailsBySlug(slug);
        setTestData(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load test details');
      } finally {
        setLoading(false);
      }
    };
    fetchTestDetails();
  }, [slug]);

  const handleBookNow = (lab, test) => {
    // 1. Add test to booking cart
    addTest(test);
    // 2. Select the chosen lab
    chooseLab(lab);
    // 3. Redirect to step 1 checkout
    navigate(`/book/${test._id}`);
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '100px', color: 'var(--text-secondary)' }}>Loading test details...</div>;
  }

  if (error || !testData) {
    return (
      <div className="container" style={{ padding: '80px 24px', textAlign: 'center' }}>
        <h2 style={{ color: 'var(--danger)', marginBottom: '16px' }}>{error || 'Test not found'}</h2>
        <Link to="/tests" className="btn btn-secondary">
          <ArrowLeft size={16} />
          Back to Tests Catalogue
        </Link>
      </div>
    );
  }

  const { test, labs } = testData;
  const isAlreadyInCart = selectedTests.some(t => t._id === test._id);

  return (
    <div className="container fade-in" style={{ padding: '40px 24px' }}>
      <Link to="/tests" style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        color: 'var(--text-secondary)',
        textDecoration: 'none',
        marginBottom: '30px',
        fontSize: '0.9rem',
        fontWeight: 600
      }}>
        <ArrowLeft size={16} />
        Back to Tests Catalog
      </Link>

      <div className="grid-3" style={{ alignItems: 'start' }}>
        {/* Test details */}
        <div className="glass-card" style={{ gridColumn: 'span 2', padding: '30px' }}>
          <span className="badge badge-info" style={{ marginBottom: '14px' }}>{test.category}</span>
          <h1 style={{ fontSize: '2.2rem', color: 'var(--text-primary)', marginBottom: '16px' }}>{test.name}</h1>
          <p className="text-secondary" style={{ marginBottom: '30px', fontSize: '1rem', lineHeight: '1.6' }}>
            {test.description}
          </p>

          <h3 style={{ fontSize: '1.2rem', color: 'var(--text-primary)', marginBottom: '16px' }}>Clinical Preparation Guide</h3>
          <div style={{
            background: 'rgba(251, 191, 36, 0.08)',
            border: '1px solid hsla(38, 92%, 50%, 0.3)',
            borderRadius: '12px',
            padding: '16px',
            display: 'flex',
            gap: '12px',
            alignItems: 'start',
            marginBottom: '30px'
          }}>
            <ShieldAlert size={20} color="var(--warning)" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <strong style={{ color: 'var(--text-primary)', fontSize: '0.9rem', display: 'block', marginBottom: '4px' }}>
                Before collection:
              </strong>
              <span className="text-secondary" style={{ fontSize: '0.85rem' }}>
                {test.preparation}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '30px', borderTop: '1px solid var(--border-color)', paddingTop: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <FlaskConical size={20} color="var(--primary)" />
              <div>
                <span className="text-muted" style={{ fontSize: '0.75rem', display: 'block' }}>SAMPLE REQUIRED</span>
                <strong style={{ fontSize: '0.9rem' }}>{test.sampleType}</strong>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Clock size={20} color="var(--secondary)" />
              <div>
                <span className="text-muted" style={{ fontSize: '0.75rem', display: 'block' }}>TURNAROUND TIME</span>
                <strong style={{ fontSize: '0.9rem' }}>{test.turnaroundTime}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Comparison list */}
        <div>
          <h2 style={{ fontSize: '1.4rem', color: 'var(--text-primary)', marginBottom: '20px' }}>Compare Lab Prices</h2>
          {labs.length === 0 ? (
            <div style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              borderRadius: '16px',
              padding: '24px',
              textAlign: 'center',
              color: 'var(--text-secondary)'
            }}>
              Currently, no lab partner lists pricing for this test.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {labs.map((item) => (
                <div key={item.lab._id} className="glass-card" style={{ padding: '20px' }}>
                  <div className="flex-between" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{item.lab.name}</span>
                    <span style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--primary)' }}>
                      {formatLKR(item.price)}
                    </span>
                  </div>
                  
                  <p className="text-muted" style={{ fontSize: '0.8rem', marginBottom: '16px' }}>
                    Location: {item.lab.address}
                  </p>

                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button
                      onClick={() => handleBookNow(item.lab, test)}
                      className="btn btn-primary"
                      style={{ flex: 1, padding: '10px', fontSize: '0.8rem' }}
                    >
                      Book Now
                    </button>
                    
                    <button
                      onClick={() => addTest(test)}
                      className="btn btn-secondary"
                      style={{ padding: '10px' }}
                      disabled={isAlreadyInCart}
                    >
                      <ShoppingBag size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TestDetail;
