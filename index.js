const StellarSdk = require('@stellar/stellar-sdk');

const server = new StellarSdk.Horizon.Server('https://horizon-testnet.stellar.org');
const networkPassphrase = StellarSdk.Networks.TESTNET;

async function fundWithFriendbot(pub) {
  const res = await fetch(`https://friendbot.stellar.org?addr=${encodeURIComponent(pub)}`);
  if (!res.ok) throw new Error('Friendbot failed: ' + res.status);
}

async function main() {
  const issuer = StellarSdk.Keypair.random();
  const distributor = StellarSdk.Keypair.random();
  const assetCode = process.env.ASSET_CODE || 'DEMO';

  console.log('Issuer:', issuer.publicKey());
  console.log('Distributor:', distributor.publicKey());

  await fundWithFriendbot(issuer.publicKey());
  await fundWithFriendbot(distributor.publicKey());

  const asset = new StellarSdk.Asset(assetCode, issuer.publicKey());
  const distAccount = await server.loadAccount(distributor.publicKey());

  // Step 1: Create trustline from distributor to issuer
  const trustTx = new StellarSdk.TransactionBuilder(distAccount, { fee: StellarSdk.BASE_FEE, networkPassphrase })
    .addOperation(StellarSdk.Operation.changeTrust({ asset, limit: '1000000' }))
    .setTimeout(180)
    .build();
  trustTx.sign(distributor);
  const trustRes = await server.submitTransaction(trustTx);
  console.log('Trustline created:', trustRes.hash);

  // TODO(1): Load issuer account and submit a payment operation minting 500000 tokens to distributor
  // TODO(2): Optionally set homeDomain on issuer via setOptions for stellar.toml discovery
  // TODO(3): Lock issuer account (masterWeight: 0) only after verifying supply minting succeeded
  console.log('Minting step NOT implemented yet. Asset:', asset.getCode());
}

main().catch(console.error);
