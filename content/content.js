// Content script - Écoute les ordres du background
console.log('🛡️ SecureShop Guardian - Content script actif');

let currentAnalysis = null;

/**
 * Écouter les messages du background script
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('📨 Message reçu:', message);

  if (message.type === 'ANALYSIS_RESULT') {
    currentAnalysis = message.data;
    
    // Afficher un avertissement visuel SEULEMENT si score < 60 ou BLOCK
    if (message.data.trustScore < 60 || message.data.recommendedAction === 'BLOCK') {
      showBlockPage(message.data);
    } else if (message.data.trustScore >= 60 && message.data.trustScore < 80) {
      showWarningBanner(message.data);
    }
    
    sendResponse({ received: true });
  }

  return true;
});

/**
 * Bloquer la page (SEULEMENT si score < 60 ou recommendedAction === 'BLOCK')
 */
function showBlockPage(analysis) {
  console.log('🚫 Affichage page de blocage');
  
  document.documentElement.innerHTML = `
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>🚫 Accès Bloqué</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }
        .container {
          background: white;
          border-radius: 20px;
          padding: 50px;
          max-width: 600px;
          text-align: center;
          box-shadow: 0 20px 60px rgba(0,0,0,0.3);
        }
        .icon { font-size: 80px; margin-bottom: 20px; }
        h1 { color: #dc3545; font-size: 2.5em; margin-bottom: 20px; }
        p { color: #6c757d; font-size: 1.1em; margin-bottom: 30px; line-height: 1.6; }
        .score {
          background: #f8d7da;
          color: #721c24;
          padding: 15px;
          border-radius: 10px;
          margin-bottom: 30px;
          font-weight: bold;
        }
        .reasons {
          background: #fff3cd;
          padding: 20px;
          border-radius: 10px;
          margin-bottom: 30px;
          text-align: left;
        }
        .reasons li { margin: 10px 0; color: #856404; }
        button {
          background: #dc3545;
          color: white;
          border: none;
          padding: 15px 40px;
          font-size: 1.1em;
          border-radius: 10px;
          cursor: pointer;
          transition: all 0.3s;
        }
        button:hover { background: #c82333; transform: translateY(-2px); }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="icon">🚫</div>
        <h1>Accès Bloqué !</h1>
        <p>Ce site a été identifié comme <strong>non sécurisé</strong> par SecureShop Guardian.</p>
        
        <div class="score">
          Score de confiance : <strong>${analysis.trustScore}/100</strong>
          <br>
          Niveau de risque : <strong>${analysis.riskLevel}</strong>
        </div>

        ${analysis.reasons && analysis.reasons.length > 0 ? `
          <div class="reasons">
            <strong>🔍 Raisons du blocage :</strong>
            <ul>
              ${analysis.reasons.map(r => `<li>${r.message}</li>`).join('')}
            </ul>
          </div>
        ` : ''}

        <button onclick="window.history.back()">⬅️ Retourner en Arrière</button>
      </div>
    </body>
    </html>
  `;
}

/**
 * Afficher une bannière d'avertissement (pour score 60-79)
 */
function showWarningBanner(analysis) {
  // Ne pas afficher si déjà bloqué
  if (document.querySelector('.secureshop-warning')) return;

  const banner = document.createElement('div');
  banner.className = 'secureshop-warning';
  banner.innerHTML = `
    <div style="
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      background: #ff9800;
      color: white;
      padding: 15px;
      text-align: center;
      z-index: 999999;
      box-shadow: 0 2px 10px rgba(0,0,0,0.2);
      font-family: Arial, sans-serif;
    ">
      <strong>⚠️ Attention :</strong> 
      Ce site présente quelques risques de sécurité (Score: ${analysis.trustScore}/100).
      Soyez prudent avec vos informations personnelles.
      <button onclick="this.parentElement.parentElement.remove()" style="
        background: white;
        color: #ff9800;
        border: none;
        padding: 5px 15px;
        margin-left: 10px;
        border-radius: 5px;
        cursor: pointer;
      ">Fermer</button>
    </div>
  `;
  
  document.body.prepend(banner);
}