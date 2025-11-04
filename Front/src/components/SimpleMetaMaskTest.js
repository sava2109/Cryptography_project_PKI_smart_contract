import { useState } from 'react';
import { Web3 } from 'web3';

export function SimpleMetaMaskTest() {
  const [status, setStatus] = useState('Not connected');
  const [error, setError] = useState('');

  const testConnection = async () => {
    try {
      setStatus('Testing...');
      setError('');

      if (!window.ethereum) {
        setStatus('MetaMask not found');
        return;
      }

      // Simple connection test
      const accounts = await window.ethereum.request({ 
        method: 'eth_requestAccounts' 
      });
      
      const chainId = await window.ethereum.request({ 
        method: 'eth_chainId' 
      });

      setStatus(`Connected! Account: ${accounts[0]}, Chain: ${parseInt(chainId, 16)}`);

    } catch (err) {
      console.error('Connection error:', err);
      setStatus('Connection failed');
      setError(err.message || err.toString());
    }
  };

  return (
    <div style={{ padding: '20px', border: '1px solid #ccc', margin: '10px' }}>
      <h3>Simple MetaMask Test</h3>
      <p>Status: {status}</p>
      {error && <p style={{ color: 'red' }}>Error: {error}</p>}
      <button onClick={testConnection}>Test Connection</button>
    </div>
  );
}