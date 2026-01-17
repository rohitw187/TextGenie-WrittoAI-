# Changelog

All notable changes to AI Assistant Suite will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.1.0] - 2024-11-25

### Added
- 🎉 **Smart Auto-Detect Intent** - New text selection feature!
  - Highlight any text on any webpage to activate AI popup
  - 6 instant actions: Summarize, Translate, Explain, Ask, Improve, Save
  - Smart intent detection automatically suggests the best action
  - Beautiful gradient popup with smooth animations
  - Real-time result display within popup
  - Copy results to clipboard
- 📌 **Saved Notes Feature**
  - Save important text snippets with timestamp and source URL
  - Dedicated notes viewer page (`notes.html`)
  - Search through saved notes
  - Statistics dashboard (total notes, words, unique sites)
  - Export all notes as Markdown
  - Individual note actions: copy, open source, delete
- 📋 Clipboard write permission for copy functionality
- Comprehensive usage guide (`USAGE_GUIDE.md`)
- Changelog file to track version history

### Changed
- Updated extension description to reflect new features
- Bumped version from 2.0 to 2.1
- Enhanced `content.js` with text selection detection and popup injection
- Improved `background.js` to handle AI action requests from content script
- Added "View Saved Notes" links in popup and options pages

### Improved
- Better error handling for API failures
- More descriptive toast notifications
- Enhanced user experience with auto-positioning popup
- Popup hides on scroll for better UX

---

## [2.0.0] - Previous Version

### Features
- 📄 Smart page summarization with multiple formats
- 💬 Contextual AI chat with page awareness
- 🌐 Multi-language translation (12+ languages)
- ✍️ Content generation with templates and tones
- ⚙️ Comprehensive settings page
- ⌨️ Keyboard shortcuts for quick access
- 📊 Usage statistics tracking
- 🔧 GROQ API integration with Llama 3.1 8B model

### Core Files
- `manifest.json` - Extension configuration
- `popup.html/js` - Main extension interface
- `options.html/js` - Settings and configuration
- `background.js` - Service worker
- `content.js` - Content script for page text extraction
- Icon assets for various sizes

---

## Future Roadmap

### Planned for v2.2
- [ ] Dark mode theme
- [ ] Custom keyboard shortcuts
- [ ] Enhanced statistics with charts
- [ ] PDF summarization support
- [ ] Browser-wide text selection preferences

### Planned for v3.0
- [ ] Support for OpenAI GPT models
- [ ] Support for Anthropic Claude
- [ ] Voice input for chat
- [ ] Firefox extension port
- [ ] Edge extension port
- [ ] Sync across devices
- [ ] Team collaboration features

### Under Consideration
- [ ] Webpage annotations and highlighting
- [ ] Browser sidebar mode
- [ ] Custom prompt templates
- [ ] Integration with note-taking apps (Notion, Obsidian)
- [ ] OCR for images
- [ ] Video transcript summarization
- [ ] Email integration
- [ ] Mobile companion app

---

## Version History Summary

- **v2.1.0** - Smart text selection + saved notes (Current)
- **v2.0.0** - Multi-feature AI assistant
- **v1.x** - Initial releases

---

For detailed usage instructions, see [USAGE_GUIDE.md](USAGE_GUIDE.md)

For the main documentation, see [README.md](README.md)
