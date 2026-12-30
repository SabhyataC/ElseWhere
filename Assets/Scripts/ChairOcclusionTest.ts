interface AxisAlignedBox {
  minX: number
  maxX: number
  minY: number
  maxY: number
  minZ: number
  maxZ: number
}

@component
export class ChairOcclusionTest extends BaseScriptComponent {
  private readonly markerX = 0
  private readonly markerY = 0.15
  private readonly markerZ = -150
  private readonly chairBoxes: AxisAlignedBox[] = [
    { minX: -22.5, maxX: 22.5, minY: 40, maxY: 45, minZ: -172.5, maxZ: -127.5 },
    { minX: -20, maxX: -17, minY: 0, maxY: 40, minZ: -170, maxZ: -167 },
    { minX: 17, maxX: 20, minY: 0, maxY: 40, minZ: -170, maxZ: -167 },
    { minX: -20, maxX: -17, minY: 0, maxY: 40, minZ: -133, maxZ: -130 },
    { minX: 17, maxX: 20, minY: 0, maxY: 40, minZ: -133, maxZ: -130 }
  ]
  private cameraTransform: Transform | null = null
  private hasLoggedVisibility = false
  private previousBlocked = false
  private hasLoggedAngle = false
  private previousWithin20 = false

  onAwake(): void {
    this.createEvent("OnStartEvent").bind(() => this.onStart())
    this.createEvent("UpdateEvent").bind(() => this.onUpdate())
  }

  private onStart(): void {
    const rootCount = global.scene.getRootObjectsCount()
    for (let i = 0; i < rootCount && this.cameraTransform === null; i++) {
      const cameraObject = this.findCameraObject(global.scene.getRootObject(i))
      if (cameraObject !== null) {
        this.cameraTransform = cameraObject.getTransform()
      }
    }

    if (this.cameraTransform === null) {
      console.error("[OcclusionTest] ERROR: no Camera component found")
      return
    }

    console.log("[OcclusionTest] Camera view vector is rotated local -Z; testing the segment against 5 chair boxes.")
  }

  private findCameraObject(object: SceneObject): SceneObject | null {
    if (object.getComponent("Component.Camera") !== null) {
      return object
    }

    const childCount = object.getChildrenCount()
    for (let i = 0; i < childCount; i++) {
      const cameraObject = this.findCameraObject(object.getChild(i))
      if (cameraObject !== null) {
        return cameraObject
      }
    }

    return null
  }

  private onUpdate(): void {
    if (this.cameraTransform === null) {
      return
    }

    const cameraPosition = this.cameraTransform.getWorldPosition()
    const viewRotation = this.cameraTransform.getWorldRotation()
    const viewVector = viewRotation.multiplyVec3(new vec3(0, 0, -1))
    const reverseVector = viewRotation.multiplyVec3(new vec3(0, 0, 1))
    const toMarkerX = this.markerX - cameraPosition.x
    const toMarkerY = this.markerY - cameraPosition.y
    const toMarkerZ = this.markerZ - cameraPosition.z
    const markerDistance = Math.sqrt(toMarkerX * toMarkerX + toMarkerY * toMarkerY + toMarkerZ * toMarkerZ)

    if (markerDistance <= 0.0001) {
      return
    }

    const inverseMarkerDistance = 1 / markerDistance
    const inverseViewLength = 1 / Math.sqrt(
      viewVector.x * viewVector.x + viewVector.y * viewVector.y + viewVector.z * viewVector.z
    )
    const dot = (
      viewVector.x * toMarkerX +
      viewVector.y * toMarkerY +
      viewVector.z * toMarkerZ
    ) * inverseViewLength * inverseMarkerDistance
    const clampedDot = Math.max(-1, Math.min(1, dot))
    const angleDegrees = Math.acos(clampedDot) * 180 / Math.PI
    const within20 = angleDegrees <= 20
    const horizontalDistance = Math.sqrt(toMarkerX * toMarkerX + toMarkerZ * toMarkerZ)

    let blocked = false
    for (let i = 0; i < this.chairBoxes.length; i++) {
      if (this.segmentIntersectsBox(cameraPosition, this.markerX, this.markerY, this.markerZ, this.chairBoxes[i])) {
        blocked = true
        break
      }
    }

    if (!this.hasLoggedVisibility || blocked !== this.previousBlocked) {
      const state = blocked ? "BLOCKED" : "VISIBLE"
      console.log(
        "[OcclusionTest] " + state +
        " cameraHeightCm=" + cameraPosition.y.toFixed(1) +
        " horizontalDistanceCm=" + horizontalDistance.toFixed(1)
      )
      this.previousBlocked = blocked
      this.hasLoggedVisibility = true
    }

    if (!this.hasLoggedAngle || within20 !== this.previousWithin20) {
      console.log(
        "[OcclusionTest] viewDir=rotated-local-minus-Z (" +
        viewVector.x.toFixed(2) + "," + viewVector.y.toFixed(2) + "," + viewVector.z.toFixed(2) +
        ") reverse=rotated-local-plus-Z (" +
        reverseVector.x.toFixed(2) + "," + reverseVector.y.toFixed(2) + "," + reverseVector.z.toFixed(2) +
        ") markerWithin20Deg=" + within20 +
        " angleDeg=" + angleDegrees.toFixed(1)
      )
      this.previousWithin20 = within20
      this.hasLoggedAngle = true
    }
  }

  private segmentIntersectsBox(
    start: vec3,
    endX: number,
    endY: number,
    endZ: number,
    box: AxisAlignedBox
  ): boolean {
    let tMin = 0
    let tMax = 1
    let t1: number
    let t2: number

    const deltaX = endX - start.x
    if (Math.abs(deltaX) < 0.000001) {
      if (start.x < box.minX || start.x > box.maxX) return false
    } else {
      t1 = (box.minX - start.x) / deltaX
      t2 = (box.maxX - start.x) / deltaX
      if (t1 > t2) {
        const swap = t1
        t1 = t2
        t2 = swap
      }
      tMin = Math.max(tMin, t1)
      tMax = Math.min(tMax, t2)
      if (tMin > tMax) return false
    }

    const deltaY = endY - start.y
    if (Math.abs(deltaY) < 0.000001) {
      if (start.y < box.minY || start.y > box.maxY) return false
    } else {
      t1 = (box.minY - start.y) / deltaY
      t2 = (box.maxY - start.y) / deltaY
      if (t1 > t2) {
        const swap = t1
        t1 = t2
        t2 = swap
      }
      tMin = Math.max(tMin, t1)
      tMax = Math.min(tMax, t2)
      if (tMin > tMax) return false
    }

    const deltaZ = endZ - start.z
    if (Math.abs(deltaZ) < 0.000001) {
      if (start.z < box.minZ || start.z > box.maxZ) return false
    } else {
      t1 = (box.minZ - start.z) / deltaZ
      t2 = (box.maxZ - start.z) / deltaZ
      if (t1 > t2) {
        const swap = t1
        t1 = t2
        t2 = swap
      }
      tMin = Math.max(tMin, t1)
      tMax = Math.min(tMax, t2)
      if (tMin > tMax) return false
    }

    return tMax >= 0 && tMin <= 1
  }
}
