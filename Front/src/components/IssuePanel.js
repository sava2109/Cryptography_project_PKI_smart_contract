import { useState } from 'react';

export default function IssuePanel({ contract, account, onIssued, onRevoke, setTxStatus }) {
  const [certHash, setCertHash] = useState('');
  const [subject, setSubject] = useState('');
  const [expiryMinutes, setExpiryMinutes] = useState('');

  function isBytes32(h) { return /^0x[0-9a-fA-F]{64}$/.test(h); }
  function isAddress(a) { return /^0x[0-9a-fA-F]{40}$/.test(a); }

  const issue = async () => {
    if (!contract) return;
    if (!isBytes32(certHash)) return alert('Hash mora biti bytes32 (0x + 64 hex).');
    if (!isAddress(subject)) return alert('Subject adresa nije validna.');

    let expiresAt = 0;
    if (expiryMinutes) {
      const m = parseInt(expiryMinutes, 10);
      if (m > 0) expiresAt = Math.floor(Date.now()/1000) + m * 60;
    }

    // Simulacija
    setTxStatus('Simulating...');
    try {
      await contract.methods.issueCertificate(certHash, subject, expiresAt).call({ from: account });
    } catch (e) {
      setTxStatus('Revert: ' + (e?.message || 'error'));
      return;
    }

    // Transakcija
    setTxStatus('Sending...');
    try {
      await contract.methods.issueCertificate(certHash, subject, expiresAt)
        .send({ from: account, gas: 250000 });

      setTxStatus('Issued ✅');

      // Load detalji + callback
      try {
        const c = await contract.methods.getCertificate(certHash).call();
        const valid = await contract.methods.isValid(c.hash).call();
        onIssued({
          hash: c.hash,
          subject: c.subject,
            issuer: c.issuer,
            issuedAt: c.issuedAt,
            expiresAt: c.expiresAt,
            revoked: c.revoked,
            isValid: valid,
            lastChecked: Date.now()
        });
      } catch (e) {
        console.warn('Post-issue load fail', e);
      }

    } catch (e) {
      console.error(e);
      setTxStatus('Tx fail: ' + (e?.message || 'error'));
    }
  };

  const revoke = async () => {
    if (!contract) return;
    if (!isBytes32(certHash)) return alert('Unesi validan hash za revoke');
    setTxStatus('Revoking...');
    try {
      await contract.methods.revokeCertificate(certHash).send({ from: account, gas: 150000 });
      setTxStatus('Revoked ⛔');
      onRevoke(certHash);
    } catch (e) {
      console.error(e);
      setTxStatus('Revoke fail: ' + (e?.message || 'error'));
    }
  };

  return (
    <div className="section">
      <h2>Issue / Revoke</h2>
      <label className="label">Certificate Hash (bytes32)</label>
      <input
        placeholder="0x..."
        value={certHash}
        onChange={(e) => setCertHash(e.target.value.trim())}
      />

      <label className="label" style={{ marginTop: 16 }}>Subject Address</label>
      <input
        placeholder="0xSubject..."
        value={subject}
        onChange={(e) => setSubject(e.target.value.trim())}
      />

      <label className="label" style={{ marginTop: 16 }}>Expiry Minutes (optional)</label>
      <input
        placeholder="npr. 10 (ili prazno = bez isteka)"
        value={expiryMinutes}
        onChange={(e) => setExpiryMinutes(e.target.value)}
      />

      <div className="actions">
        <button className="btn btn-primary" disabled={!contract} onClick={issue}>Issue</button>
        <button className="btn btn-danger" disabled={!contract} onClick={revoke}>Revoke</button>
      </div>
      <p className="small">
        Ako ostaviš Expiry prazno ili 0 → sertifikat nema isteka.
      </p>
    </div>
  );
}