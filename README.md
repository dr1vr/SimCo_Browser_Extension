# SimCo Bot Browser Extension

A Tampermonkey userscript that provides a sleek overlay interface for your SimCo automation bot directly on the SimCompanies website.

## Features

- **Real-time Status Display**: See bot status, cash balance, power stock, and progress to sell threshold
- **Control Panel**: Pause/resume bot, force sell, refresh status
- **Activity Log**: See recent bot activities in real-time
- **Minimizable**: Collapse to a small icon when not needed
- **Beautiful UI**: Modern dark theme that fits SimCompanies aesthetic

## Installation

### Prerequisites

1. **Tampermonkey Extension** installed in your browser:
   - [Safari](https://apps.apple.com/app/tampermonkey/id1482490089)
   - [Chrome](https://chrome.google.com/webstore/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo)
   - [Firefox](https://addons.mozilla.org/en-US/firefox/addon/tampermonkey/)

2. **SimCo Bot** running with API server enabled (port 5002)

### Install the Userscript

1. Open Tampermonkey dashboard in your browser
2. Click "Create new script" or the + icon
3. Delete any template code
4. Copy the contents of `simco-overlay.user.js` into the editor
5. Press Ctrl+S or click File > Save
6. Visit [SimCompanies](https://www.simcompanies.com) - you should see the overlay!

### Enable the API Server

The Python bot needs to have the API server running. This is automatically enabled in the latest `main_enhanced.py`.

If using an older version, ensure your bot includes:
- `api_server.py` in your project
- Import `start_api_server_thread` in main
- Call `start_api_server_thread(port=5002)` at startup

## Usage

### Overlay Controls

| Button | Action |
|--------|--------|
| **↻ Refresh** | Force refresh bot status |
| **💰 Sell Now** | Immediately trigger power sale (bypasses 10M threshold) |
| **⏸ Pause** | Toggle bot pause state |

### Collapsing

Click the `-` button to collapse the overlay to a small icon. Click the icon to expand again.

### Status Indicators

- **Green pulsing dot**: Bot is online and connected
- **Red dot**: Bot is offline or not responding

## Screenshots

The overlay appears in the top-right corner of any SimCompanies page:

```
┌─────────────────────────────────┐
│ ● SimCo Bot              [-]   │
├─────────────────────────────────┤
│ Status        Running           │
│ Cash          $308,761          │
│ Power Stock   9.51M units       │
│ Sell Progress 95.1%             │
│ ████████████████░░░             │
│ Cycle         #72               │
│ Uptime        24.5h             │
│                                 │
│ [↻ Refresh] [💰 Sell] [⏸ Pause] │
│                                 │
│ 11:21:50 Cycle 72 complete      │
│ 11:11:32 Holding power...       │
└─────────────────────────────────┘
```

## Troubleshooting

### "Offline" Status
- Ensure the Python bot is running
- Check that API server started: look for `API Server: http://localhost:5002` in bot logs
- Verify flask-cors is installed: `pip install flask-cors`

### Commands Not Working
- Commands are queued and processed on the next bot cycle (up to 10 min)
- Check bot logs for `[API]` messages

## Files

- `simco-overlay.user.js` - The Tampermonkey userscript
- `README.md` - This file

## License

MIT - Use freely with your SimCo bot!
