// ============================================
// IMPROVED TEXT EXTRACTION - Replace getArticleText() in content.js
// ============================================

// ============================================
// STEP 1: IMPROVED getArticleText() for content.js
// ============================================
// Replace the existing getArticleText() function (lines 1-45) with this
// 
// IMPROVEMENTS:
// ✅ 6 extraction strategies instead of 3
// ✅ Content scoring (finds BEST content, not first match)
// ✅ Unicode support for non-English text (Chinese, Arabic, Hindi)
// ✅ Removes banners, alerts, navigation BEFORE extraction
// ✅ Lower threshold (20 chars instead of 50)
// ✅ Cleans browser warning text from output
// ============================================

function getArticleText() {
  try {
    console.log("📄 [TextGenie] Starting text extraction...");
    
    // ============================================
    // HELPER FUNCTIONS
    // ============================================
    
    // Normalize whitespace
    const normalizeText = (text) => {
      return text
        .replace(/\u00A0/g, " ")          // Non-breaking spaces
        .replace(/[\t\r]+/g, " ")         // Tabs and carriage returns
        .replace(/\n{3,}/g, "\n\n")       // Multiple newlines → double
        .replace(/ {2,}/g, " ")           // Multiple spaces → single
        .trim();
    };

    // IMPROVED: More lenient text validation with Unicode support
    const isValidText = (text) => {
      if (!text || text.length < 10) return false;
      
      // Count actual content characters (letters from ANY language + numbers)
      // This works for Chinese, Arabic, Hindi, etc.
      let contentCharCount = 0;
      for (const char of text) {
        // Check if character is a letter or number (any language)
        if (/[\p{L}\p{N}]/u.test(char)) {
          contentCharCount++;
        }
      }
      return contentCharCount > 20;  // Lowered from 50
    };

    // Score content quality (higher = better article content)
    const scoreContent = (element) => {
      if (!element) return 0;
      
      const text = element.innerText || "";
      let score = text.length;
      
      const classList = element.className?.toLowerCase() || "";
      const id = element.id?.toLowerCase() || "";
      
      // BOOST for content-indicating classes/IDs
      const contentIndicators = [
        'article', 'content', 'post', 'entry', 'story', 'body',
        'main', 'text', 'blog', 'news', 'description', 'primary'
      ];
      
      // PENALIZE for non-content indicators
      const negativeIndicators = [
        'sidebar', 'nav', 'menu', 'footer', 'header', 'comment',
        'ad', 'banner', 'promo', 'social', 'share', 'related',
        'widget', 'popup', 'modal', 'alert', 'warning', 'cookie'
      ];
      
      contentIndicators.forEach(indicator => {
        if (classList.includes(indicator) || id.includes(indicator)) {
          score *= 1.5;
        }
      });
      
      negativeIndicators.forEach(indicator => {
        if (classList.includes(indicator) || id.includes(indicator)) {
          score *= 0.3;
        }
      });
      
      // BOOST for paragraph density (real articles have many <p> tags)
      const paragraphs = element.querySelectorAll('p');
      if (paragraphs.length > 3) score *= 1.2;
      if (paragraphs.length > 10) score *= 1.3;
      
      return score;
    };

    // Clean extracted text - remove noise patterns
    const cleanText = (text) => {
      if (!text) return "";
      
      let cleaned = text;
      
      // Remove browser warning patterns from START of text
      const startPatterns = [
        /^this browser is no longer supported[^.]*\.\s*/i,
        /^upgrade to (microsoft edge|chrome|firefox)[^.]*\.\s*/i,
        /^your browser is (out of date|not supported|outdated)[^.]*\.\s*/i,
        /^please (upgrade|update) your browser[^.]*\.\s*/i,
        /^we recommend using[^.]*\.\s*/i,
        /^skip to (main )?content\.?\s*/i,
        /^we use cookies[^.]*\.\s*/i,
        /^this site uses cookies[^.]*\.\s*/i,
      ];
      
      for (const pattern of startPatterns) {
        cleaned = cleaned.replace(pattern, "");
      }
      
      // Remove these patterns ANYWHERE they appear
      const anywherePatterns = [
        /this browser is no longer supported[^.]*\.\s*/gi,
        /upgrade to microsoft edge[^.]*\.\s*/gi,
        /free to join\. request to attend\.\s*/gi,
        /take your business[^.]*\.\s*/gi,
      ];
      
      for (const pattern of anywherePatterns) {
        cleaned = cleaned.replace(pattern, "");
      }
      
      return cleaned.replace(/\n{3,}/g, "\n\n").replace(/[ \t]+/g, " ").trim();
    };

    // ============================================
    // STEP A: Clone and clean document
    // ============================================
    const docClone = document.cloneNode(true);
    
    // Remove noise elements FIRST (before any extraction)
    const noiseSelectors = [
      // Scripts and styles
      'script', 'style', 'noscript', 'iframe', 'svg', 'canvas',
      
      // Navigation and structure
      'nav', 'footer', 'header', 'aside',
      '[role="navigation"]', '[role="banner"]', '[role="contentinfo"]',
      
      // Alerts and warnings (THE MAIN CULPRIT!)
      '[role="alert"]',
      '.alert', '.warning', '.notice', '.banner', '.notification',
      '.message-bar', '.announcement', '.cookie-banner', '.consent-banner',
      
      // Browser upgrade warnings
      '[class*="browser-"]', '[class*="upgrade"]', '[class*="unsupported"]',
      '[id*="browser"]', '[id*="upgrade"]',
      
      // Common noise elements
      '.sidebar', '.nav', '.menu', '.comments', '.advertisement',
      '.ad', '.ads', '.social-share', '.related-posts',
      '#sidebar', '#nav', '#comments',
      
      // Site-specific (Microsoft Learn)
      '.uhf-container', '#headerAreaHolder', '.feedback-section'
    ];
    
    noiseSelectors.forEach(selector => {
      try {
        docClone.querySelectorAll(selector).forEach(el => el.remove());
      } catch (e) { /* Invalid selector, skip */ }
    });

    // ============================================
    // STEP B: Try extraction strategies in priority order
    // ============================================
    
    let bestContent = null;
    let bestScore = 0;

    // STRATEGY 1: Semantic article containers (most reliable)
    console.log("🔍 Trying Strategy 1: Semantic selectors...");
    const articleSelectors = [
      'article',
      '[role="article"]',
      '[role="main"]',
      'main',
      '.post-content', '.article-content', '.article-body',
      '.entry-content', '.post-body', '.story-body',
      '.content-body', '#article-body',
      '.markdown-body',       // GitHub
      '.notion-page-content', // Notion
      '.primary-holder',      // Microsoft Learn
      '#main-content',
      '.doc-content',         // Documentation sites
      '.prose'                // Tailwind prose
    ];
    
    for (const selector of articleSelectors) {
      try {
        const elements = docClone.querySelectorAll(selector);
        elements.forEach(el => {
          const score = scoreContent(el);
          if (score > bestScore) {
            const text = normalizeText(el.innerText);
            if (isValidText(text) && text.length > 200) {
              bestScore = score;
              bestContent = text;
            }
          }
        });
      } catch (e) { /* Invalid selector */ }
    }
    
    if (bestContent && bestContent.length > 500) {
      console.log(`✅ Strategy 1 SUCCESS: ${bestContent.length} chars`);
      return cleanText(bestContent);
    }

    // STRATEGY 2: Find div with most paragraph content
    console.log("🔍 Trying Strategy 2: Div with paragraphs...");
    const contentDivs = docClone.querySelectorAll('div, section');
    
    for (const div of contentDivs) {
      const paragraphs = div.querySelectorAll('p');
      if (paragraphs.length >= 3) {
        const score = scoreContent(div);
        if (score > bestScore) {
          const text = normalizeText(div.innerText);
          if (isValidText(text) && text.length > 300) {
            bestScore = score;
            bestContent = text;
          }
        }
      }
    }
    
    if (bestContent && bestContent.length > 500) {
      console.log(`✅ Strategy 2 SUCCESS: ${bestContent.length} chars`);
      return cleanText(bestContent);
    }

    // STRATEGY 3: Collect all paragraphs
    console.log("🔍 Trying Strategy 3: All paragraphs...");
    const allParagraphs = Array.from(docClone.querySelectorAll('p'))
      .map(p => normalizeText(p.textContent || ""))
      .filter(text => text.length > 15);
    
    if (allParagraphs.length > 0) {
      const combined = allParagraphs.join("\n\n");
      if (combined.length > 200) {
        console.log(`✅ Strategy 3 SUCCESS: ${combined.length} chars from ${allParagraphs.length} paragraphs`);
        return cleanText(combined);
      }
    }

    // STRATEGY 4: List items (for pages using <li> instead of <p>)
    console.log("🔍 Trying Strategy 4: List items...");
    const listItems = Array.from(docClone.querySelectorAll('li'))
      .map(li => normalizeText(li.textContent || ""))
      .filter(text => text.length > 20 && text.length < 500);
    
    if (listItems.length > 5) {
      const combined = listItems.join("\n");
      if (combined.length > 200) {
        console.log(`✅ Strategy 4 SUCCESS: ${combined.length} chars from list items`);
        return cleanText(combined);
      }
    }

    // STRATEGY 5: Headings with their following content
    console.log("🔍 Trying Strategy 5: Headings + content...");
    const headings = docClone.querySelectorAll('h1, h2, h3');
    let headingContent = [];
    
    headings.forEach(h => {
      const headingText = normalizeText(h.textContent);
      if (headingText.length > 5 && headingText.length < 200) {
        headingContent.push(`## ${headingText}`);
        
        let sibling = h.nextElementSibling;
        while (sibling && !['H1', 'H2', 'H3', 'H4'].includes(sibling.tagName)) {
          const text = normalizeText(sibling.textContent || "");
          if (text.length > 20) {
            headingContent.push(text);
          }
          sibling = sibling.nextElementSibling;
        }
      }
    });
    
    if (headingContent.length > 3) {
      const combined = headingContent.join("\n\n");
      if (combined.length > 200) {
        console.log(`✅ Strategy 5 SUCCESS: ${combined.length} chars`);
        return cleanText(combined);
      }
    }

    // STRATEGY 6: Last resort - cleaned body text
    console.log("🔍 Trying Strategy 6: Body fallback...");
    const bodyText = normalizeText(docClone.body?.innerText || "");
    if (bodyText.length > 100) {
      console.log(`✅ Strategy 6 SUCCESS: ${bodyText.length} chars (fallback)`);
      return cleanText(bodyText);
    }

    console.warn("❌ All extraction strategies failed");
    return "";
    
  } catch (e) {
    console.error("❌ Text extraction error:", e);
    return "";
  }
}

// ============================================
// OPTIONAL: Wait for dynamic content
// ============================================
// Use this version if you want to wait for SPAs to load

async function getArticleTextAsync(maxWaitMs = 2000) {
  // First try immediately
  let text = getArticleText();
  
  if (text && text.length > 500) {
    return text;
  }
  
  // Wait for potential dynamic content
  console.log("⏳ Waiting for dynamic content...");
  
  return new Promise((resolve) => {
    let attempts = 0;
    const maxAttempts = maxWaitMs / 200;
    
    const interval = setInterval(() => {
      attempts++;
      text = getArticleText();
      
      if ((text && text.length > 500) || attempts >= maxAttempts) {
        clearInterval(interval);
        console.log(`📄 Final extraction after ${attempts} attempts: ${text?.length || 0} chars`);
        resolve(text);
      }
    }, 200);
  });
}


// ============================================
// COMPACT FLOATING ICON - BOTTOM RIGHT CORNER
// ============================================

let floatingWidget = null;
let selectedText = "";
let selectionTimeout = null;
let isExpanded = false;
let currentSpeech = null;
let cachedVoices = [];
let hoverTimeout = null;

// Preload voices
function preloadVoices() {
  cachedVoices = window.speechSynthesis.getVoices();
}

// Create the compact floating widget
function createFloatingWidget() {
  if (floatingWidget) return floatingWidget;

  const widget = document.createElement("div");
  widget.id = "textgenie-floating-widget";
  widget.innerHTML = `
    <div class="tg-compact-menu" id="tg-menu">
      <div class="tg-menu-row">
        <button class="tg-mini-btn" data-action="summarize" title="Summarize">✏️</button>
        <button class="tg-mini-btn" data-action="translate" title="Translate">🗣</button>
        <button class="tg-mini-btn" data-action="explain" title="Explain">🧠</button>
        <button class="tg-mini-btn" data-action="improve" title="Improve">🔥</button>
        <button class="tg-mini-btn" data-action="speak" title="Speak">🔊</button>
        <button class="tg-mini-btn" data-action="save" title="Save">📌</button>
      </div>
      <div class="tg-loading-bar" id="tg-loading" style="display: none;">
        <div class="tg-progress"></div>
      </div>
    </div>
    <div class="tg-main-icon" id="tg-main-trigger">
      <svg class="tg-logo" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- Document/Page -->
        <rect x="8" y="6" width="20" height="26" rx="3" fill="white"/>
        <rect x="10" y="8" width="16" height="22" rx="2" fill="#f0fdf4"/>
        <!-- Text Lines -->
        <line x1="12" y1="12" x2="24" y2="12" stroke="#10b981" stroke-width="2" stroke-linecap="round"/>
        <line x1="12" y1="16" x2="22" y2="16" stroke="#10b981" stroke-width="2" stroke-linecap="round" opacity="0.7"/>
        <line x1="12" y1="20" x2="20" y2="20" stroke="#10b981" stroke-width="2" stroke-linecap="round" opacity="0.5"/>
        <!-- Magic Wand / Pencil -->
        <rect x="24" y="18" width="12" height="4" rx="1" fill="#fbbf24" transform="rotate(45 24 18)"/>
        <polygon points="22,26 24,28 20,32" fill="#fbbf24"/>
        <rect x="28" y="14" width="4" height="4" rx="1" fill="#f472b6" transform="rotate(45 28 14)"/>
        <!-- Sparkles -->
        <circle cx="32" cy="8" r="2" fill="#fbbf24"/>
        <circle cx="36" cy="14" r="1.5" fill="#fbbf24" opacity="0.8"/>
        <circle cx="34" cy="20" r="1" fill="#fbbf24" opacity="0.6"/>
        <path d="M30 6L31 8L33 7L31 9L32 11L30 9L28 10L30 8L29 6L30 6Z" fill="white"/>
      </svg>
    </div>
  `;

  injectWidgetStyles();
  document.body.appendChild(widget);
  setupWidgetListeners(widget);

  floatingWidget = widget;
  return widget;
}

// Setup event listeners - HOVER to open
function setupWidgetListeners(widget) {
  const mainTrigger = widget.querySelector("#tg-main-trigger");
  const menu = widget.querySelector("#tg-menu");

  // HOVER on main icon - open menu
  mainTrigger.addEventListener("mouseenter", () => {
    if (hoverTimeout) clearTimeout(hoverTimeout);
    expandMenu();
  });

  // HOVER on menu - keep it open
  menu.addEventListener("mouseenter", () => {
    if (hoverTimeout) clearTimeout(hoverTimeout);
  });

  // LEAVE widget - close menu after delay
  widget.addEventListener("mouseleave", () => {
    hoverTimeout = setTimeout(() => {
      collapseMenu();
    }, 300);
  });

  // Click on main icon - toggle (backup for mobile)
  mainTrigger.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleMenu();
  });

  // Action buttons
  widget.querySelectorAll(".tg-mini-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const action = btn.dataset.action;
      handleAction(action);
    });
  });

  // Close when clicking outside
  document.addEventListener("click", (e) => {
    if (isExpanded && !widget.contains(e.target)) {
      collapseMenu();
        }
      });
    }

function toggleMenu() {
  if (isExpanded) {
    collapseMenu();
  } else {
    expandMenu();
  }
}

function expandMenu() {
  if (!floatingWidget) return;
  isExpanded = true;
  floatingWidget.classList.add("tg-expanded");
}

function collapseMenu() {
  if (!floatingWidget) return;
  isExpanded = false;
  floatingWidget.classList.remove("tg-expanded");
}

function showLoading(show = true) {
  const loadingEl = document.getElementById("tg-loading");
  if (loadingEl) {
    loadingEl.style.display = show ? "block" : "none";
  }
}

// Inject CSS styles
function injectWidgetStyles() {
  if (document.getElementById("textgenie-widget-styles")) return;

  const style = document.createElement("style");
  style.id = "textgenie-widget-styles";
  style.textContent = `
    /* Fixed Floating Widget - Bottom Right */
    #textgenie-floating-widget {
      position: fixed !important;
      bottom: 16px !important;
      right: 16px !important;
      z-index: 2147483647 !important;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif !important;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 6px;
    }

    /* Compact Menu - Horizontal Row */
    .tg-compact-menu {
      background: rgba(255, 255, 255, 0.98);
      backdrop-filter: blur(10px);
      border-radius: 24px;
      padding: 5px 8px;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12), 0 0 0 1px rgba(16,185,129,0.1);
      opacity: 0;
      transform: translateX(20px) scale(0.95);
      pointer-events: none;
      transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    #textgenie-floating-widget.tg-expanded .tg-compact-menu {
      opacity: 1;
      transform: translateX(0) scale(1);
      pointer-events: auto;
    }

    .tg-menu-row {
      display: flex;
      gap: 3px;
    }

    /* Mini Action Buttons */
    .tg-mini-btn {
      width: 34px;
      height: 34px;
      border: none;
      border-radius: 50%;
      background: linear-gradient(135deg, #f9fafb, #f3f4f6);
      cursor: pointer;
      font-size: 15px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
      position: relative;
      box-shadow: 0 2px 4px rgba(0,0,0,0.05);
    }
    
    .tg-mini-btn:hover {
      background: linear-gradient(135deg, #10b981, #059669);
      transform: scale(1.12);
      box-shadow: 0 4px 12px rgba(16,185,129,0.3);
    }

    .tg-mini-btn:hover::after {
      content: attr(title);
      position: absolute;
      top: -32px;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(0,0,0,0.9);
      color: white;
      padding: 5px 10px;
      border-radius: 6px;
      font-size: 11px;
      white-space: nowrap;
      font-family: system-ui, sans-serif;
      font-weight: 500;
      pointer-events: none;
      box-shadow: 0 4px 12px rgba(0,0,0,0.2);
    }

    .tg-mini-btn:active {
      transform: scale(0.98);
    }
    
    .tg-mini-btn.speaking {
      background: linear-gradient(135deg, #10b981, #059669);
      animation: tg-pulse 1.5s ease-in-out infinite;
    }

    @keyframes tg-pulse {
      0%, 100% { transform: scale(1); box-shadow: 0 4px 12px rgba(16,185,129,0.3); }
      50% { transform: scale(1.08); box-shadow: 0 6px 16px rgba(16,185,129,0.5); }
    }

    /* Main Icon Button */
    .tg-main-icon {
      width: 46px;
      height: 46px;
      border-radius: 50%;
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      box-shadow: 0 4px 20px rgba(16, 185, 129, 0.35), 0 2px 8px rgba(0,0,0,0.1);
      transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
      border: 2.5px solid white;
      position: relative;
    }

    .tg-main-icon:hover {
      transform: scale(1.1);
      box-shadow: 0 6px 28px rgba(16, 185, 129, 0.45), 0 4px 12px rgba(0,0,0,0.15);
    }

    .tg-main-icon:active {
      transform: scale(0.96);
    }

    .tg-logo {
      width: 28px;
      height: 28px;
      transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      filter: drop-shadow(0 2px 4px rgba(0,0,0,0.15));
    }

    #textgenie-floating-widget.tg-expanded .tg-logo {
      transform: rotate(-12deg) scale(1.05);
    }

    .tg-main-icon:hover .tg-logo {
      transform: scale(1.08);
    }

    /* Selection indicator - Animated Dot */
    #textgenie-floating-widget.has-selection .tg-main-icon::after {
      content: '';
      position: absolute;
      top: -1px;
      right: -1px;
      width: 12px;
      height: 12px;
      background: #10b981;
      border-radius: 50%;
      border: 2px solid white;
      animation: tg-dot-pulse 2s ease-in-out infinite;
    }

    @keyframes tg-dot-pulse {
      0%, 100% { transform: scale(1); opacity: 1; }
      50% { transform: scale(1.2); opacity: 0.8; }
    }

    /* Loading Bar */
    .tg-loading-bar {
      height: 2.5px;
      background: rgba(16,185,129,0.1);
      border-radius: 2px;
      overflow: hidden;
      width: 100%;
    }

    .tg-progress {
      height: 100%;
      width: 40%;
      background: linear-gradient(90deg, #10b981, #059669, #10b981);
      border-radius: 2px;
      animation: tg-loading 1.2s ease-in-out infinite;
    }

    @keyframes tg-loading {
      0% { transform: translateX(-100%); }
      100% { transform: translateX(350%); }
    }

    /* Toast */
    .tg-toast {
      position: fixed !important;
      bottom: 70px !important;
      right: 16px !important;
      background: rgba(16,185,129,0.95) !important;
      backdrop-filter: blur(10px) !important;
      color: white !important;
      padding: 10px 16px !important;
      border-radius: 12px !important;
      box-shadow: 0 8px 24px rgba(16,185,129,0.3), 0 2px 8px rgba(0,0,0,0.1) !important;
      z-index: 2147483647 !important;
      font-family: system-ui, sans-serif !important;
      font-size: 12.5px !important;
      font-weight: 600 !important;
      animation: tg-slide-in 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
      border: 1px solid rgba(255,255,255,0.2) !important;
    }

    .tg-toast.error { 
      background: rgba(239,68,68,0.95) !important; 
      box-shadow: 0 8px 24px rgba(239,68,68,0.3), 0 2px 8px rgba(0,0,0,0.1) !important;
    }
    .tg-toast.info { 
      background: rgba(16,185,129,0.95) !important; 
    }

    @keyframes tg-slide-in {
      from { transform: translateX(120%) scale(0.9); opacity: 0; }
      to { transform: translateX(0) scale(1); opacity: 1; }
    }

    @keyframes tg-slide-out {
      from { transform: translateX(0) scale(1); opacity: 1; }
      to { transform: translateX(120%) scale(0.9); opacity: 0; }
    }

    /* Result Popup */
    .tg-result-popup {
      position: fixed !important;
      bottom: 70px !important;
      right: 16px !important;
      width: 340px !important;
      max-height: 440px !important;
      background: rgba(255,255,255,0.98) !important;
      backdrop-filter: blur(20px) !important;
      border-radius: 16px !important;
      box-shadow: 0 12px 48px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(16,185,129,0.1) !important;
      z-index: 2147483646 !important;
      font-family: system-ui, sans-serif !important;
      overflow: hidden !important;
      animation: tg-popup-in 0.35s cubic-bezier(0.4, 0, 0.2, 1) !important;
    }

    @keyframes tg-popup-in {
      from { transform: translateY(24px) scale(0.94); opacity: 0; }
      to { transform: translateY(0) scale(1); opacity: 1; }
    }

    .tg-result-header {
      padding: 12px 14px;
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      color: white;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .tg-result-title {
      font-size: 13.5px;
      font-weight: 700;
      display: flex;
      align-items: center;
      gap: 7px;
      letter-spacing: 0.01em;
    }

    .tg-result-close {
      background: rgba(255,255,255,0.15);
      border: none;
      color: white;
      width: 26px;
      height: 26px;
      border-radius: 7px;
      cursor: pointer;
      font-size: 18px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
      font-weight: 300;
    }

    .tg-result-close:hover {
      background: rgba(255,255,255,0.3);
      transform: scale(1.05);
    }

    .tg-result-body {
      padding: 14px;
      max-height: 300px;
      overflow-y: auto;
      font-size: 13.5px;
      line-height: 1.65;
      color: #1f2937;
      white-space: pre-wrap;
    }

    .tg-result-body::-webkit-scrollbar {
      width: 6px;
    }

    .tg-result-body::-webkit-scrollbar-track {
      background: #f3f4f6;
      border-radius: 10px;
    }

    .tg-result-body::-webkit-scrollbar-thumb {
      background: #10b981;
      border-radius: 10px;
    }

    .tg-result-actions {
      padding: 10px;
      background: #f9fafb;
      display: flex;
      gap: 6px;
    }

    .tg-result-btn {
      flex: 1;
      padding: 9px 8px;
      border: none;
      border-radius: 10px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
      box-shadow: 0 2px 4px rgba(0,0,0,0.05);
    }

    .tg-result-btn.save {
      background: linear-gradient(135deg, #8b5cf6, #7c3aed);
      color: white;
    }

    .tg-result-btn.save:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(139,92,246,0.4);
    }

    .tg-result-btn.copy {
      background: linear-gradient(135deg, #10b981, #059669);
      color: white;
    }

    .tg-result-btn.copy:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(16,185,129,0.4);
    }

    .tg-result-btn.speak {
      background: linear-gradient(135deg, #10b981, #059669);
      color: white;
    }

    .tg-result-btn.speak:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(16,185,129,0.4);
    }

    .tg-result-btn.dismiss {
      background: #f3f4f6;
      color: #6b7280;
    }

    .tg-result-btn.dismiss:hover {
      background: #e5e7eb;
      transform: translateY(-1px);
    }

    .tg-result-btn:active {
      transform: translateY(0) !important;
    }

    /* Language Selector */
    .tg-lang-popup {
      position: fixed !important;
      bottom: 70px !important;
      right: 16px !important;
      width: 300px !important;
      background: rgba(255,255,255,0.98) !important;
      backdrop-filter: blur(20px) !important;
      border-radius: 16px !important;
      box-shadow: 0 12px 48px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(16,185,129,0.1) !important;
      z-index: 2147483646 !important;
      font-family: system-ui, sans-serif !important;
      overflow: hidden !important;
      animation: tg-popup-in 0.35s cubic-bezier(0.4, 0, 0.2, 1) !important;
    }

    .tg-lang-header {
      padding: 12px 14px;
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      color: white;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .tg-lang-title {
      font-size: 13.5px;
      font-weight: 700;
      display: flex;
      align-items: center;
      gap: 7px;
      letter-spacing: 0.01em;
    }

    .tg-lang-hint {
      padding: 8px 14px;
      background: rgba(16,185,129,0.08);
      color: #059669;
      font-size: 11px;
      font-weight: 600;
      text-align: center;
      border-bottom: 1px solid rgba(16,185,129,0.15);
    }

    .tg-lang-grid {
      padding: 10px;
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 6px;
      background: #f9fafb;
      max-height: 360px;
      overflow-y: auto;
    }

    .tg-lang-grid::-webkit-scrollbar {
      width: 5px;
    }

    .tg-lang-grid::-webkit-scrollbar-thumb {
      background: #10b981;
      border-radius: 10px;
    }

    .tg-lang-btn {
      padding: 10px 6px;
      border: 1.5px solid #e5e7eb;
      border-radius: 10px;
      background: white;
      cursor: pointer;
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
      text-align: center;
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 3px;
      align-items: center;
    }

    .tg-lang-name {
      font-size: 12.5px;
      font-weight: 600;
      color: #374151;
    }

    .tg-lang-quality {
      font-size: 9px;
      font-weight: 700;
      color: #10b981;
      background: rgba(16,185,129,0.1);
      padding: 2px 6px;
      border-radius: 6px;
      white-space: nowrap;
    }

    .tg-lang-btn:hover {
      background: linear-gradient(135deg, #10b981, #059669);
      border-color: #10b981;
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(16,185,129,0.3);
    }

    .tg-lang-btn:hover .tg-lang-name {
      color: white;
    }

    .tg-lang-btn:hover .tg-lang-quality {
      color: white;
      background: rgba(255,255,255,0.25);
    }

    .tg-lang-btn:active {
      transform: translateY(0);
    }

    .tg-lang-btn::after {
      content: '🎧';
      position: absolute;
      top: 4px;
      right: 4px;
      font-size: 10px;
      opacity: 0;
      transition: opacity 0.2s;
    }

    .tg-lang-btn:hover::after {
      opacity: 0.6;
    }
  `;

  document.head.appendChild(style);
}

// Handle action button clicks
async function handleAction(action) {
  if (!selectedText || selectedText.length < 3) {
    showToast("Select some text first!", "error");
    return;
  }

  console.log("🎬 Action:", action);

  // Text to Speech - show language selector
  if (action === "speak") {
    // Try to detect language of the selected text, speak it in that language by default,
    // and still present the language selector so user can choose a target language.
    try {
      const detectResult = await performAIAction("detectLanguage", selectedText);
      // Expecting format: "<bcp47>|||<LanguageName>" (e.g. "en-US|||English")
      let detectedCode = null;
      let detectedName = null;
      if (detectResult && typeof detectResult === 'string') {
        const parts = detectResult.split('|||');
        detectedCode = parts[0] ? parts[0].trim() : null;
        detectedName = parts[1] ? parts[1].trim() : null;
      }

      if (detectedCode) {
        showToast(`🔊 Speaking in ${detectedName || detectedCode} (detected)` , "info");
        speakTextFast(selectedText, detectedCode);
      }

      showLanguageSelector("speak", detectedCode, detectedName);
    } catch (err) {
      console.warn('Language detection failed, showing selector:', err);
      showLanguageSelector("speak");
    }

    return;
  }

  // Translate - show language selector
  if (action === "translate") {
    showLanguageSelector("translate");
    return;
  }

  // Save action
  if (action === "save") {
    try {
      const result = await saveToNotes(selectedText);
      showToast(result, "success");
    } catch (error) {
      showToast("Failed: " + error.message, "error");
    }
    return;
  }

  // AI actions
  showLoading(true);
  collapseMenu();
  
  try {
    const result = await performAIAction(action, selectedText);
    showLoading(false);
    showResultPopup(action, result);
  } catch (error) {
    showLoading(false);
    showToast("Error: " + error.message, "error");
  }
}

// Show language selector for TTS or Translate
async function showLanguageSelector(mode = "speak", detectedCode = null, detectedName = null) {
  // IMPORTANT: Save the text NOW before it gets cleared
  const savedText = selectedText;

  if (!savedText || savedText.length < 1) {
    showToast("No text selected!", "error");
    return;
  }

  console.log("🌐 Selector mode:", mode, "Text:", savedText.substring(0, 50) + "...");

  removeAllPopups();
  collapseMenu();

  // Use centralized language configuration
  const languages = typeof SUPPORTED_LANGUAGES !== 'undefined' ? SUPPORTED_LANGUAGES : [
    { code: "en-US", name: "🇺🇸 English", langName: "English", preview: "Hello, this is a preview of the voice." },
    { code: "es-ES", name: "🇪🇸 Spanish", langName: "Spanish", preview: "Hola, esta es una vista previa de la voz." },
    { code: "fr-FR", name: "🇫🇷 French", langName: "French", preview: "Bonjour, ceci est un aperçu de la voix." },
    { code: "de-DE", name: "🇩🇪 German", langName: "German", preview: "Hallo, das ist eine Vorschau der Stimme." },
    { code: "it-IT", name: "🇮🇹 Italian", langName: "Italian", preview: "Ciao, questa è un'anteprima della voce." },
    { code: "pt-BR", name: "🇧🇷 Portuguese", langName: "Portuguese", preview: "Olá, esta é uma prévia da voz." },
    { code: "ru-RU", name: "🇷🇺 Russian", langName: "Russian", preview: "Привет, это предварительный просмотр голоса." },
    { code: "ja-JP", name: "🇯🇵 Japanese", langName: "Japanese", preview: "こんにちは、これは音声のプレビューです。" },
    { code: "ko-KR", name: "🇰🇷 Korean", langName: "Korean", preview: "안녕하세요, 이것은 음성 미리보기입니다." },
    { code: "zh-CN", name: "🇨🇳 Chinese", langName: "Chinese", preview: "你好，这是语音预览。" },
    { code: "hi-IN", name: "🇮🇳 Hindi", langName: "Hindi", preview: "नमस्ते, यह आवाज़ का पूर्वावलोकन है।" },
    { code: "ar-SA", name: "🇸🇦 Arabic", langName: "Arabic", preview: "مرحبا، هذه معاينة للصوت." }
  ];

  const title = mode === "speak" ? "Translate & Speak" : "Translate To";
  const icon = mode === "speak" ? "🔊" : "🗣";

  // Ensure voices are loaded before checking availability
  const availableVoices = await (window.WritoAIUtils?.ensureVoicesLoaded?.() ||
    new Promise(resolve => {
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        resolve(voices);
      } else {
        window.speechSynthesis.onvoiceschanged = () => {
          resolve(window.speechSynthesis.getVoices());
        };
        setTimeout(() => resolve(window.speechSynthesis.getVoices()), 500);
      }
    }));
  
  // Check voice availability for each language
  const checkVoiceAvailable = (langCode) => {
    if (availableVoices.length === 0) return false;
    const langPrefix = langCode.split('-')[0].toLowerCase();
    return availableVoices.some(v => v.lang.toLowerCase().startsWith(langPrefix));
  };

  const getVoiceQuality = (langCode) => {
    if (availableVoices.length === 0) return "";
    const voice = selectBestVoice(availableVoices, langCode);
    if (!voice) return "";

    const name = voice.name.toLowerCase();
    if (name.includes('neural') || name.includes('wavenet')) return "✨ Premium";
    if (name.includes('natural') || name.includes('enhanced')) return "⭐ Natural";
    if (name.includes('google') || name.includes('microsoft')) return "🎯 HD";
    return "";
  };

  // Filter or mark languages based on voice availability
  const languagesWithAvailability = languages.map(lang => ({
    ...lang,
    available: checkVoiceAvailable(lang.code)
  }));

  const availableCount = languagesWithAvailability.filter(l => l.available).length;

  if (mode === "speak" && availableCount === 0) {
    showToast("⚠️ No voices available on this device", "error");
    return;
  }

  const popup = document.createElement("div");
  popup.className = "tg-lang-popup";
  popup.id = "tg-lang-popup";
  popup.innerHTML = `
    <div class="tg-lang-header">
      <div class="tg-lang-title">
        <span>${icon}</span>
        <span>${title}</span>
      </div>
      <button class="tg-result-close" id="tg-close-lang">×</button>
    </div>
    <div class="tg-lang-hint">🎙️ Human-like voices ${mode === "speak" ? `• ${availableCount}/${languages.length} available` : ''} • Right-click to preview</div>
    ${detectedCode ? `
      <div style="padding:10px 14px; display:flex; gap:8px; align-items:center; justify-content:space-between; background:#fff;">
        <div style="font-size:13px; font-weight:600; color:#111">Detected: <span style="font-weight:800">${detectedName || detectedCode}</span></div>
        <div style="display:flex; gap:8px">
          <button id="tg-speak-detected" class="tg-result-btn speak" style="padding:8px 10px; border-radius:10px;">🔊 Speak original</button>
        </div>
      </div>
    ` : ''}
    <div class="tg-lang-grid">
      ${languagesWithAvailability.map(lang => {
        const quality = getVoiceQuality(lang.code);
        const isDetected = detectedCode && detectedCode.toLowerCase() === lang.code.toLowerCase();
        const isDisabled = mode === "speak" && !lang.available;
        return `
          <button class="tg-lang-btn ${isDetected ? 'detected' : ''} ${isDisabled ? 'disabled' : ''}"
                  data-lang="${lang.code}"
                  data-langname="${lang.langName}"
                  data-preview="${lang.preview || ''}"
                  title="${isDisabled ? 'Voice not available' : (quality || 'Standard Voice')}"
                  style="${isDetected ? 'border-color: #10b981; box-shadow: 0 6px 16px rgba(16,185,129,0.12);' : ''} ${isDisabled ? 'opacity: 0.5; cursor: not-allowed;' : ''}"
                  ${isDisabled ? 'disabled' : ''}>
            <div class="tg-lang-name">${lang.name}</div>
            ${quality && !isDisabled ? `<div class="tg-lang-quality">${quality}</div>` : ''}
            ${isDisabled ? '<div class="tg-lang-quality" style="color: #999;">Unavailable</div>' : ''}
          </button>
        `;
      }).join('')}
    </div>
  `;

  document.body.appendChild(popup);

  // Prevent clicks on popup from clearing selection
  popup.addEventListener("mousedown", (e) => e.stopPropagation());

  // Close button
  document.getElementById("tg-close-lang").onclick = () => popup.remove();

  // Speak detected original text button (if present)
  const speakDetectedBtn = document.getElementById('tg-speak-detected');
  if (speakDetectedBtn) {
    speakDetectedBtn.onclick = () => {
      popup.remove();
      console.log("original detected language:", detectedCode);
      if (detectedCode) {
        speakTextFast(savedText, detectedCode);
      } else {
        speakTextFast(savedText, 'en-US');
      }
    };
  }

  // Language buttons with preview on right-click
  popup.querySelectorAll(".tg-lang-btn").forEach(btn => {
    // Left-click: Select language
    btn.onclick = async () => {
      const langCode = btn.dataset.lang;
      const langName = btn.dataset.langname;
      popup.remove();
      
      if (mode === "speak") {
        // Translate and speak
        await translateAndSpeak(savedText, langCode, langName);
      } else {
        // Just translate and show result
        await translateOnly(savedText, langName);
      }
    };
    
    // Right-click: Preview voice (prevent context menu)
    btn.oncontextmenu = (e) => {
      e.preventDefault();
      const langCode = btn.dataset.lang;
      const preview = btn.dataset.preview;
      if (preview) {
        // Add visual feedback
        btn.style.background = 'linear-gradient(135deg, #6366f1, #4f46e5)';
        btn.style.borderColor = '#6366f1';
        
        // Preview the voice
        speakTextFast(preview, langCode);
        
        // Reset style after 2s
        setTimeout(() => {
          btn.style.background = '';
          btn.style.borderColor = '';
        }, 2000);
      }
    };
    
    // Touch & hold: Preview (for mobile)
    let holdTimer;
    btn.addEventListener('touchstart', (e) => {
      holdTimer = setTimeout(() => {
        const langCode = btn.dataset.lang;
        const preview = btn.dataset.preview;
        if (preview) {
          navigator.vibrate && navigator.vibrate(50); // Haptic feedback
          speakTextFast(preview, langCode);
        }
      }, 500);
    });
    
    btn.addEventListener('touchend', () => {
      clearTimeout(holdTimer);
    });
  });
}

// Translate only (no speech)
async function translateOnly(text, targetLang) {
  showLoading(true);

  try {
    // Check rate limit
    const rateLimiter = window.WritoAIUtils?.translateRateLimiter;
    if (rateLimiter) {
      try {
        await rateLimiter.throttle();
      } catch (rateLimitError) {
        showLoading(false);
        showToast(rateLimitError.message, "warning");
        return;
      }
    }

    // Check cache first
    const cache = window.WritoAIUtils?.translationCache;
    if (cache) {
      const cached = cache.get(text, 'auto', targetLang);
      if (cached) {
        showLoading(false);
        showToast("✅ Using cached translation", "success");
        showResultPopup("translate", cached);
        return;
      }
    }

    const translatedText = await performAIAction("translateForSpeak", text + "|||" + targetLang);

    // Cache the result
    if (cache) {
      cache.set(text, 'auto', targetLang, translatedText);
    }

    showLoading(false);
    showResultPopup("translate", translatedText);
  } catch (error) {
    showLoading(false);
    showToast("Translation failed: " + error.message, "error");
  }
}

// Translate text then speak it
async function translateAndSpeak(text, langCode, langName) {
  console.log("🌐 Starting translation:", {
    originalText: text.substring(0, 50) + "...",
    targetLang: langName,
    langCode: langCode
  });

  let sourceLangCode = 'en-US'; // default fallback

  try {
    // Check rate limit
    const rateLimiter = window.WritoAIUtils?.translateRateLimiter;
    if (rateLimiter) {
      try {
        await rateLimiter.throttle();
      } catch (rateLimitError) {
        showToast(rateLimitError.message, "warning");
        return;
      }
    }

    // Check cache first
    const cache = window.WritoAIUtils?.translationCache;
    if (cache) {
      const cached = cache.get(text, 'auto', langName);
      if (cached) {
        showToast(`🔊 Speaking cached translation in ${langName}...`, "success");
        speakTextFast(cached, langCode);
        return;
      }
    }

    showToast("🌐 Translating to " + langName + "...", "info");

    // Detect source language for better fallback
    try {
      const detectRateLimiter = window.WritoAIUtils?.detectRateLimiter;
      if (detectRateLimiter) {
        await detectRateLimiter.throttle().catch(() => {});
      }
      const detectResult = await performAIAction("detectLanguage", text);
      if (detectResult && detectResult.includes('|||')) {
        sourceLangCode = detectResult.split('|||')[0].trim();
        console.log(`📍 Source language detected: ${sourceLangCode}`);
      }
    } catch (detectError) {
      console.warn("Could not detect source language:", detectError);
    }

    // Use AI to translate (auto-detects source language)
    const translatedText = await performAIAction("translateForSpeak", text + "|||" + langName);

    console.log("✅ Translation complete:", {
      original: text.substring(0, 30) + "...",
      translated: translatedText.substring(0, 50) + "...",
      targetLang: langName
    });

    // Cache the result
    if (cache) {
      cache.set(text, 'auto', langName, translatedText);
    }

    // Now speak the translated text
    speakTextFast(translatedText, langCode);

  } catch (error) {
    console.error("❌ Translation failed:", error);
    showToast("Translation failed. Speaking original in detected language.", "warning");
    // Fallback: speak in SOURCE language, not target
    console.log(`⚠️ Fallback: speaking original text in ${sourceLangCode}`);
    speakTextFast(text, sourceLangCode);
  }
}

// HUMAN-LIKE Text to Speech with Natural Voice Selection
async function speakTextFast(text, langCode) {
  console.log("🔊 TTS:", langCode, "Text:", text?.substring(0, 30) + "...", "Length:", text?.length);

  if (!text || text.length === 0) {
    showToast("No text to speak!", "error");
    return;
  }

  // Check rate limit
  const rateLimiter = window.WritoAIUtils?.speakRateLimiter;
  if (rateLimiter) {
    try {
      await rateLimiter.throttle();
    } catch (rateLimitError) {
      showToast(rateLimitError.message, "warning");
      return;
    }
  }

  const synth = window.speechSynthesis;
  synth.cancel();

  const speakBtn = floatingWidget?.querySelector('[data-action="speak"]');
  if (speakBtn) speakBtn.classList.add("speaking");
  showToast("🔊 Speaking...", "info");

  const trySpeak = async () => {
    // Use improved voice loading
    const voices = await (window.WritoAIUtils?.ensureVoicesLoaded?.() ||
      Promise.resolve(synth.getVoices()));
    console.log("🔊 Available voices:", voices.length);
    
    // Prepare text for natural speech (add pauses for punctuation)
    const naturalText = text
      .replace(/\.\s+/g, '. ')  // Ensure space after periods
      .replace(/,\s*/g, ', ')   // Ensure space after commas
      .replace(/;\s*/g, '; ')   // Ensure space after semicolons
      .replace(/:\s*/g, ': ')   // Ensure space after colons
      .trim();
    
    // Create high-quality utterance with natural parameters
    const utterance = new SpeechSynthesisUtterance(naturalText);
    utterance.lang = langCode;
    
    // HUMAN-LIKE PARAMETERS
    // Adjust based on language for natural flow
    if (langCode.startsWith('en')) {
      utterance.rate = 0.92;   // English: slightly slower, conversational
      utterance.pitch = 1.0;   // Neutral pitch
    } else if (langCode.startsWith('es')) {
      utterance.rate = 0.90;   // Spanish: moderate pace
      utterance.pitch = 1.05;  // Slightly higher for Spanish
    } else if (langCode.startsWith('hi') || langCode.startsWith('mr')) {
      utterance.rate = 0.88;   // Hindi/Marathi: slower for clarity
      utterance.pitch = 1.0;
    } else if (langCode.startsWith('ja') || langCode.startsWith('zh')) {
      utterance.rate = 0.85;   // Asian languages: slower for tones
      utterance.pitch = 1.0;
    } else {
      utterance.rate = 0.90;   // Default: natural speaking pace
      utterance.pitch = 1.0;
    }
    
    utterance.volume = 1.0;

    // ADVANCED VOICE SELECTION - Prioritize human-like voices
    if (voices.length > 0) {
      const voice = selectBestVoice(voices, langCode);
      if (voice) {
        utterance.voice = voice;
        console.log("🎙️ Selected HUMAN-LIKE voice:", voice.name, "|", voice.lang, "|", voice.localService ? "Local" : "Remote");
      }
    }

    utterance.onend = () => {
      console.log("🔊 Done");
      if (speakBtn) speakBtn.classList.remove("speaking");
      showToast("✅ Finished", "success");
    };

    utterance.onerror = (e) => {
      console.log("🔊 Error:", e.error);
      if (speakBtn) speakBtn.classList.remove("speaking");
      if (e.error !== 'canceled' && e.error !== 'interrupted') {
        showToast("Speech error", "error");
      }
    };

    synth.speak(utterance);
  };

  // Always use async trySpeak with improved voice loading
  await trySpeak();
}

// Select the most human-like voice available
function selectBestVoice(voices, langCode) {
  const langPrefix = langCode.split('-')[0];
  
  // Score voices based on quality indicators
  const scoreVoice = (voice) => {
    let score = 0;
    const nameLower = voice.name.toLowerCase();
    const lang = voice.lang.toLowerCase();
    
    // HIGHEST PRIORITY: Premium/Neural/Natural voices
    if (nameLower.includes('neural')) score += 100;
    if (nameLower.includes('natural')) score += 95;
    if (nameLower.includes('premium')) score += 90;
    if (nameLower.includes('enhanced')) score += 85;
    if (nameLower.includes('wavenet')) score += 95; // Google's best
    
    // HIGH PRIORITY: Specific high-quality voice providers
    if (nameLower.includes('google')) score += 50;
    if (nameLower.includes('microsoft')) score += 45;
    if (nameLower.includes('amazon')) score += 40;
    if (nameLower.includes('apple')) score += 35;
    
    // GENDER PREFERENCE: Female voices often sound more natural
    if (nameLower.includes('female') || nameLower.includes('woman') || 
        nameLower.includes('aria') || nameLower.includes('jenny') ||
        nameLower.includes('samantha') || nameLower.includes('victoria')) {
      score += 20;
    }
    
    // LANGUAGE MATCH: Exact locale match
    if (lang === langCode.toLowerCase()) score += 30;
    else if (lang.startsWith(langPrefix)) score += 20;
    
    // REMOTE VOICES: Often higher quality
    if (!voice.localService) score += 15;
    
    // PENALIZE: Robotic-sounding names
    if (nameLower.includes('robotic') || nameLower.includes('monotone')) score -= 50;
    
    return score;
  };
  
  // Filter relevant voices and score them
  const rankedVoices = voices
    .filter(v => {
      const lang = v.lang.toLowerCase();
      return lang === langCode.toLowerCase() || lang.startsWith(langPrefix);
    })
    .map(v => ({ voice: v, score: scoreVoice(v) }))
    .sort((a, b) => b.score - a.score);
  
  if (rankedVoices.length > 0) {
    console.log("🎯 Top 3 voices:", rankedVoices.slice(0, 3).map(v => ({
      name: v.voice.name,
      score: v.score,
      lang: v.voice.lang
    })));
    return rankedVoices[0].voice;
  }
  
  // Fallback: any voice with matching language prefix
  return voices.find(v => v.lang.startsWith(langPrefix)) || voices[0];
}

// Stop speaking
function stopSpeaking() {
  window.speechSynthesis.cancel();
  const speakBtn = floatingWidget?.querySelector('[data-action="speak"]');
  if (speakBtn) speakBtn.classList.remove("speaking");
  currentSpeech = null;
}

// Test speak - call from console: testSpeak()
window.testSpeak = function() {
  const synth = window.speechSynthesis;
  synth.cancel();
  
  const voices = synth.getVoices();
  console.log("Available voices:", voices.length);
  voices.forEach((v, i) => console.log(i, v.name, v.lang));
  
  const u = new SpeechSynthesisUtterance("Hello, this is a test from TextGenie");
  u.lang = "en-US";
  if (voices.length > 0) {
    u.voice = voices.find(v => v.lang.startsWith('en')) || voices[0];
  }
  u.onstart = () => console.log("Started speaking");
  u.onend = () => console.log("Finished speaking");
  u.onerror = (e) => console.log("Error:", e.error);
  
  synth.speak(u);
  console.log("Speech queued");
};

// Remove all popups
function removeAllPopups() {
  document.querySelectorAll(".tg-result-popup, .tg-lang-popup").forEach(p => p.remove());
}

// Show result popup
function showResultPopup(action, result) {
  removeAllPopups();

  const actionInfo = {
    summarize: { title: "Summary", icon: "✏️" },
    translate: { title: "Translation", icon: "🗣" },
    explain: { title: "Explanation", icon: "🧠" },
    improve: { title: "Improved", icon: "🔥" }
  };

  const info = actionInfo[action] || { title: "Result", icon: "✨" };

  const popup = document.createElement("div");
  popup.className = "tg-result-popup";
  popup.id = "tg-result-popup";
  popup.innerHTML = `
    <div class="tg-result-header">
      <div class="tg-result-title">
        <span>${info.icon}</span>
        <span>${info.title}</span>
      </div>
      <button class="tg-result-close" id="tg-close-result">×</button>
    </div>
    <div class="tg-result-body" id="tg-result-text">${escapeHtml(result)}</div>
    <div class="tg-result-actions">
      <button class="tg-result-btn save" id="tg-save-result">📌 Save</button>
      <button class="tg-result-btn copy" id="tg-copy-result">📋 Copy</button>
      <button class="tg-result-btn speak" id="tg-speak-result">🔊 Speak</button>
      <button class="tg-result-btn dismiss" id="tg-dismiss-result">✕</button>
    </div>
  `;

  document.body.appendChild(popup);

  // Close button
  document.getElementById("tg-close-result").onclick = () => {
    stopSpeaking();
    popup.remove();
  };

  // Dismiss button
  document.getElementById("tg-dismiss-result").onclick = () => {
    stopSpeaking();
    popup.remove();
  };

  // Save button - saves the AI result
  document.getElementById("tg-save-result").onclick = async function() {
    try {
      const savedResult = await saveToNotes(result);
      this.textContent = "✅ Saved!";
      showToast(savedResult, "success");
      setTimeout(() => { this.textContent = "📌 Save"; }, 2000);
    } catch (error) {
      showToast("Failed: " + error.message, "error");
    }
  };

  // Copy button
  document.getElementById("tg-copy-result").onclick = function() {
    navigator.clipboard.writeText(result).then(() => {
      this.textContent = "✅ Copied!";
      setTimeout(() => { this.textContent = "📋 Copy"; }, 2000);
    });
  };

  // Speak button - choose language then speak
  document.getElementById("tg-speak-result").onclick = () => {
    console.log("🔊 Speak result clicked");
    // Save result temporarily and show language selector
    const tempText = result;
    
    // Create a simplified language selector for speaking only
    removeAllPopups();
    
    const languages = [
      { code: "en-US", name: "🇺🇸 English" },
      { code: "es-ES", name: "🇪🇸 Spanish" },
      { code: "fr-FR", name: "🇫🇷 French" },
      { code: "de-DE", name: "🇩🇪 German" },
      { code: "hi-IN", name: "🇮🇳 Hindi" },
      { code: "zh-CN", name: "🇨🇳 Chinese" },
      { code: "ja-JP", name: "🇯🇵 Japanese" },
      { code: "ar-SA", name: "🇸🇦 Arabic" }
    ];

    const langPopup = document.createElement("div");
    langPopup.className = "tg-lang-popup";
    langPopup.innerHTML = `
      <div class="tg-lang-header">
        <div class="tg-lang-title">
          <span>🔊</span>
          <span>Select Voice Language</span>
        </div>
        <button class="tg-result-close" onclick="this.parentElement.parentElement.parentElement.remove()">×</button>
      </div>
      <div class="tg-lang-grid">
        ${languages.map(lang => `
          <button class="tg-lang-btn" data-lang="${lang.code}">${lang.name}</button>
        `).join('')}
      </div>
    `;

    document.body.appendChild(langPopup);

    langPopup.querySelectorAll(".tg-lang-btn").forEach(btn => {
      btn.onclick = () => {
        const langCode = btn.dataset.lang;
        langPopup.remove();
        speakTextFast(tempText, langCode);
        // Restore result popup
        showResultPopup(action, result);
      };
    });
  };
}

// Escape HTML
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Show toast
function showToast(message, type = "success") {
  document.querySelectorAll(".tg-toast").forEach(t => t.remove());

  const toast = document.createElement("div");
  toast.className = `tg-toast ${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);
  
  setTimeout(() => {
    toast.style.animation = "tg-slide-out 0.3s ease-out";
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// Wake up service worker
async function wakeUpServiceWorker() {
  return new Promise((resolve) => {
    try {
      chrome.runtime.sendMessage({ type: "PING" }, (response) => {
        resolve(!chrome.runtime.lastError);
      });
    } catch (error) {
      resolve(false);
    }
  });
}

// Perform AI action
async function performAIAction(action, text) {
    await wakeUpServiceWorker();
  
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error("Timeout. Try again."));
    }, 30000);
    
    try {
      chrome.runtime.sendMessage(
        { type: "AI_ACTION", action: action, text: text },
        (response) => {
          clearTimeout(timeout);
          
          if (chrome.runtime.lastError) {
            reject(new Error(chrome.runtime.lastError.message));
            return;
          }
          
          if (!response) {
            reject(new Error("No response. Reload extension."));
            return;
          }
          
          if (response.success) {
            resolve(response.result);
          } else {
            reject(new Error(response.error || "Failed."));
          }
        }
      );
    } catch (error) {
      clearTimeout(timeout);
      reject(error);
    }
  });
}

// Save to notes
async function saveToNotes(text) {
  return new Promise((resolve) => {
    chrome.storage.sync.get(["savedNotes"], (result) => {
      const notes = result.savedNotes || [];
      notes.push({
        text: text,
        timestamp: new Date().toISOString(),
        url: window.location.href,
      });

      chrome.storage.sync.set({ savedNotes: notes }, () => {
        resolve(`✅ Saved! (${notes.length} notes)`);
      });
    });
  });
}

// Listen for text selection
document.addEventListener("mouseup", (e) => {
  if (selectionTimeout) clearTimeout(selectionTimeout);

  selectionTimeout = setTimeout(() => {
    const selection = window.getSelection();
    const text = selection.toString().trim();

    if (text && text.length > 3) {
      selectedText = text;
      floatingWidget?.classList.add("has-selection");
    } else if (!isExpanded) {
      floatingWidget?.classList.remove("has-selection");
    }
  }, 100);
});

// Clear selection on click outside
document.addEventListener("mousedown", (e) => {
  if (floatingWidget && !floatingWidget.contains(e.target)) {
    if (!isExpanded) {
      selectedText = "";
      floatingWidget?.classList.remove("has-selection");
    }
  }
});

// Message listeners
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === "GET_PAGE_TEXT") {
    sendResponse({ text: document.body.innerText });
  }
  if (msg.type === "GET_ARTICLE_TEXT") {
    sendResponse({ text: getArticleText() });
  }
});

// Initialize
(async function initializeExtension() {
  console.log("🚀 TextGenie: Init");

  if (document.readyState === "loading") {
    await new Promise(resolve => document.addEventListener("DOMContentLoaded", resolve));
  }

  createFloatingWidget();
  await wakeUpServiceWorker();

  // Preload voices using improved voice loading
  if (window.WritoAIUtils?.preloadVoices) {
    window.WritoAIUtils.preloadVoices();
  } else {
    window.speechSynthesis.getVoices();
  }

  console.log("✅ TextGenie: Ready");
})();