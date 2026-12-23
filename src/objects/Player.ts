import Phaser from 'phaser';
import { VirtualJoystick } from '../ui/VirtualJoystick';

/**
 * Player character – 64 px target size.
 * Supports keyboard + virtual joystick (mobile-first).
 * Placeholder will be replaced by pipeline-generated sprite sheet.
 */
export class Player extends Phaser.Physics.Arcade.Sprite {
  private readonly speed = 200;
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd?: {
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
  };

  private joystick: VirtualJoystick | null = null;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'player-placeholder');

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setCollideWorldBounds(true);
    this.setDepth(10);
    this.setOrigin(0.5, 0.9);
    this.setDisplaySize(64, 64);

    // Physics body around the feet
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setSize(24, 16);
    body.setOffset(20, 46);

    this.setupKeyboard();
  }

  private setupKeyboard(): void {
    if (!this.scene.input.keyboard) return;

    this.cursors = this.scene.input.keyboard.createCursorKeys();
    this.wasd = this.scene.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
    }) as typeof this.wasd;
  }

  /** Attach virtual joystick (mobile) */
  setJoystick(joystick: VirtualJoystick): void {
    this.joystick = joystick;
  }

  update(): void {
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setVelocity(0);

    let vx = 0;
    let vy = 0;

    // Keyboard (desktop testing)
    if (this.cursors) {
      if (this.cursors.left.isDown || this.wasd?.left.isDown) vx -= 1;
      if (this.cursors.right.isDown || this.wasd?.right.isDown) vx += 1;
      if (this.cursors.up.isDown || this.wasd?.up.isDown) vy -= 1;
      if (this.cursors.down.isDown || this.wasd?.down.isDown) vy += 1;
    }

    // Joystick has priority when active (mobile)
    if (this.joystick && this.joystick.isActive()) {
      const dir = this.joystick.getDirection();
      vx = dir.x;
      vy = dir.y;
    }

    if (vx !== 0 || vy !== 0) {
      const len = Math.sqrt(vx * vx + vy * vy);
      body.setVelocity((vx / len) * this.speed, (vy / len) * this.speed);

      // Face movement direction
      if (vx < -0.15) this.setFlipX(true);
      else if (vx > 0.15) this.setFlipX(false);
    }
  }
}
