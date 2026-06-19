import React, { useState } from 'react';
import axiosInstance from '../../api/axiosInstance';
import { CreditCard, Zap } from 'lucide-react';
import toast from 'react-hot-toast';

const PayhereButton = ({ checkoutParams, onSimulationSuccess }) => {
  const [simulating, setSimulating] = useState(false);

  // Trigger simulated PayHere webhook callback
  const handleSimulateWebhook = async () => {
    setSimulating(true);
    try {
      console.log('[PAYHERE SIMULATOR] Triggering webhook callback...');

      // Generate a mock payment reference
      const mockPayload = {
        merchant_id: checkoutParams.merchant_id,
        order_id: checkoutParams.order_id,
        payment_id: 'PAY_MOCK_' + Math.floor(Math.random() * 1000000),
        payhere_amount: checkoutParams.amount,
        payhere_currency: checkoutParams.currency,
        status_code: '2', // Success code
        status_message: 'Success',
        // MD5 signature signature mock to satisfy checker
        md5sig: checkoutParams.mock_webhook_hash // Valid webhook signature
      };

      // Call our public webhook endpoint
      await axiosInstance.post('/payments/notify', mockPayload);
      
      console.log('[PAYHERE SIMULATOR] Webhook callback finished successfully.');
      onSimulationSuccess();
    } catch (err) {
      console.error('[PAYHERE SIMULATOR] Webhook simulation failed:', err);
    } finally {
      setSimulating(false);
    }
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
      marginTop: '20px'
    }}>
      {/* Hidden PayHere parameters Form */}
      <form 
        action="https://sandbox.payhere.lk/pay/checkout" 
        method="post" 
        target="_blank"
        onSubmit={(e) => {
          if (checkoutParams.merchant_id === '1211111') {
            e.preventDefault();
            handleSimulateWebhook();
            toast.success('Simulating instant payment (using dummy Merchant ID)', { duration: 4000 });
          }
        }}
      >
        <input type="hidden" name="merchant_id" value={checkoutParams.merchant_id} />
        <input type="hidden" name="return_url" value={checkoutParams.return_url} />
        <input type="hidden" name="cancel_url" value={checkoutParams.cancel_url} />
        <input type="hidden" name="notify_url" value={checkoutParams.notify_url} />
        <input type="hidden" name="order_id" value={checkoutParams.order_id} />
        <input type="hidden" name="items" value={checkoutParams.items} />
        <input type="hidden" name="currency" value={checkoutParams.currency} />
        <input type="hidden" name="amount" value={checkoutParams.amount} />
        <input type="hidden" name="first_name" value={checkoutParams.first_name} />
        <input type="hidden" name="last_name" value={checkoutParams.last_name} />
        <input type="hidden" name="email" value={checkoutParams.email} />
        <input type="hidden" name="phone" value={checkoutParams.phone} />
        <input type="hidden" name="address" value={checkoutParams.address} />
        <input type="hidden" name="city" value={checkoutParams.city} />
        <input type="hidden" name="country" value={checkoutParams.country} />
        <input type="hidden" name="hash" value={checkoutParams.hash} />

        <button
          type="submit"
          className="btn btn-primary"
          style={{ width: '100%', padding: '16px' }}
        >
          <CreditCard size={18} />
          Pay LKR {checkoutParams.amount} via PayHere
        </button>
      </form>

      {/* Developer Sandbox instant payment simulation */}
      <button
        type="button"
        className="btn btn-secondary"
        onClick={handleSimulateWebhook}
        disabled={simulating}
        style={{
          border: '1px dashed var(--warning)',
          background: 'rgba(245, 158, 11, 0.05)',
          color: 'var(--warning)',
          padding: '14px'
        }}
      >
        <Zap size={16} />
        {simulating ? 'Processing Simulation...' : 'Simulate Instant Payment (Sandbox webhook)'}
      </button>
    </div>
  );
};

export default PayhereButton;
