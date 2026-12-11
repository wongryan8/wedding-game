const CLOUDS_SPEED = 0.05
const cloudsElems = document.querySelectorAll("[data-clouds]")

function setupclouds() {
  setCustomProperty(cloudsElems[0], "--left", 0)
  setCustomProperty(cloudsElems[1], "--left", 300)
}

function updateclouds(delta, speedScale) {
  cloudsElems.forEach(clouds => {
    incrementCustomProperty(clouds, "--left", delta * speedScale * CLOUDS_SPEED * -1)

    if (getCustomProperty(clouds, "--left") <= -300) {
      incrementCustomProperty(clouds, "--left", 600)
    }
  })
}