import { useState } from 'react';
import { formatTimestamp, formatRelative, formatDuration, isExpired } from '../utils/TimeFormat';

export default function QueryPanel({ contract }) {
  const [queryHash, setQueryHash] = useState('');
  const [validFlag, setValidFlag] = useState(null);
  const [loaded, setLoaded] = useState(null);

  function isBytes32(h) { return /^0x[0-9a-fA-F]{64}$/.test(h); }

  const checkValid = async () => {
    if (!contract) return;
    if (!isBytes32(queryHash)) return alert('Unesi validan hash');
    try {
      const v = await contract.methods.isValid(queryHash).call();
      setValidFlag(v);
    } catch (e) {
      console.error(e);
      setValidFlag(null);
    }
  };

  const loadFull = async () => {
    if (!contract) return;
    if (!isBytes32(queryHash)) return alert('Unesi validan hash');
    try {
      const c = await contract.methods.getCertificate(queryHash).call();
      setLoaded(c);
    } catch (e) {
      console.error(e);
      setLoaded(null);
    }
  };

  return (
    <div className="section">
      <h2>Query</h2>
      <label className="label">Hash za proveru</label>
      <input
        placeholder="0x..."
        value={queryHash}
        onChange={(e) => setQueryHash(e.target.value.trim())}
      />
      <div className="actions">
        <button className="btn" disabled={!contract} onClick={checkValid}>Check isValid</button>
        <button className="btn" disabled={!contract} onClick={loadFull}>Load details</button>
      </div>

      {validFlag !== null && (
        <div className="badge" style={{
          marginTop: 16,
          background: validFlag ? '#15331f' : '#402117',
          color: validFlag ? '#60d18a' : '#f3a37d',
          borderColor: validFlag ? '#1c472b' : '#5d2d1f'
        }}>
          Status: {validFlag ? 'VALID' : 'NOT VALID'}
        </div>
      )}

      {loaded && (
        <div className="table-like fade-in" style={{ marginTop: 18 }}>
          <div className="row"><strong>Issuer</strong><span>{loaded.issuer}</span></div>
          <div className="row"><strong>Subject</strong><span>{loaded.subject}</span></div>
          <div className="row">
            <strong>Issued</strong>
            <span>
              {formatTimestamp(loaded.issuedAt)} <span style={{ opacity:.65 }}>{formatRelative(loaded.issuedAt)}</span>
            </span>
          </div>
          <div className="row">
            <strong>Expiry</strong>
            <span>
              {loaded.expiresAt === '0' ? 'No expiry' : (
                <>
                  {formatTimestamp(loaded.expiresAt)} <span style={{ opacity:.65 }}>{formatRelative(loaded.expiresAt)}</span> <span style={{ opacity:.5 }}>({formatDuration(loaded.issuedAt, loaded.expiresAt)})</span>
                  {isExpired(loaded.expiresAt) && <span style={{ color:'#f3a37d', marginLeft:6 }}>EXPIRED</span>}
                </>
              )}
            </span>
          </div>
          <div className="row"><strong>Revoked</strong><span>{loaded.revoked ? 'Yes' : 'No'}</span></div>
        </div>
      )}
    </div>
  );
}