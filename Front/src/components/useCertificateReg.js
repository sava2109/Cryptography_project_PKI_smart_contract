import { useState, useEffect } from 'react';
import { Web3 } from 'web3';
import contractABI from '../ABI/Index';

const CONTRACT_ADDRESS = 'YOUR ADDRES HERE'; // AŽURIRAJ SA TVOJOM ADRESOM!

export function useCertificateRegistry() {
  const [web3, setWeb3] = useState(null);
  const [contract, setContract] = useState(null);
  const [account, setAccount] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [status, setStatus] = useState('Not connected');

  const connect = async () => {
    if (!window.ethereum) {
      alert('MetaMask not installed!');
      return;
    }

    try {
      setStatus('Connecting...');
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      const web3Instance = new Web3(window.ethereum);
      const networkId = await web3Instance.eth.getChainId();
      
      const contractInstance = new web3Instance.eth.Contract(contractABI.abi, CONTRACT_ADDRESS);
      
      setWeb3(web3Instance);
      setContract(contractInstance);
      setAccount(accounts[0]);
      setChainId(Number(networkId));
      setStatus('Connected');

      console.log('✅ Connected:', accounts[0]);
    } catch (e) {
      console.error('Connection failed:', e);
      setStatus('Connection failed');
    }
  };

  useEffect(() => {
    if (!window.ethereum) return;

    const handleAccountsChanged = (accounts) => {
      console.log('🔄 Account changed:', accounts[0]);
      const newAccount = accounts[0] || null;
      setAccount(newAccount);
      
      if (!newAccount) {
        setStatus('Disconnected');
      } else {
        setStatus('Connected');
      }

      // Update contract default account
      if (contract && newAccount) {
        contract.options.from = newAccount;
      }
    };

    const handleChainChanged = () => {
      console.log('🔄 Chain changed, reloading...');
      window.location.reload();
    };

    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', handleChainChanged);

    // Check if already connected
    window.ethereum.request({ method: 'eth_accounts' })
      .then((accounts) => {
        if (accounts.length > 0) {
          connect();
        }
      })
      .catch(console.error);

    return () => {
      if (window.ethereum.removeListener) {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      }
    };
  }, [contract]);

  return { web3, contract, account, chainId, status, connect };
}