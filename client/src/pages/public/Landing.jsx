import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { labApi } from '../../api/labApi';
import LabCard from '../../components/lab/LabCard';
import { Search, Shield, MapPin, Truck, CheckCircle, ArrowRight, Activity, Users, Star, FileText, Heart, Droplets, Thermometer, Stethoscope } from 'lucide-react';

const Landing = () => {
  const [labs, setLabs] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchFeaturedLabs = async () => {
      try {
        const res = await labApi.getLabs();
        setLabs(res.data.slice(0, 3)); // Display up to 3 featured labs
      } catch (err) {
        console.error('Error fetching labs:', err);
      }
    };
    fetchFeaturedLabs();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/tests?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <div className="fade-in" style={{ overflowX: 'hidden' }}>
      {/* Background Decor */}
      <div style={{
        position: 'absolute', top: '-10%', left: '-10%', width: '50%', height: '600px',
        background: 'radial-gradient(circle, rgba(59, 130, 246, 0.15) 0%, transparent 70%)',
        zIndex: -1, borderRadius: '50%', filter: 'blur(60px)'
      }} />
      <div style={{
        position: 'absolute', top: '20%', right: '-10%', width: '40%', height: '500px',
        background: 'radial-gradient(circle, rgba(236, 72, 153, 0.1) 0%, transparent 70%)',
        zIndex: -1, borderRadius: '50%', filter: 'blur(60px)'
      }} />

      {/* Hero Section */}
      <section style={{ padding: '120px 0 100px 0', position: 'relative' }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', gap: '60px', flexWrap: 'wrap' }}>
          
          {/* Text Content */}
          <div style={{ flex: '1 1 500px' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 16px', background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)', borderRadius: '30px', color: 'var(--primary)', fontSize: '0.85rem', fontWeight: 600, marginBottom: '24px' }}>
              <Activity size={16} /> Welcome to the Future of Healthcare
            </div>
            
            <h1 style={{ fontSize: '4.5rem', lineHeight: 1.1, marginBottom: '24px', color: 'white', fontWeight: 800, letterSpacing: '-1px' }}>
              Clinical Lab Testing, <br />
              <span className="gradient-text">Simplified & Secure</span>
            </h1>
            
            <p className="text-secondary" style={{ fontSize: '1.25rem', marginBottom: '40px', lineHeight: 1.6, maxWidth: '600px' }}>
              Compare prices across leading clinical laboratories, choose walk-in appointments or home sample collection, and get your digital reports instantly.
            </p>

            {/* Inline Search Bar */}
            <form onSubmit={handleSearch} style={{
              display: 'flex', alignItems: 'center', background: 'var(--bg-card)', padding: '8px', 
              borderRadius: '50px', border: '1px solid var(--border-color)', boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
              marginBottom: '40px', maxWidth: '600px'
            }}>
              <div style={{ padding: '0 16px', color: 'var(--text-muted)' }}><Search size={20} /></div>
              <input 
                type="text" 
                placeholder="Search for blood tests, MRI, X-Ray..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ flex: 1, background: 'transparent', border: 'none', color: 'white', fontSize: '1rem', outline: 'none' }}
              />
              <button type="submit" className="btn btn-primary hover-scale" style={{ padding: '12px 24px', borderRadius: '40px', boxShadow: '0 4px 15px rgba(59, 130, 246, 0.4)' }}>
                Find Tests
              </button>
            </form>

            <div style={{ display: 'flex', gap: '20px', alignItems: 'center', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><CheckCircle size={16} color="var(--success)"/> Certified Labs</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><CheckCircle size={16} color="var(--success)"/> Fast Results</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><CheckCircle size={16} color="var(--success)"/> Secure Data</span>
            </div>
          </div>

          {/* Hero Image */}
          <div style={{ flex: '1 1 400px', position: 'relative' }}>
            <img 
              src="/images/hero_image.png" 
              alt="LabFlow Healthcare Platform" 
              style={{ width: '100%', height: 'auto', borderRadius: '30px', boxShadow: '0 30px 60px rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.1)' }}
            />
            
            {/* Floating Glass Badges */}
            <div className="glass-card floating-element" style={{ position: 'absolute', bottom: '40px', left: '-40px', padding: '16px 24px', borderRadius: '20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ background: 'var(--success)', width: '12px', height: '12px', borderRadius: '50%' }} />
              <div>
                <strong style={{ display: 'block', color: 'white' }}>Report Ready</strong>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Just now</span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Stats Section */}
      <section style={{ padding: '40px 0', borderTop: '1px solid rgba(255,255,255,0.05)', borderBottom: '1px solid rgba(255,255,255,0.05)', background: 'rgba(255,255,255,0.01)' }}>
        <div className="container grid-4" style={{ textAlign: 'center' }}>
          <div>
            <h2 style={{ fontSize: '2.5rem', color: 'white', marginBottom: '8px', fontWeight: 800 }}>50+</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Partner Labs</p>
          </div>
          <div>
            <h2 style={{ fontSize: '2.5rem', color: 'white', marginBottom: '8px', fontWeight: 800 }}>500+</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Available Tests</p>
          </div>
          <div>
            <h2 style={{ fontSize: '2.5rem', color: 'white', marginBottom: '8px', fontWeight: 800 }}>10k+</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Happy Patients</p>
          </div>
          <div>
            <h2 style={{ fontSize: '2.5rem', color: 'white', marginBottom: '8px', fontWeight: 800 }}>4.8</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Average Rating</p>
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section style={{ padding: '100px 0', background: 'rgba(59, 130, 246, 0.02)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '50px' }}>
            <h2 style={{ fontSize: '2.5rem', color: 'white', marginBottom: '16px' }}>Popular Health Checks</h2>
            <p style={{ color: 'var(--text-secondary)' }}>Book individual tests or comprehensive health packages.</p>
          </div>
          
          <div className="grid-4">
            <Link to="/tests?search=Full Body" className="glass-card feature-card hover-glow hover-scale" style={{ padding: '30px', textAlign: 'center', display: 'block', textDecoration: 'none' }}>
              <div style={{ background: 'rgba(236, 72, 153, 0.1)', width: '60px', height: '60px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px auto', color: 'var(--secondary)' }}>
                <Heart size={28} />
              </div>
              <h4 style={{ color: 'white', fontSize: '1.1rem', marginBottom: '8px' }}>Full Body Checkup</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Comprehensive screening</p>
            </Link>

            <Link to="/tests?search=Blood" className="glass-card feature-card hover-glow hover-scale" style={{ padding: '30px', textAlign: 'center', display: 'block', textDecoration: 'none' }}>
              <div style={{ background: 'rgba(239, 68, 68, 0.1)', width: '60px', height: '60px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px auto', color: '#ef4444' }}>
                <Droplets size={28} />
              </div>
              <h4 style={{ color: 'white', fontSize: '1.1rem', marginBottom: '8px' }}>Blood Sugar / CBC</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Diabetes & Infection profiles</p>
            </Link>

            <Link to="/tests?search=Thyroid" className="glass-card feature-card hover-glow hover-scale" style={{ padding: '30px', textAlign: 'center', display: 'block', textDecoration: 'none' }}>
              <div style={{ background: 'rgba(16, 185, 129, 0.1)', width: '60px', height: '60px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px auto', color: 'var(--success)' }}>
                <Activity size={28} />
              </div>
              <h4 style={{ color: 'white', fontSize: '1.1rem', marginBottom: '8px' }}>Thyroid Profile</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>T3, T4, and TSH levels</p>
            </Link>

            <Link to="/tests?search=Fever" className="glass-card feature-card hover-glow hover-scale" style={{ padding: '30px', textAlign: 'center', display: 'block', textDecoration: 'none' }}>
              <div style={{ background: 'rgba(245, 158, 11, 0.1)', width: '60px', height: '60px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px auto', color: 'var(--warning)' }}>
                <Thermometer size={28} />
              </div>
              <h4 style={{ color: 'white', fontSize: '1.1rem', marginBottom: '8px' }}>Fever Panel</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Dengue, Malaria, Typhoid</p>
            </Link>
          </div>
        </div>
      </section>

      {/* Value Pillars */}
      <section style={{ padding: '100px 0' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '60px' }}>
            <h2 style={{ fontSize: '2.5rem', color: 'white', marginBottom: '16px' }}>Why Choose LabFlow?</h2>
            <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto' }}>Experience healthcare convenience like never before with our cutting-edge features.</p>
          </div>

          <div className="grid-3">
            <div className="glass-card feature-card" style={{ padding: '40px 30px', textAlign: 'center', transition: 'all 0.3s ease' }}>
              <div style={{ background: 'rgba(59, 130, 246, 0.1)', padding: '20px', borderRadius: '20px', width: 'fit-content', margin: '0 auto 24px auto', color: 'var(--primary)' }}>
                <Shield size={32} />
              </div>
              <h3 style={{ fontSize: '1.4rem', color: 'white', marginBottom: '12px' }}>Accredited Labs</h3>
              <p className="text-secondary" style={{ fontSize: '0.95rem', lineHeight: 1.6 }}>
                We partner only with fully certified laboratories to guarantee the highest accuracy of report files and reliable diagnostics.
              </p>
            </div>

            <div className="glass-card feature-card" style={{ padding: '40px 30px', textAlign: 'center', transition: 'all 0.3s ease' }}>
              <div style={{ background: 'rgba(236, 72, 153, 0.1)', padding: '20px', borderRadius: '20px', width: 'fit-content', margin: '0 auto 24px auto', color: 'var(--secondary)' }}>
                <Truck size={32} />
              </div>
              <h3 style={{ fontSize: '1.4rem', color: 'white', marginBottom: '12px' }}>Home Collection</h3>
              <p className="text-secondary" style={{ fontSize: '0.95rem', lineHeight: 1.6 }}>
                Professional medical collection agents arrive at your doorstep inside geocoded zones, tracked in real-time.
              </p>
            </div>

            <div className="glass-card feature-card" style={{ padding: '40px 30px', textAlign: 'center', transition: 'all 0.3s ease' }}>
              <div style={{ background: 'rgba(16, 185, 129, 0.1)', padding: '20px', borderRadius: '20px', width: 'fit-content', margin: '0 auto 24px auto', color: 'var(--success)' }}>
                <FileText size={32} />
              </div>
              <h3 style={{ fontSize: '1.4rem', color: 'white', marginBottom: '12px' }}>Instant PDF Results</h3>
              <p className="text-secondary" style={{ fontSize: '0.95rem', lineHeight: 1.6 }}>
                Download digital test report files instantly from your patient dashboard as soon as they are released by the lab.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section style={{ padding: '100px 0', background: 'rgba(255,255,255,0.01)' }}>
        <div className="container">
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '60px' }}>
            <div style={{ flex: '1 1 400px' }}>
              <h2 style={{ fontSize: '2.5rem', color: 'white', marginBottom: '20px' }}>How It Works</h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '40px', fontSize: '1.1rem', lineHeight: 1.6 }}>
                Getting your health checked has never been easier. Follow these three simple steps to get your reports seamlessly.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                <div style={{ display: 'flex', gap: '20px' }}>
                  <div style={{ width: '50px', height: '50px', borderRadius: '50%', background: 'rgba(59,130,246,0.1)', border: '1px solid var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)', fontWeight: 'bold', fontSize: '1.2rem', flexShrink: 0 }}>
                    1
                  </div>
                  <div>
                    <h4 style={{ color: 'white', fontSize: '1.2rem', marginBottom: '8px' }}>Choose Tests & Lab</h4>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Search our vast catalog of tests and compare pricing, ratings, and distances across different partner labs.</p>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '20px' }}>
                  <div style={{ width: '50px', height: '50px', borderRadius: '50%', background: 'rgba(59,130,246,0.1)', border: '1px solid var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)', fontWeight: 'bold', fontSize: '1.2rem', flexShrink: 0 }}>
                    2
                  </div>
                  <div>
                    <h4 style={{ color: 'white', fontSize: '1.2rem', marginBottom: '8px' }}>Secure Checkout</h4>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Select walk-in appointments or home sample collection and pay securely using our integrated payment gateway.</p>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '20px' }}>
                  <div style={{ width: '50px', height: '50px', borderRadius: '50%', background: 'rgba(59,130,246,0.1)', border: '1px solid var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)', fontWeight: 'bold', fontSize: '1.2rem', flexShrink: 0 }}>
                    3
                  </div>
                  <div>
                    <h4 style={{ color: 'white', fontSize: '1.2rem', marginBottom: '8px' }}>Track & Get Results</h4>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Track home collection agents live on a map, and download your final reports as secure PDFs.</p>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ flex: '1 1 400px', position: 'relative' }}>
              <div style={{ background: 'linear-gradient(135deg, var(--bg-card), rgba(59,130,246,0.05))', borderRadius: '24px', padding: '40px', border: '1px solid rgba(255,255,255,0.05)', boxShadow: '0 20px 40px rgba(0,0,0,0.3)' }}>
                <div style={{ background: 'var(--bg-dark)', borderRadius: '16px', padding: '20px', marginBottom: '16px', border: '1px solid var(--border-color)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                    <div style={{ width: '40%', height: '12px', background: 'rgba(255,255,255,0.1)', borderRadius: '6px' }} />
                    <div style={{ width: '20%', height: '12px', background: 'var(--success)', borderRadius: '6px' }} />
                  </div>
                  <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', marginBottom: '8px' }} />
                  <div style={{ width: '80%', height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px' }} />
                </div>
                <div style={{ background: 'var(--bg-dark)', borderRadius: '16px', padding: '20px', marginBottom: '16px', border: '1px solid var(--border-color)', transform: 'translateX(20px)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                    <div style={{ width: '50%', height: '12px', background: 'rgba(255,255,255,0.1)', borderRadius: '6px' }} />
                    <div style={{ width: '15%', height: '12px', background: 'var(--primary)', borderRadius: '6px' }} />
                  </div>
                  <div style={{ width: '90%', height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', marginBottom: '8px' }} />
                  <div style={{ width: '70%', height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px' }} />
                </div>
                <div style={{ background: 'var(--bg-dark)', borderRadius: '16px', padding: '20px', border: '1px solid var(--border-color)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                    <div style={{ width: '30%', height: '12px', background: 'rgba(255,255,255,0.1)', borderRadius: '6px' }} />
                    <div style={{ width: '25%', height: '12px', background: 'var(--warning)', borderRadius: '6px' }} />
                  </div>
                  <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', marginBottom: '8px' }} />
                  <div style={{ width: '60%', height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px' }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Labs */}
      {labs.length > 0 && (
        <section style={{ padding: '100px 0' }}>
          <div className="container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '40px' }}>
              <div>
                <h2 style={{ fontSize: '2.5rem', color: 'white', marginBottom: '8px' }}>Top Rated Labs</h2>
                <p style={{ color: 'var(--text-secondary)' }}>Book with the highest-rated diagnostics partners in your area.</p>
              </div>
              <Link to="/labs" style={{ color: 'var(--primary)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}>
                View All Labs <ArrowRight size={16} />
              </Link>
            </div>
            
            <div className="grid-3">
              {labs.map(lab => (
                <div key={lab._id} style={{ transform: 'scale(1)', transition: 'transform 0.3s ease' }} className="hover-scale">
                  <LabCard lab={lab} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Testimonials */}
      <section style={{ padding: '100px 0', background: 'rgba(255,255,255,0.01)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '60px' }}>
            <h2 style={{ fontSize: '2.5rem', color: 'white', marginBottom: '16px' }}>What Our Patients Say</h2>
            <p style={{ color: 'var(--text-secondary)' }}>Real reviews from people who chose LabFlow for their diagnostics.</p>
          </div>

          <div className="grid-3">
            <div className="glass-card" style={{ padding: '30px', position: 'relative' }}>
              <div style={{ display: 'flex', gap: '4px', color: 'var(--warning)', marginBottom: '20px' }}>
                <Star size={18} fill="currentColor" />
                <Star size={18} fill="currentColor" />
                <Star size={18} fill="currentColor" />
                <Star size={18} fill="currentColor" />
                <Star size={18} fill="currentColor" />
              </div>
              <p style={{ color: 'var(--text-secondary)', fontStyle: 'italic', lineHeight: 1.6, marginBottom: '24px' }}>
                "The home collection service was fantastic. The agent arrived right on time and I received my blood report PDF on the dashboard within 6 hours. Highly recommended!"
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(59,130,246,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)', fontWeight: 'bold' }}>
                  S
                </div>
                <div>
                  <strong style={{ color: 'white', display: 'block' }}>Samantha P.</strong>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Colombo 03</span>
                </div>
              </div>
            </div>

            <div className="glass-card" style={{ padding: '30px', position: 'relative' }}>
              <div style={{ display: 'flex', gap: '4px', color: 'var(--warning)', marginBottom: '20px' }}>
                <Star size={18} fill="currentColor" />
                <Star size={18} fill="currentColor" />
                <Star size={18} fill="currentColor" />
                <Star size={18} fill="currentColor" />
                <Star size={18} fill="currentColor" />
              </div>
              <p style={{ color: 'var(--text-secondary)', fontStyle: 'italic', lineHeight: 1.6, marginBottom: '24px' }}>
                "I was able to compare prices of MRI scans across 5 different hospitals in seconds. Saved me so much time and money. The booking process is very smooth."
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(16,185,129,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--success)', fontWeight: 'bold' }}>
                  K
                </div>
                <div>
                  <strong style={{ color: 'white', display: 'block' }}>Kasun M.</strong>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Kandy</span>
                </div>
              </div>
            </div>

            <div className="glass-card" style={{ padding: '30px', position: 'relative' }}>
              <div style={{ display: 'flex', gap: '4px', color: 'var(--warning)', marginBottom: '20px' }}>
                <Star size={18} fill="currentColor" />
                <Star size={18} fill="currentColor" />
                <Star size={18} fill="currentColor" />
                <Star size={18} fill="currentColor" />
                <Star size={18} fill="currentColor" />
              </div>
              <p style={{ color: 'var(--text-secondary)', fontStyle: 'italic', lineHeight: 1.6, marginBottom: '24px' }}>
                "As an elderly patient, going to the lab is difficult. LabFlow's tracking map showed me exactly when the nurse was arriving. Very convenient and safe!"
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(236,72,153,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--secondary)', fontWeight: 'bold' }}>
                  C
                </div>
                <div>
                  <strong style={{ color: 'white', display: 'block' }}>Chandrani W.</strong>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Galle</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section style={{ padding: '80px 0', margin: '0 20px 80px 20px', background: 'linear-gradient(135deg, var(--primary), var(--secondary))', borderRadius: '30px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'relative', zIndex: 1, padding: '0 20px' }}>
          <h2 style={{ fontSize: '3rem', color: 'white', marginBottom: '20px', fontWeight: 800 }}>Ready to take control of your health?</h2>
          <p style={{ color: 'rgba(255,255,255,0.9)', fontSize: '1.2rem', marginBottom: '40px', maxWidth: '600px', margin: '0 auto 40px auto' }}>
            Join thousands of patients who have simplified their laboratory testing experience.
          </p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
            <Link to="/register" className="btn" style={{ background: 'white', color: 'var(--primary)', padding: '14px 32px', fontSize: '1.1rem', fontWeight: 600, borderRadius: '50px' }}>
              Create Free Account
            </Link>
            <Link to="/tests" className="btn" style={{ background: 'rgba(255,255,255,0.2)', color: 'white', border: '1px solid rgba(255,255,255,0.3)', padding: '14px 32px', fontSize: '1.1rem', fontWeight: 600, borderRadius: '50px' }}>
              Browse Tests
            </Link>
          </div>
        </div>
      </section>

      <style>{`
        .feature-card:hover {
          transform: translateY(-10px);
          border-color: rgba(59, 130, 246, 0.3);
          box-shadow: 0 20px 40px rgba(0,0,0,0.2);
        }
        .hover-scale:hover {
          transform: translateY(-5px) !important;
        }
        @keyframes float {
          0% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
          100% { transform: translateY(0px); }
        }
      `}</style>
    </div>
  );
};

export default Landing;
