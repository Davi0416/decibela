// Get platform specific interface object.
let platform = typeof browser !== 'undefined' ? browser : chrome;

// Volume changes per domain that have not been stored yet.
const pending = {};

function getVolume(domain, callback) {
	if (pending[domain]) {
		callback(pending[domain].volume);
		return;
	}
	platform.storage.sync.get(domain, function(items) {
		callback(Number(items[domain] || 100));
	});
}

// Highest volume for the tab, 100 when it plays media that can only be lowered, such as calls in Google Meet.
function getMax(tabId, callback) {
	platform.tabs.sendMessage(tabId, { type: 'limited' }).then(function(limited) {
		callback(limited === true ? 100 : 200);
	}, function() {
		// No frame answered, so none is limited.
		callback(200);
	});
}

// Apply the volume to the tab right away, but only store it once changes settle, since storage.sync allows few writes per minute.
function setVolume(domain, tabId, volume) {
	platform.tabs.sendMessage(tabId, { volume: volume }).catch(function() {});

	if (pending[domain]) {
		clearTimeout(pending[domain].timer);
	}
	pending[domain] = {
		volume: volume,
		timer: setTimeout(function() {
			delete pending[domain];
			// The default of 100 does not need to be remembered.
			if (volume === 100) {
				platform.storage.sync.remove(domain);
				return;
			}
			let items = {};
			items[domain] = String(volume);
			platform.storage.sync.set(items);
		}, 500),
	};
}

platform.runtime.onMessage.addListener(function(request, sender, sendResponse) {
	// Show the volume the page applied on the icon of its tab, nothing for the default of 100.
	if (request.type === 'badge' && sender.tab) {
		let volume = Number(request.volume);
		platform.action.setBadgeText({ tabId: sender.tab.id, text: volume === 100 ? '' : String(volume) });
	}
	else if (request.type === 'get') {
		getVolume(request.domain, function(volume) {
			getMax(request.tabId, function(max) {
				sendResponse({ volume: volume, max: max });
			});
		});
		return true;
	}
	else if (request.type === 'set') {
		setVolume(request.domain, request.tabId, request.volume);
	}
	else if (request.type === 'step' && sender.tab) {
		step(request.domain, sender.tab.id, request.delta);
	}
});

// Change the volume by a step, queued so quick steps each start from the previous one.
let steps = Promise.resolve();
function step(domain, tabId, delta) {
	steps = steps.then(function() {
		return new Promise(function(resolve) {
			getVolume(domain, function(volume) {
				getMax(tabId, function(max) {
					volume = Math.min(volume, max) + delta;
					setVolume(domain, tabId, Math.min(max, Math.max(0, volume)));
					resolve();
				});
			});
		});
	});
}

// Keyboard shortcuts change the volume of the current site in steps of 5.
platform.commands.onCommand.addListener(function(command, tab) {
	if (!tab || !/^https?:/i.test(tab.url || '')) {
		return;
	}
	// Get domain, same as the content script.
	let domain = new URL(tab.url).hostname.replace(/^www\./i, '');

	step(domain, tab.id, command === 'volume-up' ? 5 : -5);
});