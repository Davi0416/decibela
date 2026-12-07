// Runs in the page's own JavaScript world to reach sound made with the Web Audio API, such as in Duolingo,
// which never passes through an audio or video element. Sound sent to the speakers goes through a gain per
// audio context instead, set by the content script.
(function() {
	let gain = 1;
	// Gain per audio context, and weak references to all of them to update their value.
	const gains = new WeakMap();
	const references = [];
	const connect = AudioNode.prototype.connect;
	const disconnect = AudioNode.prototype.disconnect;

	function getGain(context) {
		let node = gains.get(context);
		if (!node) {
			node = context.createGain();
			node.gain.value = gain;
			connect.call(node, context.destination);
			gains.set(context, node);
			references.push(new WeakRef(node));
		}
		return node;
	}

	// Offline rendering is not played, so only the speakers of a regular audio context are rerouted.
	function reroute(args) {
		let target = args[0];
		if (target instanceof AudioDestinationNode && target.context instanceof AudioContext) {
			args[0] = getGain(target.context);
		}
		return args;
	}
	AudioNode.prototype.connect = function() {
		return connect.apply(this, reroute(Array.from(arguments)));
	};
	AudioNode.prototype.disconnect = function() {
		return disconnect.apply(this, reroute(Array.from(arguments)));
	};

	// Media that is never added to the page, such as new Audio() in WhatsApp, sends no events the content script
	// can hear, so hand it over once when it plays. Event targets reach the content script, other objects do not.
	const play = HTMLMediaElement.prototype.play;
	const handedOver = new WeakSet();
	HTMLMediaElement.prototype.play = function() {
		if (!this.isConnected && !handedOver.has(this)) {
			handedOver.add(this);
			document.dispatchEvent(new MouseEvent('decibela-media', { relatedTarget: this }));
		}
		return play.apply(this, arguments);
	};

	document.addEventListener('decibela-gain', function(event) {
		gain = event.detail;
		references.forEach(function(reference) {
			let node = reference.deref();
			if (node) {
				node.gain.value = gain;
			}
		});
	});
})();
