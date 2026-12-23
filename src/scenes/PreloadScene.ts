import Phaser from 'phaser';

/**
 * Loads all assets and generates placeholder textures.
 * Real pixel art from the nb3 pipeline will replace these later.
 */
export class PreloadScene extends Phaser.Scene {
  constructor() {
    super({ key: 'PreloadScene' });
  }

  preload(): void {
    // Progress bar
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    const progressBox = this.add.graphics();
    progressBox.fillStyle(0x1a1a2e, 0.8);
    progressBox.fillRect(width / 2 - 160, height / 2 - 25, 320, 50);

    const progressBar = this.add.graphics();

    const loadingText = this.add
      .text(width / 2, height / 2 - 50, 'Loading Scilife...', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '20px',
        color: '#00f0ff',
      })
      .setOrigin(0.5);

    this.load.on('progress', (value: number) => {
      progressBar.clear();
      progressBar.fillStyle(0x00f0ff, 1);
      progressBar.fillRect(width / 2 - 150, height / 2 - 15, 300 * value, 30);
    });

    this.load.on('complete', () => {
      progressBar.destroy();
      progressBox.destroy();
      loadingText.destroy();
    });

    // Generate placeholder textures (no external files yet)
    this.createPlaceholderTextures();
  }

  private createPlaceholderTextures(): void {
    // Player (cyan silhouette)
    const playerGfx = this.make.graphics({ x: 0, y: 0 });
    playerGfx.fillStyle(0x00f0ff, 1);
    playerGfx.fillRoundedRect(8, 0, 32, 48, 4); // body
    playerGfx.fillStyle(0x0088aa, 1);
    playerGfx.fillCircle(24, 12, 10); // head
    playerGfx.generateTexture('player-placeholder', 48, 64);
    playerGfx.destroy();

    // Floor tile (dark cyber)
    const floorGfx = this.make.graphics({ x: 0, y: 0 });
    floorGfx.fillStyle(0x1a1a2e, 1);
    floorGfx.fillRect(0, 0, 64, 64);
    floorGfx.lineStyle(1, 0x2a2a4e, 0.6);
    floorGfx.strokeRect(0, 0, 64, 64);
    floorGfx.generateTexture('floor-tile', 64, 64);
    floorGfx.destroy();

    // Wall
    const wallGfx = this.make.graphics({ x: 0, y: 0 });
    wallGfx.fillStyle(0x12121f, 1);
    wallGfx.fillRect(0, 0, 64, 96);
    wallGfx.lineStyle(2, 0x00f0ff, 0.3);
    wallGfx.strokeRect(0, 0, 64, 96);
    wallGfx.generateTexture('wall-tile', 64, 96);
    wallGfx.destroy();

    // Simple furniture placeholders
    this.createFurniturePlaceholders();
  }

  private createFurniturePlaceholders(): void {
    // Bed
    const bed = this.make.graphics({ x: 0, y: 0 });
    bed.fillStyle(0x2a1a3e, 1);
    bed.fillRoundedRect(0, 0, 96, 64, 4);
    bed.fillStyle(0x4a3a6e, 1);
    bed.fillRect(8, 8, 40, 48); // pillow area
    bed.generateTexture('furniture-bed', 96, 64);
    bed.destroy();

    // Desk / gaming setup
    const desk = this.make.graphics({ x: 0, y: 0 });
    desk.fillStyle(0x1e1e2e, 1);
    desk.fillRect(0, 20, 80, 40);
    desk.fillStyle(0x00f0ff, 0.8);
    desk.fillRect(10, 0, 60, 24); // monitor glow
    desk.generateTexture('furniture-desk', 80, 64);
    desk.destroy();

    // Fridge
    const fridge = this.make.graphics({ x: 0, y: 0 });
    fridge.fillStyle(0x2a2a3a, 1);
    fridge.fillRoundedRect(0, 0, 48, 80, 2);
    fridge.fillStyle(0x00f0ff, 0.4);
    fridge.fillRect(8, 12, 32, 8);
    fridge.generateTexture('furniture-fridge', 48, 80);
    fridge.destroy();

    // Couch
    const couch = this.make.graphics({ x: 0, y: 0 });
    couch.fillStyle(0x3a2a4e, 1);
    couch.fillRoundedRect(0, 16, 112, 40, 6);
    couch.fillRect(0, 0, 16, 56); // arm
    couch.fillRect(96, 0, 16, 56);
    couch.generateTexture('furniture-couch', 112, 56);
    couch.destroy();
  }

  create(): void {
    this.scene.start('ApartmentScene');
  }
}
