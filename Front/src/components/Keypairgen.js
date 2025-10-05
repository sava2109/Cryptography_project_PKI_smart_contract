// KeyPairGenerator.jsx - Sa wallet guard-om

import { useState } from 'react';

export default function KeyPairGenerator({ onKeyPairGenerated }) {
  const [status, setStatus] = useState('');
  const [publicKeyPem, setPublicKeyPem] = useState('');
  const [privateKeyPem, setPrivateKeyPem] = useState('');
  const [publicKeyHash, setPublicKeyHash] = useState('');

  const generateKeyPair = async () => {
    setStatus('Generating keypair...');
    try {
      // Generate RSA keypair (2048-bit)
      const keyPair = await crypto.subtle.generateKey(
        {
          name: 'RSASSA-PKCS1-v1_5',
          modulusLength: 2048,
          publicExponent: new Uint8Array([1, 0, 1]),
          hash: 'SHA-256'
        },
        true,
        ['sign', 'verify']
      );

      // Export public key
      const publicKeySpki = await crypto.subtle.exportKey('spki', keyPair.publicKey);
      const publicKeyPem = arrayBufferToPem(publicKeySpki, 'PUBLIC KEY');

      // Export private key
      const privateKeyPkcs8 = await crypto.subtle.exportKey('pkcs8', keyPair.privateKey);
      const privateKeyPem = arrayBufferToPem(privateKeyPkcs8, 'PRIVATE KEY');

      // Calculate public key hash (SHA-256 of SPKI bytes)
      const hashBuffer = await crypto.subtle.digest('SHA-256', publicKeySpki);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hashHex = '0x' + hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

      setPublicKeyPem(publicKeyPem);
      setPrivateKeyPem(privateKeyPem);
      setPublicKeyHash(hashHex);
      setStatus('Keypair generated ✅');

      // Callback to parent (RequestPanel)
      if (onKeyPairGenerated) {
        onKeyPairGenerated({
          publicKeyPem,
          privateKeyPem,
          publicKeyHash: hashHex
        });
      }
    } catch (e) {
      console.error(e);
      setStatus('Generation failed: ' + e.message);
    }
  };

  const arrayBufferToPem = (buffer, label) => {
    const base64 = btoa(String.fromCharCode(...new Uint8Array(buffer)));
    const formatted = base64.match(/.{1,64}/g).join('\n');
    return `-----BEGIN ${label}-----\n${formatted}\n-----END ${label}-----`;
  };

  const downloadKey = (content, filename) => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };

  return (
    <div className="section">
      <h2>PKI KeyPair Generator</h2>
      <p className="small" style={{ marginBottom: 16 }}>
        Generate RSA-2048 keypair for certificate request. Your private key never leaves your browser.
      </p>

      <button className="btn btn-primary" onClick={generateKeyPair}>
        Generate RSA KeyPair
      </button>

      {status && (
        <p className="small" style={{ 
          color: status.includes('✅') ? '#5fd089' : '#9aa4b1', 
          marginTop: 12 
        }}>
          {status}
        </p>
      )}

      {publicKeyHash && (
        <div style={{ marginTop: 18 }}>
          <label className="label">Public Key Hash (Certificate ID)</label>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input value={publicKeyHash} readOnly style={{ flex: 1 }} />
            <button 
              className="btn" 
              onClick={() => copyToClipboard(publicKeyHash)}
              style={{ padding: '8px 14px', fontSize: 12 }}
            >
              Copy
            </button>
          </div>
          <p className="small" style={{ marginTop: 6, opacity: 0.7 }}>
            This hash will be recorded on-chain as your certificate identifier.
          </p>
        </div>
      )}

      {publicKeyPem && (
        <div style={{ marginTop: 18 }}>
          <label className="label">Public Key (PEM format)</label>
          <textarea 
            value={publicKeyPem} 
            readOnly 
            className="hash-output"
            style={{ minHeight: 120 }}
          />
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            <button 
              className="btn" 
              onClick={() => downloadKey(publicKeyPem, 'public_key.pem')}
              style={{ fontSize: 12 }}
            >
              Download Public Key
            </button>
            <button 
              className="btn" 
              onClick={() => copyToClipboard(publicKeyPem)}
              style={{ fontSize: 12 }}
            >
              Copy
            </button>
          </div>
        </div>
      )}

      {privateKeyPem && (
        <div style={{ marginTop: 18 }}>
          <label className="label" style={{ color: '#f3a37d' }}>
            ⚠️ Private Key (Keep SECRET – Never share!)
          </label>
          <textarea 
            value={privateKeyPem} 
            readOnly 
            className="hash-output"
            style={{ minHeight: 140, borderColor: '#5d3324' }}
          />
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            <button 
              className="btn btn-danger" 
              onClick={() => downloadKey(privateKeyPem, 'private_key.pem')}
              style={{ fontSize: 12 }}
            >
              Download Private Key
            </button>
            <button 
              className="btn" 
              onClick={() => copyToClipboard(privateKeyPem)}
              style={{ fontSize: 12 }}
            >
              Copy
            </button>
          </div>
          <p className="small" style={{ marginTop: 8, color: '#f3a37d' }}>
            Store this securely! You'll need it to sign documents and prove certificate ownership.
          </p>
        </div>
      )}
    </div>
  );
}