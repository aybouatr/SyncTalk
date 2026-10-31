export interface DeviceState {
  camera: { status: string; value: string }
  microphone: { status: string; value: string }
  sensitivityDb: string
  activeBars: number
}
