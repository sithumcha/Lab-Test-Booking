import React, { useEffect, useState } from 'react';
import axiosInstance from '../../api/axiosInstance';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Activity } from 'lucide-react';

const HealthTrends = () => {
  const [trends, setTrends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [availableMetrics, setAvailableMetrics] = useState([]);
  const [selectedMetric, setSelectedMetric] = useState('');

  useEffect(() => {
    const fetchTrends = async () => {
      try {
        const res = await axiosInstance.get('/results/trends/patient');
        const data = res.data.data;
        setTrends(data);

        // Extract unique metrics
        const metricsSet = new Set();
        data.forEach(point => {
          Object.keys(point).forEach(key => {
            if (key !== 'date' && key !== 'labName') {
              metricsSet.add(key);
            }
          });
        });
        
        const metricsList = Array.from(metricsSet);
        setAvailableMetrics(metricsList);
        if (metricsList.length > 0) {
          setSelectedMetric(metricsList[0]);
        }
      } catch (err) {
        setError('Failed to load health trends.');
      } finally {
        setLoading(false);
      }
    };
    fetchTrends();
  }, []);

  if (loading) return <div style={{ padding: '40px', color: 'var(--text-secondary)' }}>Loading health trends...</div>;
  if (error) return <div style={{ padding: '40px', color: 'var(--danger)' }}>{error}</div>;

  // Filter data points that have the selected metric
  const chartData = trends.filter(t => t[selectedMetric] !== undefined);

  return (
    <div className="container fade-in" style={{ padding: '40px 24px' }}>
      <header className="page-header" style={{ marginBottom: '30px' }}>
        <h1 style={{ fontSize: '2.4rem', color: 'white', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Activity size={32} color="var(--primary)" /> Health Trends
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>Track your vital health metrics over time from past laboratory results.</p>
      </header>

      {availableMetrics.length === 0 ? (
        <div className="glass-card" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
          No health metrics data available yet. Metrics will appear here once labs upload your results with structured data.
        </div>
      ) : (
        <div className="glass-card" style={{ padding: '30px' }}>
          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>
              Select Metric to Visualize
            </label>
            <select 
              className="form-input" 
              value={selectedMetric} 
              onChange={(e) => setSelectedMetric(e.target.value)}
              style={{ maxWidth: '300px', background: 'rgba(0,0,0,0.02)' }}
            >
              {availableMetrics.map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          <div style={{ width: '100%', height: '400px', background: 'var(--bg-dark)', borderRadius: '12px', padding: '20px' }}>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="date" stroke="var(--text-secondary)" />
                  <YAxis stroke="var(--text-secondary)" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'white' }}
                  />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey={selectedMetric} 
                    stroke="var(--primary)" 
                    strokeWidth={3} 
                    activeDot={{ r: 8 }} 
                    name={selectedMetric}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', color: 'var(--text-muted)' }}>
                No historical data for this metric.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default HealthTrends;
