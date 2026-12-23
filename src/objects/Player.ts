import Phaser from 'phaser';

/**
 * Player character – 64 px target size.
 * Currently a simple colored rectangle + label as placeholder.
 * Will be replaced by pipeline-generated 64 px sprites later.
 */
export class Player extends Phaser.Physics.Arcade.Sprite {
  private readonly speed = 180;
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd?: {
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
  };

  // Touch / virtual joystick support (simple directional)
  private touchDirection = new Phaser.Math.Vector2(0, 0);

  constructor(scene: Phaser.Scene, x: number, y: number) {
    // Temporary texture – will be replaced by real sprite sheet
    super(scene, x, y, 'player-placeholder');

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setCollideWorldBounds(true);
    this.setDepth(10);
    this.setOrigin(0.5, 0.8); // feet closer to bottom for iso feel later

    // Scale placeholder to roughly 64 px tall
    this.setDisplaySize(48, 64);

    this.setupInput();
  }

  private setupInput(): void {
    if (this.scene.input.keyboard) {
      this.cursors = this.scene.input.keyboard.createCursorKeys();
      this.wasd = this.scene.input.keyboard.addKeys({
        up: Phaser.Input.Keyboard.KeyCodes.W,
        down: Phaser.Input.Keyboard.KeyCodes.S,
        left: Phaser.Input.Keyboard.KeyCodes.A,
        right: Phaser.Input.Keyboard.KeyCodes.D,
      }) as typeof this.wasd;
    }
  }

  /** Called from scene to feed virtual joystick / on-screen controls */
  setTouchDirection(x: number, y: number): void {
    this.touchDirection.set(x, y).normalize();
  }

  update(): void {
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setVelocity(0);

    let vx = 0;
    let vy = 0;

    // Keyboard
    if (this.cursors) {
      if (this.cursors.left.isDown || this.wasd?.left.isDown) vx -= 1;
      if (this.cursors.right.isDown || this.wasd?.right.isDown) vx += 1;
      if (this.cursors.up.isDown || this.wasd?.up.isDown) vy -= 1;
      if (this.cursors.down.isDown || this.wasd?.down.isDown) vy += 1;
    }

    // Touch override / addition
    if (this.touchDirection.length() > 0.1) {
      vx = this.touchDirection.x;
      vy = this.touchDirection.y;
    }

    if (vx !== 0 || vy !== 0) {
      const len = Math.sqrt(vx * vx + vy * vy);
      body.setVelocity((vx / len) * this.speed, (vy / len) * this.speed);
    }
  }
}
