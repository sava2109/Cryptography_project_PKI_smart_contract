import { useState, useEffect } from 'react';
import { Web3 } from 'web3';
import contractData from '../ABI/CertReg.json';

const CONTRACT_ADDRESS = '0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512';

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
      
      console.log('🔍 Current Network ID:', Number(networkId));
      console.log('🔍 Target Network ID:', 31337);
      
      // Check if we're on the right network (Hardhat local: 31337)
      if (Number(networkId) !== 31337) {
        setStatus(`Switching to Hardhat Local network...`);
        // Try to switch to Hardhat network
        try {
          await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: '0x7a69' }], // 31337 in hex
          });
        } catch (switchError) {
          // If network doesn't exist, add it
          if (switchError.code === 4902) {
            setStatus('Adding Hardhat Local network...');
            try {
              await window.ethereum.request({
                method: 'wallet_addEthereumChain',
                params: [
                  {
                    chainId: '0x7a69',
                    chainName: 'Hardhat Local',
                    rpcUrls: ['http://127.0.0.1:8545'],
                    nativeCurrency: {
                      name: 'ETH',
                      symbol: 'ETH',
                      decimals: 18,
                    },
                  },
                ],
              });
            } catch (addError) {
              console.error('Failed to add network:', addError);
              setStatus('Failed to add Hardhat network');
              return;
            }
          } else {
            console.error('Failed to switch network:', switchError);
            setStatus('Failed to switch network');
            return;
          }
        }
        
        // Create new web3 instance after network switch
        const newWeb3Instance = new Web3(window.ethereum);
        const newNetworkId = await newWeb3Instance.eth.getChainId();
        
        if (Number(newNetworkId) !== 31337) {
          setStatus(`Network switch failed. Current: ${Number(newNetworkId)}, Need: 31337`);
          return;
        }
        
        setWeb3(newWeb3Instance);
        setChainId(Number(newNetworkId));
        web3Instance = newWeb3Instance; // Update local variable
      } else {
        setChainId(Number(networkId));
      }
      
      const contractInstance = new web3Instance.eth.Contract(contractData.abi, CONTRACT_ADDRESS);
      
      setWeb3(web3Instance);
      setContract(contractInstance);
      setAccount(accounts[0]);
      setStatus('Connected');

      console.log('✅ Connected:', accounts[0]);
      console.log('✅ Network:', Number(await web3Instance.eth.getChainId()));
      console.log('✅ Contract Address:', CONTRACT_ADDRESS);
    } catch (e) {
      console.error('Connection failed:', e);
      setStatus(`Connection failed: ${e.message}`);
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

    // Auto-reconnect if previously connected
    const autoConnect = async () => {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length > 0) {
          console.log('🔄 Auto-reconnecting...');
          await connect();
        }
      } catch (error) {
        console.error('Auto-connect failed:', error);
      }
    };

    autoConnect();

    return () => {
      if (window.ethereum.removeListener) {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      }
    };
  }, [contract]);

  return { web3, contract, account, chainId, status, connect };
}