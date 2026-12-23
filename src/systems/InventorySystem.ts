import { InventoryItem } from '../types';

/**
 * Simple inventory + money system.
 * Expand later with crafting, stacking rules, etc.
 */
export class InventorySystem {
  private money = 150; // starting credits
  private items: Map<string, InventoryItem> = new Map();

  constructor() {
    // Starter items
    this.addItem({ id: 'credits_chip', name: 'Credits Chip', quantity: 1 });
    this.addItem({ id: 'energy_drink', name: 'Synth Energy', quantity: 2 });
  }

  getMoney(): number {
    return this.money;
  }

  addMoney(amount: number): void {
    this.money = Math.max(0, this.money + amount);
  }

  spendMoney(amount: number): boolean {
    if (this.money < amount) return false;
    this.money -= amount;
    return true;
  }

  addItem(item: InventoryItem): void {
    const existing = this.items.get(item.id);
    if (existing) {
      existing.quantity += item.quantity;
    } else {
      this.items.set(item.id, { ...item });
    }
  }

  removeItem(id: string, quantity = 1): boolean {
    const item = this.items.get(id);
    if (!item || item.quantity < quantity) return false;
    item.quantity -= quantity;
    if (item.quantity <= 0) this.items.delete(id);
    return true;
  }

  getItems(): InventoryItem[] {
    return Array.from(this.items.values());
  }

  hasItem(id: string, quantity = 1): boolean {
    const item = this.items.get(id);
    return !!item && item.quantity >= quantity;
  }
}
