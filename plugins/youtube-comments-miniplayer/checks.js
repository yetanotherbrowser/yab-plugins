// The close button was added and the player container this plugin moves exists.
boost.check('miniReady', () => !!document.getElementById('yab-mini-close') && !!document.querySelector('ytd-watch-flexy #player-container-inner > #player-container'));
