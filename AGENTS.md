# CookVerse Workspace Rules

## Antigravity Shutdown Protocol
Whenever the user explicitly instructs to "close antigravity", "close anti gravity", or "shut down antigravity":
1. **Stop Active Servers & Processes First**: Gracefully terminate and stop all active dev servers, watchers, and background processes (e.g. FrontEnd Vite server, BackEnd Node server, etc.).
2. **Quit Antigravity**: Only after all running servers and background tasks have been stopped, trigger the application quit command to safely close Antigravity.
