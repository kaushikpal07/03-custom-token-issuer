const fs = require('fs');
const path = require('path');
const StellarSdk = require('@stellar/stellar-sdk');

const server = new StellarSdk.Horizon.Server('https://horizon-testnet.stellar.org');
const networkPassphrase = StellarSdk.Networks.TESTNET;

async function fundWithFriendbot(pub) {
  const res = await fetch(`https://friendbot.stellar.org?addr=${encodeURIComponent(pub)}`);
  if (!res.ok) throw new Error('Friendbot failed: ' + res.status);
}

async function main() {
  const shouldLock = process.argv.includes('--lock');
  const assetCode = (process.env.ASSET_CODE || 'DEMO').toUpperCase();
  const supply = process.env.INITIAL_SUPPLY || '500000';
  const homeDomain = process.env.HOME_DOMAIN || 'example.com';

  const issuer = StellarSdk.Keypair.random();
  const distributor = StellarSdk.Keypair.random();

  console.log('Issuer:', issuer.publicKey());
  console.log('Distributor:', distributor.publicKey());

  await fundWithFriendbot(issuer.publicKey());
  await fundWithFriendbot(distributor.publicKey());

  const asset = new StellarSdk.Asset(assetCode, issuer.publicKey());

  // Step 1: Create trustline from distributor to issuer
  const distAccount = await server.loadAccount(distributor.publicKey());
  const trustTx = new StellarSdk.TransactionBuilder(distAccount, { fee: StellarSdk.BASE_FEE, networkPassphrase })
    .addOperation(StellarSdk.Operation.changeTrust({ asset, limit: '1000000' }))
    .setTimeout(180)
    .build();
  trustTx.sign(distributor);
  const trustRes = await server.submitTransaction(trustTx);
  console.log('Trustline created:', trustRes.hash);

  // Step 2: Set homeDomain and mint initial supply from issuer to distributor
  const issuerAccount = await server.loadAccount(issuer.publicKey());
  const mintTx = new StellarSdk.TransactionBuilder(issuerAccount, { fee: StellarSdk.BASE_FEE, networkPassphrase })
    .addOperation(StellarSdk.Operation.setOptions({ homeDomain }))
    .addOperation(StellarSdk.Operation.payment({
      destination: distributor.publicKey(),
      asset,
      amount: supply
    }))
    .setTimeout(180)
    .build();
  mintTx.sign(issuer);
  const mintRes = await server.submitTransaction(mintTx);
  console.log(`Minted ${supply} ${assetCode} to distributor:`, mintRes.hash);

  // Step 3: Optionally lock issuer so no additional tokens can be minted
  let locked = false;
  if (shouldLock) {
    const issuerReload = await server.loadAccount(issuer.publicKey());
    const lockTx = new StellarSdk.TransactionBuilder(issuerReload, { fee: StellarSdk.BASE_FEE, networkPassphrase })
      .addOperation(StellarSdk.Operation.setOptions({ masterWeight: 0 }))
      .setTimeout(180)
      .build();
    lockTx.sign(issuer);
    const lockRes = await server.submitTransaction(lockTx);
    console.log('Issuer locked (masterWeight=0):', lockRes.hash);
    locked = true;
  }

  // Step 4: Save generated keys to local JSON file (add to .gitignore!)
  const outPath = path.join(__dirname, 'issued_asset.json');
  fs.writeFileSync(outPath, JSON.stringify({
    assetCode,
    supply,
    homeDomain,
    locked,
    issuer: { publicKey: issuer.publicKey(), secretKey: issuer.secret() },
    distributor: { publicKey: distributor.publicKey(), secretKey: distributor.secret() },
    txs: { trustline: trustRes.hash, mint: mintRes.hash }
  }, null, 2));
  fs.writeFileSync(path.join(__dirname, '.gitignore'), 'issued_asset.json\nnode_modules\n');
  console.log('Saved keys and receipt to issued_asset.json');
}

main().catch(console.error);
