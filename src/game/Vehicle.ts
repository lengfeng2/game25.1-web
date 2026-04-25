import * as PIXI from 'pixi.js'

export interface VehicleState {
  x: number
  y: number
  angle: number
  speed: number
  maxSpeed: number
  acceleration: number
  handling: number
  driftBonus: number
  isDrifting: boolean
  driftAngle: number
  driftMeter: number
  color: string
}

export interface InputState {
  accelerate: boolean
  brake: boolean
  left: boolean
  right: boolean
  drift: boolean
  item: boolean
}

const DRAG = 0.98
const TURN_SPEED = 0.05
const DRIFT_TURN_MULTIPLIER = 1.5
const DRIFT_SPEED_LOSS = 0.995
const DRIFT_BOOST_THRESHOLD = 50
const MAX_DRIFT_METER = 100

export class Vehicle {
  public sprite: PIXI.Container
  public state: VehicleState
  public input: InputState
  private boostTimer: number = 0
  private isBoosting: boolean = false

  constructor(
    x: number,
    y: number,
    maxSpeed: number,
    acceleration: number,
    handling: number = 5,
    driftBonus: number = 1.0,
    color: string = '#FF6B6B'
  ) {
    this.state = {
      x,
      y,
      angle: 0,
      speed: 0,
      maxSpeed,
      acceleration,
      handling,
      driftBonus,
      isDrifting: false,
      driftAngle: 0,
      driftMeter: 0,
      color
    }

    this.input = {
      accelerate: false,
      brake: false,
      left: false,
      right: false,
      drift: false,
      item: false
    }

    this.sprite = this.createSprite()
  }

  private createSprite(): PIXI.Container {
    const container = new PIXI.Container()
    
    const body = new PIXI.Graphics()
    body.beginFill(this.state.color)
    body.drawRoundedRect(-20, -12, 40, 24, 4)
    body.endFill()
    
    const windscreen = new PIXI.Graphics()
    windscreen.beginFill(0x87CEEB, 0.7)
    windscreen.drawRoundedRect(-8, -8, 16, 16, 2)
    windscreen.endFill()
    
    const wheel1 = new PIXI.Graphics()
    wheel1.beginFill(0x333333)
    wheel1.drawRect(-18, -14, 8, 4)
    wheel1.drawRect(-18, 10, 8, 4)
    wheel1.endFill()
    
    const wheel2 = new PIXI.Graphics()
    wheel2.beginFill(0x333333)
    wheel2.drawRect(10, -14, 8, 4)
    wheel2.drawRect(10, 10, 8, 4)
    wheel2.endFill()
    
    container.addChild(body)
    container.addChild(windscreen)
    container.addChild(wheel1)
    container.addChild(wheel2)
    
    container.position.set(this.state.x, this.state.y)
    container.rotation = this.state.angle
    
    return container
  }

  public update(deltaTime: number): void {
    const dt = deltaTime / 16.67

    if (this.input.accelerate) {
      const accelMultiplier = this.isBoosting ? 1.5 : 1
      this.state.speed = Math.min(
        this.state.speed + this.state.acceleration * 0.1 * accelMultiplier,
        this.state.maxSpeed
      )
    }

    if (this.input.brake) {
      this.state.speed = Math.max(this.state.speed - this.state.acceleration * 0.15, -1)
    }

    const isDrifting = this.input.drift && this.state.speed > 2
    
    if (isDrifting) {
      if (!this.state.isDrifting) {
        this.state.isDrifting = true
        this.state.driftAngle = 0
      }
      
      const turnDirection = this.input.left ? -1 : (this.input.right ? 1 : 0)
      
      if (turnDirection !== 0) {
        const driftTurnRate = 0.015 * DRIFT_TURN_MULTIPLIER
        this.state.driftAngle += turnDirection * driftTurnRate * dt
        this.state.driftAngle = Math.max(-0.25, Math.min(0.25, this.state.driftAngle))
        
        this.state.driftMeter = Math.min(this.state.driftMeter + 0.5 * dt, MAX_DRIFT_METER)
        
        const additionalTurn = turnDirection * TURN_SPEED * 0.8 * (this.state.speed > 0 ? 1 : -1) * dt
        this.state.angle += additionalTurn
      }
      
      this.state.speed *= Math.pow(0.998, dt)
    } else {
      if (this.state.isDrifting) {
        if (this.state.driftMeter >= DRIFT_BOOST_THRESHOLD) {
          this.activateBoost()
        }
        this.state.isDrifting = false
        this.state.driftAngle = 0
        this.state.driftMeter = 0
      }
      
      if (this.input.left) {
        this.state.angle -= TURN_SPEED * (this.state.speed > 0 ? 1 : -1) * dt
      }
      if (this.input.right) {
        this.state.angle += TURN_SPEED * (this.state.speed > 0 ? 1 : -1) * dt
      }
    }

    if (this.state.isDrifting && Math.abs(this.state.driftAngle) > 0.01) {
      const baseTurn = this.state.driftAngle * 0.4
      this.state.angle += baseTurn * dt
    }

    if (this.isBoosting) {
      this.boostTimer -= deltaTime
      if (this.boostTimer <= 0) {
        this.isBoosting = false
      }
    }

    if (this.state.speed > 0) {
      this.state.speed *= Math.pow(DRAG, dt)
    }

    const currentSpeed = Math.max(this.state.speed, 0)
    this.state.x += Math.cos(this.state.angle) * currentSpeed * dt
    this.state.y += Math.sin(this.state.angle) * currentSpeed * dt

    this.sprite.position.set(this.state.x, this.state.y)
    this.sprite.rotation = this.state.angle
  }

  public activateBoost(): void {
    this.isBoosting = true
    this.boostTimer = 1000
    this.state.speed = Math.min(this.state.speed + 3, this.state.maxSpeed * 1.3)
  }

  public applySpeedBoost(multiplier: number, duration: number): void {
    this.state.speed *= multiplier
    setTimeout(() => {
      this.state.speed = Math.min(this.state.speed, this.state.maxSpeed)
    }, duration)
  }

  public spinOut(): void {
    this.state.speed = 0
    const spinInterval = setInterval(() => {
      this.state.angle += 0.5
    }, 50)
    
    setTimeout(() => {
      clearInterval(spinInterval)
    }, 1000)
  }

  public setPosition(x: number, y: number): void {
    this.state.x = x
    this.state.y = y
    this.sprite.position.set(x, y)
  }

  public setAngle(angle: number): void {
    this.state.angle = angle
    this.sprite.rotation = angle
  }

  public getPosition(): { x: number; y: number } {
    return { x: this.state.x, y: this.state.y }
  }

  public getAngle(): number {
    return this.state.angle
  }

  public getSpeed(): number {
    return this.state.speed
  }

  public getDriftMeter(): number {
    return this.state.driftMeter
  }

  public isDrifting(): boolean {
    return this.state.isDrifting
  }
}
