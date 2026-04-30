// TILSTAND

let tilstand = "menu";


// FYSIK

let g = 9.82;
let planetNavn = "Jorden";

let planeter = [
  { navn: "Jorden", g: 9.82 },
  { navn: "Månen", g: 1.62 },
  { navn: "Mars", g: 3.71 },
  { navn: "Jupiter", g: 24.79 },
  { navn: "Tilpasset", g: 9.82 }
];


// BAGGRUNDSBILLEDER

let baggrundBilleder = {};







function preload() { // Load billederne og log fejl hvis de ikke kan indlæses
  baggrundBilleder["Jorden"] = loadImage("Jorden.jpg", () => { }, () => console.log("Jorden failed"));
  baggrundBilleder["Månen"] = loadImage("Månen.jpg", () => { }, () => console.log("Månen failed"));
  baggrundBilleder["Mars"] = loadImage("Mars.jpg", () => { }, () => console.log("Mars failed"));
  baggrundBilleder["Jupiter"] = loadImage("Jupiter.jpg", () => { }, () => console.log("Jupiter failed"));
  baggrundBilleder["Tilpasset"] = loadImage("Tilpasset.jpg", () => { }, () => console.log("Tilpasset failed"));
}

// UI

let vinkelSlider, powerSlider, gSlider;


let jordY;
let meterPrPixel = 0.45;

// Bold
let bold;
let mål;

// Score
let score = 0;
let skud = 0;
let besked = "";


// SETUP

function setup() {
  createCanvas(windowWidth, windowHeight);
  jordY = height - 80;

  vinkelSlider = createSlider(0, 85, 45, 1);
  powerSlider = createSlider(5, 90, 35, 1);
  gSlider = createSlider(1, 30, 9.82, 0.1);

  nulstil();
}


// DRAW

function draw() {

  tegnBaggrund(); // Til baggrunden

  tegnVerden();
  tegnUI();

  if (tilstand === "menu") { // Hvis vi er i menu-tilstand, tegn menuen og spring resten over
    tegnMenu();
  } else {
    opdaterFysik();
    tegnSpil();
  }

  // Flyt sliders så de følger skærmen
  let uiX = width - 300;
  vinkelSlider.position(uiX + 50, 150);
  powerSlider.position(uiX + 50, 220);
  gSlider.position(uiX + 50, 320);
}


// BAGGRUND (UNDEN STRETCH)

function tegnBaggrund() {
  let img = baggrundBilleder[planetNavn];

  if (!img) {
    background(245);
    return;
  }

  let scale = min(width / img.width, height / img.height);
  let w = img.width * scale;
  let h = img.height * scale;

  let x = (width - w) / 2;
  let y = (height - h) / 2;

  image(img, x, y, w, h);
}

// MENU

function tegnMenu() {
  fill(0);
  textSize(30);
  text("SKRÅ KAST SIMULERING", width / 2 - 200, height / 2 - 50);

  textSize(16);
  text("SPACE = start & skyd | P = skift planet", width / 2 - 180, height / 2);
}


// RESET

function nulstil() {
  bold = {
    x: 0,
    y: 80, // hævet til at efterligne at den starter på jorden
    vx: 0, //hastighed i x-retning
    vy: 0, //hastighed i y-retning
    tid: 0,
    flyver: false // tilstandsvariabel
  };

  mål = {
    x: random(50, 200),
    r: 3
  };
}


// SKYD

function skyd() {
  let vinkel = radians(vinkelSlider.value());
  let fart = powerSlider.value();

  bold.vx = fart * cos(vinkel);
  bold.vy = fart * sin(vinkel);
  bold.tid = 0;
  bold.flyver = true;

  skud++;
  besked = "";
}


// FYSIK Variablerne opdateres her, og boldens position beregnes. Hvis bolden rammer jorden, tjekkes om det var et hit eller miss, og beskeden opdateres.

function opdaterFysik() {
  if (!bold.flyver) return; // ingen opdatering hvis bolden ikke flyver

  bold.tid += deltaTime / 1000;

  bold.x = bold.vx * bold.tid;
  bold.y = 80 + bold.vy * bold.tid - 0.5 * g * bold.tid * bold.tid;

  if (bold.y <= 0) {
    bold.y = 0;
    bold.flyver = false;

    let fejl = abs(bold.x - mål.x);

    if (fejl < mål.r) {
      score++;
      besked = "HIT!";
    } else {
      besked = "MISS!";
    }

    setTimeout(nulstil, 800);
  }
}


// TEGN SPIL

function tegnSpil() {
  tegnBold();
  tegnMål();
}

// Bold
function tegnBold() {
  let px = bold.x / meterPrPixel;
  let py = jordY - bold.y / meterPrPixel;

  fill(255, 0, 0);
  circle(px, py, 14);
}

// Mål
function tegnMål() {
  let px = mål.x / meterPrPixel;
  let py = jordY;

  stroke(255, 0, 0);
  noFill();
  circle(px, py, 25);

  fill(255, 0, 0);
  noStroke();
  text("MÅL", px - 20, py - 10);
}


// VERDEN (ingen flad jordlinje)

function tegnVerden() {

  // gitter
  stroke(220);
  for (let x = 0; x < width - 300; x += 50) {
    line(x, 0, x, jordY);
  }
  for (let y = 0; y < jordY; y += 50) {
    line(0, y, width - 300, y);
  }
}


// UI PANEL

function tegnUI() {

  let uiX = width - 300;

  noStroke();
  fill(255);
  rect(uiX, 0, 300, height);

  fill(0);
  textSize(18);
  text("Det Skrå-kast", uiX + 20, 50);

  textSize(12);
  text("Ram målet 🎯", uiX + 20, 70);

  text("Vinkel: " + vinkelSlider.value(), uiX + 50, 140);
  text("M/s: " + powerSlider.value(), uiX + 50, 210);

  text("Planet: " + planetNavn, uiX + 50, 280);

  if (planetNavn === "Tilpasset") { // Hvis det er tilpasset, brug sliderens værdi, ellers brug planetens g
    g = gSlider.value();
  } else {
    let p = planeter.find(p => p.navn === planetNavn);
    g = p.g;
    gSlider.value(g);
  }

  text("g: " + nf(g, 1, 2), uiX + 50, 310);

  text("Score🏆: " + score, uiX + 50, 420);
  text("Skud 💥: " + skud, uiX + 50, 440);

  if (besked) {
    textSize(16);
    text(besked, uiX + 50, 480);
  }

  textSize(14);
  fill(255, 255, 255);
  text("Tip: prøv g=5 eller g=15", 60, height - 20);
}


// INPUT

function keyPressed() {

  if (tilstand === "menu" && key === ' ') { // Hvis vi er i menu-tilstand og trykker på space, start spillet
    tilstand = "spil";
    nulstil();
  }

  if (tilstand === "spil" && key === ' ') {
    skyd();
  }

  if (key === 'p' || key === 'P') {
    skiftPlanet();
  }


}


// SKIFT PLANET

function skiftPlanet() { // Skift til næste planet i listen, og opdater g hvis det ikke er "Tilpasset"
  let i = planeter.findIndex(p => p.navn === planetNavn);
  i = (i + 1) % planeter.length;
  planetNavn = planeter[i].navn;
}


// RESPONSIVE CANVAS

function windowResized() { // Når vinduet ændres, opdateres canvas-størrelsen og jordens position
  resizeCanvas(windowWidth, windowHeight);
  jordY = height - 80;
}