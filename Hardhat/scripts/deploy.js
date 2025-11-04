const { ethers } = require("hardhat");

async function main() {
  console.log("Deploying CertificateRegistry...");

  // Get the contract factory
  const CertificateRegistry = await ethers.getContractFactory("CertificateRegistry");

  // Deploy the contract
  const certificateRegistry = await CertificateRegistry.deploy();

  // Wait for the deployment to be mined
  await certificateRegistry.waitForDeployment();

  const contractAddress = await certificateRegistry.getAddress();
  
  console.log("CertificateRegistry deployed to:", contractAddress);
  
  // Save the contract address and ABI for frontend
  const fs = require('fs');
  const path = require('path');
  
  // Get network info
  const network = await ethers.provider.getNetwork();
  console.log("Network chainId:", Number(network.chainId));
  
  // Read ABI from artifacts
  const artifactsPath = path.join(__dirname, '../artifacts/contracts/CertificateReg.sol/CertificateRegistry.json');
  let abi = [];
  
  if (fs.existsSync(artifactsPath)) {
    const artifact = JSON.parse(fs.readFileSync(artifactsPath, 'utf8'));
    abi = artifact.abi;
    console.log("ABI loaded from artifacts, functions count:", abi.length);
  } else {
    console.error("Artifacts not found at:", artifactsPath);
    return;
  }
  
  // Frontend ABI path
  const frontendABIPath = path.join(__dirname, '../../Front/src/ABI/CertReg.json');
  
  // Ensure frontend ABI directory exists
  const frontendABIDir = path.dirname(frontendABIPath);
  if (!fs.existsSync(frontendABIDir)) {
    fs.mkdirSync(frontendABIDir, { recursive: true });
  }
  
  // Create contract info object
  const contractInfo = {
    address: contractAddress,
    chainId: Number(network.chainId),
    abi: abi,
    deployedAt: new Date().toISOString(),
    network: network.name || 'localhost'
  };
  
  // Write contract info to frontend with pretty formatting
  fs.writeFileSync(frontendABIPath, JSON.stringify(contractInfo, null, 2));
  
  console.log("✅ Contract info saved to frontend:");
  console.log("   Address:", contractAddress);
  console.log("   Chain ID:", Number(network.chainId));
  console.log("   ABI functions:", abi.length);
  console.log("   File:", frontendABIPath);
  
  // Verify the file was written correctly
  if (fs.existsSync(frontendABIPath)) {
    const savedData = JSON.parse(fs.readFileSync(frontendABIPath, 'utf8'));
    console.log("✅ Verification - Address in file:", savedData.address);
    console.log("✅ Verification - ChainId in file:", savedData.chainId);
  } else {
    console.error("❌ Failed to save frontend ABI file");
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });