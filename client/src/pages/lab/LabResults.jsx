import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { bookingApi } from '../../api/bookingApi';
import { FileUp, ArrowLeft, Send, FilePlus2, Plus, Trash2 } from 'lucide-react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import useAuth from '../../hooks/useAuth';

const LabResults = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const initialBookingId = searchParams.get('bookingId') || '';

  const [bookingId, setBookingId] = useState(initialBookingId);
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState('');

  // Tabs: 'upload' or 'generate'
  const [activeTab, setActiveTab] = useState('upload');

  // Tab 1: Upload state
  const [file, setFile] = useState(null);

  // Tab 2: Generate state
  const [metrics, setMetrics] = useState([{ name: '', value: '', unit: '', referenceRange: '' }]);

  // Common state
  const [notes, setNotes] = useState('');

  const handleLoadBooking = async () => {
    if (!bookingId) return;
    setLoading(true);
    setMsg('');
    try {
      const res = await bookingApi.getBookingById(bookingId);
      if (res.data.paymentStatus !== 'paid') {
        setMsg('Cannot upload report. This booking has not been paid yet.');
        setBooking(null);
      } else {
        setBooking(res.data);
      }
    } catch (err) {
      setMsg('Booking not found or not authorized.');
      setBooking(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialBookingId) {
      handleLoadBooking();
    }
  }, [initialBookingId]);

  const handleAddMetric = () => {
    setMetrics([...metrics, { name: '', value: '', unit: '', referenceRange: '' }]);
  };

  const handleRemoveMetric = (index) => {
    setMetrics(metrics.filter((_, i) => i !== index));
  };

  const handleMetricChange = (index, field, value) => {
    const newMetrics = [...metrics];
    newMetrics[index][field] = value;
    setMetrics(newMetrics);
  };

  const generatePDFBlob = () => {
    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(22);
    doc.setTextColor(30, 58, 138); // Dark blue primary
    doc.text(user?.name || 'Diagnostic Laboratory', 14, 22);

    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text(`Official Medical Report`, 14, 30);
    
    doc.line(14, 35, 196, 35); // Horizontal line

    // Patient & Booking Details
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42); // Almost black
    doc.text(`Patient Name: ${booking?.patientId?.name || 'N/A'}`, 14, 45);
    doc.text(`Booking Reference: ${booking?._id?.substring(18).toUpperCase() || 'N/A'}`, 120, 45);
    
    doc.text(`Date of Report: ${new Date().toLocaleDateString()}`, 14, 53);
    const testNames = booking?.tests?.map(t => t.name).join(', ') || 'General Diagnostics';
    doc.text(`Test(s) Conducted: ${testNames}`, 14, 61);

    // Table
    const tableColumn = ["Test / Metric Name", "Result Value", "Unit", "Reference Range"];
    const tableRows = [];

    metrics.forEach(m => {
      if (m.name.trim() !== '') {
        tableRows.push([m.name, m.value, m.unit, m.referenceRange]);
      }
    });

    doc.autoTable({
      startY: 70,
      head: [tableColumn],
      body: tableRows,
      theme: 'grid',
      headStyles: { fillColor: [59, 130, 246] }, // Tailwind blue-500
      styles: { fontSize: 10, cellPadding: 4 },
      alternateRowStyles: { fillColor: [248, 250, 252] }
    });

    // Notes Section
    if (notes) {
      const finalY = doc.lastAutoTable.finalY || 70;
      doc.setFontSize(11);
      doc.setTextColor(15, 23, 42);
      doc.text('Pathologist Remarks:', 14, finalY + 15);
      
      doc.setFontSize(10);
      doc.setTextColor(71, 85, 105);
      const splitNotes = doc.splitTextToSize(notes, 180);
      doc.text(splitNotes, 14, finalY + 22);
    }

    // Footer
    const pageCount = doc.internal.getNumberOfPages();
    for(let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.text('This is a computer-generated document. No signature is required.', 14, 285);
      doc.text(`Page ${i} of ${pageCount}`, 185, 285);
    }

    return doc.output('blob');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!bookingId) return;
    if (activeTab === 'upload' && !file) return;
    if (activeTab === 'generate' && metrics.filter(m => m.name.trim() !== '').length === 0) {
      setMsg('Please add at least one test metric to generate the report.');
      return;
    }

    setSubmitting(true);
    setMsg('');
    try {
      const formData = new FormData();
      
      if (activeTab === 'upload') {
        formData.append('pdf', file);
      } else {
        const pdfBlob = generatePDFBlob();
        const pdfFile = new File([pdfBlob], `Report_${bookingId.substring(18)}.pdf`, { type: 'application/pdf' });
        formData.append('pdf', pdfFile);
      }

      formData.append('notes', notes);
      
      // Save key-value metrics for the database
      const dbMetrics = {};
      metrics.forEach(m => {
        if (m.name.trim() !== '' && m.value.trim() !== '') {
          const key = m.name; // Keep the original name for graphs
          dbMetrics[key] = parseFloat(m.value) || m.value;
        }
      });
      if (Object.keys(dbMetrics).length > 0) {
        formData.append('metrics', JSON.stringify(dbMetrics));
      }

      await bookingApi.uploadResult(bookingId, formData);
      setMsg('Report processed successfully. Patient alerted.');

      const mockMsg = `[SMS GATEWAY OUTBOX] SMS to patient: Your clinical test reports for order reference ${bookingId.substring(18).toUpperCase()} are ready. View securely at: http://localhost:5173/results/${bookingId}`;
      const event = new CustomEvent('labflow-notification', { detail: mockMsg });
      window.dispatchEvent(event);

      // Reset
      setFile(null);
      setNotes('');
      setMetrics([{ name: '', value: '', unit: '', referenceRange: '' }]);
      
      setTimeout(() => {
        navigate('/lab/dashboard');
      }, 1500);
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed to process report.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container fade-in" style={{ padding: '40px 24px', maxWidth: '700px' }}>
      <Link to="/lab/dashboard" style={{
        display: 'inline-flex', alignItems: 'center', gap: '6px',
        color: 'var(--text-secondary)', textDecoration: 'none',
        marginBottom: '30px', fontSize: '0.9rem', fontWeight: 600
      }}>
        <ArrowLeft size={16} />
        Back to Dashboard
      </Link>

      <div className="glass-card" style={{ padding: '30px' }}>
        <h2 style={{ fontSize: '1.4rem', color: 'white', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <FileUp size={20} color="var(--primary)" />
          Patient Results Report
        </h2>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '24px' }}>
          Select the booking reference and either upload an existing PDF or auto-generate one instantly.
        </p>

        {msg && (
          <div style={{
            background: 'rgba(59, 130, 246, 0.1)', border: '1px solid var(--primary)', borderRadius: '8px',
            color: 'var(--primary)', padding: '12px', marginBottom: '20px', fontSize: '0.85rem', textAlign: 'center'
          }}>
            {msg}
          </div>
        )}

        <div style={{ display: 'flex', gap: '10px', marginBottom: '24px' }}>
          <input
            type="text"
            className="form-input"
            placeholder="Booking Reference ID (e.g. 65c...)"
            value={bookingId}
            onChange={(e) => setBookingId(e.target.value)}
            disabled={!!initialBookingId}
          />
          {!initialBookingId && (
            <button onClick={handleLoadBooking} disabled={loading} className="btn btn-secondary">
              Load Order
            </button>
          )}
        </div>

        {booking && (
          <form onSubmit={handleSubmit}>
            <div style={{
              background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '8px',
              padding: '16px', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '24px'
            }}>
              <div style={{ color: 'white', fontWeight: 600, marginBottom: '6px' }}>
                Patient: {booking.patientId?.name}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Tests: {booking.tests.map(t => t.name).join(', ')}
              </div>
            </div>

            {/* TABS */}
            <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', borderBottom: '1px solid var(--border-color)' }}>
              <button
                type="button"
                onClick={() => setActiveTab('upload')}
                style={{
                  padding: '10px 16px', background: 'none', border: 'none', color: activeTab === 'upload' ? 'var(--primary)' : 'var(--text-muted)',
                  borderBottom: activeTab === 'upload' ? '2px solid var(--primary)' : '2px solid transparent', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600
                }}
              >
                <FileUp size={16} /> Upload PDF File
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('generate')}
                style={{
                  padding: '10px 16px', background: 'none', border: 'none', color: activeTab === 'generate' ? 'var(--primary)' : 'var(--text-muted)',
                  borderBottom: activeTab === 'generate' ? '2px solid var(--primary)' : '2px solid transparent', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600
                }}
              >
                <FilePlus2 size={16} /> Auto-Generate PDF
              </button>
            </div>

            {activeTab === 'upload' && (
              <div className="form-group fade-in" style={{ marginBottom: '24px' }}>
                <label>Select Report PDF File</label>
                <input type="file" accept=".pdf" className="form-input" onChange={(e) => setFile(e.target.files[0])} style={{ padding: '8px 12px' }} />
              </div>
            )}

            <div className="fade-in" style={{ marginBottom: '24px' }}>
              <label className="form-label">
                Test Metrics Data {activeTab === 'upload' ? '(Optional for Trends/Graphs)' : ''}
              </label>
              {metrics.map((metric, index) => (
                <div key={index} style={{ display: 'flex', gap: '10px', marginBottom: '12px', alignItems: 'center' }}>
                  <input type="text" placeholder="Metric Name (e.g. Sugar)" className="form-input" value={metric.name} onChange={(e) => handleMetricChange(index, 'name', e.target.value)} style={{ flex: 2 }} />
                  <input type="text" placeholder="Value (e.g. 95)" className="form-input" value={metric.value} onChange={(e) => handleMetricChange(index, 'value', e.target.value)} style={{ flex: 1 }} />
                  <input type="text" placeholder="Unit (e.g. mg/dL)" className="form-input" value={metric.unit} onChange={(e) => handleMetricChange(index, 'unit', e.target.value)} style={{ flex: 1 }} />
                  <input type="text" placeholder="Range (e.g. 70-100)" className="form-input" value={metric.referenceRange} onChange={(e) => handleMetricChange(index, 'referenceRange', e.target.value)} style={{ flex: 1.5 }} />
                  <button type="button" onClick={() => handleRemoveMetric(index)} className="btn btn-danger" style={{ padding: '10px' }} title="Remove Row">
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
              <button type="button" onClick={handleAddMetric} className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', padding: '6px 12px' }}>
                <Plus size={14} /> Add Metric Row
              </button>
            </div>

            <div className="form-group">
              <label>Pathologist Notes / Remarks (Optional)</label>
              <textarea className="form-input" rows={3} placeholder="e.g. All parameters are within normal limits." value={notes} onChange={(e) => setNotes(e.target.value)} style={{ resize: 'vertical' }}></textarea>
            </div>

            <button type="submit" disabled={submitting || (activeTab === 'upload' && !file)} className="btn btn-primary" style={{ width: '100%', padding: '12px', marginTop: '10px' }}>
              <Send size={16} />
              <span>{submitting ? 'Processing...' : (activeTab === 'generate' ? 'Generate & Release Report' : 'Upload & Release Report')}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default LabResults;
