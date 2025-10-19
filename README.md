# 🛡️ SecureShop Guardian

> **Extension Chrome intelligente de détection et blocage automatique de sites malveillants en temps réel**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-brightgreen.svg)](https://www.mongodb.com/)
[![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-blue.svg)](https://developer.chrome.com/docs/extensions/)

---

## 📖 Description

**SecureShop Guardian** est une solution de cybersécurité complète qui protège les utilisateurs contre les sites dangereux, frauduleux et non sécurisés pendant leur navigation. L'extension analyse chaque site visité en temps réel et **bloque automatiquement** les sites à risque élevé (score de sécurité < 60/100).

### 🎯 Problème résolu

Chaque année, des millions d'utilisateurs sont victimes de :
- ❌ Sites de phishing volant leurs identifiants
- ❌ Sites frauduleux récoltant leurs données bancaires
- ❌ Sites HTTP non sécurisés compromettant leurs informations
- ❌ Sites malveillants distribuant des virus

**SecureShop Guardian** détecte et bloque ces menaces **AVANT** qu'elles ne nuisent.

---

## ✨ Fonctionnalités

### 🔒 Protection en Temps Réel
- ✅ **Blocage automatique** des sites avec score < 60/100
- ✅ **Détection HTTPS** : Bloque tous les sites HTTP non sécurisés
- ✅ **Analyse de réputation** : Vérifie les domaines suspects
- ✅ **TLD suspects** : Détecte les extensions de domaine dangereuses (.tk, .ml, .ga, etc.)

### 📊 Analyse de Sécurité
- 🎯 **Score de confiance** sur 100 points
- 🔍 **Vérification SSL/TLS** des certificats
- 🌐 **Base de domaines de confiance** (Google, Amazon, Wikipedia, etc.)
- 📈 **Système de scoring intelligent** avec facteurs multiples

### 🎨 Interface Utilisateur
- 🖼️ **Popup élégant** affichant le score de sécurité
- 🚦 **Badges visuels** : Vert (sûr), Orange (attention), Rouge (bloqué)
- 📱 **Notifications** en temps réel des menaces détectées
- 🎭 **Page de blocage stylisée** avec détails de l'analyse

### 💾 Backend Puissant
- ⚡ **API REST Node.js/Express** ultra-rapide
- 🗄️ **MongoDB Atlas** pour le stockage des analyses
- 🔄 **Système de cache** (24h) évitant les analyses répétées
- 📊 **Historique complet** de toutes les analyses
- 📈 **Statistiques** en temps réel

---

## 🏗️ Architecture
```
┌─────────────────────────────────────────────────────────────┐
│                    CHROME EXTENSION                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  Background  │──│   Content    │──│    Popup     │      │
│  │   Service    │  │   Script     │  │   Interface  │      │
│  └──────┬───────┘  └──────────────┘  └──────────────┘      │
│         │                                                    │
│         │ HTTP Requests                                     │
└─────────┼────────────────────────────────────────────────────┘
          │
          ▼
┌─────────────────────────────────────────────────────────────┐
│                    BACKEND API (Node.js)                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Express    │──│   Analysis   │──│   MongoDB    │      │
│  │   Routes     │  │   Service    │  │   Database   │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│                                                              │
│  Endpoints:                                                  │
│  • POST /api/analyze       - Analyser un site               │
│  • GET  /api/analyze/stats - Statistiques globales          │
│  • GET  /api/alerts/:id    - Alertes utilisateur            │
└──────────────────────────────────────────────────────────────┘
```

---

## 🚀 Installation

### Prérequis

- **Node.js** 18+ ([Télécharger](https://nodejs.org/))
- **MongoDB Atlas** (gratuit) ([Créer un compte](https://www.mongodb.com/cloud/atlas))
- **Google Chrome** navigateur

---

### 📦 1. Installation du Backend
```bash
# Cloner le dépôt
git clone https://github.com/votre-username/secureshop-guardian.git
cd secureshop-guardian

# Installer les dépendances du backend
cd secure-shop-backend
npm install

# Configurer les variables d'environnement
cp .env.example .env
# Éditer .env avec vos informations MongoDB
```

**Fichier `.env` :**
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/secure-shop
JWT_SECRET=votre_secret_aleatoire_123
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

**Démarrer le serveur :**
```bash
npm run dev
# Le serveur démarre sur http://localhost:5000
```

---

### 🔌 2. Installation de l'Extension Chrome

1. **Ouvrir Chrome** et aller sur `chrome://extensions/`

2. **Activer le mode développeur** (coin supérieur droit)

3. **Cliquer sur "Charger l'extension non empaquetée"**

4. **Sélectionner** le dossier `secure-shop-extension`

5. ✅ **L'extension est installée !**

---

## 📱 Utilisation

### Navigation Automatique

L'extension fonctionne **automatiquement** dès son installation :

1. 🌐 **Visitez n'importe quel site**
2. ⚡ L'extension analyse le site en **< 1 seconde**
3. 🎯 Affiche un badge coloré :
   - **✓ Vert** : Site sûr (score 80-100)
   - **! Orange** : Attention (score 60-79)
   - **✖ Rouge** : Bloqué (score < 60)

### Voir les Détails

Cliquez sur **l'icône de l'extension** pour voir :
- 📊 Score de sécurité détaillé
- 🔍 Raisons du score
- ⚠️ Risques détectés
- ✅ Recommandations

---

## 📊 Algorithme de Scoring

| Critère | Points | Description |
|---------|--------|-------------|
| **HTTPS valide** | 50 pts | Certificat SSL/TLS valide |
| **Réputation** | 30 pts | Pas de menaces détectées |
| **Domaine connu** | 20 pts | Dans la liste de confiance |
| **TOTAL** | 100 pts | Score final |

### Décision de Blocage
```javascript
if (score < 60 || recommendedAction === 'BLOCK') {
  // 🚫 BLOCAGE AUTOMATIQUE
} else if (score >= 60 && score < 80) {
  // ⚠️ AVERTISSEMENT
} else {
  // ✅ AUTORISATION
}
```

---

## 🛠️ Technologies Utilisées

### Backend
- **Node.js** - Runtime JavaScript
- **Express.js** - Framework web
- **MongoDB** - Base de données NoSQL
- **Mongoose** - ODM pour MongoDB
- **Axios** - Client HTTP
- **Helmet** - Sécurité HTTP
- **express-rate-limit** - Protection DDoS

### Extension Chrome
- **Manifest V3** - Dernière version
- **Service Workers** - Background processing
- **Chrome APIs** :
  - `webNavigation` - Détection navigation
  - `declarativeNetRequest` - Blocage sites
  - `notifications` - Alertes utilisateur
  - `storage` - Cache local

---

## 📂 Structure du Projet
```
secureshop-guardian/
│
├── secure-shop-backend/              # Backend API
│   ├── server.js                      # Point d'entrée
│   ├── .env                           # Variables d'environnement
│   ├── package.json
│   └── src/
│       ├── config/
│       │   └── database.js            # Configuration MongoDB
│       ├── controllers/
│       │   ├── analysisController.js  # Logique analyse
│       │   └── alertController.js     # Logique alertes
│       ├── models/
│       │   ├── SiteAnalysis.js        # Schéma analyse
│       │   └── UserAlert.js           # Schéma alerte
│       ├── routes/
│       │   ├── analysisRoutes.js      # Routes analyse
│       │   └── alertRoutes.js         # Routes alertes
│       ├── services/
│       │   └── analysisService.js     # Service d'analyse
│       └── utils/
│           ├── logger.js              # Système de logs
│           └── urlParser.js           # Utilitaires URL
│
└── secure-shop-extension/             # Extension Chrome
    ├── manifest.json                  # Configuration extension
    ├── background/
    │   └── background.js              # Service worker
    ├── content/
    │   └── content.js                 # Script de contenu
    ├── popup/
    │   ├── popup.html                 # Interface popup
    │   ├── popup.css                  # Styles
    │   └── popup.js                   # Logique popup
    └── icons/
        ├── icon16.png
        ├── icon48.png
        └── icon128.png
```

---

## 🔗 API Endpoints

### Analyser un Site
```http
POST /api/analyze
Content-Type: application/json

{
  "url": "https://example.com",
  "userId": "user_123456"
}
```

**Réponse :**
```json
{
  "success": true,
  "data": {
    "url": "https://example.com",
    "domain": "example.com",
    "trustScore": 85,
    "riskLevel": "LOW",
    "recommendedAction": "ALLOW",
    "checks": {
      "https": { "enabled": true, "valid": true },
      "reputation": { "safe": true, "threats": [] }
    },
    "reasons": [
      {
        "type": "positive",
        "message": "Le site utilise HTTPS avec un certificat valide",
        "severity": "info"
      }
    ]
  }
}
```

### Statistiques
```http
GET /api/analyze/stats
```

### Historique
```http
GET /api/analyze/history?limit=50&page=1
```

---

## 🧪 Tests

### Sites de Test Recommandés

**✅ Sites Sûrs (Score 100) :**
- `https://www.google.com`
- `https://www.wikipedia.org`
- `https://www.github.com`

**⚠️ Sites à Risque Modéré (Score 60-79) :**
- `https://httpbin.org`

**🚫 Sites Dangereux (Score < 60) - BLOQUÉS :**
- `http://example.com` (pas de HTTPS)
- `http://neverssl.com` (HTTP intentionnel)

---

## 🤝 Contribution

Les contributions sont les bienvenues ! Voici comment contribuer :

1. **Fork** le projet
2. Créer une **branche** (`git checkout -b feature/AmazingFeature`)
3. **Commit** les changements (`git commit -m 'Add AmazingFeature'`)
4. **Push** vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une **Pull Request**

---

## 🐛 Signaler un Bug

Si vous trouvez un bug, ouvrez une [Issue](https://github.com/votre-username/secureshop-guardian/issues) avec :
- Description du problème
- Étapes pour reproduire
- Comportement attendu vs actuel
- Screenshots si possible

---

## 📜 Licence

Ce projet est sous licence **MIT** - voir le fichier [LICENSE](LICENSE) pour plus de détails.

---

## 👨‍💻 Auteur

**RANIM CHAFFAR**
- Email: rannimchaffar@gmail.com
  **chaima naanaa**
- Email: naanaachaima0@gmail.com

---

## 🙏 Remerciements

- [MongoDB Atlas](https://www.mongodb.com/) pour la base de données gratuite
- [Chrome Extensions Documentation](https://developer.chrome.com/docs/extensions/)
- La communauté open-source

---

## 📸 Screenshots
<img width="1906" height="957" alt="image" src="https://github.com/user-attachments/assets/1dceae22-d483-4a1e-b019-110efaef0f2a" />
<img width="1863" height="811" alt="image" src="https://github.com/user-attachments/assets/c9b497d8-3a76-4038-b985-1333fa006f0c" />
<img width="1916" height="962" alt="image" src="https://github.com/user-attachments/assets/0c635960-5cc2-46f5-a403-a77a1940f0af" />





### Extension en Action
![Extension Badge](https://via.placeholder.com/800x400?text=Extension+Badge)

### Popup d'Analyse
![Popup Analysis](https://via.placeholder.com/800x400?text=Popup+Analysis)

### Page de Blocage
![Block Page](https://via.placeholder.com/800x400?text=Block+Page)

---

## 🔮 Roadmap

- [ ] Intégration Google Safe Browsing API
- [ ] Intégration VirusTotal API
- [ ] Support Firefox et Edge
- [ ] Dashboard web pour statistiques
- [ ] Mode "whitelist" personnalisé
- [ ] Export des rapports PDF
- [ ] Mode entreprise multi-utilisateurs

---

## ⭐ Soutenez le Projet

Si ce projet vous a été utile, donnez-lui une ⭐ sur GitHub !

---

<p align="center">
  Fait avec ❤️ pour un Web plus sûr
</p>
