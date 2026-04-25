import * as PIXI from 'pixi.js'
import type { ItemType } from '@/stores/game'

export interface ProjectileState {
  x: number
  y: number
  angle: number
  speed: number
  type: ItemType
  ownerId: number
  isActive: boolean
}

export interface BananaState {
  x: number
  y: number
  isActive: boolean
}

const PROJECTILE_SPEED = 8
const BANANA_SIZE = 25

export class Projectile {
  public sprite: PIXI.Graphics
  public state: ProjectileState

  constructor(x: number, y: number, angle: number, type: ItemType, ownerId: number) {
    this.state = {
      x,
      y,
      angle,
      speed: PROJECTILE_SPEED,
      type,
      ownerId,
      isActive: true
    }

    this.sprite = new PIXI.Graphics()
    this.draw()
    this.sprite.position.set(x, y)
    this.sprite.rotation = angle
  }

  private draw(): void {
    const g = this.sprite
    g.clear()

    switch (this.state.type) {
      case 'shell':
        g.beginFill(0xFF0000)
        g.drawCircle(0, 0, 12)
        g.endFill()
        g.beginFill(0xCC0000)
        g.drawCircle(0, 0, 8)
        g.endFill()
        break
      
      case 'banana':
        g.beginFill(0xF0E68C)
        g.drawEllipse(0, 0, 15, 8)
        g.endFill()
        break
      
      default:
        g.beginFill(0xFF0000)
        g.drawCircle(0, 0, 10)
        g.endFill()
    }
  }

  public update(deltaTime: number): void {
    if (!this.state.isActive) return

    const dt = deltaTime / 16.67
    
    this.state.x += Math.cos(this.state.angle) * this.state.speed * dt
    this.state.y += Math.sin(this.state.angle) * this.state.speed * dt

    this.sprite.position.set(this.state.x, this.state.y)
  }

  public deactivate(): void {
    this.state.isActive = false
    this.sprite.visible = false
  }

  public getHitbox(): PIXI.Rectangle {
    return new PIXI.Rectangle(
      this.state.x - 15,
      this.state.y - 15,
      30,
      30
    )
  }
}

export class Banana {
  public sprite: PIXI.Graphics
  public state: BananaState

  constructor(x: number, y: number) {
    this.state = {
      x,
      y,
      isActive: true
    }

    this.sprite = new PIXI.Graphics()
    this.draw()
    this.sprite.position.set(x, y)
    this.sprite.rotation = Math.random() * Math.PI * 2
  }

  private draw(): void {
    const g = this.sprite
    g.clear()
    
    g.beginFill(0xF0E68C)
    g.drawEllipse(0, 0, 18, 8)
    g.endFill()
    
    g.beginFill(0xDAA520)
    g.drawEllipse(0, 0, 12, 5)
    g.endFill()
  }

  public deactivate(): void {
    this.state.isActive = false
    this.sprite.visible = false
  }

  public respawn(): void {
    this.state.isActive = true
    this.sprite.visible = true
  }

  public getHitbox(): PIXI.Rectangle {
    return new PIXI.Rectangle(
      this.state.x - BANANA_SIZE / 2,
      this.state.y - BANANA_SIZE / 2,
      BANANA_SIZE,
      BANANA_SIZE
    )
  }
}
