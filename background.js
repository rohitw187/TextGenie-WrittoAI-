// Background service worker for TextGenie AI Assistant
console.log("🚀 TextGenie: Background service worker started");

// Keep service worker alive
let keepAliveInterval;

function keepAlive() {
  if (keepAliveInterval) clearInterval(keepAliveInterval);
  keepAliveInterval = setInterval(() => {
    console.log("💓 Service worker keepalive ping");
  }, 20000);
}

keepAlive();

// Pre-load API key on startup
let cachedApiKey = null;

async function preloadApiKey() {
  return new Promise((resolve) => {
    chrome.storage.sync.get(["geminiApiKey"], (result) => {
      cachedApiKey = result.geminiApiKey || null;
      console.log("🔑 API key preloaded:", cachedApiKey ? "Yes" : "No");
      resolve(cachedApiKey);
    });
  });
}

// Preload on startup
preloadApiKey();

// ============================================
// SIDE PANEL HANDLING
// ============================================

// Open side panel when extension icon is clicked
chrome.action.onClicked.addListener(async (tab) => {
  try {
    await chrome.sidePanel.open({ windowId: tab.windowId });
    console.log("📂 Side panel opened via icon click");
  } catch (error) {
    console.error("Failed to open side panel:", error);
  }
});

// Function to open side panel for a specific tab
async function openSidePanelForTab(tabId) {
  try {
    // Get the tab to find its window
    const tab = await chrome.tabs.get(tabId);
    if (tab && tab.windowId) {
      await chrome.sidePanel.open({ windowId: tab.windowId });
      console.log("📂 Side panel opened automatically");
      return true;
    }
  } catch (error) {
    console.error("Failed to open side panel:", error);
  }
  return false;
}

// ============================================
// INSTALLATION & STORAGE
// ============================================

chrome.runtime.onInstalled.addListener(() => {
  console.log("📦 Extension installed/updated");
  // Prompt for API key on first install
  chrome.storage.sync.get(["geminiApiKey"], (result) => {
    if (!result.geminiApiKey) {
      chrome.tabs.create({
        url: "options.html",
      });
    }
  });
});
// ============================================
// FIX #4: background.js - Keyboard Command Handlers
// ============================================
// Add this code AFTER the chrome.runtime.onInstalled listener (around line 73)

// ============================================
// KEYBOARD COMMAND HANDLERS
// ============================================

chrome.commands.onCommand.addListener(async (command) => {
  console.log("⌨️ Command received:", command);
  
  // Get the current active tab
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
  if (!tab?.id) {
    console.error("No active tab found for command:", command);
    return;
  }
  
  // Check if we're on a restricted page
  if (tab.url?.startsWith('chrome://') || 
      tab.url?.startsWith('chrome-extension://') || 
      tab.url?.startsWith('edge://') ||
      tab.url?.startsWith('about:')) {
    console.warn("Cannot execute command on restricted page:", tab.url);
    return;
  }

  switch (command) {
    case "summarize-page":
      console.log("📄 Quick summarize triggered");
      await handleQuickSummarize(tab);
      break;
      
    case "open-chat":
      console.log("💬 Open chat triggered");
      await handleOpenChat(tab);
      break;
      
    default:
      console.warn("Unknown command:", command);
  }
});

// Handle quick summarize command (Ctrl+Shift+S)
async function handleQuickSummarize(tab) {
  try {
    // Ensure API key is loaded
    if (!cachedApiKey) {
      await preloadApiKey();
    }
    
    if (!cachedApiKey) {
      // Open options page if no API key
      chrome.tabs.create({ url: "options.html" });
      return;
    }
    
    // Open the side panel first
    await openSidePanelForTab(tab.id);
    
    // Get page text from content script
    const response = await chrome.tabs.sendMessage(tab.id, { type: "GET_ARTICLE_TEXT" });
    
    if (!response?.text || response.text.length < 100) {
      console.warn("Could not extract enough text from page");
      // Store error result to show in side panel
      await chrome.storage.local.set({
        actionResult: {
          action: "summarize",
          text: "Page content",
          result: "Could not extract enough text from this page to summarize.",
          timestamp: Date.now()
        }
      });
      return;
    }
    
    // Truncate text for summarization
    const maxLength = 2800;
    const truncatedText = response.text.length > maxLength 
      ? response.text.substring(0, maxLength) + "..." 
      : response.text;
    
    // Create summary prompt
    const prompt = `Provide a brief summary of the following content in 2-3 sentences:\n\n${truncatedText}`;
    
    // Call the AI
    const summary = await callGroqAPI(prompt, cachedApiKey);
    
    // Store result to show in side panel
    await chrome.storage.local.set({
      actionResult: {
        action: "summarize",
        text: response.text.substring(0, 200) + "...",
        result: summary,
        timestamp: Date.now()
      }
    });
    
    console.log("✅ Quick summarize completed");
    
  } catch (error) {
    console.error("Quick summarize failed:", error);
    // Store error result
    await chrome.storage.local.set({
      actionResult: {
        action: "summarize",
        text: "Page content",
        result: `Error: ${error.message}`,
        timestamp: Date.now()
      }
    });
  }
}

// Handle open chat command (Ctrl+Shift+C)
async function handleOpenChat(tab) {
  try {
    // Open the side panel
    await openSidePanelForTab(tab.id);
    
    // Store a flag to indicate chat should be focused
    await chrome.storage.local.set({
      openChatTab: true,
      timestamp: Date.now()
    });
    
    console.log("✅ Chat panel opened");
    
  } catch (error) {
    console.error("Open chat failed:", error);
  }
}


// ============================================
// OPTIONAL: Also add this to popup.js to handle the openChatTab flag
// ============================================
// Add this in the constructor or loadSettings method of AIAssistant class:

/*
// Check if we should open chat tab (from Ctrl+Shift+C command)
checkOpenChatFlag() {
  chrome.storage.local.get(['openChatTab', 'timestamp'], (data) => {
    if (data.openChatTab && Date.now() - data.timestamp < 5000) {
      // Switch to chat tab
      this.switchTab('chat');
      // Focus the chat input
      setTimeout(() => {
        document.getElementById('chat-input')?.focus();
      }, 100);
      // Clear the flag
      chrome.storage.local.remove(['openChatTab', 'timestamp']);
    }
  });
}
*/

// Reload API key when storage changes
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'sync' && changes.geminiApiKey) {
    cachedApiKey = changes.geminiApiKey.newValue;
    console.log("🔄 API key updated in cache");
  }
});

// ============================================
// MESSAGE HANDLING
// ============================================

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log("📨 Background received message:", request.type);
  
  // Keep service worker alive
  keepAlive();
  
  // Heartbeat ping
  if (request.type === "PING") {
    console.log("💓 Received ping, service worker is awake");
    sendResponse({ awake: true });
    return true;
  }
  
  // Open side panel (from floating widget)
  if (request.type === "OPEN_SIDE_PANEL") {
    if (sender.tab) {
      openSidePanelForTab(sender.tab.id);
    }
    sendResponse({ success: true });
    return true;
  }
  
  // Open side panel with result (auto-open after action)
  if (request.type === "OPEN_SIDE_PANEL_WITH_RESULT") {
    console.log("📂 Opening side panel with result:", request.action);
    
    // Store the result first
    chrome.storage.local.set({
      actionResult: {
        action: request.action,
        text: request.originalText,
        result: request.result,
        timestamp: Date.now()
      }
    }, async () => {
      // Then open the side panel
      if (sender.tab) {
        await openSidePanelForTab(sender.tab.id);
      }
      sendResponse({ success: true });
    });
    
    return true;
  }
  
  // Handle AI actions from content script
  if (request.type === "AI_ACTION") {
    console.log("Received AI_ACTION request:", request.action, "Text length:", request.text?.length);
    
    (async () => {
      try {
        // Ensure API key is loaded
        if (!cachedApiKey) {
          await preloadApiKey();
        }
        
        const result = await handleAIAction(request.action, request.text);
        console.log("AI_ACTION success:", request.action, "Result length:", result?.length);
        sendResponse({ success: true, result: result });
      } catch (error) {
        console.error("AI_ACTION error:", error);
        sendResponse({ success: false, error: error.message });
      }
    })();

    return true;
  }
  
  return false;
});

// ============================================
// AI ACTION PROCESSING
// ============================================

async function handleAIAction(action, text) {
  console.log("handleAIAction called:", action);
  
  const apiKey = await getApiKey();
  console.log("API key retrieved:", apiKey ? "Yes (length: " + apiKey.length + ")" : "No");
  
  if (!apiKey) {
    throw new Error("API key not found. Please configure it in extension settings.");
  }

  let prompt = "";

  switch (action) {
    case "summarize":
      // Count words to ensure summary is shorter
      const wordCount = text.split(/\s+/).length;
      const maxWords = Math.max(Math.floor(wordCount * 0.3), 20); // 30% of original or min 20 words
      prompt = `Summarize the following text in maximum ${maxWords} words. Be extremely concise and focus only on key points. No extra explanations:

${text}`;
      break;

    case "translate":
      prompt = `Detect the language of this text and translate it to English. If it's already in English, translate it to Spanish. Only provide the translation without explanations:\n\n${text}`;
      break;

    case "translateForSpeak":
      // Format: "text|||targetLanguage"
      const [originalText, targetLang] = text.split("|||");
      prompt = `Auto-detect the language of the following text and translate it to ${targetLang}. 
If the text is already in ${targetLang}, just return it as is.
ONLY provide the translated text, nothing else. No explanations, no quotes, no language labels, just the pure translated text:

${originalText}`;
      break;

        case "detectLanguage":
      // Ask the model to return a BCP-47 language code and a human readable name
      // Format the response as: "<bcp47>|||<LanguageName>" e.g. "en-US|||English"
      prompt = `Detect the language of the following text and return ONLY the BCP-47 language code and the language name separated by three pipe characters (|||). 
    If you are unsure, return 'und|||Unknown'.

    Respond exactly like this with no extra text or punctuation:
    <bcp47>|||<LanguageName>

    Text:
    ${text}`;
      break;

    case "explain":
      prompt = `Explain the following text in simple terms. Be concise and focus on the core meaning. Maximum 3-4 sentences:

${text}`;
      break;

    case "ask":
      prompt = text;
      break;

    case "improve":
      prompt = `Improve this text: make it clearer, more professional, and grammatically correct. Keep it concise. ONLY return the improved text, nothing else:

${text}`;
      break;

    default:
      console.error("Unknown action:", action);
      throw new Error("Unknown action: " + action);
  }

  console.log("Prompt created, length:", prompt.length);
  const result = await callGroqAPI(prompt, apiKey);
  console.log("Result received from API, length:", result?.length);
  return result;
}

// Get API key from storage (with cache)
function getApiKey() {
  if (cachedApiKey) {
    console.log("⚡ Using cached API key (instant)");
    return Promise.resolve(cachedApiKey);
  }
  
  console.log("📥 Fetching API key from storage");
  return new Promise((resolve) => {
    chrome.storage.sync.get(["geminiApiKey"], (result) => {
      cachedApiKey = result.geminiApiKey || null;
      resolve(cachedApiKey);
    });
  });
}

// ============================================
// GROQ API CALL
// ============================================

// ============================================
// FIX: Rate Limit Handling for background.js
// ============================================
// Replace your existing callGroqAPI function with this improved version
// that handles rate limits gracefully with retry logic

async function callGroqAPI(prompt, apiKey, retries = 2) {
  const maxRetries = retries;
  let lastError = null;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      console.log(`Calling GROQ API... Attempt ${attempt + 1}/${maxRetries + 1}`);
      
      if (!apiKey || apiKey.trim().length === 0) {
        throw new Error("API key is empty");
      }
      
      // OPTIMIZATION: Reduce input tokens to stay under TPM limit
      // Truncate prompt if too long (roughly 4 chars = 1 token)
      const maxPromptChars = 16000;  // ~4000 tokens
      let truncatedPrompt = prompt;
      if (prompt.length > maxPromptChars) {
        console.warn(`⚠️ Prompt too long (${prompt.length} chars), truncating to ${maxPromptChars}`);
        truncatedPrompt = prompt.substring(0, maxPromptChars) + "\n\n[Content truncated for processing...]";
      }
      
      const requestBody = {
        model: "llama-3.1-8b-instant",
        messages: [{ role: "user", content: truncatedPrompt }],
        max_tokens: 1024,
        temperature: 0.5,
      };
      
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify(requestBody),
      });

      // Log rate limit headers for debugging
      const rateLimitInfo = {
        remaining_requests: response.headers.get('x-ratelimit-remaining-requests'),
        remaining_tokens: response.headers.get('x-ratelimit-remaining-tokens'),
        reset_tokens: response.headers.get('x-ratelimit-reset-tokens'),
      };
      console.log("📊 Rate limit status:", rateLimitInfo);

      console.log("API response status:", response.status, response.statusText);

      if (!response.ok) {
        let errorText = "Unknown error";
        let errorData = null;
        
        try {
          errorText = await response.text();
          errorData = JSON.parse(errorText);
          console.error("API error response:", errorText);
        } catch (e) {
          console.error("Could not read error response");
        }
        
        if (response.status === 401) {
          throw new Error("Invalid API key. Please check your GROQ API key in settings.");
        } 
        
        // RATE LIMIT HANDLING
        if (response.status === 429) {
          const retryAfter = response.headers.get('retry-after') || 60;
          console.warn(`⚠️ Rate limit hit! Retry after ${retryAfter}s`);
          
          // Check what type of limit was hit
          const errorMessage = errorData?.error?.message || errorText;
          
          if (errorMessage.includes('TPM')) {
            // Token per minute limit - need to wait longer
            const waitTime = Math.min(parseInt(retryAfter) * 1000, 60000);
            
            if (attempt < maxRetries) {
              console.log(`⏳ Waiting ${waitTime/1000}s before retry...`);
              await new Promise(r => setTimeout(r, waitTime));
              continue;  // Retry
            } else {
              throw new Error(`Rate limit exceeded (tokens). Please wait ${retryAfter} seconds and try again, or use shorter text.`);
            }
          } else if (errorMessage.includes('RPM')) {
            // Requests per minute limit
            if (attempt < maxRetries) {
              const waitTime = 2000;  // Wait 2 seconds
              console.log(`⏳ RPM limit, waiting ${waitTime/1000}s...`);
              await new Promise(r => setTimeout(r, waitTime));
              continue;
            } else {
              throw new Error("Too many requests. Please wait a moment and try again.");
            }
          } else {
            throw new Error(`Rate limit exceeded. Please wait ${retryAfter} seconds and try again.`);
          }
        }
        
        throw new Error(`API error (${response.status}): ${response.statusText}`);
      }

      const data = await response.json();
      console.log("GROQ API response received successfully");
      
      const content = data?.choices?.[0]?.message?.content;
      if (!content) {
        console.error("No content in response:", JSON.stringify(data));
        throw new Error("API returned empty response");
      }
      
      return content;
      
    } catch (error) {
      lastError = error;
      console.error(`GROQ API call failed (attempt ${attempt + 1}):`, error);
      
      // Don't retry for certain errors
      if (error.message.includes('Invalid API key') || 
          error.message.includes('API key is empty')) {
        throw error;
      }
      
      // Retry for other errors
      if (attempt < maxRetries) {
        console.log(`⏳ Retrying in 1 second...`);
        await new Promise(r => setTimeout(r, 1000));
      }
    }
  }
  
  throw lastError || new Error("API call failed after retries");
}


// ============================================
// OPTIONAL: Add a rate limit tracker
// ============================================
// This helps prevent hitting limits by tracking usage

class RateLimitTracker {
  constructor() {
    this.requests = [];
    this.tokens = [];
    this.RPM_LIMIT = 30;
    this.TPM_LIMIT = 6000;
    this.WINDOW_MS = 60000;  // 1 minute
  }
  
  // Clean old entries
  cleanOldEntries() {
    const now = Date.now();
    this.requests = this.requests.filter(t => now - t < this.WINDOW_MS);
    this.tokens = this.tokens.filter(t => now - t.time < this.WINDOW_MS);
  }
  
  // Check if we can make a request
  canMakeRequest(estimatedTokens = 1000) {
    this.cleanOldEntries();
    
    const currentRPM = this.requests.length;
    const currentTPM = this.tokens.reduce((sum, t) => sum + t.tokens, 0);
    
    console.log(`📊 Current usage: ${currentRPM}/${this.RPM_LIMIT} RPM, ${currentTPM}/${this.TPM_LIMIT} TPM`);
    
    if (currentRPM >= this.RPM_LIMIT) {
      const oldestRequest = this.requests[0];
      const waitTime = Math.ceil((this.WINDOW_MS - (Date.now() - oldestRequest)) / 1000);
      return { allowed: false, reason: 'RPM', waitSeconds: waitTime };
    }
    
    if (currentTPM + estimatedTokens > this.TPM_LIMIT) {
      const waitTime = Math.ceil(this.WINDOW_MS / 1000);
      return { allowed: false, reason: 'TPM', waitSeconds: waitTime };
    }
    
    return { allowed: true };
  }
  
  // Record a request
  recordRequest(tokens) {
    const now = Date.now();
    this.requests.push(now);
    this.tokens.push({ time: now, tokens: tokens });
  }
}

// Create global tracker
const rateLimitTracker = new RateLimitTracker();

// Usage example in handleAIAction:
/*
async function handleAIAction(action, text) {
  // Estimate tokens (~4 chars per token)
  const estimatedTokens = Math.ceil(text.length / 4) + 1024;
  
  // Check rate limits before calling
  const canProceed = rateLimitTracker.canMakeRequest(estimatedTokens);
  if (!canProceed.allowed) {
    throw new Error(`Rate limit (${canProceed.reason}). Please wait ${canProceed.waitSeconds} seconds.`);
  }
  
  // ... make the API call ...
  
  // Record the request after success
  rateLimitTracker.recordRequest(estimatedTokens);
}
*/