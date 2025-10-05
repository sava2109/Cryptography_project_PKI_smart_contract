const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-network-helpers");

describe("CertificateRegistry", function () {
  let certificateRegistry;
  let owner;
  let user1;
  let user2;
  let addrs;

  // Helper function - generiši random cert hash
  function generateCertHash(seed) {
    return ethers.keccak256(ethers.toUtf8Bytes(`cert-${seed}-${Date.now()}-${Math.random()}`));
  }

  beforeEach(async function () {
    // Deploy contract pre svakog testa
    [owner, user1, user2, ...addrs] = await ethers.getSigners();
    
    const CertificateRegistry = await ethers.getContractFactory("CertificateRegistry");
    certificateRegistry = await CertificateRegistry.deploy();
    await certificateRegistry.waitForDeployment();

    console.log(`    ✓ Contract deployed to: ${await certificateRegistry.getAddress()}`);
  });

  // ============================================================
  // 1. DEPLOYMENT TESTS
  // ============================================================
  describe("1. Deployment", function () {
    it("Should set the correct owner", async function () {
      expect(await certificateRegistry.owner()).to.equal(owner.address);
    });

    it("Should start with no certificates", async function () {
      const certHash = generateCertHash("nonexistent");
      expect(await certificateRegistry.exists(certHash)).to.be.false;
    });

    it("Should have correct contract address", async function () {
      const addr = await certificateRegistry.getAddress();
      expect(addr).to.be.properAddress;
    });
  });

  // ============================================================
  // 2. CERTIFICATE ISSUANCE TESTS
  // ============================================================
  describe("2. Certificate Issuance", function () {
    it("Should allow owner to issue certificate (no expiry)", async function () {
      const certHash = generateCertHash("test1");
      
      await expect(
        certificateRegistry.issueCertificate(certHash, user1.address, 0)
      )
        .to.emit(certificateRegistry, "CertificateIssued")
        .withArgs(
          certHash, 
          user1.address, 
          owner.address, 
          (value) => value > 0,  // Custom matcher za timestamp
          0
        );

      expect(await certificateRegistry.exists(certHash)).to.be.true;
      expect(await certificateRegistry.isValid(certHash)).to.be.true;
    });

    it("Should allow owner to issue certificate (with expiry)", async function () {
      const certHash = generateCertHash("test2");
      const futureTimestamp = (await time.latest()) + 3600;

      await certificateRegistry.issueCertificate(certHash, user1.address, futureTimestamp);

      const cert = await certificateRegistry.getCertificate(certHash);
      expect(cert.expiresAt).to.equal(futureTimestamp);
      expect(await certificateRegistry.isValid(certHash)).to.be.true;
    });

    it("Should store certificate data correctly", async function () {
      const certHash = generateCertHash("test3");
      const expiresAt = (await time.latest()) + 7200;

      await certificateRegistry.issueCertificate(certHash, user1.address, expiresAt);

      const cert = await certificateRegistry.getCertificate(certHash);
      expect(cert.hash).to.equal(certHash);
      expect(cert.subject).to.equal(user1.address);
      expect(cert.issuer).to.equal(owner.address);
      expect(cert.expiresAt).to.equal(expiresAt);
      expect(cert.revoked).to.be.false;
    });

    it("Should reject issuance from non-owner", async function () {
      const certHash = generateCertHash("test4");

      await expect(
        certificateRegistry.connect(user1).issueCertificate(certHash, user2.address, 0)
      ).to.be.revertedWithCustomError(certificateRegistry, "OwnableUnauthorizedAccount");
    });

    it("Should reject zero hash", async function () {
      await expect(
        certificateRegistry.issueCertificate(ethers.ZeroHash, user1.address, 0)
      ).to.be.revertedWith("Zero hash");
    });

    it("Should reject zero subject address", async function () {
      const certHash = generateCertHash("test5");

      await expect(
        certificateRegistry.issueCertificate(certHash, ethers.ZeroAddress, 0)
      ).to.be.revertedWith("Zero subject");
    });

    it("Should reject duplicate certificate", async function () {
      const certHash = generateCertHash("test6");

      await certificateRegistry.issueCertificate(certHash, user1.address, 0);

      await expect(
        certificateRegistry.issueCertificate(certHash, user1.address, 0)
      ).to.be.revertedWith("Already issued");
    });

    it("Should reject past expiry timestamp", async function () {
      const certHash = generateCertHash("test7");
      const pastTimestamp = (await time.latest()) - 3600;

      await expect(
        certificateRegistry.issueCertificate(certHash, user1.address, pastTimestamp)
      ).to.be.revertedWith("Bad expiry");
    });
  });

  // ============================================================
  // 3. CERTIFICATE VALIDITY TESTS
  // ============================================================
  describe("3. Certificate Validity", function () {
    it("Should return true for valid certificate (no expiry)", async function () {
      const certHash = generateCertHash("valid1");
      await certificateRegistry.issueCertificate(certHash, user1.address, 0);

      expect(await certificateRegistry.isValid(certHash)).to.be.true;
    });

    it("Should return true for valid certificate (not expired)", async function () {
      const certHash = generateCertHash("valid2");
      const futureTimestamp = (await time.latest()) + 3600;
      await certificateRegistry.issueCertificate(certHash, user1.address, futureTimestamp);

      expect(await certificateRegistry.isValid(certHash)).to.be.true;
    });

    it("Should return false for expired certificate", async function () {
      const certHash = generateCertHash("expired1");
      const shortExpiry = (await time.latest()) + 10;
      await certificateRegistry.issueCertificate(certHash, user1.address, shortExpiry);

      await time.increase(11);

      expect(await certificateRegistry.isValid(certHash)).to.be.false;
    });

    it("Should return false for revoked certificate", async function () {
      const certHash = generateCertHash("revoked1");
      await certificateRegistry.issueCertificate(certHash, user1.address, 0);
      await certificateRegistry.revokeCertificate(certHash);

      expect(await certificateRegistry.isValid(certHash)).to.be.false;
    });

    it("Should return false for non-existent certificate", async function () {
      const certHash = generateCertHash("nonexistent");
      expect(await certificateRegistry.isValid(certHash)).to.be.false;
    });
  });

  // ============================================================
  // 4. CERTIFICATE REVOCATION TESTS
  // ============================================================
  describe("4. Certificate Revocation", function () {
    it("Should allow owner to revoke certificate", async function () {
      const certHash = generateCertHash("revoke1");
      await certificateRegistry.issueCertificate(certHash, user1.address, 0);

      await expect(
        certificateRegistry.revokeCertificate(certHash)
      )
        .to.emit(certificateRegistry, "CertificateRevoked")
        .withArgs(certHash, (value) => value > 0);  // Custom matcher za timestamp

      expect(await certificateRegistry.isValid(certHash)).to.be.false;

      const cert = await certificateRegistry.getCertificate(certHash);
      expect(cert.revoked).to.be.true;
    });

    it("Should reject revocation from non-owner", async function () {
      const certHash = generateCertHash("revoke2");
      await certificateRegistry.issueCertificate(certHash, user1.address, 0);

      await expect(
        certificateRegistry.connect(user1).revokeCertificate(certHash)
      ).to.be.revertedWithCustomError(certificateRegistry, "OwnableUnauthorizedAccount");
    });

    it("Should reject revocation of non-existent certificate", async function () {
      const certHash = generateCertHash("revoke3");

      await expect(
        certificateRegistry.revokeCertificate(certHash)
      ).to.be.revertedWith("Not issued");
    });

    it("Should reject double revocation", async function () {
      const certHash = generateCertHash("revoke4");
      await certificateRegistry.issueCertificate(certHash, user1.address, 0);
      await certificateRegistry.revokeCertificate(certHash);

      await expect(
        certificateRegistry.revokeCertificate(certHash)
      ).to.be.revertedWith("Already revoked");
    });
  });

  // ============================================================
  // 5. CERTIFICATE REQUEST TESTS (PKI Flow)
  // ============================================================
  describe("5. Certificate Requests", function () {
    it("Should allow user to request certificate", async function () {
      const certHash = generateCertHash("request1");
      const expiryMinutes = 10;
      const reason = "Identity verification";

      await expect(
        certificateRegistry.connect(user1).requestCertificate(certHash, expiryMinutes, reason)
      ).to.emit(certificateRegistry, "CertificateRequested");

      const pendingRequests = await certificateRegistry.getPendingRequests();
      expect(pendingRequests.length).to.equal(1);
    });

    it("Should store request data correctly", async function () {
      const certHash = generateCertHash("request2");
      const expiryMinutes = 15;
      const reason = "Test request";

      const tx = await certificateRegistry.connect(user1).requestCertificate(certHash, expiryMinutes, reason);
      const receipt = await tx.wait();
      
      const event = receipt.logs.find(log => {
        try {
          return certificateRegistry.interface.parseLog(log).name === "CertificateRequested";
        } catch {
          return false;
        }
      });

      const requestId = certificateRegistry.interface.parseLog(event).args.requestId;
      const request = await certificateRegistry.getRequest(requestId);

      expect(request.requester).to.equal(user1.address);
      expect(request.certHash).to.equal(certHash);
      expect(request.expiryMinutes).to.equal(expiryMinutes);
      expect(request.reason).to.equal(reason);
      expect(request.status).to.equal(0);
    });

    it("Should allow owner to approve request", async function () {
      const certHash = generateCertHash("approve1");
      const tx = await certificateRegistry.connect(user1).requestCertificate(certHash, 10, "Test");
      const receipt = await tx.wait();
      
      const event = receipt.logs.find(log => {
        try {
          return certificateRegistry.interface.parseLog(log).name === "CertificateRequested";
        } catch {
          return false;
        }
      });
      const requestId = certificateRegistry.interface.parseLog(event).args.requestId;

      await expect(
        certificateRegistry.approveRequest(requestId)
      ).to.emit(certificateRegistry, "RequestApproved")
        .withArgs(requestId, certHash);

      expect(await certificateRegistry.exists(certHash)).to.be.true;
      expect(await certificateRegistry.isValid(certHash)).to.be.true;

      const request = await certificateRegistry.getRequest(requestId);
      expect(request.status).to.equal(1);
    });

    it("Should allow owner to reject request", async function () {
      const certHash = generateCertHash("reject1");
      const tx = await certificateRegistry.connect(user1).requestCertificate(certHash, 10, "Test");
      const receipt = await tx.wait();
      
      const event = receipt.logs.find(log => {
        try {
          return certificateRegistry.interface.parseLog(log).name === "CertificateRequested";
        } catch {
          return false;
        }
      });
      const requestId = certificateRegistry.interface.parseLog(event).args.requestId;

      await expect(
        certificateRegistry.rejectRequest(requestId)
      ).to.emit(certificateRegistry, "RequestRejected")
        .withArgs(requestId);

      const request = await certificateRegistry.getRequest(requestId);
      expect(request.status).to.equal(2);

      expect(await certificateRegistry.exists(certHash)).to.be.false;
    });

    it("Should allow multiple requests with same certHash from same user", async function () {
      const certHash = generateCertHash("duplicate1");
      
      // Prvi request
      await certificateRegistry.connect(user1).requestCertificate(certHash, 10, "First request");
      
      // Povećaj vreme da se promeni timestamp (i samim tim requestId)
      await time.increase(1);
      
      // Drugi request sa istim certHash - dozvoljeno jer je requestId drugačiji
      await expect(
        certificateRegistry.connect(user1).requestCertificate(certHash, 10, "Second request")
      ).to.not.be.reverted;
      
      // Proveri da sada ima 2 pending requesta
      const pending = await certificateRegistry.getPendingRequests();
      expect(pending.length).to.equal(2);
    });

    it("Should reject zero certHash in request", async function () {
      await expect(
        certificateRegistry.connect(user1).requestCertificate(ethers.ZeroHash, 10, "Test")
      ).to.be.revertedWith("Zero cert hash");
    });

    it("Should not allow non-owner to approve", async function () {
      const certHash = generateCertHash("approve2");
      const tx = await certificateRegistry.connect(user1).requestCertificate(certHash, 10, "Test");
      const receipt = await tx.wait();
      
      const event = receipt.logs.find(log => {
        try {
          return certificateRegistry.interface.parseLog(log).name === "CertificateRequested";
        } catch {
          return false;
        }
      });
      const requestId = certificateRegistry.interface.parseLog(event).args.requestId;

      await expect(
        certificateRegistry.connect(user2).approveRequest(requestId)
      ).to.be.revertedWithCustomError(certificateRegistry, "OwnableUnauthorizedAccount");
    });

    it("Should reject approval of already approved request", async function () {
      const certHash = generateCertHash("approve3");
      const tx = await certificateRegistry.connect(user1).requestCertificate(certHash, 10, "Test");
      const receipt = await tx.wait();
      
      const event = receipt.logs.find(log => {
        try {
          return certificateRegistry.interface.parseLog(log).name === "CertificateRequested";
        } catch {
          return false;
        }
      });
      const requestId = certificateRegistry.interface.parseLog(event).args.requestId;

      await certificateRegistry.approveRequest(requestId);

      await expect(
        certificateRegistry.approveRequest(requestId)
      ).to.be.revertedWith("Request not pending");
    });

    it("Should correctly filter pending requests", async function () {
      const certHash1 = generateCertHash("filter1");
      const certHash2 = generateCertHash("filter2");
      const certHash3 = generateCertHash("filter3");

      await certificateRegistry.connect(user1).requestCertificate(certHash1, 10, "Test1");
      const tx2 = await certificateRegistry.connect(user1).requestCertificate(certHash2, 10, "Test2");
      await certificateRegistry.connect(user1).requestCertificate(certHash3, 10, "Test3");

      let pending = await certificateRegistry.getPendingRequests();
      expect(pending.length).to.equal(3);

      const receipt2 = await tx2.wait();
      const event2 = receipt2.logs.find(log => {
        try {
          return certificateRegistry.interface.parseLog(log).name === "CertificateRequested";
        } catch {
          return false;
        }
      });
      const requestId2 = certificateRegistry.interface.parseLog(event2).args.requestId;
      await certificateRegistry.approveRequest(requestId2);

      pending = await certificateRegistry.getPendingRequests();
      expect(pending.length).to.equal(2);
    });
  });

  // ============================================================
  // 6. ACCESS CONTROL TESTS
  // ============================================================
  describe("6. Access Control", function () {
    it("Should allow only owner to issue certificates", async function () {
      const certHash = generateCertHash("access1");

      await expect(
        certificateRegistry.connect(user1).issueCertificate(certHash, user2.address, 0)
      ).to.be.revertedWithCustomError(certificateRegistry, "OwnableUnauthorizedAccount");
    });

    it("Should allow only owner to revoke certificates", async function () {
      const certHash = generateCertHash("access2");
      await certificateRegistry.issueCertificate(certHash, user1.address, 0);

      await expect(
        certificateRegistry.connect(user1).revokeCertificate(certHash)
      ).to.be.revertedWithCustomError(certificateRegistry, "OwnableUnauthorizedAccount");
    });

    it("Should allow anyone to check certificate validity", async function () {
      const certHash = generateCertHash("access3");
      await certificateRegistry.issueCertificate(certHash, user1.address, 0);

      expect(await certificateRegistry.connect(user2).isValid(certHash)).to.be.true;
    });

    it("Should allow anyone to request certificates", async function () {
      const certHash = generateCertHash("access4");
      
      await expect(
        certificateRegistry.connect(user2).requestCertificate(certHash, 10, "Test")
      ).to.not.be.reverted;
    });
  });

  // ============================================================
  // 7. EDGE CASES & SECURITY
  // ============================================================
  describe("7. Edge Cases & Security", function () {
    it("Should handle certificate expiry at exact timestamp", async function () {
      const certHash = generateCertHash("edge1");
      const expiryTime = (await time.latest()) + 100;
      
      await certificateRegistry.issueCertificate(certHash, user1.address, expiryTime);
      
      await time.increaseTo(expiryTime - 1);
      expect(await certificateRegistry.isValid(certHash)).to.be.true;
      
      await time.increaseTo(expiryTime);
      expect(await certificateRegistry.isValid(certHash)).to.be.false;
    });

    it("Should handle multiple certificates for same user", async function () {
      const certHash1 = generateCertHash("multi1");
      const certHash2 = generateCertHash("multi2");
      
      await certificateRegistry.issueCertificate(certHash1, user1.address, 0);
      await certificateRegistry.issueCertificate(certHash2, user1.address, 0);
      
      expect(await certificateRegistry.isValid(certHash1)).to.be.true;
      expect(await certificateRegistry.isValid(certHash2)).to.be.true;
    });

    it("Should handle large expiry values", async function () {
      const certHash = generateCertHash("edge2");
      const farFuture = (await time.latest()) + (365 * 24 * 3600);
      
      await certificateRegistry.issueCertificate(certHash, user1.address, farFuture);
      
      expect(await certificateRegistry.isValid(certHash)).to.be.true;
    });

    it("Should return correct data for getCertificate", async function () {
      const certHash = generateCertHash("edge3");
      const expiresAt = (await time.latest()) + 3600;
      
      await certificateRegistry.issueCertificate(certHash, user1.address, expiresAt);
      
      const cert = await certificateRegistry.getCertificate(certHash);
      
      expect(cert.hash).to.equal(certHash);
      expect(cert.subject).to.equal(user1.address);
      expect(cert.issuer).to.equal(owner.address);
      expect(cert.expiresAt).to.equal(expiresAt);
      expect(cert.revoked).to.be.false;
      expect(cert.issuedAt).to.be.gt(0);
    });

    it("Should revert on getCertificate for non-existent cert", async function () {
      const certHash = generateCertHash("edge4");
      
      await expect(
        certificateRegistry.getCertificate(certHash)
      ).to.be.revertedWith("Not issued");
    });
  });
});