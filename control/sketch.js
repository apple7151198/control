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

let buttonX;
let buttonY;
let buttonRadius;
let buttonH;

let sliderStartX;
let sliderEndX;
let sliderY;
let handleX;
let handleRadius;
let draggingSlider = false;

function setup() {
  createCanvas(windowWidth, windowHeight);
  init();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  init();
}

function init() {
  buttonX = width * 0.5;
  buttonY = height * 0.5 - 100;
  buttonRadius = 50;
  buttonH = 10;

  sliderStartX = width * 0.5 - 150;
  sliderEndX = width * 0.5 + 150;
  sliderY = height * 0.5 + 100;
  handleX = sliderStartX;
  handleRadius = 20;
}

function draw() {
  background(242, 139, 5);

  button();
  slider();
}

function mousePressed() {
  if (dist(mouseX, mouseY, buttonX, buttonY - buttonH) < buttonRadius) {
    sendGrow();
    return;
  }

  // 슬라이더 트랙/핸들 주변을 누르면 드래그 시작
  if (
    mouseX >= sliderStartX - 25 &&
    mouseX <= sliderEndX + 25 &&
    mouseY >= sliderY - 40 &&
    mouseY <= sliderY + 40
  ) {
    draggingSlider = true;
    handleX = constrain(mouseX, sliderStartX, sliderEndX);
    sendSlider();
  }
}

function mouseDragged() {
  if (draggingSlider) {
    handleX = constrain(mouseX, sliderStartX, sliderEndX);
    sendSlider();
  }
}

function mouseReleased() {
  draggingSlider = false;
}

function button() {
  let up = 10;
  if (dist(mouseX, mouseY, buttonX, buttonY - buttonH) < buttonRadius) {
    up = 7;
    if (mouseIsPressed) {
      up = 2;
    }
  }

  buttonH = lerp(buttonH, up, 0.5);

  noStroke();
  fill(140);
  ellipse(buttonX, buttonY, buttonRadius * 2, buttonRadius * 2);
  fill(217);
  ellipse(buttonX, buttonY - buttonH, buttonRadius * 2, buttonRadius * 2);
  fill(255);
  ellipse(
    buttonX,
    buttonY - buttonH,
    buttonRadius * 2 - 15,
    buttonRadius * 2 - 15
  );
}

function slider() {
  let radius = 20;
  if (dist(mouseX, mouseY, handleX, sliderY) < handleRadius + 10 || draggingSlider) {
    radius = 22;
    if (mouseIsPressed) {
      radius = 25;
    }
  }

  handleRadius = lerp(handleRadius, radius, 0.5);

  stroke(255);
  strokeWeight(10);
  line(sliderStartX, sliderY, sliderEndX, sliderY);
  fill(242, 139, 5);
  ellipse(handleX, sliderY, handleRadius * 2, handleRadius * 2);
}

function sendGrow() {
  db.ref("flower/clicks").set(firebase.database.ServerValue.increment(1));
}

function sendSlider() {
  let value = round(map(handleX, sliderStartX, sliderEndX, 0, 100));
  db.ref("flower/slider").set(value);
}