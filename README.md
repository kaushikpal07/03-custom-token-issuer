# Custom Token Issuer

A Node.js CLI tool to issue a classic custom asset on **Stellar Testnet** using separate Issuer and Distributor accounts. Sets up the trustline, configures `homeDomain`, mints the initial supply, optionally locks the issuer account, and saves keypairs to a gitignored file.

## Features
- Creates and funds separate Issuer and Distributor keypairs via Friendbot
- Establishes a trustline from Distributor to Issuer (`changeTrust`)
- Sets `homeDomain` on the Issuer account (`setOptions`) and mints the initial supply (`payment`)
- Optional `--lock` flag to set `masterWeight: 0` after minting so supply is permanently capped
- Writes keys and transaction hashes to `issued_asset.json` and automatically creates a `.gitignore`

## Project Structure
- `index.js` — Asset issuance and optional lock script
- `package.json` — Project dependencies

## Setup & Run
```bash
npm install
node index.js
```

To lock the issuer account permanently after minting:
```bash
node index.js --lock
```

### Environment Variables
| Variable | Default | Description |
| :--- | :--- | :--- |
| `ASSET_CODE` | `DEMO` | Code of the custom asset to issue |
| `INITIAL_SUPPLY` | `500000` | Initial token supply minted to distributor |
| `HOME_DOMAIN` | `example.com` | Issuer `homeDomain` metadata field |

## Network
- **Horizon:** `https://horizon-testnet.stellar.org`
- **Faucet:** `https://friendbot.stellar.org`
