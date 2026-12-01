// Get platform specific interface object.
let platform = typeof browser !== 'undefined' ? browser : chrome;

// Domain the volume is stored under, same as the popup uses. Inside iframes use the top page's domain.
let host = location.hostname;
try {
	let origins = location.ancestorOrigins;
	if (origins && origins.length) {
		host = new URL(origins[origins.length - 1]).hostname;
	}
} catch (error) {}
const domain = host.replace(/^www\./i, '');

// Current gain, 1 is the default volume of 100.
let gain = 1;
let audioContext;
// Gain filter per media element that has been routed through the audio context.
const gainFilters = new WeakMap();

// Cross-origin media without CORS outputs silence through the audio context, so only route media that is safe.
function canRoute(media) {
	if (!media.currentSrc) {
		return false;
	}
	if (media.crossOrigin !== null) {
		return true;
	}
	let url = new URL(media.currentSrc, location.href);
	return url.protocol === 'blob:' || url.protocol === 'data:' || url.origin === location.origin;
}

function apply(media) {
	let gainFilter = gainFilters.get(media);
	if (gainFilter) {
		gainFilter.gain.value = gain;
		return;
	}
	// Leave media untouched until the volume differs from the default.
	if (gain === 1 || !canRoute(media)) {
		return;
	}
	if (!audioContext) {
		audioContext = new AudioContext();
		audioContext.onstatechange = applyAll;
	}
	// A suspended context outputs silence, so wait until the browser allows it to run.
	if (audioContext.state !== 'running') {
		audioContext.resume();
		return;
	}
	try {
		let source = audioContext.createMediaElementSource(media);
		gainFilter = audioContext.createGain();
		gainFilter.gain.value = gain;
		source.connect(gainFilter).connect(audioContext.destination);
		gainFilters.set(media, gainFilter);
	} catch (error) {
		// The page already routes this element through its own audio context.
	}
}

function applyAll() {
	document.querySelectorAll('audio, video').forEach(apply);
}

// Map the volume from 0-100 to 0-1 and scale it exponentially.
function setVolume(volume) {
	gain = volume === undefined ? 1 : Math.pow(volume / 100, 2);
	applyAll();
	// Let the background show the volume on the icon of this tab.
	if (window === window.top) {
		platform.runtime.sendMessage({ type: 'badge', volume: volume === undefined ? 100 : volume });
	}
}

// Apply to media as it starts playing.
document.addEventListener('play', function(event) {
	apply(event.target);
}, true);

// Browsers only let an audio context start after the user interacts with the page.
function resume() {
	if (audioContext && audioContext.state === 'suspended') {
		audioContext.resume();
	}
}
window.addEventListener('pointerdown', resume, true);
window.addEventListener('keydown', resume, true);

// Changes from the popup and shortcuts arrive right away, before they are stored.
platform.runtime.onMessage.addListener(function(request) {
	if (request.volume !== undefined) {
		setVolume(request.volume);
	}
});

// Load the stored volume and follow changes stored for this site, also from other tabs.
platform.storage.sync.get(domain, function(items) {
	setVolume(items[domain]);
});
platform.storage.onChanged.addListener(function(changes, area) {
	if (area === 'sync' && changes[domain]) {
		setVolume(changes[domain].newValue);
	}
});
