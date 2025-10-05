import { useState, useEffect, useCallback } from 'react';
import { useCertificateRegistry } from '../Hooks/useCertificateReg';
import CertificateCard from './CertificateCard';
import HashGenerator from './Hashgenerator';
import IssuePanel from './IssuePanel';
import QueryPanel from './QueryPanel';
import RequestPanel from './RequestPanel';
import PendingRequestsPanel from './PendingReq';

export default function CertificateRegistryApp() {
  const {
    account,
    chainId,
    contract,
    status,
    connect
  } = useCertificateRegistry();

  const [txStatus, setTxStatus] = useState('');
  const [certList, setCertList] = useState([]);
  const [owner, setOwner] = useState(null);

  // Load owner - SA AUTO-REFRESH NA ACCOUNT CHANGE
  useEffect(() => {
    if (!contract) return;
    console.log('🔄 Reloading owner status...');
    contract.methods.owner().call()
      .then(setOwner)
      .catch(() => setOwner(null));
  }, [contract, account]); // DODATO account dependency

  // Load certs from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem('certRegistry.issued');
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) setCertList(arr);
      }
    } catch (_) {}
  }, []);

  // Persist certs
  useEffect(() => {
    try {
      localStorage.setItem('certRegistry.issued', JSON.stringify(certList));
    } catch (_) {}
  }, [certList]);

  const upsertCard = useCallback((entry) => {
    setCertList(prev => {
      const idx = prev.findIndex(p => p.hash === entry.hash);
      if (idx === -1) return [entry, ...prev];
      const clone = [...prev];
      clone[idx] = { ...clone[idx], ...entry };
      return clone;
    });
  }, []);

  const handleRevokeUpdate = async (hash) => {
    if (!contract) return;
    try {
      const c = await contract.methods.getCertificate(hash).call();
      const valid = await contract.methods.isValid(hash).call();
      upsertCard({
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
      console.warn('Revoke refresh fail', e);
    }
  };

  const refreshCard = async (hash, quick = false) => {
    if (!contract) return;
    if (!/^0x[0-9a-fA-F]{64}$/.test(hash)) return;
    try {
      if (quick) {
        const valid = await contract.methods.isValid(hash).call();
        upsertCard({ hash, isValid: valid, lastChecked: Date.now() });
        return;
      }
      const c = await contract.methods.getCertificate(hash).call();
      const valid = await contract.methods.isValid(hash).call();
      upsertCard({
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
      console.error('Refresh card fail', e);
    }
  };

  const removeCard = (hash) => {
    setCertList(prev => prev.filter(p => p.hash !== hash));
  };

  // REFRESH ALL - NOVA FUNKCIJA
  const refreshAllCerts = async () => {
    if (!contract) return;
    
    setTxStatus('Refreshing certificates...');
    
    for (let cert of certList) {
      try {
        const c = await contract.methods.getCertificate(cert.hash).call();
        const valid = await contract.methods.isValid(cert.hash).call();
        upsertCard({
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
        console.warn('Refresh failed for', cert.hash, e);
      }
    }
    
    setTxStatus('Certificates refreshed ✅');
    setTimeout(() => setTxStatus(''), 2000);
  };

  // APPROVE - SA AUTO-LOAD SERTIFIKATA
  const handleApprove = async (requestId) => {
    if (!contract) return;

    setTxStatus('Approving request...');
    try {
      const receipt = await contract.methods
        .approveRequest(requestId)
        .send({ from: account, gas: 300000 });

      setTxStatus('Approved & Issued ✅');

      // Dohvati certHash iz event-a
      const event = receipt.events?.RequestApproved;
      if (event) {
        const certHash = event.returnValues.certHash;
        console.log('✅ Certificate issued with hash:', certHash);

        // Load sertifikat odmah
        try {
          const c = await contract.methods.getCertificate(certHash).call();
          const valid = await contract.methods.isValid(certHash).call();
          upsertCard({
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
          console.warn('Post-approve cert load failed:', e);
        }
      }

      setTimeout(() => setTxStatus(''), 3000);
    } catch (e) {
      console.error(e);
      setTxStatus('Approve fail: ' + (e?.message || 'error'));
    }
  };

  // REJECT
  const handleReject = async (requestId) => {
    if (!contract) return;

    setTxStatus('Rejecting request...');
    try {
      await contract.methods
        .rejectRequest(requestId)
        .send({ from: account, gas: 150000 });

      setTxStatus('Request rejected ⛔');
      setTimeout(() => setTxStatus(''), 3000);
    } catch (e) {
      console.error(e);
      setTxStatus('Reject fail: ' + (e?.message || 'error'));
    }
  };

  // Tick za relative vreme
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick(t => t + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const isOwner = owner && account && owner.toLowerCase() === account.toLowerCase();

  return (
    <div className="layout-wrapper">
      <div>
        <h1 className="top-bar-heading">Certificate Registry</h1>
        <div className="inline-info">
          <span>Status: {status}{txStatus && ' | ' + txStatus}</span>
          {account && <span>acct: {account.slice(0, 6)}…{account.slice(-4)}</span>}
          {chainId && <span>chainId: {chainId}</span>}
          {isOwner && <span className="badge ok">OWNER</span>}
        </div>

        {/* WALLET CONNECT GUARD */}
        {!account && (
          <div className="wallet-required">
            <div className="wallet-prompt">
              <h2>🔒 Wallet Connection Required</h2>
              <p>Connect your wallet to access the Certificate Registry.</p>
              <button className="btn btn-primary" onClick={connect} style={{ marginTop: 16, fontSize: 16 }}>
                Connect Wallet
              </button>
            </div>
          </div>
        )}
      </div>

      {/* MAIN CONTENT - SAMO AKO JE WALLET POVEZAN */}
      {account && (
        <div className="layout-grid">
          {/* Left column */}
          <div className="col-left panel-stack">
            <HashGenerator />
          </div>

          {/* Center column */}
          <div className="col-center panel-stack">
            {isOwner ? (
              <>
                <PendingRequestsPanel
                  contract={contract}
                  account={account}
                  onApprove={handleApprove}
                  onReject={handleReject}
                />
                <IssuePanel
                  contract={contract}
                  account={account}
                  setTxStatus={setTxStatus}
                  onIssued={(entry) => upsertCard(entry)}
                  onRevoke={(hash) => handleRevokeUpdate(hash)}
                />
              </>
            ) : (
              <RequestPanel
                contract={contract}
                account={account}
                onRequestSubmit={(reqId) => console.log('Submitted:', reqId)}
              />
            )}

            <div className="section">
              {/* REFRESH BUTTON DODAT */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h2 style={{ margin: 0 }}>Issued Certificates</h2>
                {certList.length > 0 && (
                  <button 
                    className="btn" 
                    onClick={refreshAllCerts}
                    style={{ padding: '6px 14px', fontSize: 12 }}
                  >
                    🔄 Refresh All
                  </button>
                )}
              </div>

              {certList.length === 0 && (
                <p className="small" style={{ opacity: 0.7 }}>
                  Nema lokalnih kartica još – izdaj novi sertifikat.
                </p>
              )}
              {certList.length > 0 && (
                <div className="card-grid">
                  {certList.map(c => (
                    <CertificateCard
                      key={c.hash}
                      item={c}
                      onRefresh={refreshCard}
                      onRemove={removeCard}
                    />
                  ))}
                </div>
              )}
              <p className="small" style={{ marginTop: 18 }}>
                Lokalno čuvanje (localStorage). Posle restart-a node-a refreshem možeš videti invalid/unknown.
              </p>
            </div>
          </div>

          {/* Right column */}
          <div className="col-right panel-stack">
            <QueryPanel contract={contract} />
          </div>
        </div>
      )}

      <div className="footer-note">
        Certificate Registry Demo • PKI MVP • 2025
      </div>
    </div>
  );
}