const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("Deploying SupplyChainMarketplace contract...");

  // For development, we'll use deterministic deployment
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with account:", deployer.address);

  const SupplyChainMarketplace = await hre.ethers.getContractFactory("SupplyChainMarketplace");
  const marketplace = await SupplyChainMarketplace.deploy();

  await marketplace.waitForDeployment();

  const contractAddress = await marketplace.getAddress();
  console.log("SupplyChainMarketplace deployed to:", contractAddress);

  // Get the contract artifact for ABI
  const artifact = await hre.artifacts.readArtifact("SupplyChainMarketplace");

  // Prepare contract info for frontend
  const contractInfo = {
    address: contractAddress,
    abi: artifact.abi,
    deployedAt: new Date().toISOString(),
    network: hre.network.name,
  };

  // Write to frontend directory
  const frontendPath = path.join(__dirname, "../frontend/src/contractInfo.json");
  fs.writeFileSync(frontendPath, JSON.stringify(contractInfo, null, 2));

  console.log("Contract info saved to:", frontendPath);
  console.log("\n✅ Deployment successful!");
  console.log("\n⚠️  IMPORTANT: This is deployed to Hardhat's ephemeral network.");
  console.log("For persistent testing, please install Ganache and run:");
  console.log("  yarn deploy\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
