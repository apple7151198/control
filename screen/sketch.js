const firebaseConfig = {
  apiKey: "AIzaSyA7d16kT6egTFtsQ4mBqJaReEA4wb-xtno",
  authDomain: "project-2260334722235446174.firebaseapp.com",
  databaseURL: "https://project-2260334722235446174-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "project-2260334722235446174",
  storageBucket: "project-2260334722235446174.firebasestorage.app",
  messagingSenderId: "818367084647",
  appId: "1:818367084647:web:b76b1be9086bf6ece3fcc2",
  measurementId: "G-4EWCVH3THN"
};
firebase.initializeApp(firebaseConfig);
const db = firebase.database();

let orbs = [];
let splatters = [];
let bgLayer;
const INITIAL_ORB_COUNT = 42;
const TOTAL_BURST_STEPS = 4;
let clickStep = 0; // 0: 리셋 상태, 1~4: 4단계 분할 터짐, 5번째 신호 시 리셋
let sliderValue = 0;

let lastClicks = null;
let clicksReady = false;
let sliderReady = false;

function setup() {
  createCanvas(windowWidth, windowHeight);
  bgLayer = createGraphics(windowWidth, windowHeight);
  bgLayer.clear();

  spawnOrbs(INITIAL_ORB_COUNT);
  listenFirebase();
}

function draw() {
  background(245, 243, 239);
  image(bgLayer, 0, 0);

  for (let orb of orbs) {
    orb.x += orb.vx;
    orb.y += orb.vy;

    if (orb.x < orb.r || orb.x > width - orb.r) {
      orb.vx *= -1;
      orb.x = constrain(orb.x, orb.r, width - orb.r);
    }
    if (orb.y < orb.r || orb.y > height - orb.r) {
      orb.vy *= -1;
      orb.y = constrain(orb.y, orb.r, height - orb.r);
    }

    drawOrb(orb);
  }

  for (let i = splatters.length - 1; i >= 0; i--) {
    let s = splatters[i];
    s.progress = min(1, s.progress + 0.16);
    drawBurstShape(
      this,
      s.x,
      s.y,
      s.baseRadius * (0.45 + 0.75 * s.progress),
      s,
      255 * (1 - s.progress * 0.2)
    );

    if (s.progress >= 1) {
      drawBurstShape(bgLayer, s.x, s.y, s.baseRadius * 1.2, s, 240);
      splatters.splice(i, 1);
    }
  }
}

function listenFirebase() {
  db.ref("flower/clicks").on("value", (snap) => {
    const clicks = snap.val();
    if (clicks === null || clicks === undefined) return;

    if (!clicksReady) {
      lastClicks = clicks;
      clicksReady = true;
      return;
    }

    if (clicks > lastClicks) {
      triggerStepFromRemote();
    }
    lastClicks = clicks;
  });

  db.ref("flower/slider").on("value", (snap) => {
    const val = snap.val();
    if (val === null || val === undefined) return;

    if (!sliderReady) {
      sliderValue = val;
      sliderReady = true;
      return;
    }

    sliderValue = val;
    const targetStep = constrain(floor(sliderValue / 20), 0, TOTAL_BURST_STEPS);
    applyTargetStep(targetStep);
  });
}

function applyTargetStep(targetStep) {
  if (targetStep <= 0) {
    resetOrbs();
    return;
  }

  while (clickStep < targetStep && clickStep < TOTAL_BURST_STEPS) {
    clickStep++;
    popStepOrbs();
  }
}

function popStepOrbs() {
  let remainingSteps = TOTAL_BURST_STEPS - clickStep + 1;
  let countToPop = ceil(orbs.length / remainingSteps);

  for (let k = 0; k < countToPop && orbs.length > 0; k++) {
    let idx = floor(random(orbs.length));
    let orb = orbs[idx];
    splatters.push(createRandomBurst(orb.x, orb.y, orb.r));
    orbs.splice(idx, 1);
  }
}

function triggerStepFromRemote() {
  if (clickStep >= TOTAL_BURST_STEPS) {
    resetOrbs();
    return;
  }

  clickStep++;
  popStepOrbs();
}

function resetOrbs() {
  bgLayer.clear();
  splatters = [];
  spawnOrbs(INITIAL_ORB_COUNT);
  clickStep = 0;
}

function mousePressed() {
  triggerStepFromRemote();
}

function spawnOrbs(count) {
  orbs = [];
  for (let i = 0; i < count; i++) {
    orbs.push(createOrb());
  }
}

function createOrb() {
  let r = random(24, 42);
  let angle = random(TWO_PI);
  let speed = random(1.8, 4.2);
  return {
    x: random(r + 20, max(r + 21, width - r - 20)),
    y: random(r + 20, max(r + 21, height - r - 20)),
    r: r,
    vx: cos(angle) * speed,
    vy: sin(angle) * speed
  };
}

function drawOrb(orb) {
  push();
  noStroke();
  fill(0);
  circle(orb.x, orb.y, orb.r * 2);
  pop();
}

function createRandomBurst(x, y, r) {
  let spikes = floor(random(7, 17));
  let ratios = [];
  for (let i = 0; i < spikes * 2; i++) {
    ratios.push(i % 2 === 0 ? random(0.9, 1.9) : random(0.22, 0.72));
  }

  let dots = [];
  let dotCount = floor(random(5, 11));
  for (let i = 0; i < dotCount; i++) {
    dots.push({
      angle: random(TWO_PI),
      distFactor: random(1.1, 2.2),
      sizeFactor: random(0.06, 0.14)
    });
  }

  return {
    x,
    y,
    baseRadius: r * random(1.15, 1.55),
    mainRed: random(195, 255),
    spikes,
    ratios,
    dots,
    rotation: random(TWO_PI),
    progress: 0
  };
}

function drawBurstShape(target, x, y, rad, s, alphaVal) {
  target.push();
  target.translate(x, y);
  target.rotate(s.rotation);
  target.noStroke();

  target.fill(s.mainRed, 0, 0, alphaVal);
  target.beginShape();
  for (let i = 0; i < s.spikes * 2; i++) {
    let angle = (PI / s.spikes) * i;
    let d = rad * s.ratios[i];
    target.vertex(cos(angle) * d, sin(angle) * d);
  }
  target.endShape(CLOSE);

  for (let dt of s.dots) {
    let px = cos(dt.angle) * rad * dt.distFactor;
    let py = sin(dt.angle) * rad * dt.distFactor;
    target.circle(px, py, rad * dt.sizeFactor);
  }

  target.pop();
}

function windowResized() {
  let prevLayer = createGraphics(width, height);
  prevLayer.image(bgLayer, 0, 0);

  resizeCanvas(windowWidth, windowHeight);
  bgLayer = createGraphics(windowWidth, windowHeight);
  bgLayer.clear();
  bgLayer.image(prevLayer, 0, 0);
}