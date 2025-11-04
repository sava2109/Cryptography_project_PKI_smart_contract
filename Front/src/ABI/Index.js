import cert from './CertReg.json';

// Debug informacije
console.log('🔍 [ABI/Index.js] Loading contract info:');
console.log('📄 Contract address:', cert.address);
console.log('🔗 Chain ID:', cert.chainId);
console.log('📋 ABI functions count:', cert.abi ? cert.abi.length : 'undefined');
console.log('📅 Deployed at:', cert.deployedAt || 'not specified');

export function getCertificateArtifact(chainId) {
  console.log('🔍 getCertificateArtifact - Checking chainId:', Number(chainId), 'vs cert.chainId:', Number(cert.chainId));
  
  // For Hardhat local network (31337)
  if (Number(chainId) === 31337) {
    console.log('✅ Using Hardhat local contract:', cert.address);
    console.log('📋 Contract ABI loaded with', cert.abi.length, 'functions');
    return cert;
  }
  
  console.log('❌ Unsupported network:', Number(chainId));
  return null;
}