const { ethers } = require("hardhat");

async function main() {
  const contractAddress = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";
  
  console.log("=== Contract Validation ===");
  console.log(`Contract Address: ${contractAddress}`);
  
  // Get the contract factory
  const CertificateRegistry = await ethers.getContractFactory("CertificateRegistry");
  
  // Connect to the deployed contract
  const contract = CertificateRegistry.attach(contractAddress);
  
  try {
    // Test basic contract functions
    const pendingRequests = await contract.getPendingRequests();  
    console.log(`Pending Requests Count: ${pendingRequests.length}`);
    
    // Test owner
    const owner = await contract.owner();
    console.log(`Contract Owner: ${owner}`);
    
    console.log("✅ Contract is working correctly!");
    
  } catch (error) {
    console.error("❌ Contract validation failed:", error.message);
  }
  
  console.log("\n=== Network Info ===");
  const network = await ethers.provider.getNetwork();
  console.log(`Chain ID: ${network.chainId}`);
  console.log(`Network Name: ${network.name}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });