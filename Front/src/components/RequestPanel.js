// RequestPanel.jsx - Wallet guard + keypair

import { useState } from 'react';
import KeyPairGenerator from './Keypairgen';

export default function RequestPanel({ contract, account, onRequestSubmit }) {
  const [expiryMinutes, setExpiryMinutes] = useState('');
  const [reason, setReason] = useState('');
  const [status, setStatus] = useState('');
  const [certHash, setCertHash] = useState('');
  const [keyPairData, setKeyPairData] = useState(null);

  const handleKeyPairGenerated = (data) => {
    console.log('Generated certHash:', data.publicKeyHash);
    setCertHash(data.publicKeyHash);
    setKeyPairData(data);
  };

  const submitRequest = async () => {
    if (!contract || !account) {
      alert('Connect wallet first');
      return;
    }

    console.log('=== REQUEST DEBUG ===');
    console.log('Account:', account);
    console.log('CertHash:', certHash);
    console.log('CertHash valid:', /^0x[0-9a-fA-F]{64}$/.test(certHash));

    if (!certHash || !/^0x[0-9a-fA-F]{64}$/.test(certHash)) {
      alert('Generate keypair first or enter valid certificate hash');
      return;
    }

    const minutes = expiryMinutes ? parseInt(expiryMinutes, 10) : 0;
    const reasonText = reason.trim() || 'PKI certificate request';

    console.log('Sending request with params:', { certHash, minutes, reasonText });

    setStatus('Sending request...');
    try {
      const receipt = await contract.methods
        .requestCertificate(certHash, minutes, reasonText)
        .send({ from: account, gas: 300000 });

      setStatus('Request submitted ✅ (certHash: ' + certHash.slice(0, 10) + '...)');

      const event = receipt.events?.CertificateRequested;
      if (event && onRequestSubmit) {
        onRequestSubmit({
          requestId: event.returnValues.requestId,
          certHash: certHash,
          publicKeyPem: keyPairData?.publicKeyPem
        });
      }

      setTimeout(() => {
        setStatus('');
        setExpiryMinutes('');
        setReason('');
      }, 5000);
    } catch (e) {
      console.error('FULL ERROR:', e);
      console.error('ERROR MESSAGE:', e.message);
      console.error('ERROR DATA:', e.data);

      let revertReason = 'Unknown error';
      if (e.message) {
        revertReason = e.message;
      }
      if (e.data && e.data.message) {
        revertReason = e.data.message;
      }

      setStatus('Request failed: ' + revertReason);
    }
  };

  // Blokiraj sve ako wallet nije povezan
  if (!account) {
    return (
      <div className="section" style={{ opacity: 0.5, pointerEvents: 'none' }}>
        <h2>Request Certificate</h2>
        <p className="small">Connect wallet to request certificates.</p>
      </div>
    );
  }

  return (
    <>
      <KeyPairGenerator onKeyPairGenerated={handleKeyPairGenerated} />

      <div className="section">
        <h2>Request Certificate</h2>
        <p className="small" style={{ marginBottom: 16 }}>
          Submit an on-chain certificate request. Generate keypair above first.
        </p>

        <label className="label">Your Address (auto-filled)</label>
        <input
          value={account || ''}
          disabled
          style={{ opacity: 0.6, cursor: 'not-allowed' }}
        />

        <label className="label" style={{ marginTop: 16 }}>Certificate Hash (from keypair)</label>
        <input
          placeholder="Generate keypair above or paste 0x..."
          value={certHash}
          onChange={(e) => setCertHash(e.target.value.trim())}
        />

        <label className="label" style={{ marginTop: 16 }}>Expiry Minutes (optional)</label>
        <input
          type="number"
          placeholder="e.g. 10 (or 0 for no expiry)"
          value={expiryMinutes}
          onChange={(e) => setExpiryMinutes(e.target.value)}
        />

        <label className="label" style={{ marginTop: 16 }}>Reason / Purpose</label>
        <textarea
          placeholder="Why do you need this certificate?"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          style={{ minHeight: 80 }}
        />

        <div className="actions">
          <button className="btn btn-primary" disabled={!contract || !certHash} onClick={submitRequest}>
            Submit Request (on-chain)
          </button>
        </div>

        {status && (
          <p className="small" style={{ color: status.includes('✅') ? '#5fd089' : '#f3a37d', marginTop: 12 }}>
            {status}
          </p>
        )}
      </div>
    </>
  );
}