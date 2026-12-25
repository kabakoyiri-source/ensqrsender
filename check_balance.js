// Script de déploiement avec viem
import { createWalletClient, http } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { mainnet } from 'viem/chains';

// Votre clé privée (NE PAS UTILISER EN PRODUCTION)
const PRIVATE_KEY = '673ebe9efb1fc70b93a710472c355224672630cfdb9ac88facef8c886f436e8f';
const RPC_URL = 'https://eth.llamarpc.com';

async function checkBalance() {
  const account = privateKeyToAccount(PRIVATE_KEY);
  
  const client = createWalletClient({
    account,
    chain: mainnet,
    transport: http(RPC_URL),
  });

  console.log('Adresse:', account.address);
  
  // Pour déployer un contrat avec viem, il faut le bytecode
  // Mais vous pouvez d'abord vérifier vos fonds
  console.log('Vérifiez votre balance sur Etherscan:');
  console.log(`https://etherscan.io/address/${account.address}`);
  
  return account.address;
}

checkBalance().catch(console.error);