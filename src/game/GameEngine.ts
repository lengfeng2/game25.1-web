import * as PIXI from 'pixi.js'
import { Vehicle } from '@/game/Vehicle'
import { Track } from '@/game/Track'
import { ItemBox } from '@/game/ItemBox'
import { Projectile, Banana } from '@/game/Projectiles'
import { TRACK_DEFINITIONS } from '@/game/TrackDefinitions'
import type { ItemType } from '@/stores/game'

export interface PlayerConfig {
  maxSpeed: number
  acceleration: number
  handling: number
  driftBonus: number
  color: string
  kart?: string
  character?: string
}

export interface GameEngineConfig {
  canvasId: string
  trackId: string
  player1Config: PlayerConfig
  player2Config: PlayerConfig
}

export interface PlayerProgress {
  lap: number
  checkpoint: number
  totalProgress: number
}

type GameCallback = (type: 'lap' | 'checkpoint' | 'item' | 'hit' | 'finish', data: any) => void

export class GameEngine {
  private app: PIXI.Application
  private track: Track
  private vehicle1: Vehicle
  private vehicle2: Vehicle
  private itemBoxes: ItemBox[] = []
  private projectiles: Projectile[] = []
  private bananas: Banana[] = []
  private running: boolean = false
  private lastTime: number = 0
  private callback: GameCallback | null = null

  private player1Progress: PlayerProgress = { lap: 0, checkpoint: 0, totalProgress: 0 }
  private player2Progress: PlayerProgress = { lap: 0, checkpoint: 0, totalProgress: 0 }
  
  private allTrackPoints: { x: number; y: number }[] = []
  private segmentDistances: number[] = []
  private segmentStartDistances: number[] = []
  private trackLength: number = 0
  
  private player1LastDist: number = 0
  private player2LastDist: number = 0

  constructor(config: GameEngineConfig) {
    const canvas = document.getElementById(config.canvasId) as HTMLCanvasElement
    
    this.app = new PIXI.Application({
      view: canvas,
      width: 1200,
      height: 800,
      backgroundColor: 0x1099bb,
      antialias: true
    })

    const trackDef = TRACK_DEFINITIONS[config.trackId]
    if (!trackDef) {
      throw new Error(`Track ${config.trackId} not found`)
    }
    this.track = new Track(trackDef)

    this.initializeTrackData(trackDef)

    const startPoint = trackDef.segments[0].points[0]
    const nextPoint = trackDef.segments[0].points[1]
    const angle = Math.atan2(nextPoint.y - startPoint.y, nextPoint.x - startPoint.x)

    const dx = nextPoint.x - startPoint.x
    const dy = nextPoint.y - startPoint.y
    const len = Math.sqrt(dx * dx + dy * dy)
    const normalX = -dy / len
    const normalY = dx / len

    this.vehicle1 = new Vehicle(
      startPoint.x + normalX * 25,
      startPoint.y + normalY * 25,
      config.player1Config.maxSpeed,
      config.player1Config.acceleration,
      config.player1Config.handling,
      config.player1Config.driftBonus,
      config.player1Config.color
    )
    this.vehicle1.setAngle(angle)

    this.vehicle2 = new Vehicle(
      startPoint.x - normalX * 25,
      startPoint.y - normalY * 25,
      config.player2Config.maxSpeed,
      config.player2Config.acceleration,
      config.player2Config.handling,
      config.player2Config.driftBonus,
      config.player2Config.color
    )
    this.vehicle2.setAngle(angle)

    this.player1LastDist = 0
    this.player2LastDist = 0

    this.app.stage.addChild(this.track.container)
    this.app.stage.addChild(this.vehicle1.sprite)
    this.app.stage.addChild(this.vehicle2.sprite)

    this.createItemBoxes()
  }

  private initializeTrackData(trackDef: any): void {
    this.allTrackPoints = []
    this.segmentDistances = []
    this.segmentStartDistances = []
    
    for (const segment of trackDef.segments) {
      for (const point of segment.points) {
        this.allTrackPoints.push({ x: point.x, y: point.y })
      }
    }
    
    this.trackLength = 0
    this.segmentStartDistances.push(0)
    
    for (let i = 0; i < this.allTrackPoints.length; i++) {
      const p1 = this.allTrackPoints[i]
      const p2 = this.allTrackPoints[(i + 1) % this.allTrackPoints.length]
      const dx = p2.x - p1.x
      const dy = p2.y - p1.y
      const dist = Math.sqrt(dx * dx + dy * dy)
      this.segmentDistances.push(dist)
      this.trackLength += dist
      this.segmentStartDistances.push(this.trackLength)
    }
  }

  private getDistanceAlongTrack(x: number, y: number): { distance: number; segmentIndex: number } {
    let closestDist = Infinity
    let closestSegmentIndex = 0
    let closestParam = 0

    for (let i = 0; i < this.allTrackPoints.length; i++) {
      const p1 = this.allTrackPoints[i]
      const p2 = this.allTrackPoints[(i + 1) % this.allTrackPoints.length]

      const A = x - p1.x
      const B = y - p1.y
      const C = p2.x - p1.x
      const D = p2.y - p1.y

      const dot = A * C + B * D
      const lenSq = C * C + D * D
      let param = -1

      if (lenSq !== 0) param = dot / lenSq

      param = Math.max(0, Math.min(1, param))

      const xx = p1.x + param * C
      const yy = p1.y + param * D

      const dx = x - xx
      const dy = y - yy
      const dist = Math.sqrt(dx * dx + dy * dy)

      if (dist < closestDist) {
        closestDist = dist
        closestSegmentIndex = i
        closestParam = param
      }
    }

    const distanceAlongSegment = closestParam * this.segmentDistances[closestSegmentIndex]
    const totalDistance = this.segmentStartDistances[closestSegmentIndex] + distanceAlongSegment

    return { distance: totalDistance, segmentIndex: closestSegmentIndex }
  }

  private createItemBoxes(): void {
    const spawns = this.track.getItemSpawns()
    const itemTypes: ItemType[] = ['banana', 'mushroom', 'shell', 'star']

    spawns.forEach((spawn, index) => {
      const type = itemTypes[index % itemTypes.length]
      const itemBox = new ItemBox(spawn.x, spawn.y, type)
      this.itemBoxes.push(itemBox)
      this.app.stage.addChild(itemBox.sprite)
    })
  }

  public setInput(playerId: number, input: {
    accelerate: boolean
    brake: boolean
    left: boolean
    right: boolean
    drift: boolean
    item: boolean
  }): void {
    if (playerId === 1) {
      this.vehicle1.input = { ...this.vehicle1.input, ...input }
    } else {
      this.vehicle2.input = { ...this.vehicle2.input, ...input }
    }
  }

  public useItem(playerId: number, itemType: ItemType): void {
    const vehicle = playerId === 1 ? this.vehicle1 : this.vehicle2
    const pos = vehicle.getPosition()
    const angle = vehicle.getAngle()

    switch (itemType) {
      case 'shell':
        const projectile = new Projectile(
          pos.x + Math.cos(angle) * 30,
          pos.y + Math.sin(angle) * 30,
          angle,
          'shell',
          playerId
        )
        this.projectiles.push(projectile)
        this.app.stage.addChild(projectile.sprite)
        break

      case 'banana':
        const banana = new Banana(
          pos.x - Math.cos(angle) * 30,
          pos.y - Math.sin(angle) * 30
        )
        this.bananas.push(banana)
        this.app.stage.addChild(banana.sprite)
        break

      case 'mushroom':
        vehicle.applySpeedBoost(1.5, 1000)
        break

      case 'star':
        vehicle.applySpeedBoost(2.0, 3000)
        break
    }
  }

  private updateProgress(deltaTime: number): void {
    const pos1 = this.vehicle1.getPosition()
    const pos2 = this.vehicle2.getPosition()

    const player1DistData = this.getDistanceAlongTrack(pos1.x, pos1.y)
    const player2DistData = this.getDistanceAlongTrack(pos2.x, pos2.y)

    this.player1Progress.totalProgress = player1DistData.distance
    this.player2Progress.totalProgress = player2DistData.distance

    if (this.trackLength > 0) {
      const currentDist1 = player1DistData.distance
      const currentDist2 = player2DistData.distance
      
      const wasNearEnd1 = this.player1LastDist > this.trackLength * 0.7
      const isNearStart1 = currentDist1 < this.trackLength * 0.3
      
      if (wasNearEnd1 && isNearStart1) {
        this.player1Progress.lap++
        if (this.callback) {
          this.callback('lap', { playerId: 1, lap: this.player1Progress.lap })
        }
      }
      this.player1LastDist = currentDist1
      
      const wasNearEnd2 = this.player2LastDist > this.trackLength * 0.7
      const isNearStart2 = currentDist2 < this.trackLength * 0.3
      
      if (wasNearEnd2 && isNearStart2) {
        this.player2Progress.lap++
        if (this.callback) {
          this.callback('lap', { playerId: 2, lap: this.player2Progress.lap })
        }
      }
      this.player2LastDist = currentDist2
    }
  }

  private checkCollisions(deltaTime: number): void {
    const pos1 = this.vehicle1.getPosition()
    const pos2 = this.vehicle2.getPosition()

    this.itemBoxes.forEach((itemBox) => {
      if (itemBox.isCollected()) return
      
      const hitbox = itemBox.getHitbox()
      
      if (hitbox.contains(pos1.x, pos1.y)) {
        const itemType = itemBox.collect()
        if (this.callback) {
          this.callback('item', { playerId: 1, itemType })
        }
      }
      
      if (hitbox.contains(pos2.x, pos2.y)) {
        const itemType = itemBox.collect()
        if (this.callback) {
          this.callback('item', { playerId: 2, itemType })
        }
      }
    })

    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const proj = this.projectiles[i]
      if (!proj.state.isActive) continue

      const hitbox = proj.getHitbox()

      if (proj.state.ownerId === 1 && hitbox.contains(pos2.x, pos2.y)) {
        this.vehicle2.spinOut()
        proj.deactivate()
        if (this.callback) {
          this.callback('hit', { targetId: 2, attackerId: 1 })
        }
      } else if (proj.state.ownerId === 2 && hitbox.contains(pos1.x, pos1.y)) {
        this.vehicle1.spinOut()
        proj.deactivate()
        if (this.callback) {
          this.callback('hit', { targetId: 1, attackerId: 2 })
        }
      }

      if (proj.state.x < 0 || proj.state.x > 1200 || proj.state.y < 0 || proj.state.y > 800) {
        proj.deactivate()
      }
    }

    this.projectiles = this.projectiles.filter(p => p.state.isActive)

    this.bananas.forEach((banana) => {
      if (!banana.state.isActive) return
      
      const hitbox = banana.getHitbox()
      
      if (hitbox.contains(pos1.x, pos1.y)) {
        this.vehicle1.spinOut()
        banana.deactivate()
        if (this.callback) {
          this.callback('hit', { targetId: 1, attackerId: 0 })
        }
      }
      
      if (hitbox.contains(pos2.x, pos2.y)) {
        this.vehicle2.spinOut()
        banana.deactivate()
        if (this.callback) {
          this.callback('hit', { targetId: 2, attackerId: 0 })
        }
      }
    })

    const dx = pos2.x - pos1.x
    const dy = pos2.y - pos1.y
    const distance = Math.sqrt(dx * dx + dy * dy)
    
    if (distance < 40) {
      const angle = Math.atan2(dy, dx)
      const overlap = 40 - distance
      
      this.vehicle1.state.x -= Math.cos(angle) * overlap / 2
      this.vehicle1.state.y -= Math.sin(angle) * overlap / 2
      this.vehicle2.state.x += Math.cos(angle) * overlap / 2
      this.vehicle2.state.y += Math.sin(angle) * overlap / 2
      
      const tempSpeed = this.vehicle1.state.speed
      this.vehicle1.state.speed = this.vehicle2.state.speed * 0.8
      this.vehicle2.state.speed = tempSpeed * 0.8
    }
  }

  private gameLoop = (currentTime: number): void => {
    if (!this.running) return

    const deltaTime = currentTime - this.lastTime
    this.lastTime = currentTime

    this.vehicle1.update(deltaTime)
    this.vehicle2.update(deltaTime)

    this.projectiles.forEach(proj => proj.update(deltaTime))

    this.checkTrackBoundaries()
    this.updateProgress(deltaTime)
    this.checkCollisions(deltaTime)

    requestAnimationFrame(this.gameLoop)
  }

  private checkTrackBoundaries(): void {
    this.enforceTrackBoundary(this.vehicle1)
    this.enforceTrackBoundary(this.vehicle2)
  }

  private enforceTrackBoundary(vehicle: Vehicle): void {
    const pos = vehicle.getPosition()
    
    if (pos.x < 0 || pos.x > 1200 || pos.y < 0 || pos.y > 800) {
      const clampedX = Math.max(30, Math.min(1170, pos.x))
      const clampedY = Math.max(30, Math.min(770, pos.y))
      vehicle.setPosition(clampedX, clampedY)
      vehicle.state.speed *= 0.5
      return
    }
    
    if (!this.track.isOnTrack(pos.x, pos.y)) {
      const trackPoint = this.getClosestTrackPoint(pos.x, pos.y)
      
      if (trackPoint) {
        const dx = trackPoint.x - pos.x
        const dy = trackPoint.y - pos.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        
        if (dist > 5) {
          const pushX = (dx / dist) * 2
          const pushY = (dy / dist) * 2
          vehicle.state.x += pushX
          vehicle.state.y += pushY
        }
        
        vehicle.state.speed *= 0.96
      }
    }
  }

  private getClosestTrackPoint(x: number, y: number): { x: number; y: number } | null {
    let closestPoint: { x: number; y: number } | null = null
    let closestDist = Infinity

    for (let i = 0; i < this.allTrackPoints.length; i++) {
      const p1 = this.allTrackPoints[i]
      const p2 = this.allTrackPoints[(i + 1) % this.allTrackPoints.length]

      const A = x - p1.x
      const B = y - p1.y
      const C = p2.x - p1.x
      const D = p2.y - p1.y

      const dot = A * C + B * D
      const lenSq = C * C + D * D
      let param = -1

      if (lenSq !== 0) param = dot / lenSq

      param = Math.max(0, Math.min(1, param))

      const xx = p1.x + param * C
      const yy = p1.y + param * D

      const dx = x - xx
      const dy = y - yy
      const dist = Math.sqrt(dx * dx + dy * dy)

      if (dist < closestDist) {
        closestDist = dist
        closestPoint = { x: xx, y: yy }
      }
    }

    return closestPoint
  }

  public start(): void {
    this.running = true
    this.lastTime = performance.now()
    requestAnimationFrame(this.gameLoop)
  }

  public stop(): void {
    this.running = false
  }

  public setCallback(callback: GameCallback): void {
    this.callback = callback
  }

  public getProgress(playerId: number): PlayerProgress {
    return playerId === 1 ? this.player1Progress : this.player2Progress
  }

  public getVehicleState(playerId: number): {
    position: { x: number; y: number }
    angle: number
    speed: number
    isDrifting: boolean
    driftMeter: number
  } {
    const vehicle = playerId === 1 ? this.vehicle1 : this.vehicle2
    return {
      position: vehicle.getPosition(),
      angle: vehicle.getAngle(),
      speed: vehicle.getSpeed(),
      isDrifting: vehicle.isDrifting(),
      driftMeter: vehicle.getDriftMeter()
    }
  }

  public getLaps(): number {
    return this.track.getLaps()
  }

  public resize(width: number, height: number): void {
    this.app.renderer.resize(width, height)
  }

  public destroy(): void {
    this.running = false
    this.app.destroy(true)
  }
}
