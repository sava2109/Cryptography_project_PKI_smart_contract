# 🔐 Certificate Registry

Blockchain-based PKI certificate registry system built with Ethereum smart contracts and React frontend.

## 📋 Overview

Decentralized Public Key Infrastructure (PKI) certificate management system that allows:
- Certificate issuance by authorized entities (Owner role)
- Certificate request workflow (users can request, owners approve/reject)
- Certificate revocation
- Public certificate validity verification
- Immutable audit trail on Ethereum blockchain

## 🏗️ Tech Stack

**Blockchain:**
- Solidity ^0.8.20
- Hardhat development environment
- OpenZeppelin (Ownable access control)
- Ethers.js v6

**Frontend:**
- React 18
- MetaMask integration (Web3 wallet)
- Ethers.js for blockchain interaction

**Testing:**
- Hardhat Test (Mocha/Chai)
- 38 comprehensive tests covering all contract functionality

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- MetaMask browser extension
- Git

### Installation

1. **Clone repository:**
```bash
git clone https://github.com/NenadBolovic/Cryptography_project_PKI_smart_contract.git
cd certificate-registry
```

2. **Install dependencies:**
```bash
# Backend (Hardhat)
cd hardhat
npm install

# Frontend (React)
cd ../frontend
npm install
```

3. **Start local blockchain:**
```bash
cd hardhat
npx hardhat node
```
Leave this terminal running.

4. **Deploy contract (new terminal):**
```bash
cd hardhat
npx hardhat ignition deploy ./ignition/modules/CertificateRegistry.ts --network localhost --reset
```

5. **Export ABI for frontend:**
Copy ABI from Hardhat/ingition that is generated with deployment of contract.And paste it in CertReg.json in Front/src/ABI

6. **Update frontend contract address:**
Copy deployed address from step 4 and paste in:
CertReg.json

7. **Start frontend:**
```bash
cd frontend
npm start
```
Open http://localhost:3000

8. **Connect MetaMask:**
- Add network: Localhost 8545
- Chain ID: 31337
- Import test account (Any Account from Hardhat node output)

## 📖 Detailed Documentation

- **[Deployment Guide](DEPLOYMENT.md)** - Local and testnet deployment instructions
- **[Contract Documentation](hardhat/contracts/CertificateRegistry.sol)** - Smart contract code and inline docs

## 🧪 Testing

```bash
cd hardhat
npx hardhat test
```

**Expected output:** 38 passing tests

## 🌐 Network Support

- **Local (Hardhat):** Development and demos
- **Sepolia Testnet:** Public testing environment
- **Mainnet:** Production deployment (not recommended for this demo project)

## 📂 Project Structure

```
KRIPTO/
├── hardhat/                  # Blockchain backend
│   ├── contracts/            # Solidity smart contracts
│   ├── test/                 # Contract tests (38 tests)
│   ├── ignition/             # Deployment modules
│   ├── scripts/              # Utility scripts
│   └── hardhat.config.js     # Hardhat configuration
│
└── frontend/                 # React frontend
    ├── src/
    │   ├── Components/       # React components
    │   ├── Hooks/            # Custom hooks (blockchain interaction)
    │   └── contracts/        # Contract ABI
    └── public/
```

## 🔑 Key Features

### Certificate Lifecycle
1. **Request:** User generates keypair and requests certificate
2. **Approval:** Owner reviews and approves/rejects request
3. **Issuance:** Certificate stored on blockchain with hash
4. **Validation:** Anyone can verify certificate validity
5. **Revocation:** Owner can revoke certificate if needed

### Smart Contract Features
- Ownable access control (only owner can issue/revoke)
- Certificate expiry support (optional time-based validity)
- Request/approval workflow (PKI flow)
- Public verification functions
- Event emission for all state changes

### Frontend Features
- MetaMask wallet integration
- Real-time blockchain interaction
- Certificate request submission
- Owner dashboard (approve/reject pending requests)
- Certificate query interface
- Keypair generation (client-side)

## 🛡️ Security

- Private keys managed by MetaMask (never exposed to app)
- Owner-only functions protected by Ownable modifier
- Input validation on all contract functions
- Comprehensive test coverage (38 tests)
- No sensitive data stored on-chain (only certificate hashes)

## 📊 Gas Optimization

| Operation | Estimated Gas |
|-----------|---------------|
| Deploy contract | ~2,000,000 |
| Issue certificate | ~150,000 |
| Request certificate | ~200,000 |
| Approve request | ~180,000 |
| Revoke certificate | ~50,000 |

## 🤝 Contributing

This is a demo/educational project. Feel free to fork and experiment!

## 👤 Author

**Nenad Bolovic**
- GitHub: [@NenadBolovic](https://github.com/NenadBolovic)

## 🙏 Acknowledgments

- OpenZeppelin for secure smart contract libraries
- Hardhat team for excellent development tools
- Ethereum community for documentation and resources

---

**⚠️ Disclaimer:** This is a demo project for educational purposes. Not audited for production use.