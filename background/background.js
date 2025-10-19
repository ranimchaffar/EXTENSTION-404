// Configuration de l'API backend
const API_URL = 'http://localhost:5000/api';

// Cache pour éviter les analyses répétées
const analysisCache = new Map();
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 heures

/**
 * Générer un ID utilisateur unique
 */
function getUserId() {
  return new Promise((resolve) => {
    chrome.storage.local.get(['userId'], (result) => {
      if (result.userId) {
        resolve(result.userId);
      } else {
        const userId = 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        chrome.storage.local.set({ userId }, () => resolve(userId));
      }
    });
  });
}

/**
 * Analyser un site via le backend
 */
async function analyzeSite(url, tabId = null) {
  try {
    console.log('🔍 Analyse du site:', url);

    const domain = new URL(url).hostname;
    
    // Vérifier le cache
    const cached = analysisCache.get(domain);
    if (cached && (Date.now() - cached.timestamp < CACHE_DURATION)) {
      console.log('✅ Résultat depuis le cache');
      return cached.data;
    }

    // Obtenir l'ID utilisateur
    const userId = await getUserId();

    // Appeler le backend
    const response = await fetch(`${API_URL}/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url, userId })
    });

    if (!response.ok) {
      throw new Error(`Erreur HTTP: ${response.status}`);
    }

    const result = await response.json();
    const analysis = result.data;
    
    // Mettre en cache
    analysisCache.set(domain, {
      data: analysis,
      timestamp: Date.now()
    });

    console.log('📊 Résultat analyse:', {
      domain,
      score: analysis.trustScore,
      risk: analysis.riskLevel,
      action: analysis.recommendedAction
    });

    return analysis;

  } catch (error) {
    console.error('❌ Erreur analyse:', error);
    return {
      trustScore: 70,
      riskLevel: 'LOW',
      recommendedAction: 'ALLOW',
      reasons: [{
        type: 'negative',
        message: 'Impossible de vérifier la sécurité du site',
        severity: 'warning'
      }]
    };
  }
}

/**
 * Décider de l'action à prendre
 * NOUVELLE LOGIQUE : Bloquer si score < 60 OU si recommendedAction === 'BLOCK'
 */
async function handleNavigation(details) {
  const { url, tabId, frameId } = details;

  // Ignorer les sous-frames et les URLs internes
  if (frameId !== 0 || 
      url.startsWith('chrome://') || 
      url.startsWith('chrome-extension://') ||
      url.startsWith('about:')) {
    return;
  }

  console.log('🌐 Navigation détectée:', url);

  const analysis = await analyzeSite(url, tabId);

  // Sauvegarder l'analyse pour le popup
  chrome.storage.local.set({ [`analysis_${tabId}`]: analysis });

  console.log('🎯 Décision:', {
    domain: new URL(url).hostname,
    score: analysis.trustScore,
    riskLevel: analysis.riskLevel,
    recommendedAction: analysis.recommendedAction
  });

  // ⭐ NOUVELLE RÈGLE : Bloquer si score < 60 OU si recommendedAction === 'BLOCK'
  const shouldBlock = analysis.trustScore < 60 || analysis.recommendedAction === 'BLOCK';

  if (shouldBlock) {
    console.log('🚫 BLOCAGE du site - Score:', analysis.trustScore);
    
    // Bloquer avec declarativeNetRequest
    try {
      await chrome.declarativeNetRequest.updateDynamicRules({
        removeRuleIds: [tabId],
        addRules: [{
          id: tabId,
          priority: 1,
          action: { type: 'block' },
          condition: {
            urlFilter: '|' + url.split('?')[0] + '*',
            resourceTypes: ['main_frame']
          }
        }]
      });
    } catch (e) {
      console.error('Erreur blocage:', e);
    }

    // Notification
    chrome.notifications.create({
      type: 'basic',
      iconUrl: 'icons/icon128.jpg',
      title: '🚫 Site Bloqué !',
      message: `Site dangereux détecté (Score: ${analysis.trustScore}/100)`,
      priority: 2
    });

  } else {
    console.log('✅ AUTORISATION du site - Score:', analysis.trustScore);
    
    // Supprimer toute règle de blocage
    try {
      await chrome.declarativeNetRequest.updateDynamicRules({
        removeRuleIds: [tabId]
      });
    } catch (e) {
      // Ignorer
    }

    // Notification pour sites à risque moyen (60-79)
    if (analysis.trustScore >= 60 && analysis.trustScore < 80) {
      chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icons/icon128.jpg',
        title: '⚠️ Attention',
        message: `Site à risque modéré (Score: ${analysis.trustScore}/100)`,
        priority: 1
      });
    }
  }

  // Envoyer le résultat au content script
  chrome.tabs.sendMessage(tabId, {
    type: 'ANALYSIS_RESULT',
    data: analysis,
    url: url
  }).catch(() => {});

  // Mettre à jour l'icône
  updateIcon(tabId, analysis);
}

/**
 * Mettre à jour l'icône selon le score
 */
function updateIcon(tabId, analysis) {
  let badge, color;

  if (analysis.trustScore < 60) {
    badge = '✖';
    color = '#D32F2F'; // Rouge foncé
  } else if (analysis.trustScore < 80) {
    badge = '!';
    color = '#FF9800'; // Orange
  } else {
    badge = '✓';
    color = '#4CAF50'; // Vert
  }

  chrome.action.setBadgeText({ text: badge, tabId });
  chrome.action.setBadgeBackgroundColor({ color, tabId });
}

/**
 * Écouter les navigations
 */
chrome.webNavigation.onCommitted.addListener(
  (details) => {
    if (details.frameId === 0) {
      handleNavigation(details);
    }
  },
  { url: [{ schemes: ['http', 'https'] }] }
);

/**
 * Écouter les messages (pour le popup)
 */
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'GET_CURRENT_ANALYSIS') {
    chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
      if (tabs[0]) {
        const analysis = await analyzeSite(tabs[0].url, tabs[0].id);
        sendResponse({ success: true, data: analysis });
      } else {
        sendResponse({ success: false, error: 'Aucun onglet actif' });
      }
    });
    return true;
  }
});

console.log('🛡️ SecureShop Guardian v2.0 - Chargé');