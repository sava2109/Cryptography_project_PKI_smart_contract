import { useState, useEffect } from 'react';

export default function PendingRequestsPanel({ contract, account, onApprove, onReject }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadRequests = async () => {
    if (!contract) return;
    setLoading(true);
    try {
      const pendingIds = await contract.methods.getPendingRequests().call();
      
      const loaded = [];
      for (let id of pendingIds) {
        const req = await contract.methods.getRequest(id).call();
        loaded.push({
          requestId: req.requestId,
          requester: req.requester,
          certHash: req.certHash, // DODATO
          expiryMinutes: Number(req.expiryMinutes),
          reason: req.reason,
          requestedAt: Number(req.requestedAt),
          status: Number(req.status)
        });
      }
      setRequests(loaded);
    } catch (e) {
      console.error('Load requests fail', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
    // Refresh svakih 10s
    const interval = setInterval(loadRequests, 10000);
    return () => clearInterval(interval);
  }, [contract]);

  // AUTO-REFRESH POSLE APPROVE/REJECT
  const handleApprove = async (req) => {
    await onApprove(req.requestId);
    setTimeout(() => {
      console.log('Refreshing pending requests...');
      loadRequests();
    }, 2000);
  };

  const handleReject = async (requestId) => {
    await onReject(requestId);
    setTimeout(() => {
      console.log('Refreshing pending requests...');
      loadRequests();
    }, 2000);
  };

  if (loading && requests.length === 0) {
    return (
      <div className="section">
        <h2>Pending Requests</h2>
        <p className="small">Loading...</p>
      </div>
    );
  }

  if (requests.length === 0) {
    return (
      <div className="section">
        <h2>Pending Requests</h2>
        <p className="small" style={{ opacity: 0.7 }}>No pending certificate requests.</p>
      </div>
    );
  }

  return (
    <div className="section">
      <h2>Pending Requests ({requests.length})</h2>
      <button className="btn" onClick={loadRequests} style={{ marginBottom: 12, fontSize: 12 }}>
        🔄 Refresh
      </button>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {requests.map(req => (
          <div key={req.requestId} className="request-item">
            <div className="request-header">
              <span className="badge" style={{ background: '#2f3640', color: '#9aa4b1', borderColor: '#3b434e' }}>
                PENDING
              </span>
              <span className="small" style={{ opacity: 0.6 }}>
                {new Date(req.requestedAt * 1000).toLocaleString()}
              </span>
            </div>

            <div className="request-body">
              <div className="request-row">
                <strong>Requester:</strong>
                <code>{req.requester}</code>
              </div>
              <div className="request-row">
                <strong>Cert Hash:</strong>
                <code style={{ fontSize: 10 }}>{req.certHash}</code>
              </div>
              <div className="request-row">
                <strong>Expiry:</strong>
                <span>{req.expiryMinutes ? `${req.expiryMinutes} minutes` : 'No expiry'}</span>
              </div>
              <div className="request-row">
                <strong>Reason:</strong>
                <span style={{ fontStyle: 'italic', opacity: 0.8 }}>{req.reason}</span>
              </div>
              <div className="request-row">
                <strong>Request ID:</strong>
                <code style={{ fontSize: 10 }}>{req.requestId}</code>
              </div>
            </div>

            <div className="request-actions">
              <button className="btn btn-primary" onClick={() => handleApprove(req)}>
                Approve & Issue
              </button>
              <button className="btn btn-danger" onClick={() => handleReject(req.requestId)}>
                Reject
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}