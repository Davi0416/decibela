# Changelog

## 2.1.0 (2026-12-07)
### Added
- Sound made with the Web Audio API is controlled, such as in Duolingo and current Google Meet calls.
- Media played without being added to the page is controlled, such as voice messages in WhatsApp Web.
### Changed
- The extension ID is fixed, so updating over an installed version keeps the stored volumes.

## 2.0.0 (2026-12-01)
Renamed to Decibela.
### Added
- Stored volume is applied automatically when a site is opened, without clicking the extension.
- Volume shown on the extension icon.
- Change the volume by scrolling in the pop-up, with `Alt+Shift+Up/Down`, or by scrolling on the page while holding `Alt+Shift`.
- Presets, reset button and light and dark theme in the redesigned pop-up.
- Calls in Google Meet and other media that can only be lowered are supported, limited to 100.
### Changed
- Migrated to Manifest V3, Chrome and Edge no longer load Manifest V2 extensions.
- Audio is controlled per page instead of capturing the tab, so the pop-up does not need to be opened.
- New icon, interface in Portuguese.

## 1.1.0 (2018-09-29)
### Added
- Preemptively added support for `browser` namespace for when other browsers implement the tabCapture API.
- `CHANGELOG.md` added.
- Installation instructions added to `README.md`.
- Screenshots added of the popup being used on Bandcamp and YouTube. The screenshots also show the updated Google Chrome browser and popup style.
### Changed
- Switched from MIT to ISC license.
- Restructured files, now code is in separate `src` directory.
- Cleaned up styling to resemble the new Google Chrome browser style more.
### Removed
- Old screenshot removed.
- `.crx` build removed.

## 1.0.2
### Changed
- Cleaned up styling to resemble the Google Chrome browser style more.

## 1.0.1 (2017-10-26)
### Added
- Close button added to the popup.
### Changed
- Automatically disable the capturing when volume is set to `100`.

## 1.0.0 (2017-10-25)
Initial release.