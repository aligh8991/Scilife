import Phaser from 'phaser';

/**
 * First scene – minimal setup, then hand off to Preload.
 */
export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    // Nothing heavy here
  }

  create(): void {
    this.scene.start('PreloadScene');
  }
}
