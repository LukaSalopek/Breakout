// palica
var SIRINA_PALICE = 110;
var VISINA_PALICE = 16;

// loptica je kvadrat
var VELICINA_LOPTICE = 14;

var palica;
var loptica;

function startGame() {
  myGameArea.start();

  var canvas = myGameArea.canvas;
  // palica na sredini, malo iznad dna
  palica = new component(SIRINA_PALICE, VISINA_PALICE, "rgb(220, 220, 220)",
    (canvas.width - SIRINA_PALICE) / 2, canvas.height - 40);
  // loptica stoji na sredini palice
  loptica = new component(VELICINA_LOPTICE, VELICINA_LOPTICE, "rgb(220, 220, 220)",
    (canvas.width - VELICINA_LOPTICE) / 2, palica.y - VELICINA_LOPTICE);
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
  };
}

function updateGameArea() {
  myGameArea.clear();
  palica.update();
  loptica.update();
}
