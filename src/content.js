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
// Original volume per media element whose own volume has been lowered.
const ownVolumes = new WeakMap();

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

// Scale the element's own volume, which can only lower it. Restores the original volume at a value of 1.
function setOwnVolume(media, value) {
	if (!ownVolumes.has(media)) {
		if (value === 1) {
			return;
		}
		ownVolumes.set(media, media.volume);
	}
	media.volume = ownVolumes.get(media) * value;
	if (value === 1) {
		ownVolumes.delete(media);
	}
}

// Media that plays without being added to the page, handed over by page.js.
let looseMedia = [];
function getMedia() {
	looseMedia = looseMedia.filter(function(reference) {
		return reference.deref();
	});
	let media = Array.from(document.querySelectorAll('audio, video'));
	looseMedia.forEach(function(reference) {
		let element = reference.deref();
		if (!element.isConnected) {
			media.push(element);
		}
	});
	return media;
}

// Whether audible media is playing that can only be lowered, which limits the volume to 100.
function isLimited() {
	return getMedia().some(function(media) {
		return !media.muted && (media.currentSrc || media.srcObject) && !canRoute(media);
	});
}

function apply(media) {
	let gainFilter = gainFilters.get(media);
	if (gainFilter) {
		gainFilter.gain.value = gain;
		return;
	}
	// Media that can not be routed, such as calls in Google Meet, can only be lowered with its own volume.
	if (!canRoute(media)) {
		setOwnVolume(media, Math.min(gain, 1));
		return;
	}
	setOwnVolume(media, 1);
	// Leave media untouched until the volume differs from the default.
	if (gain === 1) {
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
	getMedia().forEach(apply);
}

// Map the volume from 0-100 to 0-1 and scale it exponentially.
function setVolume(volume) {
	gain = volume === undefined ? 1 : Math.pow(volume / 100, 2);
	applyAll();
	// Pass the gain to page.js for sound made with the Web Audio API.
	document.dispatchEvent(new CustomEvent('decibela-gain', { detail: gain }));
	// Let the background show the volume on the icon of this tab.
	if (window === window.top) {
		platform.runtime.sendMessage({ type: 'badge', volume: volume === undefined ? 100 : volume });
	}
}

// Apply to media as it starts playing.
function onPlay(event) {
	apply(event.target);
}
document.addEventListener('play', onPlay, true);

// Apply to media as it is added to the page, some sites such as Google Meet start playing it before adding it.
new MutationObserver(function(records) {
	if (gain === 1) {
		return;
	}
	records.forEach(function(record) {
		record.addedNodes.forEach(function(node) {
			if (node.nodeType !== Node.ELEMENT_NODE) {
				return;
			}
			if (node.matches('audio, video')) {
				apply(node);
			}
			else if (node.firstElementChild) {
				node.querySelectorAll('audio, video').forEach(apply);
			}
		});
	});
}).observe(document, { childList: true, subtree: true });

// When the site changes the volume of media lowered with its own volume, lower the new volume instead.
function onVolumeChange(event) {
	let media = event.target;
	if (!ownVolumes.has(media)) {
		return;
	}
	let value = Math.min(gain, 1);
	if (Math.abs(media.volume - ownVolumes.get(media) * value) > 0.001) {
		ownVolumes.set(media, media.volume);
		media.volume = media.volume * value;
	}
}
document.addEventListener('volumechange', onVolumeChange, true);

// Media not on the page only sends events to itself, so listen on it directly. Its source is known once it plays.
document.addEventListener('decibela-media', function(event) {
	let media = event.relatedTarget;
	looseMedia.push(new WeakRef(media));
	media.addEventListener('play', onPlay);
	media.addEventListener('volumechange', onVolumeChange);
});

// Browsers only let an audio context start after the user interacts with the page.
function resume() {
	if (audioContext && audioContext.state === 'suspended') {
		audioContext.resume();
	}
}
window.addEventListener('pointerdown', resume, true);
window.addEventListener('keydown', resume, true);

// Alt+Shift+scroll on the page changes the volume of the site in steps of 5.
function onWheel(event) {
	if (!event.altKey || !event.shiftKey) {
		return;
	}
	// Prevent scrolling. With Shift held the browser may turn the scroll horizontal.
	event.preventDefault();
	let delta = event.deltaY || event.deltaX;
	platform.runtime.sendMessage({ type: 'step', domain: domain, delta: delta < 0 ? 5 : -5 });
}
// The wheel listener only exists while both keys are held, since a listener that can cancel scrolling slows down scrolling.
let wheelListening = false;
function listenWheel(event) {
	let held = Boolean(event.altKey && event.shiftKey);
	if (held === wheelListening) {
		return;
	}
	wheelListening = held;
	if (held) {
		window.addEventListener('wheel', onWheel, { capture: true, passive: false });
	}
	else {
		window.removeEventListener('wheel', onWheel, { capture: true });
	}
}
window.addEventListener('keydown', listenWheel, true);
window.addEventListener('keyup', listenWheel, true);
window.addEventListener('blur', listenWheel);

// Changes from the popup and shortcuts arrive right away, before they are stored.
platform.runtime.onMessage.addListener(function(request, sender, sendResponse) {
	if (request.volume !== undefined) {
		setVolume(request.volume);
	}
	// Only frames that are limited answer, the first answer reaches the sender.
	else if (request.type === 'limited' && isLimited()) {
		sendResponse(true);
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
