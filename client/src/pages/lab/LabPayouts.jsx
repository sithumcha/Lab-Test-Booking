import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { labApi } from '../../api/labApi';
import formatLKR from '../../utils/formatLKR';
import { ArrowLeft, Landmark, Award, Shield } from 'lucide-react';

const LabPayouts = () => {
  const [payouts, setPayouts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPayouts = async () => {
      try {
        const res = await labApi.getPayouts();
        setPayouts(res.data);
      } catch (err) {
        console.error('Failed to load payouts:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchPayouts();
  }, []);

  const totalPaid = payouts
    .filter(p => p.status === 'paid')
    .reduce((sum, p) => sum + p.amount, 0);

  const totalPending = payouts
    .filter(p => p.status === 'pending')
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="container fade-in" style={{ padding: '40px 24px', maxWidth: '850px' }}>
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

      <header className="page-header" style={{ marginBottom: '30px' }}>
        <h1 style={{ fontSize: '2.2rem', color: 'white' }}>Earnings & Payouts</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Track gross platform sales, platform commissions splits, and payout settlement histories.</p>
      </header>

      {/* KPI stats */}
      <div className="grid-3" style={{ marginBottom: '40px' }}>
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ background: 'rgba(16, 185, 129, 0.1)', padding: '16px', borderRadius: '12px', color: 'var(--success)' }}>
            <Award size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block' }}>TOTAL SETTLED</span>
            <strong style={{ fontSize: '1.4rem', color: 'white' }}>{formatLKR(totalPaid)}</strong>
          </div>
        </div>

        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ background: 'rgba(245, 158, 11, 0.1)', padding: '16px', borderRadius: '12px', color: 'var(--warning)' }}>
            <Landmark size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block' }}>PENDING SETTLEMENT</span>
            <strong style={{ fontSize: '1.4rem', color: 'white' }}>{formatLKR(totalPending)}</strong>
          </div>
        </div>

        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ background: 'rgba(59, 130, 246, 0.1)', padding: '16px', borderRadius: '12px', color: 'var(--primary)' }}>
            <Shield size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block' }}>PLATFORM COMMISSION</span>
            <strong style={{ fontSize: '1.4rem', color: 'white' }}>15% Flat Rate</strong>
          </div>
        </div>
      </div>

      {/* Payout log */}
      <div className="glass-card" style={{ padding: '30px' }}>
        <h3 style={{ fontSize: '1.25rem', color: 'white', marginBottom: '20px' }}>Settlements History</h3>
        {loading ? (
          <div style={{ color: 'var(--text-secondary)' }}>Loading payouts history...</div>
        ) : payouts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
            No settlements recorded. platform invoices are calculated monthly.
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Settlement Date</th>
                  <th>Payout Period</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Transaction ID</th>
                </tr>
              </thead>
              <tbody>
                {payouts.map((p) => (
                  <tr key={p._id}>
                    <td style={{ color: 'white', fontWeight: 600 }}>{new Date(p.createdAt).toLocaleDateString()}</td>
                    <td style={{ fontSize: '0.8rem' }}>
                      {new Date(p.periodStart).toLocaleDateString()} - {new Date(p.periodEnd).toLocaleDateString()}
                    </td>
                    <td style={{ fontWeight: 700, color: 'white' }}>{formatLKR(p.amount)}</td>
                    <td>
                      <span className={`badge ${p.status === 'paid' ? 'badge-success' : 'badge-pending'}`}>
                        {p.status}
                      </span>
                    </td>
                    <td style={{ fontFamily: 'monospace' }}>{p.transactionId || 'Pending Settlement'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default LabPayouts;
