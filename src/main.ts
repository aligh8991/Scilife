import { Game } from './game';

// Prevent default touch behaviors that interfere with game
document.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
document.addEventListener('gesturestart', (e) => e.preventDefault());

new Game();
