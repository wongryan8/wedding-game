const WORLD_WIDTH = 100
const WORLD_HEIGHT = 30
const SPEED_SCALE_INCREASE = 0.00001
const WIN_SCORE = 200

const scoreElem = document.querySelector("[data-score]")
const highscoreElem = document.querySelector("[data-Highscore]")
const startScreenElem = document.querySelector("[data-start-screen]")
const buildingElem = document.querySelector("[data-building]")

let highScore = Number(localStorage.getItem("dinoHighScore")) || 0
highscoreElem.innerHTML = `<span class="high">HI</span> ${highScore}`

setPixelToWorldScale()
window.addEventListener("resize", setPixelToWorldScale)
document.addEventListener("touchmove", e => e.preventDefault(), { passive: false })
document.addEventListener("keydown", handleStart, { once: true })
document.addEventListener("touchstart", handleStart, { once: true })

let lastTime
let speedScale
let score
let buildingLeft
let hasWonThisRun

function update(time) {
  if (lastTime == null) {
    lastTime = time
    window.requestAnimationFrame(update)
    return
  }
  const delta = Math.min(time - lastTime, 50)

  updateclouds(delta, speedScale)
  updateGround(delta, speedScale)
  updateDino(delta, speedScale)
  updateSpeedScale(delta)
  updateScore(delta)

  if (!hasWonThisRun && score >= WIN_SCORE - 80) {
    updateBuilding(delta, speedScale)
  } else {
    if (!buildingElem.classList.contains("hide")) {
      updateBuilding(delta, speedScale)
      if (buildingLeft <= -30) buildingElem.classList.add("hide")
    }
    updateCactus(delta, speedScale)
  }

  if (checkLose()) return handleLose()
  if (!hasWonThisRun && checkWin()) return handleWin()

  lastTime = time
  window.requestAnimationFrame(update)
}

function updateBuilding(delta, speedScale) {
  if (buildingElem.classList.contains("hide")) {
    buildingElem.classList.remove("hide")
    buildingLeft = 100
    document.querySelectorAll("[data-cactus]").forEach(cactus => cactus.remove())
  }
  buildingLeft -= delta * speedScale * 0.05
  buildingElem.style.setProperty("--left", buildingLeft)
}

function checkWin() {
  if (buildingElem.classList.contains("hide")) return false
  return buildingLeft <= 10
}

function handleWin() {
  hasWonThisRun = true
  updateHighScore()

  const dinoElem = document.querySelector("[data-dino]")
  dinoElem.src = "images/dino.png"

  startScreenElem.innerHTML = "RYAN MADE IT TO KAREN!<br><br>Tap or press any key to continue for a high score"
  startScreenElem.classList.remove("hide")
  document.querySelector("[data-world]").classList.add("win-active")
  startScreenElem.classList.add("win-message")
  setTimeout(() => {
    document.addEventListener("keydown", handleContinue, { once: true })
    document.addEventListener("touchstart", handleContinue, { once: true })
  }, 500)
}

function handleContinue() {
  document.removeEventListener("keydown", handleContinue)
  document.removeEventListener("touchstart", handleContinue)

  lastTime = null
  startScreenElem.classList.add("hide")
  document.querySelector("[data-world]").classList.remove("win-active")
  startScreenElem.classList.remove("win-message")
  window.requestAnimationFrame(update)
}

function checkLose() {
  const dinoRect = getDinoRect()
  return getCactusRects().some(rect => isCollision(rect, dinoRect))
}

function isCollision(rect1, rect2) {
  return (
    rect1.left < rect2.right &&
    rect1.top < rect2.bottom &&
    rect1.right > rect2.left &&
    rect1.bottom > rect2.top
  )
}

function updateScore(delta) {
  score += delta * 0.01
  scoreElem.textContent = Math.floor(score)
}

function updateHighScore() {
  const finalScore = Math.floor(score)
  if (finalScore > highScore) {
    highScore = finalScore
    localStorage.setItem("dinoHighScore", highScore)
    highscoreElem.innerHTML = `<span class="high">HI</span> ${highScore}`
  }
}

function handleStart() {
  document.removeEventListener("keydown", handleStart)
  document.removeEventListener("touchstart", handleStart)

  lastTime = null
  speedScale = window.innerHeight > window.innerWidth ? 1.95 : 1
  score = 0
  buildingLeft = 100
  hasWonThisRun = false
  buildingElem.classList.add("hide")
  startScreenElem.textContent = "Tap or press any key to Start"
  document.querySelector("[data-world]").classList.remove("win-active")
  startScreenElem.classList.remove("win-message")
  setupclouds()
  setupGround()
  setupDino()
  setupCactus()
  startScreenElem.classList.add("hide")
  window.requestAnimationFrame(update)
}

function handleLose() {
  updateHighScore()
  setDinoLose()
  setTimeout(() => {
    document.addEventListener("keydown", handleStart, { once: true })
    document.addEventListener("touchstart", handleStart, { once: true })
    startScreenElem.textContent = "Game Over - Tap or press any key to Restart"
    startScreenElem.classList.remove("hide")
  }, 100)
}

function setPixelToWorldScale() {
  const world = document.querySelector("[data-world]")
  if (!world) return

  const viewW = window.innerWidth || document.documentElement.clientWidth
  const viewH = window.innerHeight || document.documentElement.clientHeight
  const isPortrait = viewH > viewW

  const effectiveWidth = isPortrait ? 70 : WORLD_WIDTH
  const effectiveHeight = isPortrait ? 42 : WORLD_HEIGHT

  let worldToPixelScale
  if (viewW / viewH < effectiveWidth / effectiveHeight) {
    worldToPixelScale = viewW / effectiveWidth
  } else {
    worldToPixelScale = viewH / effectiveHeight
  }

  world.style.width = `${effectiveWidth * worldToPixelScale}px`
  world.style.height = `${effectiveHeight * worldToPixelScale}px`
}

function updateSpeedScale(delta) {
  if (score >= 300) {
    speedScale += delta * 0.00003
  } else {
    speedScale += delta * SPEED_SCALE_INCREASE
  }

  const maxSpeed = window.innerHeight > window.innerWidth ? 2.5 : 2.8
  if (speedScale > maxSpeed) {
    speedScale = maxSpeed
  }
}

