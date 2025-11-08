// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

contract SupplyChainMarketplace is ReentrancyGuard {
    enum Role { None, Producer, Buyer }
    
    struct User {
        address userAddress;
        Role role;
        string displayName;
        string location;
        bool isRegistered;
    }
    
    struct Product {
        uint256 id;
        address producer;
        string name;
        string description;
        uint256 priceInWei;
        uint256 quantity;
        string location;
        string ipfsCid;
        bool isActive;
        uint256 createdAt;
    }
    
    mapping(address => User) public users;
    mapping(uint256 => Product) public products;
    uint256 public productCounter;
    
    event UserRegistered(address indexed userAddress, Role role, string displayName, string location);
    event ProductAdded(uint256 indexed productId, address indexed producer, string name, uint256 price, uint256 quantity);
    event ProductPurchased(uint256 indexed productId, address indexed buyer, uint256 quantity, uint256 totalPrice);
    event ProductQuantityUpdated(uint256 indexed productId, uint256 newQuantity);
    event ProductDeactivated(uint256 indexed productId);
    
    modifier onlyProducer() {
        require(users[msg.sender].role == Role.Producer, "Only producers can perform this action");
        _;
    }
    
    modifier onlyBuyer() {
        require(users[msg.sender].role == Role.Buyer, "Only buyers can perform this action");
        _;
    }
    
    modifier onlyRegistered() {
        require(users[msg.sender].isRegistered, "User not registered");
        _;
    }
    
    modifier productExists(uint256 _productId) {
        require(_productId > 0 && _productId <= productCounter, "Product does not exist");
        _;
    }
    
    function registerUser(Role _role, string memory _displayName, string memory _location) external {
        require(!users[msg.sender].isRegistered, "User already registered");
        require(_role == Role.Producer || _role == Role.Buyer, "Invalid role");
        require(bytes(_displayName).length > 0, "Display name required");
        require(bytes(_location).length > 0, "Location required");
        
        users[msg.sender] = User({
            userAddress: msg.sender,
            role: _role,
            displayName: _displayName,
            location: _location,
            isRegistered: true
        });
        
        emit UserRegistered(msg.sender, _role, _displayName, _location);
    }
    
    function addProduct(
        string memory _name,
        string memory _description,
        uint256 _priceInWei,
        uint256 _quantity,
        string memory _location,
        string memory _ipfsCid
    ) external onlyProducer returns (uint256) {
        require(bytes(_name).length > 0, "Product name required");
        require(_priceInWei > 0, "Price must be greater than 0");
        require(_quantity > 0, "Quantity must be greater than 0");
        require(bytes(_location).length > 0, "Location required");
        
        productCounter++;
        
        products[productCounter] = Product({
            id: productCounter,
            producer: msg.sender,
            name: _name,
            description: _description,
            priceInWei: _priceInWei,
            quantity: _quantity,
            location: _location,
            ipfsCid: _ipfsCid,
            isActive: true,
            createdAt: block.timestamp
        });
        
        emit ProductAdded(productCounter, msg.sender, _name, _priceInWei, _quantity);
        
        return productCounter;
    }
    
    function updateProductQuantity(uint256 _productId, uint256 _newQuantity) 
        external 
        onlyProducer 
        productExists(_productId) 
    {
        Product storage product = products[_productId];
        require(product.producer == msg.sender, "Only product owner can update");
        require(product.isActive, "Product is not active");
        
        product.quantity = _newQuantity;
        
        emit ProductQuantityUpdated(_productId, _newQuantity);
    }
    
    function deactivateProduct(uint256 _productId) 
        external 
        onlyProducer 
        productExists(_productId) 
    {
        Product storage product = products[_productId];
        require(product.producer == msg.sender, "Only product owner can deactivate");
        require(product.isActive, "Product already inactive");
        
        product.isActive = false;
        
        emit ProductDeactivated(_productId);
    }
    
    function buyProduct(uint256 _productId, uint256 _quantity) 
        external 
        payable 
        onlyBuyer 
        productExists(_productId) 
        nonReentrant 
    {
        Product storage product = products[_productId];
        require(product.isActive, "Product is not active");
        require(_quantity > 0, "Quantity must be greater than 0");
        require(product.quantity >= _quantity, "Insufficient product quantity");
        
        uint256 totalPrice = product.priceInWei * _quantity;
        require(msg.value == totalPrice, "Incorrect payment amount");
        
        product.quantity -= _quantity;
        
        // Transfer payment to producer
        (bool success, ) = product.producer.call{value: msg.value}("");
        require(success, "Payment transfer failed");
        
        emit ProductPurchased(_productId, msg.sender, _quantity, totalPrice);
    }
    
    function getUser(address _userAddress) external view returns (User memory) {
        return users[_userAddress];
    }
    
    function getProduct(uint256 _productId) external view productExists(_productId) returns (Product memory) {
        return products[_productId];
    }
    
    function getAllProducts() external view returns (Product[] memory) {
        Product[] memory allProducts = new Product[](productCounter);
        for (uint256 i = 1; i <= productCounter; i++) {
            allProducts[i - 1] = products[i];
        }
        return allProducts;
    }
    
    function getProductsByLocation(string memory _location) external view returns (Product[] memory) {
        uint256 count = 0;
        for (uint256 i = 1; i <= productCounter; i++) {
            if (keccak256(bytes(products[i].location)) == keccak256(bytes(_location)) && products[i].isActive) {
                count++;
            }
        }
        
        Product[] memory filteredProducts = new Product[](count);
        uint256 index = 0;
        for (uint256 i = 1; i <= productCounter; i++) {
            if (keccak256(bytes(products[i].location)) == keccak256(bytes(_location)) && products[i].isActive) {
                filteredProducts[index] = products[i];
                index++;
            }
        }
        
        return filteredProducts;
    }
}
