import { useState, useEffect, useCallback, useRef } from 'react';
import { Web3 } from 'web3';
import { getCertificateArtifact } from '../ABI/Index';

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
      setLastError(null);
      
      if (!window.ethereum) {
        setStatus('MetaMask not found');
        return;
      }

      // Basic Web3 setup with error handling
      let w3;
      try {
        w3 = new Web3(window.ethereum);
      } catch (error) {
        console.error('Failed to create Web3 instance:', error);
        setStatus('Failed to initialize Web3');
        setLastError(error.message);
        return;
      }

      // Request account access
      try {
        await window.ethereum.request({ method: 'eth_requestAccounts' });
      } catch (error) {
        console.error('Failed to request accounts:', error);
        setStatus('User denied account access');
        setLastError(error.message);
        return;
      }

      // Get accounts and chain ID with retry logic
      let accounts, netId;
      try {
        accounts = await w3.eth.getAccounts();
        netId = await w3.eth.getChainId();
      } catch (error) {
        console.error('Failed to get accounts/chainId:', error);
        setStatus('Failed to connect to network');
        setLastError(error.message);
        return;
      }

      console.log('[HOOK] Connected to chainId:', netId);
      
      // Check if we're on Hardhat network (31337)
      if (Number(netId) !== 31337) {
        setStatus('Switching to Hardhat Local...');
        
        try {
          await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: '0x7a69' }], // 31337 in hex
          });
        } catch (switchError) {
          if (switchError.code === 4902) {
            // Network doesn't exist, add it
            try {
              await window.ethereum.request({
                method: 'wallet_addEthereumChain',
                params: [{
                  chainId: '0x7a69',
                  chainName: 'Hardhat Local',
                  rpcUrls: ['http://127.0.0.1:8545'],
                  nativeCurrency: {
                    name: 'ETH',
                    symbol: 'ETH',
                    decimals: 18,
                  },
                }],
              });
            } catch (addError) {
              console.error('Failed to add network:', addError);
              setStatus('Failed to add Hardhat network');
              setLastError(addError.message);
              return;
            }
          } else {
            console.error('Failed to switch network:', switchError);
            setStatus('Failed to switch to Hardhat network');
            setLastError(switchError.message);
            return;
          }
        }
        
        // Re-initialize after network switch
        try {
          w3 = new Web3(window.ethereum);
          accounts = await w3.eth.getAccounts();
          netId = await w3.eth.getChainId();
        } catch (error) {
          console.error('Failed to re-initialize after network switch:', error);
          setStatus('Failed to reconnect after network switch');
          setLastError(error.message);
          return;
        }
      }

      // Get contract artifacts
      const art = getCertificateArtifact(netId);
      if (!art) {
        setStatus(`Unsupported network ${netId}`);
        setLastError(`Network ${netId} not supported`);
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

      // Test minimal call with retry
      let retryCount = 0;
      const maxRetries = 3;
      
      while (retryCount < maxRetries) {
        try {
          console.log(`[HOOK] Testing owner() call - attempt ${retryCount + 1}/${maxRetries}`);
          const ow = await c.methods.owner().call();
          console.log('[HOOK] owner() =', ow);
          break; // Success, exit retry loop
        } catch (e) {
          retryCount++;
          console.error(`[HOOK] owner() failed attempt ${retryCount}:`, e.message);
          
          if (retryCount >= maxRetries) {
            console.error('[HOOK] All retry attempts failed');
            setStatus('Contract call failed - try refreshing page');
            setLastError(e);
            return;
          }
          
          // Wait before retry
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          // Create fresh Web3 instance for retry
          w3 = new Web3(window.ethereum);
          c = new w3.eth.Contract(art.abi, art.address);
        }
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