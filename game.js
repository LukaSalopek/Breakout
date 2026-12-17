
const SIRINA_PALICE = 110;
const VISINA_PALICE = 16;
const BRZINA_PALICE = 6;

const VELICINA_LOPTICE = 14;
const POCETNA_BRZINA = 3;
const MAX_BRZINA = 5;
const UBRZANJE = 1.1;

const REDOVI = 5;
const STUPCI = 10;
const BROJ_CIGLI = REDOVI * STUPCI;

const SIRINA_CIGLE = 60;
const VISINA_CIGLE = 20;
const RAZMAK_X = 34;
const RAZMAK_Y = 16;
const CIGLE_OD_VRHA = 70;

const BOJE = [
  "rgb(153, 51, 0)",
  "rgb(255, 0, 0)",
  "rgb(255, 153, 204)",
  "rgb(0, 255, 0)",
  "rgb(255, 255, 153)"
];

const RUB = 3;

const FONT = "Verdana, Helvetica, sans-serif";


var palica;
var loptica;
var cigle = [];

var brzina = POCETNA_BRZINA;

var bodovi = 0;
var najbolji = 0;

var igraPokrenuta = false;
var krajIgre = false;
var pobjeda = false;

function startGame() {
  myGameArea.start();

  if (typeof (Storage) !== "undefined") {
    if (localStorage.getItem("najbolji") != null) {
      najbolji = parseInt(localStorage.getItem("najbolji"));
    }
  }
}

var myGameArea = {
  start: function () {
    this.canvas = document.getElementById("myCanvas");
    this.context = this.canvas.getContext("2d");
    this.interval = setInterval(updateGameArea, 10);
    this.keys = [];

    window.addEventListener("keydown", function (e) {
      myGameArea.keys[e.keyCode] = true;
      if (e.keyCode == 32 || e.keyCode == 37 || e.keyCode == 39) {
        e.preventDefault();
      }
      if (e.keyCode == 32 && !igraPokrenuta) {
        novaIgra();
      }
    });
    window.addEventListener("keyup", function (e) {
      myGameArea.keys[e.keyCode] = false;
    });
  },
  clear: function () {
    this.context.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }
};

function component(width, height, color, x, y) {
  this.width = width;
  this.height = height;
  this.color = color;
  this.x = x;
  this.y = y;
  this.speed_x = 0;
  this.speed_y = 0;

  this.newPos = function () {
    this.x += this.speed_x;
    this.y += this.speed_y;
  };

  this.crashWith = function (other) {
    var myleft = this.x;
    var myright = this.x + this.width;
    var mytop = this.y;
    var mybottom = this.y + this.height;
    var otherleft = other.x;
    var otherright = other.x + other.width;
    var othertop = other.y;
    var otherbottom = other.y + other.height;
    var crash = true;
    if (mybottom < othertop || mytop > otherbottom || myright < otherleft || myleft > otherright) {
      crash = false;
    }
    return crash;
  };

  this.update = function () {
    var ctx = myGameArea.context;
    ctx.fillStyle = this.color;
    ctx.fillRect(this.x, this.y, this.width, this.height);

    ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
    ctx.fillRect(this.x, this.y, this.width, RUB);
    ctx.fillRect(this.x, this.y, RUB, this.height);
    ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
    ctx.fillRect(this.x, this.y + this.height - RUB, this.width, RUB);
    ctx.fillRect(this.x + this.width - RUB, this.y, RUB, this.height);
  };
}

function novaIgra() {
  var canvas = myGameArea.canvas;
  palica = new component(SIRINA_PALICE, VISINA_PALICE, "rgb(220, 220, 220)",
    (canvas.width - SIRINA_PALICE) / 2, canvas.height - 40);
  loptica = new component(VELICINA_LOPTICE, VELICINA_LOPTICE, "rgb(220, 220, 220)",
    (canvas.width - VELICINA_LOPTICE) / 2, palica.y - VELICINA_LOPTICE);

  brzina = POCETNA_BRZINA;
  var smjer = 1;
  if (Math.random() < 0.5) {
    smjer = -1;
  }
  loptica.speed_x = smjer * brzina * Math.cos(Math.PI / 4);
  loptica.speed_y = -brzina * Math.sin(Math.PI / 4);

  napraviCigle();
  bodovi = 0;
  igraPokrenuta = true;
  krajIgre = false;
  pobjeda = false;
}

function napraviCigle() {
  cigle = [];
  var ukupnaSirina = STUPCI * SIRINA_CIGLE + (STUPCI - 1) * RAZMAK_X;
  var lijevo = (myGameArea.canvas.width - ukupnaSirina) / 2;

  for (var i = 0; i < BROJ_CIGLI; i++) {
    var r = Math.floor(i / STUPCI);
    var s = i % STUPCI;
    var x = lijevo + s * (SIRINA_CIGLE + RAZMAK_X);
    var y = CIGLE_OD_VRHA + r * (VISINA_CIGLE + RAZMAK_Y);
    if (s != 2 && r != 3 ){
      cigle.push(new component(SIRINA_CIGLE, VISINA_CIGLE, BOJE[r], x, y));
    }
  }
}

function pocetniEkran() {
  var ctx = myGameArea.context;
  var sredinaX = myGameArea.canvas.width / 2;
  var sredinaY = myGameArea.canvas.height / 2;

  ctx.fillStyle = "white";
  ctx.textAlign = "center";

  ctx.font = "bold 36px " + FONT;
  ctx.textBaseline = "alphabetic";
  var visinaNaslova = ctx.measureText("BREAKOUT").actualBoundingBoxAscent;
  var dnoNaslova = sredinaY + visinaNaslova / 2;
  ctx.fillText("BREAKOUT", sredinaX, dnoNaslova);

  ctx.font = "italic bold 18px " + FONT;
  var visinaUpute = ctx.measureText("Press SPACE to begin").actualBoundingBoxAscent;
  ctx.fillText("Press SPACE to begin", sredinaX, dnoNaslova + 10 + visinaUpute);
}

function pomakniPalicu() {
  if (myGameArea.keys[37]) {
    palica.x -= BRZINA_PALICE;
  }
  if (myGameArea.keys[39]) {
    palica.x += BRZINA_PALICE;
  }
  if (palica.x < 0) {
    palica.x = 0;
  }
  if (palica.x + palica.width > myGameArea.canvas.width) {
    palica.x = myGameArea.canvas.width - palica.width;
  }
}

function pomakniLopticu() {
  loptica.newPos();

  if (loptica.x <= 0) {
    loptica.x = 0;
    loptica.speed_x = -loptica.speed_x;
  }
  if (loptica.x + loptica.width >= myGameArea.canvas.width) {
    loptica.x = myGameArea.canvas.width - loptica.width;
    loptica.speed_x = -loptica.speed_x;
  }
  if (loptica.y <= 0) {
    loptica.y = 0;
    loptica.speed_y = -loptica.speed_y;
  }

  if (loptica.speed_y > 0 && loptica.crashWith(palica)) {
    var sredinaLoptice = loptica.x + loptica.width / 2;
    var sredinaPalice = palica.x + palica.width / 2;
    var pomak = (sredinaLoptice - sredinaPalice) / (palica.width / 2);
    if (pomak < 0 && pomak > -1){
      pomak = -1;
    } else pomak = 1;

    loptica.speed_x = pomak * brzina * Math.cos(Math.PI / 4);
    loptica.speed_y = -brzina * Math.sin(Math.PI / 4);
  }

  if (loptica.y > myGameArea.canvas.height) {
    igraPokrenuta = false;
    krajIgre = true;
  }
}

function ubrzajLopticu() {
  if (brzina * UBRZANJE <= MAX_BRZINA) {
    brzina = brzina * UBRZANJE;
    loptica.speed_x = loptica.speed_x * UBRZANJE;
    loptica.speed_y = loptica.speed_y * UBRZANJE;
  }
}

function sudarSCiglama() {
  for (var i = 0; i < cigle.length; i++) {
    var cigla = cigle[i];
    if (loptica.crashWith(cigla)) {
      var sredinaX = loptica.x + loptica.width / 2;
      var sredinaY = loptica.y + loptica.height / 2;
      var iznadIliIspod = sredinaX >= cigla.x && sredinaX <= cigla.x + cigla.width;
      var saStrane = sredinaY >= cigla.y && sredinaY <= cigla.y + cigla.height;

      if (iznadIliIspod) {
        loptica.speed_y = -loptica.speed_y;
      } else if (saStrane) {
        loptica.speed_x = -loptica.speed_x;
      } else {
        loptica.speed_x = -loptica.speed_x;
        loptica.speed_y = -loptica.speed_y;
        ubrzajLopticu();
      }

      cigle.splice(i, 1);
      bodovi++;
      if (bodovi > najbolji) {
        najbolji = bodovi;
        if (typeof (Storage) !== "undefined") {
          localStorage.setItem("najbolji", najbolji);
        }
      }

      if (cigle.length == 0) {
        igraPokrenuta = false;
        krajIgre = true;
        pobjeda = true;
      }
      break;
    }
  }
}

function ispisiBodove() {
  var ctx = myGameArea.context;
  ctx.font = "16px " + FONT;
  ctx.fillStyle = "white";
  ctx.textBaseline = "top";
  ctx.textAlign = "left";
  ctx.fillText("Bodovi: " + bodovi, 20, 20);
  ctx.textAlign = "right";
  ctx.fillText("Najbolje: " + najbolji, myGameArea.canvas.width - 100, 20);
}

function ispisiPoruku(tekst) {
  var ctx = myGameArea.context;
  ctx.font = "bold 40px " + FONT;
  ctx.fillStyle = "yellow";
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  var visina = ctx.measureText(tekst).actualBoundingBoxAscent;
  ctx.fillText(tekst, myGameArea.canvas.width / 2, myGameArea.canvas.height / 2 + visina / 2);
}

function updateGameArea() {
  myGameArea.clear();

  if (!igraPokrenuta && !krajIgre) {
    pocetniEkran();
    return;
  }

  if (igraPokrenuta) {
    pomakniPalicu();
    pomakniLopticu();
    sudarSCiglama();
  }

  for (var i = 0; i < cigle.length; i++) {
    cigle[i].update();
  }
  palica.update();
  loptica.update();
  ispisiBodove();

  if (krajIgre) {
    if (pobjeda) {
      ispisiPoruku("YOU WIN!");
    } else {
      ispisiPoruku("GAME OVER");
    }
  }
}
