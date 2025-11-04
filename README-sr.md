# PKI Registar Sertifikata - Blockchain Smart Contract Sistem

Decentralizovani sistem Javne Ključne Infrastrukture (PKI) izgrađen na Ethereum blockchain-u koristeći Hardhat i React. Ovaj sistem omogućava sigurno izdavanje, verifikaciju i upravljanje sertifikatima kroz pametne ugovore.

## 🚀 Funkcionalnosti

- **Izdavanje Sertifikata**: Izdavanje digitalnih sertifikata na blockchain-u
- **Verifikacija Sertifikata**: Verifikacija autentičnosti i validnosti sertifikata
- **Opoziv Sertifikata**: Opoziv kompromitovanih ili isteklih sertifikata
- **Upravljanje Zahtevima**: Rukovanje zahtevima za sertifikate sa procesom odobravanja
- **Moderni UI**: Čist, responzivni React interfejs
- **MetaMask Integracija**: Besprekorna konekcija sa novčanikom
- **Lokalni Razvoj**: Puna podrška za Hardhat lokalnu blockchain mrežu

## 🛠️ Tehnološki Stack

- **Pametni Ugovor**: Solidity, Hardhat
- **Frontend**: React.js, Web3.js
- **Blockchain**: Ethereum (Lokalna Hardhat Mreža)
- **Novčanik**: MetaMask
- **Stilizovanje**: Moderan CSS sa čistim dizajnom

## 📋 Preduslovi

- Node.js (v16+ preporučeno)
- npm ili yarn
- MetaMask ekstenzija za pretraživač
- Git

## 🔧 Instalacija i Podešavanje

### 1. Klonirajte Repozitorijum
```bash
git clone https://github.com/NenadBolovic/Cryptography_project_PKI_smart_contract.git
cd Cryptography_project_PKI_smart_contract
```

### 2. Podešavanje Hardhat-a (Backend)
```bash
cd Hardhat
npm install
```

### 3. Podešavanje React Frontend-a
```bash
cd ../Front
npm install
```

## 🚀 Pokretanje Aplikacije

### Terminal 1: Pokretanje Hardhat Node-a
```bash
cd Hardhat
npx hardhat node
```
Ovo pokreće lokalnu blockchain mrežu na `http://127.0.0.1:8545`

### Terminal 2: Deployment Pametnog Ugovora
```bash
cd Hardhat
npx hardhat run scripts/deploy.js --network localhost
```
Ovo deploy-uje CertificateRegistry ugovor i ažurira frontend ABI fajlove.

### Terminal 3: Pokretanje Frontend-a
```bash
cd Front
npm start
```
Frontend se pokreće na `http://localhost:3000`

## 🔐 MetaMask Konfiguracija

1. Otvorite MetaMask
2. Dodajte Prilagođenu Mrežu:
   - **Naziv Mreže**: Hardhat Local
   - **RPC URL**: `http://127.0.0.1:8545`
   - **Chain ID**: `31337`
   - **Simbol Valute**: ETH

3. Uvezite test nalog (opciono):
   - Privatni Ključ: `0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80`
   - Ovo vam daje 10,000 test ETH-a

## 📖 Korišćenje

### 1. Povezivanje Novčanika
- Kliknite dugme "Connect Wallet"
- MetaMask će zatražiti konekciju
- Sistem automatski dodaje Hardhat mrežu ako je potrebno

### 2. Izdavanje Sertifikata
- Idite na "Issue Panel"
- Popunite detalje sertifikata:
  - Adresa subjekata
  - Hash sertifikata
  - Vreme isteka
- Kliknite "Issue Certificate"

### 3. Zahtevanje Sertifikata
- Koristite "Request Panel"
- Popunite detalje zahteva:
  - Hash sertifikata
  - Minuti do isteka
  - Razlog zahteva
- Pošaljite zahtev za odobravanje administratora

### 4. Pretraga Sertifikata
- Unesite hash sertifikata u "Query Panel"
- Pogledajte detalje i status sertifikata
- Proverite validnost i istek

### 5. Upravljanje Zahtevima (Admin)
- Pogledajte zahteve na čekanju
- Odobrite ili odbacite zahteve
- Samo vlasnik ugovora može upravljati zahtevima

## 🏗️ Struktura Projekta

```
├── Hardhat/                   # Razvoj pametnih ugovora
│   ├── contracts/
│   │   └── CertificateReg.sol # Glavni pametni ugovor
│   ├── scripts/
│   │   └── deploy.js          # Deployment skripta
│   ├── test/                  # Testovi ugovora
│   └── hardhat.config.js      # Hardhat konfiguracija
│
├── Front/                     # React frontend
│   ├── src/
│   │   ├── components/        # React komponente
│   │   ├── Hooks/             # Prilagođeni React hook-ovi
│   │   ├── ABI/               # ABI fajlovi ugovora
│   │   └── utils/             # Pomoćne funkcije
│   └── public/                # Statička sredstva
│
└── README.md                  # Ovaj fajl
```

## 📝 Funkcije Pametnog Ugovora

### Javne Funkcije
- `issueCertificate(bytes32 certHash, address subject, uint256 expiresAt)`
- `requestCertificate(bytes32 certHash, uint256 expiryMinutes, string reason)`
- `getCertificate(bytes32 certHash)`
- `isValid(bytes32 certHash)`
- `exists(bytes32 certHash)`

### Admin Funkcije
- `approveRequest(bytes32 requestId)`
- `rejectRequest(bytes32 requestId)`
- `revokeCertificate(bytes32 certHash)`

## 🧪 Testiranje

Pokretanje testova pametnih ugovora:
```bash
cd Hardhat
npx hardhat test
```

## 🔄 Razvojni Tok Rada

1. **Napravite izmene** pametnog ugovora
2. **Rekompajlirajte**: `npx hardhat compile`
3. **Deploy**: `npx hardhat run scripts/deploy.js --network localhost`
4. **Frontend** automatski preuzima novi ABI i adresu

## 🛡️ Sigurnosne Karakteristike

- **Kontrola Pristupa**: Samo ovlašćeni korisnici mogu izdavati sertifikate
- **Nepromenjivi Zapisi**: Blockchain osigurava integritet sertifikata
- **Podrška za Opoziv**: Kompromitovani sertifikati mogu biti opozvani
- **Validacija Isteka**: Automatska proverava isteka
- **Hash Verifikacija**: Verifikacija sadržaja sertifikata putem kriptografskih hash-eva

## 🌐 Podržane Mreže

- **Lokalni Razvoj**: Hardhat Mreža (Chain ID: 31337)
- **Buduće**: Ethereum Testneti (Sepolia, itd.)

## 📚 API Referenca

### Struktura Sertifikata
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

### Struktura Zahteva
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

## 🤝 Doprinošenje

1. Forkujte repozitorijum
2. Kreirajte feature granu (`git checkout -b feature/NovaFunkcionalnost`)
3. Commit-ujte izmene (`git commit -m 'Dodaj NovaFunkcionalnost'`)
4. Push-ujte na granu (`git push origin feature/NovaFunkcionalnost`)
5. Otvorite Pull Request

## 📜 Licenca

Ovaj projekat je licenciran pod MIT Licencom - pogledajte LICENSE fajl za detalje.

## 👥 Autori

- **Nenad Bolovic** - [GitHub](https://github.com/NenadBolovic)

## 🆘 Rešavanje Problema

### Česti Problemi

1. **MetaMask Konekcija Neuspešna**
   - Osigurajte se da je Hardhat node pokrenut
   - Proverite mrežnu konfiguraciju u MetaMask-u
   - Verifikujte RPC URL: `http://127.0.0.1:8545`

2. **Ugovor Nije Pronađen**
   - Ponovo deploy-ujte ugovor: `npx hardhat run scripts/deploy.js --network localhost`
   - Proverite da li je ABI fajl ažuriran u `Front/src/ABI/CertReg.json`

3. **Transakcija Ne Uspeva**
   - Proverite balans naloga (potreban ETH za gas)
   - Verifikujte da ste povezani na Hardhat mrežu
   - Proverite dozvole ugovora (admin funkcije zahtevaju vlasništvo)

## 📞 Podrška

Za podršku i pitanja:
- Kreirajte issue na GitHub-u
- Kontakt: [Repository Issues](https://github.com/NenadBolovic/Cryptography_project_PKI_smart_contract/issues)

---

**Izgrađeno sa ❤️ koristeći Blockchain Tehnologiju**