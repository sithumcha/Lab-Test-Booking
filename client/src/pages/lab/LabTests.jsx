import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { labApi } from '../../api/labApi';
import { testApi } from '../../api/testApi';
import useAuth from '../../hooks/useAuth';
import { ArrowLeft, Stethoscope, Plus, Trash2, Save, DollarSign } from 'lucide-react';
import formatLKR from '../../utils/formatLKR';

const LabTests = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [myTests, setMyTests] = useState([]);
  const [globalTests, setGlobalTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  // Form states for adding a new test
  const [selectedGlobalTestId, setSelectedGlobalTestId] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newIsAvailable, setNewIsAvailable] = useState(true);

  // Expanded details tracking for table list
  const [expandedTests, setExpandedTests] = useState(new Set());

  useEffect(() => {
    const fetchData = async () => {
      if (!user?.labId) return;
      try {
        const [myTestsRes, globalTestsRes] = await Promise.all([
          labApi.getLabTests(user.labId),
          testApi.getTests()
        ]);
        setMyTests(myTestsRes.data || []);
        setGlobalTests(globalTestsRes.data || []);
      } catch (err) {
        console.error('Failed to load tests catalog data:', err);
        setMsg('Failed to load diagnostic tests data.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  // Filter global tests that are not already in myTests catalog
  const availableGlobalTests = globalTests.filter(
    gt => !myTests.some(mt => mt.testId === gt._id)
  );

  // Set initial selection once available tests load
  useEffect(() => {
    if (availableGlobalTests.length > 0 && !selectedGlobalTestId) {
      setSelectedGlobalTestId(availableGlobalTests[0]._id);
    } else if (availableGlobalTests.length === 0) {
      setSelectedGlobalTestId('');
    }
  }, [myTests, globalTests]);

  const toggleExpand = (testId) => {
    const next = new Set(expandedTests);
    if (next.has(testId)) {
      next.delete(testId);
    } else {
      next.add(testId);
    }
    setExpandedTests(next);
  };

  const handleAddTest = (e) => {
    e.preventDefault();
    if (!selectedGlobalTestId) {
      setMsg('Please select a test to add.');
      return;
    }

    const testObject = globalTests.find(gt => gt._id === selectedGlobalTestId);
    if (!testObject) return;

    const priceNum = parseFloat(newPrice);
    if (isNaN(priceNum) || priceNum <= 0) {
      setMsg('Please enter a valid price greater than 0.');
      return;
    }

    const newCatalogItem = {
      testId: testObject._id,
      name: testObject.name,
      category: testObject.category,
      sampleType: testObject.sampleType,
      turnaroundTime: testObject.turnaroundTime,
      preparation: testObject.preparation,
      description: testObject.description || '',
      price: priceNum,
      isAvailable: newIsAvailable
    };

    setMyTests([...myTests, newCatalogItem]);
    setNewPrice('');
    setNewIsAvailable(true);
    setMsg('');
  };

  const handleRemoveTest = (testId) => {
    setMyTests(myTests.filter(t => t.testId !== testId));
  };

  const handlePriceChange = (testId, val) => {
    const updated = myTests.map(t => {
      if (t.testId === testId) {
        return { ...t, price: val === '' ? '' : parseFloat(val) };
      }
      return t;
    });
    setMyTests(updated);
  };

  const handleAvailabilityToggle = (testId) => {
    const updated = myTests.map(t => {
      if (t.testId === testId) {
        return { ...t, isAvailable: !t.isAvailable };
      }
      return t;
    });
    setMyTests(updated);
  };

  const handleSaveCatalog = async () => {
    if (!user?.labId) return;

    // Validate prices
    const invalidItem = myTests.find(t => isNaN(t.price) || t.price <= 0);
    if (invalidItem) {
      setMsg(`Please enter a valid price for "${invalidItem.name}".`);
      return;
    }

    setSaving(true);
    setMsg('');

    try {
      const testsPayload = myTests.map(t => ({
        testId: t.testId,
        price: Number(t.price),
        isAvailable: t.isAvailable
      }));

      await labApi.updateLabTests(user.labId, testsPayload);
      setMsg('Diagnostic test catalog updated successfully.');
      setTimeout(() => {
        navigate('/lab/dashboard');
      }, 1500);
    } catch (err) {
      console.error(err);
      setMsg('Failed to update catalog in the database.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '100px', color: 'var(--text-secondary)' }}>Loading catalog data...</div>;
  }

  return (
    <div className="container fade-in" style={{ padding: '40px 24px', maxWidth: '1100px' }}>
      <Link to="/lab/dashboard" style={{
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
        Back to Dashboard
      </Link>

      <div className="grid-3" style={{ alignItems: 'start', gap: '24px' }}>
        {/* Left column: Add Test form */}
        <div className="glass-card" style={{ gridColumn: 'span 1' }}>
          <h3 style={{ fontSize: '1.1rem', color: 'white', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Stethoscope size={18} color="var(--primary)" />
            Add Test to Catalog
          </h3>

          {availableGlobalTests.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
              Your laboratory is already offering all configured diagnostic tests in the system.
            </p>
          ) : (
            <form onSubmit={handleAddTest}>
              <div className="form-group">
                <label>Select Diagnostics Test</label>
                <select
                  className="form-input"
                  value={selectedGlobalTestId}
                  onChange={(e) => setSelectedGlobalTestId(e.target.value)}
                  style={{ background: '#ffffff', marginBottom: '10px' }}
                >
                  {availableGlobalTests.map(gt => (
                    <option key={gt._id} value={gt._id}>
                      {gt.name} ({gt.category})
                    </option>
                  ))}
                </select>
              </div>

              {/* Selected Test Details Preview Box */}
              {selectedGlobalTestId && (() => {
                const selectedTest = globalTests.find(gt => gt._id === selectedGlobalTestId);
                if (!selectedTest) return null;
                return (
                  <div style={{
                    marginBottom: '20px',
                    padding: '12px',
                    background: 'rgba(255, 255, 255, 0.02)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: '8px',
                    fontSize: '0.8rem',
                    color: 'var(--text-secondary)'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span><strong>Sample:</strong> {selectedTest.sampleType}</span>
                      <span><strong>Turnaround:</strong> {selectedTest.turnaroundTime}</span>
                    </div>
                    {selectedTest.description && (
                      <p style={{ margin: '0 0 8px 0', lineHeight: '1.4', fontSize: '0.78rem' }}>
                        <strong>Description:</strong> {selectedTest.description}
                      </p>
                    )}
                    <p style={{ margin: 0, fontSize: '0.78rem' }}>
                      <strong>Preparation:</strong> {selectedTest.preparation || 'None Required'}
                    </p>
                  </div>
                );
              })()}

              <div className="form-group">
                <label>Pricing (LKR)</label>
                <div style={{ position: 'relative' }}>
                  <DollarSign size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    type="number"
                    min={1}
                    className="form-input"
                    placeholder="e.g. 1500"
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    style={{ paddingLeft: '40px' }}
                    required
                  />
                </div>
              </div>

              <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '10px' }}>
                <input
                  type="checkbox"
                  id="newIsAvailable"
                  checked={newIsAvailable}
                  onChange={(e) => setNewIsAvailable(e.target.checked)}
                  style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                />
                <label htmlFor="newIsAvailable" style={{ margin: 0, cursor: 'pointer', color: 'white' }}>
                  Available for Booking
                </label>
              </div>

              <button
                type="submit"
                className="btn btn-secondary"
                style={{ width: '100%', padding: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginTop: '20px' }}
              >
                <Plus size={16} />
                Add to List
              </button>
            </form>
          )}
        </div>

        {/* Right column: Current catalog schedule */}
        <div className="glass-card" style={{ gridColumn: 'span 2' }}>
          <div className="flex-between" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={{ fontSize: '1.25rem', color: 'white' }}>Current Test Offerings</h3>
            <button
              onClick={handleSaveCatalog}
              disabled={saving || myTests.length === 0}
              className="btn btn-primary"
              style={{ padding: '8px 16px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <Save size={14} />
              <span>{saving ? 'Saving...' : 'Save Catalog'}</span>
            </button>
          </div>

          {msg && (
            <div style={{
              background: 'rgba(59, 130, 246, 0.1)',
              border: '1px solid var(--primary)',
              borderRadius: '8px',
              color: 'var(--primary)',
              padding: '10px',
              marginBottom: '20px',
              fontSize: '0.8rem'
            }}>
              {msg}
            </div>
          )}

          {myTests.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
              No tests in catalog. Use the form on the left to add diagnostic tests.
            </div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Test Name</th>
                    <th>Category</th>
                    <th style={{ width: '140px' }}>Price (LKR)</th>
                    <th style={{ textAlign: 'center' }}>Available</th>
                    <th style={{ textAlign: 'center' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {myTests.map((t) => (
                    <tr key={t.testId}>
                      <td style={{ paddingBottom: '16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <strong style={{ color: 'white' }}>{t.name}</strong>
                          <button
                            type="button"
                            onClick={() => toggleExpand(t.testId)}
                            style={{
                              background: 'rgba(255,255,255,0.05)',
                              border: '1px solid rgba(255,255,255,0.1)',
                              color: 'var(--primary)',
                              fontSize: '0.7rem',
                              cursor: 'pointer',
                              padding: '2px 8px',
                              borderRadius: '4px',
                              fontWeight: 600,
                              outline: 'none'
                            }}
                          >
                            {expandedTests.has(t.testId) ? 'Hide details' : 'More details'}
                          </button>
                        </div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginTop: '2px' }}>
                          {t.sampleType} | {t.turnaroundTime}
                        </span>

                        {expandedTests.has(t.testId) && (
                          <div style={{
                            marginTop: '12px',
                            padding: '12px',
                            background: 'rgba(255, 255, 255, 0.02)',
                            borderLeft: '3px solid var(--primary)',
                            borderRadius: '0 8px 8px 0',
                            fontSize: '0.8rem',
                            color: 'var(--text-secondary)',
                            lineHeight: '1.4'
                          }}>
                            {t.description && (
                              <p style={{ margin: '0 0 8px 0' }}>
                                <strong style={{ color: 'white' }}>Description:</strong> {t.description}
                              </p>
                            )}
                            <p style={{ margin: 0 }}>
                              <strong style={{ color: 'white' }}>Preparation:</strong> {t.preparation || 'None Required'}
                            </p>
                          </div>
                        )}
                      </td>
                      <td style={{ verticalAlign: 'middle' }}>
                        <span className="badge badge-info" style={{ background: 'rgba(59, 130, 246, 0.1)', color: 'var(--primary)', border: '1px solid rgba(59, 130, 246, 0.3)' }}>
                          {t.category}
                        </span>
                      </td>
                      <td style={{ verticalAlign: 'middle' }}>
                        <input
                          type="number"
                          className="form-input"
                          value={t.price}
                          onChange={(e) => handlePriceChange(t.testId, e.target.value)}
                          style={{ padding: '6px 12px', fontSize: '0.9rem', width: '110px', background: 'rgba(15, 20, 35, 0.8)', border: '1px solid var(--border-color)', borderRadius: '6px' }}
                          required
                          min={1}
                        />
                      </td>
                      <td style={{ verticalAlign: 'middle', textAlign: 'center' }}>
                        <input
                          type="checkbox"
                          checked={t.isAvailable}
                          onChange={() => handleAvailabilityToggle(t.testId)}
                          style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                        />
                      </td>
                      <td style={{ verticalAlign: 'middle', textAlign: 'center' }}>
                        <button
                          type="button"
                          onClick={() => handleRemoveTest(t.testId)}
                          style={{ background: 'transparent', border: 'none', color: 'var(--danger)', cursor: 'pointer', padding: '4px' }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LabTests;
