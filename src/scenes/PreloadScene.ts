import Phaser from 'phaser';

/**
 * Generates improved cyberpunk-styled placeholders
 * inspired by the 64px netrunner + neon apartment concepts.
 */
export class PreloadScene extends Phaser.Scene {
  constructor() {
    super({ key: 'PreloadScene' });
  }

  preload(): void {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    const progressBox = this.add.graphics();
    progressBox.fillStyle(0x0a0a18, 0.9);
    progressBox.fillRoundedRect(width / 2 - 170, height / 2 - 30, 340, 60, 8);

    const progressBar = this.add.graphics();

    const loadingText = this.add
      .text(width / 2, height / 2 - 70, 'SCILIFE', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '32px',
        color: '#00f0ff',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    const subText = this.add
      .text(width / 2, height / 2 + 50, 'Loading apartment...', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '16px',
        color: '#8888aa',
      })
      .setOrigin(0.5);

    this.load.on('progress', (value: number) => {
      progressBar.clear();
      progressBar.fillStyle(0x00f0ff, 1);
      progressBar.fillRoundedRect(width / 2 - 160, height / 2 - 18, 320 * value, 36, 6);
    });

    this.load.on('complete', () => {
      progressBar.destroy();
      progressBox.destroy();
      loadingText.destroy();
      subText.destroy();
    });

    this.createAllTextures();
  }

  private createAllTextures(): void {
    this.createPlayer();
    this.createFloor();
    this.createWall();
    this.createBed();
    this.createDesk();
    this.createFridge();
    this.createCouch();
    this.createWindow();
    this.createPlant();
    this.createRug();
  }

  // ---------- Player (64×64) ----------
  private createPlayer(): void {
    const g = this.make.graphics({ x: 0, y: 0 });

    // Legs
    g.fillStyle(0x111122, 1);
    g.fillRect(22, 48, 9, 16);
    g.fillRect(33, 48, 9, 16);

    // Body / jacket
    g.fillStyle(0x1a1a2e, 1);
    g.fillRoundedRect(18, 22, 28, 28, 3);

    // Neon jacket lines
    g.lineStyle(2, 0x00f0ff, 0.95);
    g.lineBetween(20, 28, 44, 28);
    g.lineBetween(20, 36, 44, 36);
    g.lineStyle(1, 0xff00aa, 0.6);
    g.lineBetween(20, 32, 44, 32);

    // Head
    g.fillStyle(0xe8c4a8, 1);
    g.fillCircle(32, 15, 11);

    // Hair
    g.fillStyle(0x1a1a28, 1);
    g.fillRoundedRect(20, 3, 24, 13, 4);
    g.fillRect(18, 10, 6, 8); // side

    // Cyan visor
    g.fillStyle(0x00f0ff, 1);
    g.fillRect(34, 12, 11, 6);
    g.fillStyle(0x88ffff, 0.7);
    g.fillRect(35, 13, 9, 2);

    g.generateTexture('player-placeholder', 64, 64);
    g.destroy();
  }

  // ---------- Floor ----------
  private createFloor(): void {
    const g = this.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x0e0e1a, 1);
    g.fillRect(0, 0, 64, 64);

    // Subtle grid
    g.lineStyle(1, 0x1c1c32, 0.7);
    g.strokeRect(0, 0, 64, 64);

    // Faint neon edge
    g.lineStyle(1, 0x00f0ff, 0.12);
    g.strokeRect(1, 1, 62, 62);

    g.generateTexture('floor-tile', 64, 64);
    g.destroy();
  }

  // ---------- Wall ----------
  private createWall(): void {
    const g = this.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x0a0a14, 1);
    g.fillRect(0, 0, 64, 96);

    // Neon horizontal strip
    g.fillStyle(0x00f0ff, 0.4);
    g.fillRect(0, 18, 64, 3);
    g.fillStyle(0xff00aa, 0.25);
    g.fillRect(0, 22, 64, 2);

    // Panel division
    g.lineStyle(1, 0x161628, 1);
    g.lineBetween(32, 0, 32, 96);
    g.lineBetween(0, 50, 64, 50);

    g.generateTexture('wall-tile', 64, 96);
    g.destroy();
  }

  // ---------- Bed ----------
  private createBed(): void {
    const g = this.make.graphics({ x: 0, y: 0 });

    // Frame
    g.fillStyle(0x1a1528, 1);
    g.fillRoundedRect(0, 12, 120, 52, 4);

    // Mattress
    g.fillStyle(0x2a2040, 1);
    g.fillRoundedRect(6, 18, 108, 40, 3);

    // Pillow
    g.fillStyle(0x3a2a55, 1);
    g.fillRoundedRect(10, 20, 36, 20, 3);

    // Neon underglow
    g.fillStyle(0x00f0ff, 0.35);
    g.fillRect(8, 58, 104, 4);
    g.fillStyle(0xff00aa, 0.2);
    g.fillRect(8, 62, 104, 2);

    g.generateTexture('furniture-bed', 120, 64);
    g.destroy();
  }

  // ---------- Desk + glowing monitor ----------
  private createDesk(): void {
    const g = this.make.graphics({ x: 0, y: 0 });

    // Desk surface
    g.fillStyle(0x14141f, 1);
    g.fillRect(0, 36, 100, 28);

    // Legs
    g.fillStyle(0x0e0e18, 1);
    g.fillRect(8, 64, 8, 12);
    g.fillRect(84, 64, 8, 12);

    // Monitor back
    g.fillStyle(0x0a0a12, 1);
    g.fillRect(14, 4, 72, 34);

    // Screen glow
    g.fillStyle(0x00f0ff, 0.75);
    g.fillRect(18, 8, 64, 26);
    g.fillStyle(0x88ffff, 0.4);
    g.fillRect(20, 10, 60, 8);

    // Magenta UI accent
    g.fillStyle(0xff00aa, 0.6);
    g.fillRect(22, 22, 24, 5);
    g.fillStyle(0x00f0ff, 0.5);
    g.fillRect(50, 22, 18, 5);

    g.generateTexture('furniture-desk', 100, 76);
    g.destroy();
  }

  // ---------- Fridge ----------
  private createFridge(): void {
    const g = this.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x1c1c2a, 1);
    g.fillRoundedRect(0, 0, 52, 90, 3);

    // Door split
    g.lineStyle(1, 0x2a2a3a, 1);
    g.lineBetween(0, 48, 52, 48);

    // Neon handle / indicator
    g.fillStyle(0x00f0ff, 0.5);
    g.fillRect(40, 20, 4, 18);
    g.fillStyle(0xff00aa, 0.3);
    g.fillRect(8, 12, 28, 4);

    g.generateTexture('furniture-fridge', 52, 90);
    g.destroy();
  }

  // ---------- Couch ----------
  private createCouch(): void {
    const g = this.make.graphics({ x: 0, y: 0 });

    // Seat
    g.fillStyle(0x221a32, 1);
    g.fillRoundedRect(12, 24, 120, 36, 5);

    // Back
    g.fillStyle(0x1a1428, 1);
    g.fillRoundedRect(12, 8, 120, 24, 4);

    // Arms
    g.fillStyle(0x2a2040, 1);
    g.fillRect(0, 8, 16, 56);
    g.fillRect(128, 8, 16, 56);

    // Neon accent
    g.fillStyle(0x00f0ff, 0.2);
    g.fillRect(18, 28, 108, 6);

    g.generateTexture('furniture-couch', 144, 64);
    g.destroy();
  }

  // ---------- Window (city neon) ----------
  private createWindow(): void {
    const g = this.make.graphics({ x: 0, y: 0 });

    // Frame
    g.fillStyle(0x0a0a14, 1);
    g.fillRect(0, 0, 96, 72);

    // Glass
    g.fillStyle(0x101028, 1);
    g.fillRect(6, 6, 84, 60);

    // City lights
    g.fillStyle(0x00f0ff, 0.6);
    g.fillRect(14, 14, 6, 18);
    g.fillRect(28, 20, 5, 12);
    g.fillStyle(0xff00aa, 0.5);
    g.fillRect(48, 12, 7, 22);
    g.fillRect(68, 18, 5, 14);
    g.fillStyle(0x00ff9f, 0.4);
    g.fillRect(22, 40, 8, 10);
    g.fillRect(55, 38, 6, 14);

    // Rain streaks (simple)
    g.lineStyle(1, 0x88aaff, 0.3);
    g.lineBetween(20, 10, 18, 30);
    g.lineBetween(40, 8, 38, 28);
    g.lineBetween(70, 12, 68, 32);

    g.generateTexture('furniture-window', 96, 72);
    g.destroy();
  }

  // ---------- Plant ----------
  private createPlant(): void {
    const g = this.make.graphics({ x: 0, y: 0 });
    // Pot
    g.fillStyle(0x2a1a30, 1);
    g.fillRect(8, 28, 24, 20);
    // Leaves
    g.fillStyle(0x00cc88, 1);
    g.fillCircle(12, 18, 10);
    g.fillCircle(28, 16, 11);
    g.fillCircle(20, 10, 9);
    g.generateTexture('furniture-plant', 40, 48);
    g.destroy();
  }

  // ---------- Rug ----------
  private createRug(): void {
    const g = this.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x1a1030, 1);
    g.fillRoundedRect(0, 0, 160, 80, 6);
    g.lineStyle(2, 0x00f0ff, 0.3);
    g.strokeRoundedRect(4, 4, 152, 72, 4);
    g.generateTexture('furniture-rug', 160, 80);
    g.destroy();
  }

  create(): void {
    this.scene.start('ApartmentScene');
  }
}
