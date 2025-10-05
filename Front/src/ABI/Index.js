import cert from './CertReg.json';

// Ovdje možeš kasnije dodati i druge mreže (npr. sepolia)
export function getCertificateArtifact(chainId) {
  if (Number(chainId) === Number(cert.chainId)) return cert;
  return null;
}