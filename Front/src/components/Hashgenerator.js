import { useState, useEffect } from 'react';
import { Web3 } from 'web3';

async function sha256Hex(str) {
  const enc = new TextEncoder().encode(str);
  const buf = await crypto.subtle.digest('SHA-256', enc);
  return (
    '0x' +
    Array.from(new Uint8Array(buf))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('')
  );
}

export default function HashGenerator() {
  const [input, setInput] = useState('');
  const [keccak, setKeccak] = useState('');
  const [sha256, setSha256] = useState('');
  const [copied, setCopied] = useState('');

  useEffect(() => {
    let dead = false;
    if (!input) {
      setKeccak('');
      setSha256('');
      return;
    }
    try {
      setKeccak(Web3.utils.keccak256(input));
    } catch {
      setKeccak('ERROR');
    }
    sha256Hex(input)
      .then(h => { if (!dead) setSha256(h); })
      .catch(() => { if (!dead) setSha256('ERROR'); });
    return () => { dead = true; };
  }, [input]);

  function copy(text, label) {
    if (!text || text === 'ERROR') return;
    navigator.clipboard.writeText(text).then(() => {
      setCopied(label);
      setTimeout(() => setCopied(''), 1200);
    });
  }

  return (
    <div className="section fade-in" style={{ marginTop: 14 }}>
      <h2>Hash Generator</h2>
      <label className="label">Ulazni tekst</label>
      <textarea
        placeholder="Unesi tekst (npr. identifikator cert-a)..."
        value={input}
        onChange={(e) => setInput(e.target.value)}
      />
      {keccak && (
        <div style={{ marginTop: 18 }}>
          <div className="label" style={{ marginBottom: 6 }}>keccak256</div>
          <div className="hash-output">
            <code>{keccak}</code>
            <button className="btn" onClick={() => copy(keccak, 'keccak')}>
              Copy
            </button>
          </div>
        </div>
      )}
      {sha256 && (
        <div style={{ marginTop: 18 }}>
          <div className="label" style={{ marginBottom: 6 }}>SHA-256</div>
          <div className="hash-output">
            <code>{sha256}</code>
            <button className="btn" onClick={() => copy(sha256, 'sha256')}>
              Copy
            </button>
          </div>
        </div>
      )}
      {copied && (
        <div className="badge ok" style={{ marginTop: 16 }}>
          {copied} kopiran ✅
        </div>
      )}
      <p className="small" style={{ marginTop: 20 }}>
        Napomena: Za realni X.509 fingerprint koristi SHA‑256 DER fajla (off‑chain).
      </p>
    </div>
  );
}