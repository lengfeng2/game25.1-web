import * as PIXI from 'pixi.js'
import type { ItemType } from '@/stores/game'

export interface ItemBoxState {
  x: number
  y: number
  type: ItemType
  collected: boolean
  respawnTime: number
}

const ITEM_BOX_SIZE = 30

const ITEM_COLORS: Record<ItemType, number> = {
  banana: 0xF0E68C,
  mushroom: 0x90EE90,
  shell: 0x00BFFF,
  star: 0xFFD700,
  coin: 0xFFD700
}

const ITEM_ICONS: Record<ItemType, string> = {
  banana: '🍌',
  mushroom: '🍄',
  shell: '🐚',
  star: '⭐',
  coin: '💰'
}

export class ItemBox {
  public sprite: PIXI.Container
  public state: ItemBoxState
  private graphics: PIXI.Graphics
  private text: PIXI.Text

  constructor(x: number, y: number, type: ItemType) {
    this.state = {
      x,
      y,
      type,
      collected: false,
      respawnTime: 5000
    }

    this.sprite = new PIXI.Container()
    this.graphics = new PIXI.Graphics()
    this.sprite.addChild(this.graphics)
    
    this.text = new PIXI.Text(ITEM_ICONS[type], {
      fontSize: 20,
      fill: 0xFFFFFF
    })
    this.text.anchor.set(0.5)
    this.sprite.addChild(this.text)
    
    this.draw()
    this.sprite.position.set(x, y)
  }

  private draw(): void {
    const g = this.graphics
    g.clear()
    
    if (!this.state.collected) {
      g.beginFill(0x8B4513)
      g.drawRoundedRect(-ITEM_BOX_SIZE / 2, -ITEM_BOX_SIZE / 2, ITEM_BOX_SIZE, ITEM_BOX_SIZE, 5)
      g.endFill()
      
      g.beginFill(ITEM_COLORS[this.state.type])
      g.drawRoundedRect(-ITEM_BOX_SIZE / 2 + 3, -ITEM_BOX_SIZE / 2 + 3, ITEM_BOX_SIZE - 6, ITEM_BOX_SIZE - 6, 3)
      g.endFill()
      
      const style = new PIXI.TextStyle({
        fontSize: 24,
        fill: 0xFFFFFF,
        stroke: 0x000000,
        strokeThickness: 2
      })
      this.text.style = style
      this.text.visible = true
    } else {
      this.text.visible = false
    }
  }

  public collect(): ItemType {
    if (this.state.collected) {
      return this.state.type
    }
    
    this.state.collected = true
    this.draw()
    
    setTimeout(() => {
      this.respawn()
    }, this.state.respawnTime)
    
    return this.state.type
  }

  public respawn(): void {
    this.state.collected = false
    this.draw()
  }

  public isCollected(): boolean {
    return this.state.collected
  }

  public getPosition(): { x: number; y: number } {
    return { x: this.state.x, y: this.state.y }
  }

  public getHitbox(): PIXI.Rectangle {
    return new PIXI.Rectangle(
      this.state.x - ITEM_BOX_SIZE / 2,
      this.state.y - ITEM_BOX_SIZE / 2,
      ITEM_BOX_SIZE,
      ITEM_BOX_SIZE
    )
  }
}
