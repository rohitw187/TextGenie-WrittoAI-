# Installation & Setup Guide

Quick guide to get your AI Assistant Suite up and running in minutes!

## 📋 Prerequisites

- **Google Chrome** (or Chromium-based browser like Edge, Brave, Opera)
- **GROQ API Key** (free) - Get one at [console.groq.com](https://console.groq.com/)
- **Internet connection** for API calls

---

## 🚀 Installation Steps

### Step 1: Get Your GROQ API Key

1. Visit [https://console.groq.com/](https://console.groq.com/)
2. Sign up for a free account (or log in)
3. Navigate to "API Keys" section
4. Click "Create API Key"
5. Copy your API key (starts with `gsk_...`)
6. **Save it somewhere safe!**

### Step 2: Install the Extension

#### Option A: Load Unpacked (Development Mode)

1. Open Chrome and navigate to:
   ```
   chrome://extensions/
   ```

2. Enable **Developer mode** (toggle in top right corner)

3. Click **"Load unpacked"** button

4. Navigate to your extension folder:
   ```
   D:\WrittoAI\ai-powered-virtual-Tryon\
   ```

5. Select the folder and click **"Select Folder"**

6. Extension is now installed! You should see:
   - AI Assistant Suite icon in your toolbar
   - Extension card in the extensions page

#### Option B: Drag & Drop (Alternative)

1. Open `chrome://extensions/`
2. Enable Developer mode
3. Drag the extension folder directly onto the page
4. Extension installs automatically

### Step 3: Configure API Key

1. **Automatic Setup:**
   - After first install, settings page opens automatically
   - Enter your GROQ API key in the first field
   - Click **"Test API connection"**
   - Wait for success message ✅

2. **Manual Setup:**
   - Right-click the extension icon
   - Click **"Options"**
   - Enter API key
   - Test connection
   - Click **"Save settings"**

### Step 4: Verify Installation

Test the extension works:

1. **Test Text Selection:**
   - Go to any webpage (e.g., Wikipedia)
   - Highlight some text (at least 6 characters)
   - AI popup should appear! 🎉
   - Try clicking "Summarize" or any action

2. **Test Extension Popup:**
   - Click the extension icon
   - Should see 4 tabs: Summary, Chat, Translate, Writing
   - Try summarizing the current page

3. **Test Saved Notes:**
   - Highlight text on any page
   - Click "📌 Save" in the popup
   - Click extension icon
   - Click "📌 View Saved Notes" at the top
   - Your note should be there!

---

## ✅ Verification Checklist

- [ ] Extension appears in Chrome toolbar
- [ ] Extension icon is visible
- [ ] Settings page opens successfully
- [ ] API key is saved
- [ ] Test API connection shows success
- [ ] Text selection popup appears when highlighting text
- [ ] Extension popup opens when clicking icon
- [ ] Can save notes and view them
- [ ] All 6 actions work in text selection popup
- [ ] All 4 tabs work in extension popup

---

## 🔧 Troubleshooting Installation

### Extension Not Loading

**Problem:** "Manifest file is missing or unreadable"

**Solution:**
- Ensure you selected the correct folder
- Check that `manifest.json` exists in the root
- Try reloading the extension

### API Key Not Working

**Problem:** "Invalid or expired API key"

**Solution:**
- Verify key is copied correctly (no extra spaces)
- Check key hasn't expired on GROQ console
- Generate a new key if needed
- Ensure you have internet connection

### Text Selection Popup Not Appearing

**Problem:** Nothing happens when selecting text

**Solution:**
- Refresh the webpage (Ctrl+R or Cmd+R)
- Ensure extension is enabled in `chrome://extensions/`
- Check that content script is injected (inspect page console)
- Try selecting more text (minimum 6 characters)

### Extension Icon Not Visible

**Problem:** Can't see extension in toolbar

**Solution:**
1. Click the puzzle piece icon in Chrome toolbar
2. Find "AI Assistant Suite"
3. Click the pin icon to pin it to toolbar

---

## 🎮 Quick Test Commands

After installation, try these:

### Test 1: Smart Text Selection
```
1. Go to: https://en.wikipedia.org/wiki/Artificial_intelligence
2. Highlight the first paragraph
3. Click "✏️ Summarize" when popup appears
4. Should get a 2-3 sentence summary
```

### Test 2: Translation
```
1. Go to: https://es.wikipedia.org/wiki/Inteligencia_artificial
2. Highlight any Spanish text
3. Popup should suggest "🗣 Translate"
4. Click it to translate to English
```

### Test 3: Improve Text
```
1. Go to any webpage
2. Highlight: "i need help plz thx"
3. Popup should suggest "🔥 Improve"
4. Click it to get improved version
```

### Test 4: Save Notes
```
1. Highlight any interesting text
2. Click "📌 Save" in popup
3. Click extension icon → "View Saved Notes"
4. Should see your saved note with timestamp and URL
```

### Test 5: Page Summary
```
1. Go to any news article
2. Click extension icon
3. Select "Brief Summary"
4. Click "Summarize this page"
5. Should get page summary in seconds
```

---

## 📱 Daily Usage Workflow

### Morning News Reading
1. Open news site
2. Use page summary for quick overview
3. Save important quotes with "Save to Notes"
4. Export notes at end of week

### Research Sessions
1. Read complex articles
2. Highlight confusing parts → "Explain"
3. Ask follow-up questions in Chat tab
4. Save key findings to notes

### Content Creation
1. Find inspiration sources
2. Summarize main points
3. Use Writing tab to generate draft
4. Improve and refine your text

### International Communication
1. Receive foreign language email
2. Copy text to Translation tab
3. Translate to your language
4. Use Writing tab to compose reply
5. Improve tone before sending

---

## 🔄 Updating the Extension

When you make changes to the code:

1. Go to `chrome://extensions/`
2. Find "AI Assistant Suite"
3. Click the **refresh/reload icon** 🔄
4. Extension updates with your changes
5. Refresh any open webpages to reload content script

---

## 🗑️ Uninstalling

If you need to remove the extension:

1. Go to `chrome://extensions/`
2. Find "AI Assistant Suite"
3. Click **"Remove"**
4. Confirm removal
5. All local data will be deleted

**Note:** Export your saved notes first if you want to keep them!

---

## 🆘 Getting Help

### Check Documentation
- [README.md](README.md) - Overview and features
- [USAGE_GUIDE.md](USAGE_GUIDE.md) - Detailed usage instructions
- [CHANGELOG.md](CHANGELOG.md) - Version history

### Common Issues
- API rate limits → Wait a few minutes
- Extension not updating → Hard refresh (Ctrl+Shift+R)
- Popup not showing → Check permissions granted

### Report Bugs
- Open an issue on GitHub
- Include Chrome version and error messages
- Describe steps to reproduce

---

## 🎉 You're All Set!

Your AI Assistant Suite is now ready to use. Start by highlighting some text on any webpage!

**Pro Tip:** Pin the extension to your toolbar for quick access!

Happy AI-assisted browsing! 🚀
