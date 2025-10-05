// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

contract CertificateRegistry is Ownable {
    struct Certificate {
        bytes32 hash;
        address subject;
        address issuer;
        uint issuedAt;
        uint expiresAt;
        bool revoked;
    }

    struct CertificateRequest {
        bytes32 requestId;
        address requester;
        bytes32 certHash;        // Hash javnog ključa (public key hash)
        uint expiryMinutes;
        string reason;
        uint requestedAt;
        RequestStatus status;
    }

    enum RequestStatus { Pending, Approved, Rejected }

    mapping(bytes32 => Certificate) private certificates;
    mapping(bytes32 => CertificateRequest) private requests;
    bytes32[] private requestIds;

    event CertificateIssued(bytes32 indexed certHash, address indexed subject, address indexed issuer, uint issuedAt, uint expiresAt);
    event CertificateRevoked(bytes32 indexed certHash, uint revokedAt);
    event CertificateRequested(bytes32 indexed requestId, address indexed requester, bytes32 certHash, uint expiryMinutes, string reason, uint requestedAt);
    event RequestApproved(bytes32 indexed requestId, bytes32 indexed certHash);
    event RequestRejected(bytes32 indexed requestId);

    constructor() Ownable(msg.sender) {}

    // User zahteva sertifikat sa svojim public key hash-om
    function requestCertificate(bytes32 certHash, uint expiryMinutes, string calldata reason) external returns (bytes32) {
        require(certHash != bytes32(0), "Zero cert hash");
        
        bytes32 requestId = keccak256(abi.encodePacked(msg.sender, block.timestamp, certHash, expiryMinutes, reason));
        require(requests[requestId].requester == address(0), "Request already exists");

        requests[requestId] = CertificateRequest({
            requestId: requestId,
            requester: msg.sender,
            certHash: certHash,
            expiryMinutes: expiryMinutes,
            reason: reason,
            requestedAt: block.timestamp,
            status: RequestStatus.Pending
        });

        requestIds.push(requestId);

        emit CertificateRequested(requestId, msg.sender, certHash, expiryMinutes, reason, block.timestamp);
        return requestId;
    }

    // Owner odobrava request (koristi certHash iz requesta)
    function approveRequest(bytes32 requestId) external onlyOwner {
        CertificateRequest storage req = requests[requestId];
        require(req.requester != address(0), "Request does not exist");
        require(req.status == RequestStatus.Pending, "Request not pending");

        uint expiresAt = 0;
        if (req.expiryMinutes > 0) {
            expiresAt = block.timestamp + (req.expiryMinutes * 60);
        }

        // Issue certificate sa hash-om iz requesta (public key hash)
        _issueCertificate(req.certHash, req.requester, expiresAt);

        req.status = RequestStatus.Approved;

        emit RequestApproved(requestId, req.certHash);
    }

    // Owner odbija request
    function rejectRequest(bytes32 requestId) external onlyOwner {
        CertificateRequest storage req = requests[requestId];
        require(req.requester != address(0), "Request does not exist");
        require(req.status == RequestStatus.Pending, "Request not pending");

        req.status = RequestStatus.Rejected;

        emit RequestRejected(requestId);
    }

    // Getter za pojedinačni request
    function getRequest(bytes32 requestId) external view returns (CertificateRequest memory) {
        return requests[requestId];
    }

    // Getter za sve pending requestove
    function getPendingRequests() external view returns (bytes32[] memory) {
        uint count = 0;
        for (uint i = 0; i < requestIds.length; i++) {
            if (requests[requestIds[i]].status == RequestStatus.Pending) {
                count++;
            }
        }

        bytes32[] memory pending = new bytes32[](count);
        uint index = 0;
        for (uint i = 0; i < requestIds.length; i++) {
            if (requests[requestIds[i]].status == RequestStatus.Pending) {
                pending[index] = requestIds[i];
                index++;
            }
        }
        return pending;
    }

    // Owner može direktno da izda sertifikat (bez requesta)
    function issueCertificate(bytes32 certHash, address subject, uint expiresAt) external onlyOwner {
        _issueCertificate(certHash, subject, expiresAt);
    }

    // Interna funkcija za izdavanje sertifikata
    function _issueCertificate(bytes32 certHash, address subject, uint expiresAt) internal {
        require(certHash != bytes32(0), "Zero hash");
        require(subject != address(0), "Zero subject");
        require(certificates[certHash].issuedAt == 0, "Already issued");
        if (expiresAt > 0) {
            require(expiresAt > block.timestamp, "Bad expiry");
        }

        certificates[certHash] = Certificate({
            hash: certHash,
            subject: subject,
            issuer: msg.sender,
            issuedAt: block.timestamp,
            expiresAt: expiresAt,
            revoked: false
        });

        emit CertificateIssued(certHash, subject, msg.sender, block.timestamp, expiresAt);
    }

    // Revoke sertifikat
    function revokeCertificate(bytes32 certHash) external onlyOwner {
        require(certificates[certHash].issuedAt > 0, "Not issued");
        require(!certificates[certHash].revoked, "Already revoked");
        certificates[certHash].revoked = true;
        emit CertificateRevoked(certHash, block.timestamp);
    }

    // Dohvati sertifikat
    function getCertificate(bytes32 certHash) external view returns (Certificate memory) {
        require(certificates[certHash].issuedAt > 0, "Not issued");
        return certificates[certHash];
    }

    // Proveri da li sertifikat postoji
    function exists(bytes32 certHash) external view returns (bool) {
        return certificates[certHash].issuedAt > 0;
    }

    // Proveri da li je sertifikat validan (nije revoked i nije istekao)
    function isValid(bytes32 certHash) external view returns (bool) {
        Certificate memory cert = certificates[certHash];
        if (cert.issuedAt == 0) return false;
        if (cert.revoked) return false;
        if (cert.expiresAt > 0 && block.timestamp >= cert.expiresAt) return false;
        return true;
    }
}