import { formatTimestamp, formatRelative, formatDuration, isExpired } from '../utils/TimeFormat';

export default function CertificateCard({ item, onRefresh, onRemove }) {
  const {
    hash,
    subject,
    issuer,
    issuedAt,
    expiresAt,
    revoked,
    isValid,
    lastChecked
  } = item;

  let statusClass = 'unknown';
  let label = 'UNKNOWN';

  if (revoked) {
    statusClass = 'revoked';
    label = 'REVOKED';
  } else if (isValid) {
    statusClass = 'valid';
    label = 'VALID';
  } else if (isExpired(expiresAt)) {
    statusClass = 'expired';
    label = 'EXPIRED';
  } else {
    statusClass = 'unknown';
    label = 'UNKNOWN';
  }

  return (
    <div className="cert-card fade-in">
      <button className="remove-btn" title="Remove card" onClick={() => onRemove(hash)}>
        ×
      </button>
      <h3>Certificate</h3>
      <span className={`cert-status ${statusClass}`}>{label}</span>

      <div>
        <div className="label" style={{ marginBottom: 2 }}>Hash</div>
        <code>{hash}</code>
      </div>

      <div>
        <div className="label" style={{ marginBottom: 2 }}>Subject</div>
        <code>{subject}</code>
      </div>

      <div className="cert-meta">
        <div><strong>Issuer:</strong> {issuer?.slice(0, 10)}…</div>
        <div>
          <strong>Issued:</strong> {formatTimestamp(issuedAt)} {' '}
          <span style={{ opacity: .7 }}>{formatRelative(issuedAt)}</span>
        </div>
        <div>
          <strong>Expiry:</strong> {expiresAt === '0'
            ? 'No expiry'
            : <>
                {formatTimestamp(expiresAt)}{' '}
                <span style={{ opacity: .7 }}>{formatRelative(expiresAt)}</span>
                {' '}<span style={{ opacity: .5 }}>
                  ({formatDuration(issuedAt, expiresAt)})
                </span>
              </>
          }
        </div>
        <div>
          <strong>Revoked:</strong> {revoked ? 'Yes' : 'No'}
        </div>
        {lastChecked && (
          <div style={{ fontSize: 10, marginTop: 4, opacity: .55 }}>
            last check: {new Date(lastChecked).toLocaleTimeString()}
          </div>
        )}
      </div>

      <div className="card-actions">
        <button className="btn" onClick={() => onRefresh(hash)}>Refresh</button>
        {expiresAt !== '0' && !revoked && (
          <button className="btn" onClick={() => onRefresh(hash, true)}>
            Quick Valid?
          </button>
        )}
      </div>
    </div>
  );
}