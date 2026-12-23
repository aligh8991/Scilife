import Phaser from 'phaser';
import { Player } from '../objects/Player';
import { TimeSystem } from '../systems/TimeSystem';
import { InventorySystem } from '../systems/InventorySystem';
import { ActivitySystem } from '../systems/ActivitySystem';
import { TimeOfDay } from '../types';

/**
 * Starting location – Player's apartment.
 * Landscape 1280×720 logical resolution.
 */
export class ApartmentScene extends Phaser.Scene {
  private player!: Player;
  private timeSystem!: TimeSystem;
  private inventory!: InventorySystem;
  private activities!: ActivitySystem;

  // UI elements
  private timeText!: Phaser.GameObjects.Text;
  private moneyText!: Phaser.GameObjects.Text;
  private activityPanel!: Phaser.GameObjects.Container;
  private isActivityPanelOpen = false;

  // Lighting overlay for time-of-day
  private lightOverlay!: Phaser.GameObjects.Rectangle;

  constructor() {
    super({ key: 'ApartmentScene' });
  }

  create(): void {
    this.timeSystem = new TimeSystem(8); // start at 08:00
    this.inventory = new InventorySystem();
    this.activities = new ActivitySystem();

    this.createRoom();
    this.createPlayer();
    this.createUI();
    this.createLighting();
    this.setupInput();

    // Camera follows player with soft bounds
    this.cameras.main.startFollow(this.player, true, 0.08, 0.08);
    this.cameras.main.setBounds(0, 0, 1280, 720);
  }

  private createRoom(): void {
    // Floor grid
    for (let x = 0; x < 20; x++) {
      for (let y = 0; y < 12; y++) {
        this.add.image(x * 64 + 32, y * 64 + 32, 'floor-tile').setDepth(0);
      }
    }

    // Simple walls (top and sides)
    for (let x = 0; x < 20; x++) {
      this.add.image(x * 64 + 32, 32, 'wall-tile').setDepth(1);
    }

    // Furniture (placeholders – will be replaced by pipeline assets)
    this.add.image(200, 180, 'furniture-bed').setDepth(5).setOrigin(0.5, 0.8);
    this.add.image(900, 220, 'furniture-desk').setDepth(5).setOrigin(0.5, 0.8);
    this.add.image(1100, 400, 'furniture-fridge').setDepth(5).setOrigin(0.5, 0.8);
    this.add.image(500, 480, 'furniture-couch').setDepth(5).setOrigin(0.5, 0.8);

    }

  private createPlayer(): void {
    this.player = new Player(this, 640, 400);

    // Proper wall collision
    const wallGroup = this.physics.add.staticGroup();
    // Top
    wallGroup.add(this.add.rectangle(640, 48, 1280, 64, 0x000000, 0));
    // Left
    wallGroup.add(this.add.rectangle(16, 360, 32, 720, 0x000000, 0));
    // Right
    wallGroup.add(this.add.rectangle(1264, 360, 32, 720, 0x000000, 0));
    // Bottom
    wallGroup.add(this.add.rectangle(640, 704, 1280, 32, 0x000000, 0));

    this.physics.add.collider(this.player, wallGroup);
  }

  private createUI(): void {
    const cam = this.cameras.main;

    // Top bar background
    this.add
      .rectangle(0, 0, 1280, 48, 0x0a0a12, 0.85)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(100);

    // Time display
    this.timeText = this.add
      .text(24, 12, '08:00  DAY', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '22px',
        color: '#00f0ff',
        fontStyle: 'bold',
      })
      .setScrollFactor(0)
      .setDepth(101);

    // Money
    this.moneyText = this.add
      .text(1256, 12, '¥ 150', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '22px',
        color: '#00ff9f',
        fontStyle: 'bold',
      })
      .setOrigin(1, 0)
      .setScrollFactor(0)
      .setDepth(101);

    // Activity button
    const activityBtn = this.add
      .text(640, 12, '[ ACTIVITIES ]', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '20px',
        color: '#ff00aa',
        backgroundColor: '#1a0a1a',
        padding: { x: 12, y: 4 },
      })
      .setOrigin(0.5, 0)
      .setScrollFactor(0)
      .setDepth(101)
      .setInteractive({ useHandCursor: true });

    activityBtn.on('pointerdown', () => this.toggleActivityPanel());

    // Activity panel (hidden by default)
    this.activityPanel = this.add.container(640, 360).setScrollFactor(0).setDepth(110).setVisible(false);
    this.buildActivityPanel();
  }

  private buildActivityPanel(): void {
    const bg = this.add
      .rectangle(0, 0, 480, 420, 0x0a0a18, 0.95)
      .setStrokeStyle(2, 0x00f0ff);

    const title = this.add
      .text(0, -180, 'ACTIVITIES', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '28px',
        color: '#00f0ff',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    this.activityPanel.add([bg, title]);

    const list = this.activities.getForLocation('apartment');
    list.forEach((act, index) => {
      const y = -120 + index * 56;
      const row = this.add
        .text(0, y, `${act.name}  (${act.durationMinutes} min)`, {
          fontFamily: 'system-ui, sans-serif',
          fontSize: '20px',
          color: '#e0e0ff',
          backgroundColor: '#12122a',
          padding: { x: 16, y: 8 },
        })
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true });

      row.on('pointerdown', () => this.startActivity(act.id));
      row.on('pointerover', () => row.setColor('#00f0ff'));
      row.on('pointerout', () => row.setColor('#e0e0ff'));

      this.activityPanel.add(row);
    });

    // Close hint
    const closeHint = this.add
      .text(0, 180, 'Tap outside or press ESC to close', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '14px',
        color: '#666688',
      })
      .setOrigin(0.5);
    this.activityPanel.add(closeHint);
  }

  private toggleActivityPanel(): void {
    this.isActivityPanelOpen = !this.isActivityPanelOpen;
    this.activityPanel.setVisible(this.isActivityPanelOpen);
    if (this.isActivityPanelOpen) {
      this.timeSystem.pause();
    } else {
      this.timeSystem.resume();
    }
  }

  private startActivity(id: string): void {
    const act = this.activities.getById(id);
    if (!act) return;

    this.toggleActivityPanel(); // close panel

    // Simple feedback for now
    const msg = this.add
      .text(640, 360, `Started: ${act.name}\n(+${act.durationMinutes} min)`, {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '28px',
        color: '#00ff9f',
        align: 'center',
        backgroundColor: '#0a0a12',
        padding: { x: 24, y: 16 },
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(120);

    // Advance time by activity duration
    this.timeSystem.advanceMinutes(act.durationMinutes);

    this.time.delayedCall(1500, () => msg.destroy());
  }

  private createLighting(): void {
    this.lightOverlay = this.add
      .rectangle(640, 360, 1280, 720, 0x000000, 0)
      .setScrollFactor(0)
      .setDepth(50);
  }

  private updateLighting(timeOfDay: TimeOfDay): void {
    const presets: Record<TimeOfDay, { color: number; alpha: number }> = {
      dawn: { color: 0xff8866, alpha: 0.15 },
      day: { color: 0x000000, alpha: 0 },
      dusk: { color: 0xff6622, alpha: 0.2 },
      night: { color: 0x112244, alpha: 0.45 },
      lateNight: { color: 0x0a0a22, alpha: 0.55 },
    };

    const p = presets[timeOfDay];
    this.lightOverlay.setFillStyle(p.color, p.alpha);
  }

  private setupInput(): void {
    // ESC closes activity panel
    this.input.keyboard?.on('keydown-ESC', () => {
      if (this.isActivityPanelOpen) this.toggleActivityPanel();
    });

    // Simple on-screen virtual joystick zone (bottom left) for mobile
    // For cleanliness we keep it minimal – full joystick can be added later
  }

  update(_time: number, delta: number): void {
    this.player.update();
    this.timeSystem.update(delta);

    const state = this.timeSystem.getState();
    this.timeText.setText(
      `${this.timeSystem.getFormattedTime()}  ${state.timeOfDay.toUpperCase()}`
    );
    this.moneyText.setText(`¥ ${this.inventory.getMoney()}`);
    this.updateLighting(state.timeOfDay);
  }
}
