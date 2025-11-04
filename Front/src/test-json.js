// Test JSON parsing
import cert from './ABI/CertReg.json';

console.log('=== JSON Test ===');
console.log('cert:', cert);
console.log('cert.address:', cert.address);
console.log('cert.chainId:', cert.chainId);
console.log('cert.abi length:', cert.abi ? cert.abi.length : 'undefined');

try {
  const jsonString = JSON.stringify(cert);
  console.log('✅ JSON stringify successful');
  
  const parsed = JSON.parse(jsonString);
  console.log('✅ JSON parse successful');
  console.log('parsed.address:', parsed.address);
} catch (error) {
  console.error('❌ JSON error:', error);
}