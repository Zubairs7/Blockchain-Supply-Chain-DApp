#!/bin/bash

# Supply Chain dApp Setup Script
# This script helps you set up the entire dApp

set -e

echo "🚀 Supply Chain dApp Setup"
echo "=========================="
echo ""

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if Ganache is running
check_ganache() {
    echo -e "${BLUE}Checking Ganache connection...${NC}"
    if curl -s http://127.0.0.1:7545 > /dev/null 2>&1; then
        echo -e "${GREEN}✓ Ganache is running!${NC}"
        return 0
    else
        echo -e "${RED}✗ Ganache is not running${NC}"
        echo ""
        echo "Please start Ganache:"
        echo "1. Open Ganache application"
        echo "2. Click 'Quickstart' or create a workspace"
        echo "3. Make sure it's running on http://127.0.0.1:7545"
        echo ""
        return 1
    fi
}

# Install dependencies
install_deps() {
    echo ""
    echo -e "${BLUE}Installing dependencies...${NC}"
    
    # Root dependencies
    if [ ! -d "node_modules" ]; then
        echo "Installing root dependencies (Hardhat)..."
        yarn install
    else
        echo "Root dependencies already installed ✓"
    fi
    
    # Frontend dependencies
    if [ ! -d "frontend/node_modules" ]; then
        echo "Installing frontend dependencies..."
        cd frontend && yarn install && cd ..
    else
        echo "Frontend dependencies already installed ✓"
    fi
    
    echo -e "${GREEN}✓ Dependencies installed${NC}"
}

# Compile contracts
compile_contracts() {
    echo ""
    echo -e "${BLUE}Compiling smart contracts...${NC}"
    yarn compile
    echo -e "${GREEN}✓ Contracts compiled${NC}"
}

# Run tests
run_tests() {
    echo ""
    echo -e "${BLUE}Running contract tests...${NC}"
    yarn test
    echo -e "${GREEN}✓ All tests passed${NC}"
}

# Deploy contract
deploy_contract() {
    echo ""
    echo -e "${BLUE}Deploying contract to Ganache...${NC}"
    yarn deploy
    echo -e "${GREEN}✓ Contract deployed${NC}"
    
    # Show contract address
    if [ -f "frontend/src/contractInfo.json" ]; then
        CONTRACT_ADDRESS=$(cat frontend/src/contractInfo.json | grep -o '"address":"[^"]*"' | cut -d'"' -f4)
        echo ""
        echo -e "${GREEN}Contract Address: ${CONTRACT_ADDRESS}${NC}"
    fi
}

# Show next steps
show_next_steps() {
    echo ""
    echo -e "${GREEN}========================================${NC}"
    echo -e "${GREEN}✓ Setup Complete!${NC}"
    echo -e "${GREEN}========================================${NC}"
    echo ""
    echo "Next steps:"
    echo ""
    echo "1. Configure MetaMask:"
    echo "   - Add Ganache network (RPC: http://127.0.0.1:7545, Chain ID: 1337)"
    echo "   - Import at least 2 accounts from Ganache"
    echo ""
    echo "2. Start the frontend (if not already running):"
    echo "   cd frontend && yarn start"
    echo ""
    echo "3. Open your browser:"
    echo "   http://localhost:3000"
    echo ""
    echo "4. Connect MetaMask and start using the dApp!"
    echo ""
    echo "For detailed instructions, see DEPLOYMENT_GUIDE.md"
    echo ""
}

# Main execution
main() {
    # Check Ganache
    if ! check_ganache; then
        echo ""
        echo "Run this script again after starting Ganache"
        exit 1
    fi
    
    # Install dependencies
    install_deps
    
    # Compile contracts
    compile_contracts
    
    # Run tests
    echo ""
    read -p "Run tests? (y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        run_tests
    fi
    
    # Deploy contract
    echo ""
    read -p "Deploy contract to Ganache? (y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        deploy_contract
    fi
    
    # Show next steps
    show_next_steps
}

# Run main function
main
