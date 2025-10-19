document.addEventListener('DOMContentLoaded', async () => {
  try {
    // Récupérer l'onglet actif
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (!tab || !tab.url) {
      showError('Impossible de récupérer l\'URL du site');
      return;
    }

    const url = new URL(tab.url);
    
    // Demander l'analyse au background script
    chrome.runtime.sendMessage(
      { type: 'GET_CURRENT_ANALYSIS' },
      (response) => {
        if (response && response.success) {
          displayResults(response.data, url.hostname);
        } else {
          showError('Erreur lors de la récupération de l\'analyse');
        }
      }
    );

  } catch (error) {
    console.error('Erreur:', error);
    showError('Erreur: ' + error.message);
  }
});

function displayResults(data, domain) {
  document.getElementById('loading').style.display = 'none';
  document.getElementById('result').style.display = 'block';
  
  document.getElementById('domain').textContent = domain;
  
  const score = data.trustScore;
  const scoreBar = document.getElementById('score-bar');
  const securityLevel = document.getElementById('security-level');
  const verdict = document.getElementById('verdict');
  
  // Barre de score
  scoreBar.style.width = score + '%';
  scoreBar.textContent = score + '/100';
  
  // Couleur selon le score
  if (score >= 80) {
    scoreBar.style.background = 'linear-gradient(90deg, #28a745, #20c997)';
    securityLevel.textContent = '✅ Site Sécurisé';
    securityLevel.style.color = '#28a745';
    verdict.className = 'safe';
    verdict.textContent = '✓ Ce site est sûr pour la navigation';
  } else if (score >= 60) {
    scoreBar.style.background = 'linear-gradient(90deg, #ffc107, #ff9800)';
    securityLevel.textContent = '⚠️ Risque Modéré';
    securityLevel.style.color = '#ff9800';
    verdict.className = 'warning';
    verdict.textContent = '⚠ Soyez prudent avec vos informations';
  } else {
    scoreBar.style.background = 'linear-gradient(90deg, #dc3545, #c82333)';
    securityLevel.textContent = '🚫 Site Dangereux';
    securityLevel.style.color = '#dc3545';
    verdict.className = 'danger';
    verdict.textContent = '✖ SITE BLOQUÉ - Ne partagez AUCUNE information';
  }
  
  document.getElementById('score-text').textContent = `Score de Sécurité: ${score}/100`;
  
  // Afficher les raisons
  const risksDiv = document.getElementById('risks');
  if (data.reasons && data.reasons.length > 0) {
    let risksHTML = '<h4>📋 Détails de l\'analyse:</h4><ul>';
    data.reasons.forEach(reason => {
      risksHTML += `<li>${reason.message}</li>`;
    });
    risksHTML += '</ul>';
    risksDiv.innerHTML = risksHTML;
  } else {
    risksDiv.innerHTML = '<p style="color: #28a745; text-align: center;">✅ Aucun problème détecté</p>';
  }
}

function showError(message) {
  document.getElementById('loading').style.display = 'none';
  document.getElementById('error').style.display = 'block';
  document.getElementById('error-message').textContent = message;
}