# PKI Certificate Registry - Blockchain Smart Contract System

A decentralized Public Key Infrastructure (PKI) system built on Ethereum blockchain using Hardhat and React. This system allows secure certificate issuance, verification, and management through smart contracts.

## � Features

- **Certificate Issuance**: Issue digital certificates on blockchain
- **Certificate Verification**: Verify certificate authenticity and validity
- **Certificate Revocation**: Revoke compromised or expired certificates
- **Request Management**: Handle certificate requests with approval workflow
- **Modern UI**: Clean, responsive React interface
- **MetaMask Integration**: Seamless wallet connection
- **Local Development**: Full Hardhat local blockchain support

## 🛠️ Tech Stack

- **Smart Contract**: Solidity, Hardhat
- **Frontend**: React.js, Web3.js
- **Blockchain**: Ethereum (Local Hardhat Network)
- **Wallet**: MetaMask
- **Styling**: Modern CSS with clean design

## 📋 Prerequisites

- Node.js (v16+ recommended)
- npm or yarn
- MetaMask browser extension
- Git
- Public certificate validity verification
## 🔧 Installation & Setup

### 1. Clone Repository
```bash
git clone https://github.com/NenadBolovic/Cryptography_project_PKI_smart_contract.git
cd Cryptography_project_PKI_smart_contract
```

### 2. Setup Hardhat (Backend)
```bash
cd Hardhat
npm install
```

### 3. Setup React Frontend
```bash
cd ../Front
npm install
```

## 🚀 Running the Application

### Terminal 1: Start Hardhat Node
```bash
cd Hardhat
npx hardhat node
```
This starts local blockchain on `http://127.0.0.1:8545`

### Terminal 2: Deploy Smart Contract
```bash
cd Hardhat
npx hardhat run scripts/deploy.js --network localhost
```
This deploys CertificateRegistry contract and updates frontend ABI files.

### Terminal 3: Start Frontend
```bash
cd Front
npm start
```
Frontend runs on `http://localhost:3000`

## 🔐 MetaMask Configuration

1. Open MetaMask
2. Add Custom Network:
   - **Network Name**: Hardhat Local
   - **RPC URL**: `http://127.0.0.1:8545`
   - **Chain ID**: `31337`
   - **Currency Symbol**: ETH

3. Import test account (optional):
   - Private Key: `0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80`
   - This gives you 10,000 test ETH

## 📖 Usage

### 1. Connect Wallet
- Click "Connect Wallet" button
- MetaMask will prompt to connect
- System automatically adds Hardhat network if needed

### 2. Issue Certificate
- Navigate to "Issue Panel"
- Fill in certificate details:
  - Subject address
  - Certificate hash
  - Expiry time
- Click "Issue Certificate"

### 3. Request Certificate
- Use "Request Panel"
- Fill request details:
  - Certificate hash
  - Expiry minutes
  - Reason for request
- Submit request for admin approval

### 4. Query Certificate
- Enter certificate hash in "Query Panel"
- View certificate details and status
- Check validity and expiration

### 5. Manage Requests (Admin)
- View pending requests
- Approve or reject requests
- Only contract owner can manage requests

## 🏗️ Project Structure

```
├── Hardhat/                   # Smart contract development
│   ├── contracts/
│   │   └── CertificateReg.sol # Main smart contract
│   ├── scripts/
│   │   └── deploy.js          # Deployment script
│   ├── test/                  # Contract tests
│   └── hardhat.config.js      # Hardhat configuration
│
├── Front/                     # React frontend
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── Hooks/             # Custom React hooks
│   │   ├── ABI/               # Contract ABI files
│   │   └── utils/             # Utility functions
│   └── public/                # Static assets
│
└── README.md                  # This file
```

## 📝 Smart Contract Functions

### Public Functions
- `issueCertificate(bytes32 certHash, address subject, uint256 expiresAt)`
- `requestCertificate(bytes32 certHash, uint256 expiryMinutes, string reason)`
- `getCertificate(bytes32 certHash)`
- `isValid(bytes32 certHash)`
- `exists(bytes32 certHash)`

### Admin Functions
- `approveRequest(bytes32 requestId)`
- `rejectRequest(bytes32 requestId)`
- `revokeCertificate(bytes32 certHash)`

## 🧪 Testing

Run smart contract tests:
```bash
cd Hardhat
npx hardhat test
```

## 🔄 Development Workflow

1. **Make changes** to smart contract
2. **Recompile**: `npx hardhat compile`
3. **Deploy**: `npx hardhat run scripts/deploy.js --network localhost`
4. **Frontend** automatically picks up new ABI and address

## 🛡️ Security Features

- **Access Control**: Only authorized users can issue certificates
- **Immutable Records**: Blockchain ensures certificate integrity  
- **Revocation Support**: Compromised certificates can be revoked
- **Expiry Validation**: Automatic expiry checking
- **Hash Verification**: Certificate content verification via cryptographic hashes

## 🌐 Networks Supported

- **Local Development**: Hardhat Network (Chain ID: 31337)
- **Future**: Ethereum Testnets (Sepolia, etc.)

## 📚 API Reference

### Certificate Structure
```solidity
struct Certificate {
    bytes32 hash;
    address subject;
    address issuer;
    uint256 issuedAt;
    uint256 expiresAt;
    bool revoked;
}
```

### Request Structure
```solidity
struct CertificateRequest {
    bytes32 requestId;
    address requester;
    bytes32 certHash;
    uint256 expiryMinutes;
    string reason;
    uint256 requestedAt;
    RequestStatus status;
}
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📜 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👥 Authors

- **Nenad Bolovic** - [GitHub](https://github.com/NenadBolovic)

## 🆘 Troubleshooting

### Common Issues

1. **MetaMask Connection Failed**
   - Ensure Hardhat node is running
   - Check network configuration in MetaMask
   - Verify RPC URL: `http://127.0.0.1:8545`

2. **Contract Not Found**
   - Redeploy contract: `npx hardhat run scripts/deploy.js --network localhost`
   - Check if ABI file is updated in `Front/src/ABI/CertReg.json`

3. **Transaction Fails**
   - Check account balance (need ETH for gas)
   - Verify you're connected to Hardhat network
   - Check contract permissions (admin functions require ownership)

## 📞 Support

For support and questions:
- Create an issue on GitHub
- Contact: [Repository Issues](https://github.com/NenadBolovic/Cryptography_project_PKI_smart_contract/issues)

---

**Built with ❤️ using Blockchain Technology**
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