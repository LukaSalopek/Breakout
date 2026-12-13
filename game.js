// palica
var SIRINA_PALICE = 110;
var VISINA_PALICE = 16;

// loptica je kvadrat
var VELICINA_LOPTICE = 14;

// cigle
var REDOVI = 5;
var STUPCI = 10;
var SIRINA_CIGLE = 60;
var VISINA_CIGLE = 20;
var RAZMAK_X = 34;
var RAZMAK_Y = 16;
var CIGLE_OD_VRHA = 70;

// boja za svaki red, od gore prema dolje
var boje = [
  "rgb(153, 51, 0)",
  "rgb(255, 0, 0)",
  "rgb(255, 153, 204)",
  "rgb(0, 255, 0)",
  "rgb(255, 255, 153)"
];

// debljina sjencanog ruba
var RUB = 3;

var palica;
var loptica;
var cigle = [];

function startGame() {
  myGameArea.start();

  var canvas = myGameArea.canvas;
  // palica na sredini, malo iznad dna
  palica = new component(SIRINA_PALICE, VISINA_PALICE, "rgb(220, 220, 220)",
    (canvas.width - SIRINA_PALICE) / 2, canvas.height - 40);
  // loptica stoji na sredini palice
  loptica = new component(VELICINA_LOPTICE, VELICINA_LOPTICE, "rgb(220, 220, 220)",
    (canvas.width - VELICINA_LOPTICE) / 2, palica.y - VELICINA_LOPTICE);

  napraviCigle();
}

function napraviCigle() {
  cigle = [];
  // da sve cigle budu na sredini canvasa
  var ukupnaSirina = STUPCI * SIRINA_CIGLE + (STUPCI - 1) * RAZMAK_X;
  var lijevo = (myGameArea.canvas.width - ukupnaSirina) / 2;

  for (var r = 0; r < REDOVI; r++) {
    for (var s = 0; s < STUPCI; s++) {
      var x = lijevo + s * (SIRINA_CIGLE + RAZMAK_X);
      var y = CIGLE_OD_VRHA + r * (VISINA_CIGLE + RAZMAK_Y);
      cigle.push(new component(SIRINA_CIGLE, VISINA_CIGLE, boje[r], x, y));
    }
  }
}

var myGameArea = {
  start: function () {
    this.canvas = document.getElementById("myCanvas");
    this.context = this.canvas.getContext("2d");
    this.interval = setInterval(updateGameArea, 10);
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

  this.update = function () {
    var ctx = myGameArea.context;
    ctx.fillStyle = this.color;
    ctx.fillRect(this.x, this.y, this.width, this.height);

    // 3D efekt - gore i lijevo svjetliji rub, dolje i desno tamniji
    ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
    ctx.fillRect(this.x, this.y, this.width, RUB);
    ctx.fillRect(this.x, this.y, RUB, this.height);
    ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
    ctx.fillRect(this.x, this.y + this.height - RUB, this.width, RUB);
    ctx.fillRect(this.x + this.width - RUB, this.y, RUB, this.height);
  };
}

function updateGameArea() {
  myGameArea.clear();
  for (var i = 0; i < cigle.length; i++) {
    cigle[i].update();
  }
  palica.update();
  loptica.update();
}
