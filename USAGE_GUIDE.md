# AI Assistant Suite - Usage Guide

## 🚀 Getting Started

### First Time Setup

1. **Install the Extension**
   - Load the unpacked extension in Chrome
   - You'll be redirected to the options page automatically

2. **Configure API Key**
   - Get a free API key from [GROQ Console](https://console.groq.com/)
   - Enter your API key in the settings
   - Click "Test API connection" to verify
   - Save settings

3. **Start Using!**
   - Highlight text on any webpage for instant AI actions
   - Or click the extension icon for more features

---

## ⚡ Smart Text Selection (NEW!)

### How It Works

1. **Select Text** - Highlight any text on any webpage
2. **AI Popup Appears** - A beautiful popup appears near your selection
3. **Choose Action** - Pick from 6 AI-powered actions
4. **Get Results** - See results instantly in the popup

### Available Actions

#### ✏️ Summarize
**Best for:** Long paragraphs, articles, complex explanations

Condenses text into 2-3 key sentences.

**Example:**
- Select a long product description
- Click "Summarize"
- Get the main points instantly

#### 🗣 Translate
**Best for:** Foreign language text, international websites

Automatically detects language and translates:
- Non-English → English
- English → Spanish (by default)

**Example:**
- Select Spanish text: "Hola, ¿cómo estás?"
- Click "Translate"
- Get: "Hello, how are you?"

#### 🧠 Explain
**Best for:** Technical terms, complex concepts, code snippets

Breaks down complicated text into simple, understandable language.

**Example:**
- Select: "Quantum entanglement is a phenomenon..."
- Click "Explain"
- Get: "Imagine two particles that are mysteriously connected..."

#### ❓ Ask Questions
**Best for:** Deep dives, clarifications, specific questions

Ask custom questions about the selected text.

**Example:**
- Select a recipe
- Click "Ask"
- Type: "Can I make this without eggs?"
- Get personalized answer

#### 🔥 Improve / Rewrite
**Best for:** Your own writing, emails, social media posts

Enhances grammar, clarity, and professionalism.

**Example:**
- Select: "i need help with this plz"
- Click "Improve"
- Get: "I would appreciate assistance with this matter."

#### 📌 Save to Notes
**Best for:** Important quotes, research snippets, ideas

Saves text with timestamp and source URL for later reference.

**Example:**
- Select an important statistic
- Click "Save"
- Access later via "View Saved Notes"

### Smart Auto-Detection

The extension analyzes your selection and suggests the most relevant action:

| Text Type | Suggested Action | Why |
|-----------|-----------------|-----|
| Long paragraphs (300+ chars) | Summarize | Too long to read quickly |
| Non-English characters | Translate | Likely foreign language |
| Contains "?" or question words | Explain | User needs understanding |
| Code syntax detected | Explain | Technical content |
| Short text with poor grammar | Improve | Needs enhancement |

The suggested action will **pulse with a gradient** to catch your attention!

### Tips & Tricks

✅ **Do:**
- Select at least 6 characters (minimum threshold)
- Use on any website - works everywhere
- Try different actions on the same text
- Copy results using the 📋 button

❌ **Don't:**
- Select too little text (< 5 characters won't trigger)
- Expect instant results on very long selections (may take 3-5 seconds)
- Forget to save important information before closing popup

---

## 🎨 Extension Popup Features

Click the extension icon to access 4 main tabs:

### 📄 Summary Tab

**Summarize entire webpages**

1. Navigate to any article or webpage
2. Click extension icon
3. Select summary type:
   - **Brief** - 2-3 sentences
   - **Detailed** - Comprehensive overview
   - **Bullets** - 5-7 key points
   - **Key Insights** - 3-5 main takeaways
4. Click "Summarize this page"
5. Copy result with one click

**Best for:** News articles, blog posts, research papers

### 💬 Chat Tab

**Talk to AI about the current page**

1. AI automatically knows what page you're viewing
2. Type your question
3. Get context-aware responses
4. Chat history is saved (last 20 messages)

**Example questions:**
- "What are the main arguments in this article?"
- "Summarize this in one sentence"
- "What's the author's opinion on X?"

**Best for:** Research, understanding complex topics, fact-checking

### 🌐 Translate Tab

**Translate text or entire pages**

**Translate Custom Text:**
1. Enter text in the textarea
2. Select source and target languages
3. Click "Translate text"

**Translate Current Page:**
1. Select target language
2. Click "Translate this page"
3. First 5000 characters will be translated

**Features:**
- Auto-detect source language
- Swap languages with ⇄ button
- 12+ language support

**Best for:** Reading foreign websites, translating emails, learning languages

### ✍️ Writing Tab

**Generate professional content**

1. **Choose Template** (optional):
   - 📧 Email
   - 📝 Blog Post
   - 📱 Social Media
   - 📋 Summary
   - 🎨 Creative
   - ⚙️ Technical

2. **Enter Prompt**: Describe what you want

3. **Select Tone**:
   - Professional
   - Casual
   - Friendly
   - Formal
   - Creative
   - Persuasive

4. Click "Generate content"

**Example prompts:**
- "Write a thank you email to my client for the project"
- "Create a Twitter thread about AI ethics"
- "Write a product description for wireless headphones"

**Best for:** Content creation, overcoming writer's block, professional communication

---

## 📌 Saved Notes

### Accessing Notes

**Via Popup:**
- Click extension icon
- Click "📌 View Saved Notes" at the top

**Via Options:**
- Right-click extension icon
- Click "Options"
- Click "📌 View Saved Notes" button

### Managing Notes

**View Statistics:**
- Total notes count
- Total words saved
- Unique websites visited

**Search Notes:**
- Type in search box to filter by content or URL
- Real-time search results

**Note Actions:**
- **📋 Copy** - Copy text to clipboard
- **🔗 Open** - Visit source webpage
- **🗑️ Delete** - Remove individual note

**Bulk Actions:**
- **📥 Export All** - Download as Markdown file
- **🗑️ Clear All** - Delete all notes (with confirmation)

### Export Format

Exported notes include:
- Export timestamp
- Total note count
- Each note with:
  - Date and time saved
  - Source URL
  - Full text content

Perfect for importing into Notion, Obsidian, or any Markdown editor!

---

## ⚙️ Settings & Configuration

### API Configuration

**GROQ API Key** (Required)
- Free tier available at [console.groq.com](https://console.groq.com/)
- Generous rate limits
- Stored securely in local browser storage
- Never shared or transmitted except to GROQ API

**Test Connection:**
- Click "Test API connection" to verify key
- See success/error message instantly

### Preferences

**Default Summary Type:**
- Choose your preferred summary format
- Applies when using keyboard shortcut

**Default Translation Language:**
- Set your most-used target language
- Quick translate without changing settings

**Default Writing Tone:**
- Set your preferred content generation tone
- Customize for your use case

### Usage Statistics

Track your productivity:
- Summaries generated
- Chat messages sent
- Translations performed
- Content pieces generated

### Data Management

**Clear All Data:**
- Removes all settings
- Clears chat history
- Deletes saved notes
- Resets statistics
- **Cannot be undone!**

---

## ⌨️ Keyboard Shortcuts

### Windows/Linux
- `Ctrl + Shift + S` - Quick summarize current page
- `Ctrl + Shift + C` - Open AI chat

### macOS
- `Cmd + Shift + S` - Quick summarize current page
- `Cmd + Shift + C` - Open AI chat

### Customizing Shortcuts

1. Go to `chrome://extensions/shortcuts`
2. Find "AI Assistant Suite"
3. Click the pencil icon
4. Set your preferred keys
5. Save changes

---

## 🔒 Privacy & Security

### What Gets Stored Locally
- API key (encrypted by Chrome)
- Extension settings
- Chat history (last 20 messages)
- Saved notes

### What Gets Sent to GROQ API
- Your text selections
- Page content (for summarization)
- Chat messages
- Translation requests

### What NEVER Gets Sent
- Your browsing history
- Passwords or form data
- Personal information
- Cookies or session data

### Best Practices
- Don't select sensitive information (passwords, credit cards)
- Review generated content before using professionally
- Keep your API key private
- Regularly export important notes as backup

---

## 🐛 Troubleshooting

### Text Selection Not Working

**Symptoms:** Popup doesn't appear when selecting text

**Solutions:**
1. Ensure you selected more than 5 characters
2. Refresh the webpage
3. Check if extension is enabled
4. Verify API key is configured

### API Errors

**Symptoms:** "Error: Failed to process request"

**Solutions:**
1. Test API connection in settings
2. Check your GROQ API key validity
3. Verify internet connection
4. Check GROQ rate limits (free tier)

### Popup Position Issues

**Symptoms:** Popup appears off-screen

**Solutions:**
- Popup auto-adjusts to viewport
- If issues persist, scroll to center of page
- Try selecting text near the middle of screen

### Translation Not Working

**Symptoms:** Translation returns original text

**Solutions:**
1. Check if text is already in target language
2. Try manual language selection (not auto-detect)
3. Ensure text is long enough (10+ characters)

### Notes Not Saving

**Symptoms:** "Save to Notes" doesn't work

**Solutions:**
1. Check Chrome storage permissions
2. Ensure not in incognito mode
3. Check storage quota (unlikely but possible)
4. Export existing notes, clear all, try again

---

## 💡 Pro Tips

### Productivity Hacks

1. **Research Flow:**
   - Read article
   - Summarize key sections
   - Save important quotes
   - Chat to clarify doubts
   - Export notes for reference

2. **Content Creation:**
   - Find inspiration articles
   - Summarize main points
   - Generate outline with Writing tab
   - Improve your draft
   - Translate for international audience

3. **Learning New Topics:**
   - Read complex material
   - Explain difficult sections
   - Ask follow-up questions in chat
   - Save definitions and concepts

4. **Email Enhancement:**
   - Draft email quickly
   - Select your text
   - Click "Improve"
   - Choose professional tone
   - Copy refined version

### Power User Features

- **Chain Actions:** Use multiple actions on same text
- **Compare Results:** Try different summary types
- **Context Building:** Save related notes from different sites
- **Quick Access:** Memorize keyboard shortcuts

---

## 📞 Support & Feedback

### Getting Help

- Open an issue on GitHub
- Check FAQ in README
- Review this usage guide

### Feature Requests

Have an idea? We'd love to hear it:
- Submit via GitHub Issues
- Tag as "enhancement"
- Describe use case clearly

### Reporting Bugs

Please include:
- Browser version
- Extension version
- Steps to reproduce
- Expected vs actual behavior
- Screenshots if relevant

---

## 🎓 Best Practices

### For Students
- Summarize lecture notes
- Explain complex concepts
- Translate foreign language materials
- Save important references

### For Professionals
- Improve email communication
- Summarize long reports
- Generate content quickly
- Translate international correspondence

### For Researchers
- Extract key insights from papers
- Save important findings
- Organize notes by topic
- Export compiled research

### For Content Creators
- Beat writer's block
- Generate ideas quickly
- Improve draft quality
- Adapt tone for audience

---

**Happy AI-assisted browsing! 🚀**
