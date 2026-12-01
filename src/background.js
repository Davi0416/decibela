// Get platform specific interface object.
let platform = typeof browser !== 'undefined' ? browser : chrome;

// Show the volume the page applied on the icon of its tab, nothing for the default of 100.
platform.runtime.onMessage.addListener(function(request, sender) {
	if (!sender.tab) {
		return;
	}
	let volume = Number(request.volume);
	platform.action.setBadgeText({ tabId: sender.tab.id, text: volume === 100 ? '' : String(volume) });
});

// Keyboard shortcuts change the volume of the current site in steps of 5.
platform.commands.onCommand.addListener(function(command, tab) {
	if (!tab || !tab.url) {
		return;
	}
	// Get domain, same as the popup.
	let match = tab.url.match(/^(?:https?:\/\/)?(?:[^@\n]+@)?(?:www\.)?([^:\/\n]+)/im);
	if (!match) {
		return;
	}
	let domain = match[1];

	platform.storage.sync.get(domain, function(items) {
		let volume = Number(items[domain] || 100) + (command === 'volume-up' ? 5 : -5);
		volume = Math.min(200, Math.max(0, volume));
		// Store value level, the content script applies it to the page.
		let update = {};
		update[domain] = String(volume);
		platform.storage.sync.set(update);
	});
});
