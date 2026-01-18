# YouTube Shorts Blocker

A Chrome extension that limits YouTube Shorts viewing to one video at a time by blocking navigation methods.

## Features

- **Blocks Arrow Keys**: Prevents ArrowUp/ArrowDown keys from navigating to the next/previous Short
- **Blocks Scrolling**: Disables mouse wheel and trackpad scrolling on Shorts pages
- **Hides Navigation Buttons**: Removes on-screen next/previous buttons
- **Shorts-Only**: Regular YouTube videos (`/watch`) remain fully functional
- **Automatic Detection**: Works seamlessly as you navigate YouTube's Single Page Application

## How It Works

The extension detects when you're viewing a YouTube Shorts page (URLs containing `/shorts/`) and:
1. Intercepts keyboard events to block ArrowUp/ArrowDown keys
2. Intercepts scroll events (mouse wheel, trackpad) to prevent navigation
3. Hides or removes on-screen navigation buttons using CSS
4. Monitors URL changes to activate/deactivate automatically
5. Uses MutationObserver to handle YouTube's dynamic content loading

## Installation

### Install from Source (Developer Mode)

1. **Download or clone** this repository to your computer

2. **Open Chrome Extensions page**:
   - Navigate to `chrome://extensions/`
   - Or click the three dots menu → Extensions → Manage Extensions

3. **Enable Developer Mode**:
   - Toggle the "Developer mode" switch in the top-right corner

4. **Load the extension**:
   - Click "Load unpacked"
   - Select the `shorts-blocker` folder containing `manifest.json`

5. **Verify installation**:
   - You should see "YouTube Shorts Blocker" in your extensions list
   - The extension will now be active on YouTube pages

## Usage

The extension works automatically once installed:

1. Navigate to any YouTube Shorts video (e.g., `youtube.com/shorts/VIDEO_ID`)
2. Try to scroll or press arrow keys - navigation will be blocked
3. You can still watch the current Short (play, pause, adjust volume)
4. Regular YouTube videos continue to work normally

## Testing

### Test on Shorts Page
- Go to any YouTube Shorts URL
- ✅ Arrow keys (up/down) should not navigate to the next Short
- ✅ Mouse scrolling should not change videos
- ✅ Navigation buttons should be hidden
- ✅ You can still play/pause the current video

### Test on Regular Videos
- Go to any regular video (`youtube.com/watch?v=VIDEO_ID`)
- ✅ Arrow keys work for seeking (left/right)
- ✅ Scrolling works normally for comments
- ✅ All regular functionality is intact

### Test SPA Navigation
- Click a Shorts thumbnail from the YouTube homepage
- ✅ Blocking should activate without page refresh
- Navigate from Shorts to a regular video
- ✅ Blocking should deactivate automatically

## Debugging

The extension logs activity to the browser console:

1. Open Developer Tools (F12)
2. Go to the Console tab
3. Look for messages prefixed with `[Shorts Blocker]`

Example logs:
```
[Shorts Blocker] Initialized successfully
[Shorts Blocker] Activated on Shorts page
[Shorts Blocker] Blocked arrow key: ArrowDown
[Shorts Blocker] Blocked scroll event
```

## File Structure

```
shorts-blocker/
├── manifest.json          # Extension configuration (Manifest V3)
├── content.js            # Main blocking logic
└── README.md             # This file
```

## Technical Details

- **Manifest Version**: V3 (latest Chrome extension standard)
- **Permissions**: Host permission for `youtube.com` only
- **Event Handling**: Uses capture phase for early interception
- **SPA Handling**: Multiple methods to detect URL changes (Navigation API, history API, polling)
- **Dynamic Content**: MutationObserver watches for YouTube's dynamic updates

## Limitations

- Only works on Chromium-based browsers (Chrome, Edge, Brave, etc.)
- Requires the extension to be loaded in Developer Mode (until published)
- YouTube may update their UI, potentially requiring selector updates
- Some keyboard shortcuts unrelated to navigation may also be affected

## Privacy

This extension:
- Does NOT collect any data
- Does NOT make network requests
- Does NOT track your browsing
- Only runs on YouTube pages
- All processing happens locally in your browser

## Contributing

Suggestions and improvements are welcome! If you encounter issues:
1. Check the browser console for error messages
2. Verify the extension is enabled
3. Try reloading the YouTube page
4. If buttons appear, YouTube may have changed their UI structure

## License

MIT License - Feel free to modify and distribute

## Credits

Built based on research from existing YouTube Shorts blockers and Chrome extension best practices.

## Disclaimer

This extension is not affiliated with YouTube or Google. Use at your own discretion. YouTube's terms of service apply to all usage of their platform.
