# Camera Setup Guide

## Android Smartphone (USB + ADB)
1. On your Android phone, open **Settings > About Phone** and tap **Build Number** 7 times to unlock Developer Options.
2. Open **Settings > Developer Options** and enable **USB Debugging**.
3. Install [Android Platform Tools](https://developer.android.com/tools/releases/platform-tools) on your Windows laptop and add the folder containing `adb.exe` to your Windows `PATH`.
4. Connect the phone via USB and tap **Always Allow** on the USB Debugging prompt.
5. Verify in Command Prompt: `adb devices` should show `<device-id>    device`.

> **Known ADB Limitation:** Android does not emit instant USB filesystem events for background camera writes. WedSnap polls `DCIM/Camera` every `ADB_POLL_INTERVAL_SECONDS` (default 3 seconds), so expect a ~3–5 second delay after taking a photo.

## DSLR & Mirrorless Cameras (USB Tethering)
WedSnap uses a modular watched-folder adapter. Configure your manufacturer's tethering software to save photos into `WATCHED_FOLDER`:
- **Canon:** EOS Utility → Preferences → Destination Folder
- **Nikon:** Nikon Camera Control Pro 2 → Transfer Options
- **Sony:** Sony Imaging Edge Desktop (Remote) → Save Destination
- **Fujifilm:** Fujifilm X Acquire → Save Folder
- **Any Brand:** Capture One or Adobe Lightroom Classic (Tethered Capture)

WedSnap monitors `WATCHED_FOLDER`, waits for the file size to stabilize, deduplicates by SHA-256 hash, and uploads through the same pipeline as Android.
