import './style.css';
import CertificateRegistryApp from './components/CertificateRegapp';
import { SimpleMetaMaskTest } from './components/SimpleMetaMaskTest';

import { useEffect } from 'react';

export default function App() {
  return (
    <>
      <SimpleMetaMaskTest />
      <CertificateRegistryApp />
    </>
  );
}