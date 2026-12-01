// Get platform specific interface object.
let platform = chrome ? chrome : browser;

// Setup extension.
document.addEventListener('DOMContentLoaded', function() {
	platform.tabs.query({active: true, currentWindow: true}, function(tabs) {
		// Get domain.
		let domain = tabs[0].url.match(/^(?:https?:\/\/)?(?:[^@\n]+@)?(?:www\.)?([^:\/\n]+)/im)[1];
		
		// Get input fields.
		let input = document.getElementById('interface').children;
		// Add input change event.
		for (let i = 0; i < input.length; i++) {
			input[i].addEventListener('change', function() {
				// Set value to other input field.
				for (let j = 0; j < input.length; j++) {
					if (input[j] === this) {
						continue;
					}
					input[j].value = this.value;
				}
				
				// Store value level, the content script applies it to the page.
				let items = {};
				items[domain] = this.value;
				platform.storage.sync.set(items);
			});
		}
		// Scrolling anywhere in the popup changes the volume in steps of 5.
		document.addEventListener('wheel', function(event) {
			event.preventDefault();
			let volume = Number(input[0].value) + (event.deltaY < 0 ? 5 : -5);
			volume = Math.min(200, Math.max(0, volume));
			for (let j = 0; j < input.length; j++) {
				input[j].value = volume;
			}
			let items = {};
			items[domain] = String(volume);
			platform.storage.sync.set(items);
		}, { passive: false });
		// Add button click event.
		document.getElementById('stop').addEventListener('click', function() {
			// Forget the stored volume so the site returns to the default of 100.
			platform.storage.sync.remove(domain);
			// Exit the window.
			window.close();
		});
		
		// Get volume level from storage.
		platform.storage.sync.get(domain, function(items) {
			// If no volume level given set default of 100.
			let volume = items[domain];
			if (!volume) {
				volume = 100;
			}
			
			// Apply volume to interface.
			for (let k = 0; k < input.length; k++) {
				input[k].value = volume;
			}
		});
	});
});