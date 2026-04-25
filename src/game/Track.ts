import * as PIXI from 'pixi.js'

export interface TrackPoint {
  x: number
  y: number
  checkpoint: number
  isStart?: boolean
  isFinish?: boolean
}

export interface TrackSegment {
  points: TrackPoint[]
  width: number
  type: 'straight' | 'curve' | 'chicane'
}

export interface TrackDefinition {
  id: string
  name: string
  difficulty: number
  laps: number
  segments: TrackSegment[]
  background: number
  trackColor: number
  curbColor: number
  itemSpawns: { x: number; y: number }[]
}

export class Track {
  public container: PIXI.Container
  public definition: TrackDefinition
  public width: number
  public height: number
  private trackGraphics: PIXI.Graphics
  private checkpoints: PIXI.Rectangle[] = []
  private startFinish: PIXI.Rectangle

  constructor(definition: TrackDefinition) {
    this.definition = definition
    this.width = 1200
    this.height = 800
    
    this.container = new PIXI.Container()
    
    this.trackGraphics = new PIXI.Graphics()
    this.container.addChild(this.trackGraphics)
    
    this.createTrack()
    this.startFinish = this.createStartFinish()
    this.createCheckpoints()
  }

  private createTrack(): void {
    const g = this.trackGraphics
    
    g.beginFill(this.definition.background)
    g.drawRect(0, 0, this.width, this.height)
    g.endFill()
    
    g.beginFill(this.definition.trackColor)
    g.lineStyle(8, this.definition.curbColor)
    
    const allPoints = this.definition.segments.flatMap(s => s.points)
    
    if (allPoints.length >= 2) {
      g.moveTo(allPoints[0].x, allPoints[0].y)
      
      for (let i = 1; i < allPoints.length; i++) {
        g.lineTo(allPoints[i].x, allPoints[i].y)
      }
      
      g.lineTo(allPoints[0].x, allPoints[0].y)
    }
    
    g.endFill()
    
    this.drawCurbs(allPoints)
    this.drawCenterLine(allPoints)
  }

  private drawCurbs(points: TrackPoint[]): void {
    const g = this.trackGraphics
    const segmentWidth = this.definition.segments[0]?.width || 80
    
    for (let i = 0; i < points.length; i++) {
      const current = points[i]
      const next = points[(i + 1) % points.length]
      
      const dx = next.x - current.x
      const dy = next.y - current.y
      const len = Math.sqrt(dx * dx + dy * dy)
      
      const normalX = -dy / len
      const normalY = dx / len
      
      for (let t = 0; t < len; t += 30) {
        const ratio = t / len
        const x = current.x + dx * ratio
        const y = current.y + dy * ratio
        
        const isAlternate = Math.floor(t / 30) % 2 === 0
        const color = isAlternate ? 0xFF0000 : 0xFFFFFF
        
        g.beginFill(color)
        g.drawRect(
          x + normalX * segmentWidth / 2 - 5,
          y + normalY * segmentWidth / 2 - 5,
          10,
          10
        )
        g.endFill()
        
        g.beginFill(color)
        g.drawRect(
          x - normalX * segmentWidth / 2 - 5,
          y - normalY * segmentWidth / 2 - 5,
          10,
          10
        )
        g.endFill()
      }
    }
  }

  private drawCenterLine(points: TrackPoint[]): void {
    const g = this.trackGraphics
    
    g.lineStyle(2, 0xFFFFFF, 1, 0)
    
    for (let i = 0; i < points.length; i++) {
      const current = points[i]
      const next = points[(i + 1) % points.length]
      
      const dx = next.x - current.x
      const dy = next.y - current.y
      const len = Math.sqrt(dx * dx + dy * dy)
      
      for (let t = 0; t < len; t += 30) {
        if (Math.floor(t / 30) % 2 === 0) {
          const startRatio = t / len
          const endRatio = Math.min((t + 15) / len, 1)
          
          g.moveTo(
            current.x + dx * startRatio,
            current.y + dy * startRatio
          )
          g.lineTo(
            current.x + dx * endRatio,
            current.y + dy * endRatio
          )
        }
      }
    }
  }

  private createStartFinish(): PIXI.Rectangle {
    const g = this.trackGraphics
    const startPoint = this.definition.segments[0].points[0]
    const nextPoint = this.definition.segments[0].points[1]
    
    const dx = nextPoint.x - startPoint.x
    const dy = nextPoint.y - startPoint.y
    const len = Math.sqrt(dx * dx + dy * dy)
    
    const normalX = -dy / len
    const normalY = dx / len
    
    const segmentWidth = this.definition.segments[0].width
    
    for (let i = -segmentWidth / 2; i < segmentWidth / 2; i += 15) {
      const isBlack = Math.floor((i + segmentWidth / 2) / 15) % 2 === 0
      
      g.beginFill(isBlack ? 0x000000 : 0xFFFFFF)
      g.drawRect(
        startPoint.x + normalX * i,
        startPoint.y + normalY * i - 10,
        15 * 0.9,
        20
      )
      g.endFill()
    }
    
    return new PIXI.Rectangle(
      startPoint.x - segmentWidth / 2,
      startPoint.y - 10,
      segmentWidth,
      20
    )
  }

  private createCheckpoints(): void {
    this.checkpoints = []
    
    for (const segment of this.definition.segments) {
      for (const point of segment.points) {
        if (point.checkpoint >= 0 && !point.isStart) {
          this.checkpoints.push(
            new PIXI.Rectangle(point.x - 30, point.y - 30, 60, 60)
          )
        }
      }
    }
  }

  public getAllPoints(): TrackPoint[] {
    return this.definition.segments.flatMap(s => s.points)
  }

  public getStartFinishLine(): PIXI.Rectangle {
    return this.startFinish
  }

  public getCheckpoints(): PIXI.Rectangle[] {
    return this.checkpoints
  }

  public getTrackWidth(): number {
    return this.definition.segments[0]?.width || 80
  }

  public getLaps(): number {
    return this.definition.laps
  }

  public getDifficulty(): number {
    return this.definition.difficulty
  }

  public isOnTrack(x: number, y: number): boolean {
    const trackWidth = this.getTrackWidth() / 2 + 10
    const allPoints = this.getAllPoints()
    
    for (let i = 0; i < allPoints.length; i++) {
      const p1 = allPoints[i]
      const p2 = allPoints[(i + 1) % allPoints.length]
      
      const dist = this.pointToLineDistance(x, y, p1.x, p1.y, p2.x, p2.y)
      if (dist <= trackWidth) {
        return true
      }
    }
    
    return false
  }

  private pointToLineDistance(
    px: number, py: number,
    x1: number, y1: number,
    x2: number, y2: number
  ): number {
    const A = px - x1
    const B = py - y1
    const C = x2 - x1
    const D = y2 - y1

    const dot = A * C + B * D
    const lenSq = C * C + D * D
    let param = -1

    if (lenSq !== 0) param = dot / lenSq

    let xx, yy

    if (param < 0) {
      xx = x1
      yy = y1
    } else if (param > 1) {
      xx = x2
      yy = y2
    } else {
      xx = x1 + param * C
      yy = y1 + param * D
    }

    const dx = px - xx
    const dy = py - yy
    return Math.sqrt(dx * dx + dy * dy)
  }

  public getItemSpawns(): { x: number; y: number }[] {
    return this.definition.itemSpawns
  }
}
