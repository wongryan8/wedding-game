const dinoElem = document.querySelector("[data-dino]")
const isMobilePortrait = window.innerHeight > window.innerWidth
const JUMP_SPEED = isMobilePortrait ? 0.48 : 0.45
const GRAVITY = isMobilePortrait ? 0.00195 : 0.0015
const DINO_FRAME_COUNT = 3
const FRAME_TIME = 100

let isJumping
let dinoFrame
let currentFrameTime
let yVelocity

function setupDino() {
  isJumping = false
  dinoFrame = 0
  currentFrameTime = 0
  yVelocity = 0
  setCustomProperty(dinoElem, "--bottom", 0)
  dinoElem.src = "images/dino-run-0.png"
  dinoElem.classList.remove("lose")
  document.removeEventListener("keydown", onJump)
  document.removeEventListener("touchstart", onJump)
  document.addEventListener("keydown", onJump)
  document.addEventListener("touchstart", onJump, { passive: false })
}

function updateDino(delta, speedScale) {
  handleRun(delta, speedScale)
  handleJump(delta)
}

function getDinoRect() {
  return dinoElem.getBoundingClientRect()
}

function setDinoLose() {
  dinoElem.src = "images/dino-lose.png"
  dinoElem.classList.add("lose")
}

function handleRun(delta, speedScale) {
  if (isJumping) {
    dinoElem.src = `images/dino-stationary.png`
    return
  }

  if (currentFrameTime >= FRAME_TIME) {
    dinoFrame = (dinoFrame + 1) % DINO_FRAME_COUNT
    dinoElem.src = `images/dino-run-${dinoFrame}.png`
    currentFrameTime -= FRAME_TIME
  }
  currentFrameTime += delta * speedScale
}

function handleJump(delta) {
  if (!isJumping) return

  incrementCustomProperty(dinoElem, "--bottom", yVelocity * delta)

  if (getCustomProperty(dinoElem, "--bottom") <= 0) {
    setCustomProperty(dinoElem, "--bottom", 0)
    isJumping = false
  }

  yVelocity -= GRAVITY * delta
}

function onJump(e) {
  if (e.type === "touchstart") e.preventDefault()
  if ((e.type === "keydown" && e.code !== "Space") || isJumping) return

  yVelocity = JUMP_SPEED
  isJumping = true
}