const CACTUS_SPEED = 0.05
const isMobilePortraitCactus = window.innerHeight > window.innerWidth
const CACTUS_INTERVAL_MIN = isMobilePortraitCactus ? 1300 : 500
const CACTUS_INTERVAL_MAX = isMobilePortraitCactus ? 2800 : 2000
const BIRD_SPAWN_CHANCE = 0.35 // 35% chance for a high bird, 65% chance for a ground obstacle
const BIRD_FRAME_TIME = 180 // Milliseconds per wing flap (lower = faster flapping)
const worldElem = document.querySelector("[data-world]")

// List all your ground obstacle image paths here
const CACTUS_IMAGES = [
  "images/cactus.png",
  "images/cactus-1.png",
  "images/cactus-2.png"
]

const BIRD_IMAGES = [
  "images/bird-0.png",
  "images/bird-1.png"
]

// Preload all obstacle and bird frames
;[...CACTUS_IMAGES, ...BIRD_IMAGES].forEach(src => {
  const img = new Image()
  img.src = src
})

let nextCactusTime
let birdFrame
let currentBirdFrameTime

function setupCactus() {
  nextCactusTime = CACTUS_INTERVAL_MIN
  birdFrame = 0
  currentBirdFrameTime = 0
  document.querySelectorAll("[data-cactus]").forEach(obstacle => {
    obstacle.remove()
  })
}

function updateCactus(delta, speedScale) {
  document.querySelectorAll("[data-cactus]").forEach(obstacle => {
    incrementCustomProperty(obstacle, "--left", delta * speedScale * CACTUS_SPEED * -1)
    if (getCustomProperty(obstacle, "--left") <= -100) {
      obstacle.remove()
    }
  })

  // Animate flapping wings on any active birds
  currentBirdFrameTime += delta
  if (currentBirdFrameTime >= BIRD_FRAME_TIME) {
    birdFrame = (birdFrame + 1) % BIRD_IMAGES.length
    document.querySelectorAll("[data-bird]").forEach(bird => {
      bird.src = BIRD_IMAGES[birdFrame]
    })
    currentBirdFrameTime -= BIRD_FRAME_TIME
  }

  // 👇 REPLACE YOUR OLD if (nextCactusTime <= 0) BLOCK WITH THIS:
  if (nextCactusTime <= 0) {
    const currentBirdChance = score >= 300 ? 0.50 : BIRD_SPAWN_CHANCE

    if (Math.random() < currentBirdChance) {
      createBird()
    } else {
      createCactus()
    }

    const rawNextTime =
      randomNumberBetween(CACTUS_INTERVAL_MIN, CACTUS_INTERVAL_MAX) / speedScale
    const minSafeGap = isMobilePortraitCactus ? 750 : 600
    nextCactusTime = Math.max(rawNextTime, minSafeGap)
  }
  nextCactusTime -= delta
}

function getCactusRects() {
  return [...document.querySelectorAll("[data-cactus]")].map(obstacle => {
    return obstacle.getBoundingClientRect()
  })
}

function createCactus() {
  const cactus = document.createElement("img")
  cactus.dataset.cactus = true

  const randomIndex = Math.floor(Math.random() * CACTUS_IMAGES.length)
  cactus.src = CACTUS_IMAGES[randomIndex]

  cactus.classList.add("cactus")
  setCustomProperty(cactus, "--left", 100)
  worldElem.append(cactus)
}

function createBird() {
  const bird = document.createElement("img")
  bird.dataset.cactus = true // Uses the exact same collision & cleanup loop
  bird.dataset.bird = true   // Identifies it for wing-flap animation
  bird.src = BIRD_IMAGES[birdFrame]
  bird.classList.add("bird")
  setCustomProperty(bird, "--left", 100)
  worldElem.append(bird)
}

function randomNumberBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1) + min)
}
