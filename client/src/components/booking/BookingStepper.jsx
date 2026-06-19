import React from 'react';

const BookingStepper = ({ activeStep }) => {
  const steps = [
    { num: 1, label: 'Select Lab & Slot' },
    { num: 2, label: 'Collection Details' },
    { num: 3, label: 'Payment Checkout' }
  ];

  return (
    <div className="stepper-container" style={{
      display: 'flex',
      justifyContent: 'space-between',
      position: 'relative',
      marginBottom: '40px'
    }}>
      <div style={{
        position: 'absolute',
        top: '20px',
        left: '10%',
        right: '10%',
        height: '2px',
        background: 'rgba(255,255,255,0.08)',
        zIndex: 1
      }}>
        <div style={{
          height: '100%',
          width: activeStep === 1 ? '0%' : activeStep === 2 ? '50%' : '100%',
          background: 'linear-gradient(90deg, var(--primary), var(--secondary))',
          transition: 'width 0.4s ease'
        }}></div>
      </div>

      {steps.map((step) => {
        const isActive = activeStep === step.num;
        const isCompleted = activeStep > step.num;

        return (
          <div
            key={step.num}
            className={`step-node ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}`}
            style={{
              position: 'relative',
              zIndex: 2,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              width: '30%'
            }}
          >
            <div style={{
              width: '42px',
              height: '42px',
              borderRadius: '50%',
              background: isCompleted ? 'var(--success)' : isActive ? 'var(--primary)' : 'var(--bg-dark)',
              border: `2px solid ${isCompleted ? 'var(--success)' : isActive ? 'var(--primary)' : 'var(--border-color)'}`,
              color: isCompleted || isActive ? 'white' : 'var(--text-secondary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              boxShadow: isActive ? '0 0 15px rgba(var(--primary-hue), 89%, 60%, 0.4)' : 'none',
              transition: 'all 0.3s ease'
            }}>
              {step.num}
            </div>
            <span style={{
              fontSize: '0.8rem',
              fontWeight: 600,
              marginTop: '8px',
              color: isActive ? 'var(--primary)' : isCompleted ? 'var(--success)' : 'var(--text-secondary)'
            }}>
              {step.label}
            </span>
          </div>
        );
      })}
    </div>
  );
};

export default BookingStepper;
