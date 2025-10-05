import { useState, useEffect, useCallback, useRef } from 'react';
import { Web3 } from 'web3';
import { getCertificateArtifact } from '../ABI/Index'; // prilagodi putanju

export function useCertificateRegistry() {
  const [web3, setWeb3] = useState();
  const [account, setAccount] = useState();
  const [chainId, setChainId] = useState();
  const [contract, setContract] = useState();
  const [status, setStatus] = useState('');
  const [lastError, setLastError] = useState(null);
  const connectingRef = useRef(false);

  const connect = useCallback(async () => {
    if (connectingRef.current) return;
    connectingRef.current = true;
    try {
      setStatus('Connecting...');
      if (!window.ethereum) {
        setStatus('MetaMask not found');
        return;
      }
      const w3 = new Web3(window.ethereum);
      await window.ethereum.request({ method: 'eth_requestAccounts' });
      const accounts = await w3.eth.getAccounts();
      const netId = await w3.eth.getChainId();

      console.log('[HOOK] chainId =', netId);
      const art = getCertificateArtifact(netId);
      if (!art) {
        setStatus(`Unsupported network ${netId} (need 31337)`);
        return;
      }
      console.log('[HOOK] Using address', art.address);

      const code = await w3.eth.getCode(art.address);
      console.log('[HOOK] Code length =', code.length);
      if (code === '0x') {
        setStatus('No contract code at address (redeploy/export mismatch)');
        return;
      }

      const c = new w3.eth.Contract(art.abi, art.address);

      // Test minimal call
      try {
        const ow = await c.methods.owner().call();
        console.log('[HOOK] owner() =', ow);
      } catch (e) {
        console.error('[HOOK] owner() failed early', e);
        setStatus('owner() call failed - ABI/address mismatch');
        setLastError(e);
        return;
      }

      if (typeof window !== 'undefined') {
        window.w3 = w3;
        window.Web3 = Web3;
        window.contract = c;
      }

      setWeb3(w3);
      setAccount(accounts[0]);
      setChainId(netId);
      setContract(c);
      setStatus('Connected');
    } catch (e) {
      console.error('[HOOK] connect error', e);
      setStatus('Connect error');
      setLastError(e);
    } finally {
      connectingRef.current = false;
    }
  }, []);

  // Event listeners (accounts / chain change)
  useEffect(() => {
    if (!window.ethereum) return;
    const onAcc = (a) => setAccount(a[0] || null);
    const onChain = () => {
      console.log('[HOOK] chainChanged event');
      // Force reconnection after network change
      setContract(null);
      setTimeout(() => connect(), 50);
    };
    window.ethereum.on('accountsChanged', onAcc);
    window.ethereum.on('chainChanged', onChain);
    return () => {
      window.ethereum.removeListener('accountsChanged', onAcc);
      window.ethereum.removeListener('chainChanged', onChain);
    };
  }, [connect]);

  return { web3, account, chainId, contract, status, connect, lastError };
}