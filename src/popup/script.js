// Get platform specific interface object.
let platform = typeof browser !== 'undefined' ? browser : chrome;

// Setup extension.
document.addEventListener('DOMContentLoaded', function() {
	platform.tabs.query({active: true, currentWindow: true}, function(tabs) {
		let tab = tabs[0];
		let root = document.documentElement;
		let number = document.getElementById('number');
		let range = document.getElementById('range');
		let presets = document.querySelectorAll('[data-volume]');
		// Highest volume, 100 on pages playing media that can only be lowered.
		let max = 200;

		// Apply volume to interface.
		function show(volume) {
			number.value = volume;
			range.value = volume;
			root.style.setProperty('--position', volume / max);
			root.dataset.level = volume == 0 ? 'mute' : volume < 100 ? 'low' : volume == 100 ? 'default' : 'boost';
			document.getElementById('status').textContent = volume == 0 ? 'Mudo' : volume < 100 ? 'Reduzido' : volume == 100 ? 'Normal' : 'Amplificado';
			presets.forEach(function(preset) {
				preset.classList.toggle('active', preset.dataset.volume == volume);
			});
		}

		// Only web pages run the content script that controls the audio.
		if (!/^https?:/i.test(tab.url || '')) {
			show(100);
			root.classList.add('unavailable');
			document.getElementById('domain').textContent = 'Indisponível nesta página';
			document.querySelectorAll('input, button').forEach(function(element) {
				element.disabled = true;
			});
			return;
		}

		// Get domain, same as the content script.
		let domain = new URL(tab.url).hostname.replace(/^www\./i, '');
		document.getElementById('domain').textContent = domain;
		if (tab.favIconUrl) {
			let favicon = document.getElementById('favicon');
			favicon.addEventListener('load', function() {
				favicon.hidden = false;
			});
			favicon.src = tab.favIconUrl;
		}

		// Apply volume to interface and page, the background stores it.
		function set(volume) {
			volume = Math.round(Math.min(max, Math.max(0, volume)));
			show(volume);
			platform.runtime.sendMessage({ type: 'set', domain: domain, tabId: tab.id, volume: volume });
		}

		range.addEventListener('input', function() {
			set(Number(range.value));
		});
		number.addEventListener('change', function() {
			if (number.value === '') {
				show(Number(range.value));
				return;
			}
			set(Number(number.value));
		});
		presets.forEach(function(preset) {
			preset.addEventListener('click', function() {
				set(Number(preset.dataset.volume));
			});
		});
		document.getElementById('reset').addEventListener('click', function() {
			set(100);
		});
		// Scrolling anywhere in the popup changes the volume in steps of 5.
		document.addEventListener('wheel', function(event) {
			event.preventDefault();
			set(Number(range.value) + (event.deltaY < 0 ? 5 : -5));
		}, { passive: false });

		// Get volume level from the background, which knows changes not stored yet.
		platform.runtime.sendMessage({ type: 'get', domain: domain, tabId: tab.id }, function(response) {
			if (response.max < 200) {
				max = response.max;
				range.max = max;
				number.max = max;
				let scale = document.querySelector('.scale').children;
				scale[1].textContent = max / 2;
				scale[2].textContent = max;
				presets.forEach(function(preset) {
					preset.disabled = preset.dataset.volume > max;
				});
				document.getElementById('limit').hidden = false;
			}
			show(Math.min(response.volume, max));
		});
	});
});