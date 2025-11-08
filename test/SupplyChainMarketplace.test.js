const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("SupplyChainMarketplace", function () {
  let marketplace;
  let owner;
  let producer;
  let buyer;
  let otherUser;

  beforeEach(async function () {
    [owner, producer, buyer, otherUser] = await ethers.getSigners();
    const SupplyChainMarketplace = await ethers.getContractFactory("SupplyChainMarketplace");
    marketplace = await SupplyChainMarketplace.deploy();
    await marketplace.waitForDeployment();
  });

  describe("User Registration", function () {
    it("Should register a producer successfully", async function () {
      await marketplace.connect(producer).registerUser(1, "John Producer", "New York");
      const user = await marketplace.getUser(producer.address);
      expect(user.displayName).to.equal("John Producer");
      expect(user.role).to.equal(1); // Producer
      expect(user.isRegistered).to.equal(true);
    });

    it("Should register a buyer successfully", async function () {
      await marketplace.connect(buyer).registerUser(2, "Jane Buyer", "Los Angeles");
      const user = await marketplace.getUser(buyer.address);
      expect(user.displayName).to.equal("Jane Buyer");
      expect(user.role).to.equal(2); // Buyer
    });

    it("Should prevent duplicate registration", async function () {
      await marketplace.connect(producer).registerUser(1, "John", "NY");
      await expect(
        marketplace.connect(producer).registerUser(1, "John2", "LA")
      ).to.be.revertedWith("User already registered");
    });

    it("Should reject invalid role", async function () {
      await expect(
        marketplace.connect(producer).registerUser(0, "John", "NY")
      ).to.be.revertedWith("Invalid role");
    });
  });

  describe("Product Management", function () {
    beforeEach(async function () {
      await marketplace.connect(producer).registerUser(1, "Producer", "NY");
      await marketplace.connect(buyer).registerUser(2, "Buyer", "LA");
    });

    it("Should allow producer to add product", async function () {
      const tx = await marketplace
        .connect(producer)
        .addProduct("Apple", "Fresh apples", ethers.parseEther("0.01"), 100, "NY", "QmTest123");

      await expect(tx)
        .to.emit(marketplace, "ProductAdded")
        .withArgs(1, producer.address, "Apple", ethers.parseEther("0.01"), 100);

      const product = await marketplace.getProduct(1);
      expect(product.name).to.equal("Apple");
      expect(product.quantity).to.equal(100);
      expect(product.isActive).to.equal(true);
    });

    it("Should prevent non-producer from adding product", async function () {
      await expect(
        marketplace.connect(buyer).addProduct("Apple", "Fresh apples", ethers.parseEther("0.01"), 100, "NY", "")
      ).to.be.revertedWith("Only producers can perform this action");
    });

    it("Should allow producer to update product quantity", async function () {
      await marketplace
        .connect(producer)
        .addProduct("Apple", "Fresh apples", ethers.parseEther("0.01"), 100, "NY", "");

      await marketplace.connect(producer).updateProductQuantity(1, 150);
      const product = await marketplace.getProduct(1);
      expect(product.quantity).to.equal(150);
    });

    it("Should prevent non-owner from updating product", async function () {
      await marketplace
        .connect(producer)
        .addProduct("Apple", "Fresh", ethers.parseEther("0.01"), 100, "NY", "");

      await marketplace.connect(otherUser).registerUser(1, "Other", "TX");

      await expect(
        marketplace.connect(otherUser).updateProductQuantity(1, 200)
      ).to.be.revertedWith("Only product owner can update");
    });

    it("Should allow producer to deactivate product", async function () {
      await marketplace
        .connect(producer)
        .addProduct("Apple", "Fresh", ethers.parseEther("0.01"), 100, "NY", "");

      await marketplace.connect(producer).deactivateProduct(1);
      const product = await marketplace.getProduct(1);
      expect(product.isActive).to.equal(false);
    });
  });

  describe("Product Purchase", function () {
    beforeEach(async function () {
      await marketplace.connect(producer).registerUser(1, "Producer", "NY");
      await marketplace.connect(buyer).registerUser(2, "Buyer", "LA");
      await marketplace
        .connect(producer)
        .addProduct("Apple", "Fresh apples", ethers.parseEther("0.01"), 100, "NY", "");
    });

    it("Should allow buyer to purchase product with correct payment", async function () {
      const productPrice = ethers.parseEther("0.01");
      const quantity = 5;
      const totalPrice = productPrice * BigInt(quantity);

      const producerBalanceBefore = await ethers.provider.getBalance(producer.address);

      await marketplace.connect(buyer).buyProduct(1, quantity, { value: totalPrice });

      const product = await marketplace.getProduct(1);
      expect(product.quantity).to.equal(95);

      const producerBalanceAfter = await ethers.provider.getBalance(producer.address);
      expect(producerBalanceAfter).to.equal(producerBalanceBefore + totalPrice);
    });

    it("Should reject purchase with insufficient payment", async function () {
      const productPrice = ethers.parseEther("0.01");
      const quantity = 5;
      const incorrectPrice = productPrice * BigInt(quantity) - BigInt(1);

      await expect(
        marketplace.connect(buyer).buyProduct(1, quantity, { value: incorrectPrice })
      ).to.be.revertedWith("Incorrect payment amount");
    });

    it("Should reject purchase when insufficient stock", async function () {
      const productPrice = ethers.parseEther("0.01");
      const quantity = 150; // More than available
      const totalPrice = productPrice * BigInt(quantity);

      await expect(
        marketplace.connect(buyer).buyProduct(1, quantity, { value: totalPrice })
      ).to.be.revertedWith("Insufficient product quantity");
    });

    it("Should reject purchase of inactive product", async function () {
      await marketplace.connect(producer).deactivateProduct(1);

      const productPrice = ethers.parseEther("0.01");
      const quantity = 5;
      const totalPrice = productPrice * BigInt(quantity);

      await expect(
        marketplace.connect(buyer).buyProduct(1, quantity, { value: totalPrice })
      ).to.be.revertedWith("Product is not active");
    });

    it("Should prevent producer from buying products", async function () {
      const productPrice = ethers.parseEther("0.01");
      const totalPrice = productPrice * BigInt(5);

      await expect(
        marketplace.connect(producer).buyProduct(1, 5, { value: totalPrice })
      ).to.be.revertedWith("Only buyers can perform this action");
    });
  });

  describe("Product Queries", function () {
    beforeEach(async function () {
      await marketplace.connect(producer).registerUser(1, "Producer", "NY");
      await marketplace
        .connect(producer)
        .addProduct("Apple", "Fresh", ethers.parseEther("0.01"), 100, "NY", "");
      await marketplace
        .connect(producer)
        .addProduct("Orange", "Juicy", ethers.parseEther("0.02"), 50, "LA", "");
      await marketplace
        .connect(producer)
        .addProduct("Banana", "Yellow", ethers.parseEther("0.015"), 75, "NY", "");
    });

    it("Should get all products", async function () {
      const products = await marketplace.getAllProducts();
      expect(products.length).to.equal(3);
    });

    it("Should filter products by location", async function () {
      const nyProducts = await marketplace.getProductsByLocation("NY");
      expect(nyProducts.length).to.equal(2);
      expect(nyProducts[0].name).to.equal("Apple");
      expect(nyProducts[1].name).to.equal("Banana");
    });
  });
});
