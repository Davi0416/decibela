# Tab Volume

Tab volume allows you to control volume levels per tab in in the browser. The volume levels are mapped exponentially this means 50 is a gain of 0.25, 100 is a gain of 1, and 200 is a gain of 4. It remembers the selected volume level for each domain, also after closing the tab or browser, and applies it automatically when the site is opened again. The volume of a site other than 100 is shown on the extension icon. It can be changed by scrolling in the pop-up, by scrolling on the page while holding `Alt+Shift`, or with the keyboard shortcuts `Alt+Shift+Up` and `Alt+Shift+Down`, these can be changed at `chrome://extensions/shortcuts`.

The extension works by routing the audio and video elements of the page through a gain filter that is controlled by the pop-up. Media that can not be routed, such as calls in Google Meet or media loaded from another domain without CORS, can only be lowered with its own volume, so on those pages the volume is limited to 100. Until the browser allows the page to play audio, usually after the first click or key press on the page, the default volume is used.

## Screenshots

<div align="center">

  [![Screenshot Chrome Bandcamp](screenshots/chrome-bandcamp.png)](https://toe-music.bandcamp.com/album/the-book-about-my-idle-plot-on-a-vague-anxiety)
  
  [![Screenshot Chrome YouTube](screenshots/chrome-youtube.png)](https://youtu.be/FGBhQbmPwH8)
  
</div>

## Compatibility

The add-on uses Manifest V3 and works on Chromium based browsers such as Google Chrome and Microsoft Edge.

## Install

Clone the repository to the a directory on your local drive.

```
git clone git@github.com:RedKenrok/Browser-TabVolume.git
```

Then install the add-on to your browser.

On Google Chrome:
1. Go to `chrome://extensions` using the URL bar.
2. In the top right enable `Developer mode`.
3. Click on `Load unpacked`, navigate to the location of the repository.
4. Select the `src` directory and click on `ok`.

## License

[ISC license](https://github.com/RedKenrok/Browser-TabVolume/blob/master/LICENSE)