# 🧪 TESTING GUIDE
## WritoAI - Speak & Translate Features

Quick reference for testing all improvements

---

## 🔄 BEFORE TESTING

### 1. Reload the Extension
1. Open Chrome/Edge: `chrome://extensions/`
2. Find "TextGenie" extension
3. Click reload button (🔄)
4. Verify no errors in console

### 2. Check Files Are Loaded
1. Open any webpage
2. Right-click → Inspect → Console
3. Look for: `✅ TextGenie: Ready`
4. Should see: `🎙️ Preloaded X voices`

---

## ✅ TEST SCENARIOS

### TEST 1: Voice Loading
**What to test:** Voice loading race condition fix

1. Open a fresh page (Ctrl+Shift+N for incognito)
2. Select some text immediately
3. Click 🔊 Speak button
4. **Expected:** Should work on first try (not fail)
5. **Before fix:** Often failed on first attempt

**Status:** ⬜ Pass / ⬜ Fail

---

### TEST 2: Voice Availability Checks
**What to test:** Shows only available voices

1. Select text on any page
2. Click 🗣 Translate button
3. **Expected:**
   - Header shows "X/12 available" count
   - Some languages may be grayed out with "Unavailable"
   - Unavailable languages cannot be clicked
4. Right-click any available language
5. **Expected:** Voice preview plays

**Status:** ⬜ Pass / ⬜ Fail

---

### TEST 3: Translation Cache
**What to test:** Cached translations load instantly

1. Select text: "Hello world"
2. Click 🗣 Translate → Spanish
3. Wait for translation
4. Select same text again: "Hello world"
5. Click 🗣 Translate → Spanish again
6. **Expected:**
   - Toast shows "✅ Using cached translation"
   - Loads instantly (no API call)
7. Try different text
8. **Expected:** Makes new API call

**Status:** ⬜ Pass / ⬜ Fail

---

### TEST 4: Rate Limiting - Translation
**What to test:** Prevents API spam

1. Select different text 11 times in a row
2. For each, click 🗣 Translate → any language
3. **Expected:**
   - First 10 work normally
   - 11th shows: "Rate limit reached. Please wait X seconds."
4. Wait 60 seconds
5. Try again
6. **Expected:** Works normally

**Status:** ⬜ Pass / ⬜ Fail

---

### TEST 5: Rate Limiting - Speech
**What to test:** Speech rate limiting

1. Select text and click 🔊 Speak 21 times rapidly
2. **Expected:**
   - First 20 work
   - 21st shows rate limit warning
3. Wait 60 seconds
4. **Expected:** Works again

**Status:** ⬜ Pass / ⬜ Fail

---

### TEST 6: Translation Fallback Logic
**What to test:** Correct language on fallback

1. Disconnect internet (airplane mode)
2. Select Spanish text: "Hola mundo"
3. Click 🗣 Translate → French
4. **Expected:**
   - Translation fails (no internet)
   - Speaks original text in SPANISH (not French)
   - Toast: "Translation failed. Speaking original in detected language."
5. Reconnect internet

**Status:** ⬜ Pass / ⬜ Fail

---

### TEST 7: Character Counter (Popup)
**What to test:** Real-time character counting

1. Open extension popup
2. Go to Translation tab
3. Paste short text (100 chars)
4. **Expected:** Counter shows "100 / 10,000" in gray
5. Paste 6000 characters
6. **Expected:** Counter shows orange
7. Paste 11000 characters
8. **Expected:** Counter shows red and bold

**Status:** ⬜ Pass / ⬜ Fail

---

### TEST 8: Translation Text Warning
**What to test:** Character limit warnings

#### Test 8a: Long Text (5000-10000 chars)
1. Open popup → Translation tab
2. Paste 7000 character text
3. Click "Translate text"
4. **Expected:**
   - Shows orange warning banner
   - Translation proceeds
   - No confirmation dialog

#### Test 8b: Very Long Text (>10000 chars)
1. Paste 12000 character text
2. Click "Translate text"
3. **Expected:**
   - Confirmation dialog appears
   - Shows character count
   - Can cancel or continue
4. Click Cancel
5. **Expected:** Translation canceled
6. Click Translate again → OK
7. **Expected:** Translation proceeds

**Status:** ⬜ Pass / ⬜ Fail

---

### TEST 9: Page Translation Warning
**What to test:** Page truncation warnings

1. Navigate to long article (>5000 chars)
2. Open popup → Translation tab
3. Click "Translate this page"
4. **Expected:**
   - Confirmation dialog shows exact character count
   - Example: "Page text is 8,432 characters..."
   - Shows truncation: "Only first 5,000..."
5. Click OK
6. **Expected:**
   - Blue info banner shows what was translated
   - Example: "ℹ️ Translated first 5,000 of 8,432 total characters"

**Status:** ⬜ Pass / ⬜ Fail

---

### TEST 10: Centralized Language Config
**What to test:** All features use same languages

1. Click 🗣 Translate on selected text
2. Note available languages
3. Open popup → Translation tab
4. Check dropdown languages
5. **Expected:** Same languages in both places
6. Count should match (12 languages total)

**Status:** ⬜ Pass / ⬜ Fail

---

### TEST 11: Source Language Detection
**What to test:** Correct source detection for fallback

1. Select French text: "Bonjour le monde"
2. Click 🗣 Translate → German
3. Let it translate successfully
4. Note: Translation works
5. Now disconnect internet
6. Try same French text → German
7. **Expected:**
   - Detects source as French
   - On failure, speaks in FRENCH (not German)

**Status:** ⬜ Pass / ⬜ Fail

---

### TEST 12: Voice Preview
**What to test:** Voice preview on right-click

1. Select any text
2. Click 🔊 Speak or 🗣 Translate
3. Right-click on "🇪🇸 Spanish"
4. **Expected:**
   - Prevents context menu
   - Plays Spanish preview text
   - Button briefly highlights
5. Try on mobile (if applicable)
6. **Expected:** Long-press works

**Status:** ⬜ Pass / ⬜ Fail

---

### TEST 13: Console Logging
**What to test:** Helpful debug logs

1. Open Console (F12)
2. Perform translation
3. **Expected logs:**
   - `🌐 Starting translation:`
   - `📍 Source language detected: X`
   - `✅ Translation complete:`
   - `💾 Cached translation (X/100)`
4. Use cached translation
5. **Expected:** `✅ Using cached translation`

**Status:** ⬜ Pass / ⬜ Fail

---

### TEST 14: Error Messages
**What to test:** User-friendly errors

1. Remove API key from settings
2. Try to translate
3. **Expected:** Clear error about missing API key
4. Add invalid API key
5. **Expected:** "Invalid API key" error
6. Trigger rate limit
7. **Expected:** "Please wait X seconds"

**Status:** ⬜ Pass / ⬜ Fail

---

## 🎯 CRITICAL TESTS (Must Pass)

These are the most important fixes:

- ✅ TEST 1: Voice Loading (fixes P4)
- ✅ TEST 2: Voice Availability (fixes P5)
- ✅ TEST 3: Translation Cache (fixes performance)
- ✅ TEST 4: Rate Limiting (fixes P7)
- ✅ TEST 6: Fallback Logic (fixes P6)
- ✅ TEST 8: Character Warnings (fixes P3)

---

## 📊 TEST RESULTS SUMMARY

| Test # | Feature | Status | Notes |
|--------|---------|--------|-------|
| 1 | Voice Loading | ⬜ | |
| 2 | Voice Availability | ⬜ | |
| 3 | Translation Cache | ⬜ | |
| 4 | Rate Limit (Translate) | ⬜ | |
| 5 | Rate Limit (Speak) | ⬜ | |
| 6 | Fallback Logic | ⬜ | |
| 7 | Character Counter | ⬜ | |
| 8 | Translation Warning | ⬜ | |
| 9 | Page Translation | ⬜ | |
| 10 | Language Config | ⬜ | |
| 11 | Source Detection | ⬜ | |
| 12 | Voice Preview | ⬜ | |
| 13 | Console Logs | ⬜ | |
| 14 | Error Messages | ⬜ | |

**Overall Status:** ⬜ All Pass / ⬜ Some Fail

---

## 🐛 BUG REPORT TEMPLATE

If any test fails, use this template:

```
**Test:** TEST X - [Name]
**Status:** FAIL
**Expected:** [What should happen]
**Actual:** [What actually happened]
**Console Errors:** [Any errors in console]
**Steps to Reproduce:**
1.
2.
3.

**Browser:** Chrome/Edge
**OS:** Windows/Mac/Linux
**Extension Version:** 1.0.0
```

---

## 🔍 TROUBLESHOOTING

### If voices don't load:
1. Check console for errors
2. Verify utils.js is loaded before content.js
3. Try: `window.WritoAIUtils.ensureVoicesLoaded()`

### If rate limiting doesn't work:
1. Check console: `window.WritoAIUtils.translateRateLimiter`
2. Should see RateLimiter object
3. Try: `window.WritoAIUtils.translateRateLimiter.reset()`

### If cache doesn't work:
1. Check console: `window.WritoAIUtils.translationCache`
2. Try: `window.WritoAIUtils.translationCache.getStats()`
3. Should show: `{size: X, maxSize: 100, percentage: X}`

### If languages don't match:
1. Check if languages-config.js loaded
2. Console: `typeof SUPPORTED_LANGUAGES`
3. Should return: `"object"`

---

## ✅ SIGN-OFF

Once all tests pass:

**Tested by:** ___________________
**Date:** ___________________
**Browser:** ___________________
**Status:** ⬜ Approved for production

**Notes:**