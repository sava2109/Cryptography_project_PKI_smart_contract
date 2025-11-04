const { ethers } = require("hardhat");

async function main() {
  console.log("=== Hardhat Test Accounts ===");
  
  const accounts = await ethers.getSigners();
  
  for (let i = 0; i < Math.min(5, accounts.length); i++) {
    const account = accounts[i];
    const balance = await ethers.provider.getBalance(account.address);
    
    console.log(`Account ${i}:`);
    console.log(`  Address: ${account.address}`);
    console.log(`  Balance: ${ethers.formatEther(balance)} ETH`);
    console.log("");
  }
  
  console.log("=== Network Info ===");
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