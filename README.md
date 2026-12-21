# 03. Custom Token Issuer

> **Status:** Incomplete / Starter Project (Intentional TODOs for developers to complete)  
> **Network:** Stellar Testnet (`https://horizon-testnet.stellar.org`)  
> **Faucet:** `https://friendbot.stellar.org?addr=<PUBLIC_KEY>`

## Overview
Script to issue a classic custom asset on Stellar Testnet using separate Issuer and Distributor accounts.

## Project Structure
- `index.js`
- `package.json`

## Setup & Run
```bash
npm install
node index.js
```

## Incomplete Parts / Known Issues (Developer Tasks)
Please inspect the codebase and resolve the following items to complete this project:

1. **Implement initial supply minting** — `index.js`
   - Load the issuer account and submit a `payment` operation sending `500000` units of `asset` to `distributor.publicKey()`.
2. **Add `homeDomain` setup** — `index.js`
   - Call `Operation.setOptions({ homeDomain: "example.com" })` on the issuer account.
3. **Add optional issuer lock** — `index.js`
   - Provide a `--lock` CLI flag that sets `masterWeight: 0` so no more tokens can ever be minted.
4. **Save generated keys to `.env` or JSON (gitignored)** — `index.js`
   - Currently keys are printed to stdout and lost after exit.

## Optional Stretch Goals
- Add a receiver wallet flow to test transferring the new asset
