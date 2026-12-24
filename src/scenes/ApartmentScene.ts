import Phaser from 'phaser';
import { Player } from '../objects/Player';
import { TimeSystem } from '../systems/TimeSystem';
import { InventorySystem } from '../systems/InventorySystem';
import { ActivitySystem } from '../systems/ActivitySystem';
import { VirtualJoystick } from '../ui/VirtualJoystick';
import { TimeOfDay } from '../types';

/**
 * Starting location – Player's apartment.
 * Fullscreen + pan + improved placeholders.
 */
export class ApartmentScene extends Phaser.Scene {
  private player!: Player;
  private joystick!: VirtualJoystick;
  private timeSystem!: TimeSystem;
  private inventory!: InventorySystem;
  private activities!: ActivitySystem;

  private timeText!: Phaser.GameObjects.Text;
  private moneyText!: Phaser.GameObjects.Text;
  private activityPanel!: Phaser.GameObjects.Container;
  private isActivityPanelOpen = false;

  private lightOverlay!: Phaser.GameObjects.Rectangle;

  // Camera pan
  private isDragging = false;
  private dragStart = new Phaser.Math.Vector2();
  private cameraStart = new Phaser.Math.Vector2();

  constructor() {
    super({ key: 'ApartmentScene' });
  }

  create(): void {
    this.timeSystem = new TimeSystem(8);
    this.inventory = new InventorySystem();
    this.activities = new ActivitySystem();

    this.createRoom();
    this.createPlayer();
    this.createJoystick();
    this.createUI();
    this.createLighting();
    this.setupInput();
    this.setupCameraPan();

    this.cameras.main.startFollow(this.player, true, 0.08, 0.08);
    this.cameras.main.setBounds(0, 0, 1280, 720);
  }

  private createRoom(): void {
    // Floor
    for (let x = 0; x < 20; x++) {
      for (let y = 0; y < 12; y++) {
        this.add.image(x * 64 + 32, y * 64 + 32, 'floor-tile').setDepth(0);
      }
    }

    // Walls (top)
    for (let x = 0; x < 20; x++) {
      this.add.image(x * 64 + 32, 32, 'wall-tile').setDepth(1);
    }

    // Rug under living area
    this.add.image(520, 500, 'furniture-rug').setDepth(2).setOrigin(0.5, 0.5);

    // Furniture layout (inspired by the concept)
    this.add.image(220, 200, 'furniture-bed').setDepth(5).setOrigin(0.5, 0.85);
    this.add.image(950, 210, 'furniture-desk').setDepth(5).setOrigin(0.5, 0.9);
    this.add.image(1120, 420, 'furniture-fridge').setDepth(5).setOrigin(0.5, 0.9);
    this.add.image(520, 480, 'furniture-couch').setDepth(5).setOrigin(0.5, 0.85);

    // Window on back wall
    this.add.image(640, 90, 'furniture-window').setDepth(4).setOrigin(0.5, 0.5);

    // Plants
    this.add.image(80, 380, 'furniture-plant').setDepth(5).setOrigin(0.5, 0.9);
    this.add.image(1180, 280, 'furniture-plant').setDepth(5).setOrigin(0.5, 0.9);
  }

  private createPlayer(): void {
    this.player = new Player(this, 640, 400);

    const wallGroup = this.physics.add.staticGroup();
    wallGroup.add(this.add.rectangle(640, 48, 1280, 64, 0x000000, 0));
    wallGroup.add(this.add.rectangle(16, 360, 32, 720, 0x000000, 0));
    wallGroup.add(this.add.rectangle(1264, 360, 32, 720, 0x000000, 0));
    wallGroup.add(this.add.rectangle(640, 704, 1280, 32, 0x000000, 0));

    this.physics.add.collider(this.player, wallGroup);
  }

  private createJoystick(): void {
    this.joystick = new VirtualJoystick(this, 140, this.scale.height - 140);
    this.player.setJoystick(this.joystick);

    this.scale.on('resize', (gameSize: Phaser.Structs.Size) => {
      this.joystick.destroy();
      this.joystick = new VirtualJoystick(this, 140, gameSize.height - 140);
      this.player.setJoystick(this.joystick);
    });
  }

  private createUI(): void {
    this.add
      .rectangle(0, 0, 3000, 52, 0x0a0a12, 0.88)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(100);

    this.timeText = this.add
      .text(28, 14, '08:00  DAY', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '22px',
        color: '#00f0ff',
        fontStyle: 'bold',
      })
      .setScrollFactor(0)
      .setDepth(101);

    this.moneyText = this.add
      .text(this.scale.width - 28, 14, '¥ 150', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '22px',
        color: '#00ff9f',
        fontStyle: 'bold',
      })
      .setOrigin(1, 0)
      .setScrollFactor(0)
      .setDepth(101);

    const activityBtn = this.add
      .text(this.scale.width / 2, 12, '[ ACTIVITIES ]', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '20px',
        color: '#ff00aa',
        backgroundColor: '#1a0a1a',
        padding: { x: 14, y: 6 },
      })
      .setOrigin(0.5, 0)
      .setScrollFactor(0)
      .setDepth(101)
      .setInteractive({ useHandCursor: true });

    activityBtn.on('pointerdown', () => this.toggleActivityPanel());

    this.activityPanel = this.add
      .container(this.scale.width / 2, this.scale.height / 2)
      .setScrollFactor(0)
      .setDepth(110)
      .setVisible(false);

    this.buildActivityPanel();

    this.scale.on('resize', (gameSize: Phaser.Structs.Size) => {
      this.moneyText.setX(gameSize.width - 28);
      activityBtn.setX(gameSize.width / 2);
      this.activityPanel.setPosition(gameSize.width / 2, gameSize.height / 2);
    });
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
    if (this.isActivityPanelOpen) this.timeSystem.pause();
    else this.timeSystem.resume();
  }

  private startActivity(id: string): void {
    const act = this.activities.getById(id);
    if (!act) return;

    this.toggleActivityPanel();

    const msg = this.add
      .text(this.scale.width / 2, this.scale.height / 2, `Started: ${act.name}\n(+${act.durationMinutes} min)`, {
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

    this.timeSystem.advanceMinutes(act.durationMinutes);
    this.time.delayedCall(1500, () => msg.destroy());
  }

  private createLighting(): void {
    this.lightOverlay = this.add
      .rectangle(0, 0, 3000, 2000, 0x000000, 0)
      .setOrigin(0)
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
    this.input.keyboard?.on('keydown-ESC', () => {
      if (this.isActivityPanelOpen) this.toggleActivityPanel();
    });
  }

  private setupCameraPan(): void {
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (pointer.x < 280 && pointer.y > this.scale.height - 280) return;
      if (pointer.y < 60) return;

      this.isDragging = true;
      this.dragStart.set(pointer.x, pointer.y);
      this.cameraStart.set(this.cameras.main.scrollX, this.cameras.main.scrollY);
      this.cameras.main.stopFollow();
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.isDragging) return;
      const dx = this.dragStart.x - pointer.x;
      const dy = this.dragStart.y - pointer.y;
      this.cameras.main.setScroll(this.cameraStart.x + dx, this.cameraStart.y + dy);
    });

    this.input.on('pointerup', () => {
      if (this.isDragging) {
        this.isDragging = false;
        this.time.delayedCall(300, () => {
          if (!this.isDragging) {
            this.cameras.main.startFollow(this.player, true, 0.08, 0.08);
          }
        });
      }
    });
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
