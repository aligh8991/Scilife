import Phaser from 'phaser';

/**
 * On-screen virtual joystick for mobile landscape play.
 * Fixed in the bottom-left area of the screen.
 */
export class VirtualJoystick {
  private scene: Phaser.Scene;
  private base: Phaser.GameObjects.Arc;
  private thumb: Phaser.GameObjects.Arc;
  private baseRadius = 70;
  private thumbRadius = 32;
  private maxDistance = 55;

  private pointerId: number | null = null;
  private direction = new Phaser.Math.Vector2(0, 0);
  private active = false;

  // Screen position (fixed, scrollFactor 0)
  private baseX: number;
  private baseY: number;

  constructor(scene: Phaser.Scene, x = 130, y = 600) {
    this.scene = scene;
    this.baseX = x;
    this.baseY = y;

    // Base (outer ring)
    this.base = scene.add
      .circle(x, y, this.baseRadius, 0x00f0ff, 0.18)
      .setStrokeStyle(3, 0x00f0ff, 0.5)
      .setScrollFactor(0)
      .setDepth(200)
      .setInteractive();

    // Thumb (inner stick)
    this.thumb = scene.add
      .circle(x, y, this.thumbRadius, 0x00f0ff, 0.55)
      .setStrokeStyle(2, 0xffffff, 0.7)
      .setScrollFactor(0)
      .setDepth(201);

    this.setupInput();
  }

  private setupInput(): void {
    this.scene.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.pointerId !== null) return;

      const dist = Phaser.Math.Distance.Between(
        pointer.x,
        pointer.y,
        this.baseX,
        this.baseY
      );

      // Only capture if touch is near the joystick
      if (dist < this.baseRadius * 1.6) {
        this.pointerId = pointer.id;
        this.active = true;
        this.updateThumb(pointer.x, pointer.y);
      }
    });

    this.scene.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (pointer.id !== this.pointerId) return;
      this.updateThumb(pointer.x, pointer.y);
    });

    this.scene.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (pointer.id !== this.pointerId) return;
      this.reset();
    });

    this.scene.input.on('pointerupoutside', (pointer: Phaser.Input.Pointer) => {
      if (pointer.id !== this.pointerId) return;
      this.reset();
    });
  }

  private updateThumb(px: number, py: number): void {
    const dx = px - this.baseX;
    const dy = py - this.baseY;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist > this.maxDistance) {
      const angle = Math.atan2(dy, dx);
      this.thumb.setPosition(
        this.baseX + Math.cos(angle) * this.maxDistance,
        this.baseY + Math.sin(angle) * this.maxDistance
      );
      this.direction.set(Math.cos(angle), Math.sin(angle));
    } else {
      this.thumb.setPosition(px, py);
      if (dist > 8) {
        this.direction.set(dx / dist, dy / dist);
      } else {
        this.direction.set(0, 0);
      }
    }
  }

  private reset(): void {
    this.pointerId = null;
    this.active = false;
    this.direction.set(0, 0);
    this.thumb.setPosition(this.baseX, this.baseY);
  }

  /** Normalized direction vector (-1 to 1 on both axes) */
  getDirection(): Phaser.Math.Vector2 {
    return this.direction.clone();
  }

  isActive(): boolean {
    return this.active;
  }

  destroy(): void {
    this.base.destroy();
    this.thumb.destroy();
  }
}
