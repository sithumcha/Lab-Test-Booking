import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import testApi from '../../api/testApi';
import { labApi } from '../../api/labApi';
import { Search, Eye, Filter } from 'lucide-react';

const Tests = () => {
  const [tests, setTests] = useState([]);
  const [categories, setCategories] = useState([]);
  const [labs, setLabs] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedLabId, setSelectedLabId] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('lab') || '';
  });
  const [loading, setLoading] = useState(false);

  // Fetch tests
  useEffect(() => {
    const fetchTests = async () => {
      setLoading(true);
      try {
        if (selectedLabId) {
          // Fetch tests specifically offered by this laboratory
          const res = await labApi.getLabTests(selectedLabId);
          let filtered = res.data;
          
          if (search) {
            filtered = filtered.filter(t => t.name.toLowerCase().includes(search.toLowerCase()));
          }
          if (selectedCategory) {
            filtered = filtered.filter(t => t.category === selectedCategory);
          }
          
          // Re-map LabTest structure to match standard Test schema layout
          const mapped = filtered.map(lt => ({
            _id: lt.testId,
            name: lt.name,
            slug: lt.slug,
            category: lt.category,
            description: lt.description,
            sampleType: lt.sampleType,
            turnaroundTime: lt.turnaroundTime
          }));
          setTests(mapped);
        } else {
          // Fetch all master tests catalog
          const res = await testApi.getTests(search, selectedCategory);
          setTests(res.data);
        }
      } catch (err) {
        console.error('Error fetching tests:', err);
      } finally {
        setLoading(false);
      }
    };
    
    // Simple debounce check
    const delayDebounce = setTimeout(() => {
      fetchTests();
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [search, selectedCategory, selectedLabId]);

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await testApi.getCategories();
        setCategories(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchCategories();
  }, []);

  // Fetch labs list for dropdown filter
  useEffect(() => {
    const fetchLabs = async () => {
      try {
        const res = await labApi.getLabs();
        setLabs(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchLabs();
  }, []);

  return (
    <div className="container fade-in" style={{ padding: '40px 24px' }}>
      <header className="page-header" style={{ marginBottom: '30px' }}>
        <h1 style={{ fontSize: '2.5rem', color: 'var(--text-primary)' }}>Search Lab Tests</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Find and compare diagnostic packages across top laboratories.</p>
      </header>

      {/* Filter and Search Panel */}
      <div className="glass-card" style={{ padding: '20px', marginBottom: '30px', display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1', minWidth: '280px' }}>
          <Search size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="text"
            className="form-input"
            placeholder="Search test names (e.g. Lipid, FBC...)"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: '48px' }}
          />
        </div>

        {/* Laboratory Filter Dropdown */}
        <div style={{ minWidth: '220px' }}>
          <select
            className="form-input"
            value={selectedLabId}
            onChange={(e) => setSelectedLabId(e.target.value)}
            style={{ background: '#ffffff' }}
          >
            <option value="">-- All Laboratories --</option>
            {labs.map(l => (
              <option key={l._id} value={l._id}>{l.name}</option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', flexWrap: 'nowrap' }}>
          <button
            onClick={() => setSelectedCategory('')}
            style={{
              padding: '10px 16px',
              borderRadius: '8px',
              border: `1px solid ${selectedCategory === '' ? 'var(--primary)' : 'var(--border-color)'}`,
              background: selectedCategory === '' ? 'var(--primary)' : 'rgba(0,0,0,0.03)',
              color: selectedCategory === '' ? '#ffffff' : 'var(--text-secondary)',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.85rem'
            }}
          >
            All Categories
          </button>
          
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              style={{
                padding: '10px 16px',
                borderRadius: '8px',
                border: `1px solid ${selectedCategory === cat ? 'var(--primary)' : 'var(--border-color)'}`,
                background: selectedCategory === cat ? 'var(--primary)' : 'rgba(0,0,0,0.03)',
                color: selectedCategory === cat ? '#ffffff' : 'var(--text-secondary)',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '0.85rem',
                whiteSpace: 'nowrap'
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-secondary)' }}>Loading test catalog...</div>
      ) : tests.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '60px',
          background: 'var(--bg-card)',
          border: '1px solid var(--border-color)',
          borderRadius: '16px',
          color: 'var(--text-muted)'
        }}>
          No matching tests found. Try adjusting filters or keyword searches.
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: '24px'
        }}>
          {tests.map((test) => (
            <div key={test._id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
              <span className="badge badge-info" style={{ width: 'fit-content', marginBottom: '12px' }}>
                {test.category}
              </span>
              <h3 style={{ color: 'var(--text-primary)', fontSize: '1.25rem', marginBottom: '8px' }}>{test.name}</h3>
              <p className="text-secondary" style={{ fontSize: '0.85rem', marginBottom: '16px', flex: '1 0 auto' }}>
                {test.description ? test.description.substring(0, 120) + '...' : 'Clinical laboratory test.'}
              </p>
              
              <div className="text-muted" style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '0.75rem',
                borderTop: '1px solid var(--border-color)',
                paddingTop: '12px',
                marginBottom: '16px'
              }}>
                <span className="text-muted">Sample: <strong>{test.sampleType}</strong></span>
                <span className="text-muted">Time: <strong>{test.turnaroundTime}</strong></span>
              </div>

              <Link
                to={`/tests/${test.slug}`}
                className="btn btn-primary"
                style={{ width: '100%', padding: '10px' }}
              >
                <Eye size={14} />
                Compare Prices
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Tests;
