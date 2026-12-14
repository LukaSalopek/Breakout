// palica
var SIRINA_PALICE = 110;
var VISINA_PALICE = 16;
var BRZINA_PALICE = 6;

// loptica je kvadrat
var VELICINA_LOPTICE = 14;
var POCETNA_BRZINA = 3;
var MAX_BRZINA = 5;
// kod udarca u kut cigle brzina se poveca za 10%
var UBRZANJE = 1.1;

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

var FONT = "Verdana, Helvetica, sans-serif";

var palica;
var loptica;
var cigle = [];

// trenutna brzina loptice
var brzina = POCETNA_BRZINA;

var bodovi = 0;
var najbolji = 0;

var igraPokrenuta = false;
var krajIgre = false;
var pobjeda = false;

function startGame() {
  myGameArea.start();

  // najbolji rezultat iz proslih igara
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
      // da se stranica ne pomice kad se stisnu strelice ili razmaknica
      if (e.keyCode == 32 || e.keyCode == 37 || e.keyCode == 39) {
        e.preventDefault();
      }
      // razmaknica (32) pokrece igru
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

  // provjera dodiruje li se ovaj objekt s drugim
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

    // 3D efekt - gore i lijevo svjetliji rub, dolje i desno tamniji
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
  // palica na sredini, malo iznad dna
  palica = new component(SIRINA_PALICE, VISINA_PALICE, "rgb(220, 220, 220)",
    (canvas.width - SIRINA_PALICE) / 2, canvas.height - 40);
  // loptica stoji na sredini palice
  loptica = new component(VELICINA_LOPTICE, VELICINA_LOPTICE, "rgb(220, 220, 220)",
    (canvas.width - VELICINA_LOPTICE) / 2, palica.y - VELICINA_LOPTICE);

  // na pocetku ide gore pod 45 stupnjeva, lijevo ili desno (slucajno)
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

function pocetniEkran() {
  var ctx = myGameArea.context;
  var sredinaX = myGameArea.canvas.width / 2;
  var sredinaY = myGameArea.canvas.height / 2;

  ctx.fillStyle = "white";
  ctx.textAlign = "center";

  // naslov je tocno na sredini canvasa
  ctx.font = "bold 36px " + FONT;
  ctx.textBaseline = "middle";
  ctx.fillText("BREAKOUT", sredinaX, sredinaY);

  // drugi red pocinje 10px ispod naslova (pola naslova je 18px)
  ctx.font = "italic bold 18px " + FONT;
  ctx.textBaseline = "top";
  ctx.fillText("Press SPACE to begin", sredinaX, sredinaY + 18 + 10);
}

function pomakniPalicu() {
  // strelice lijevo (37) i desno (39)
  if (myGameArea.keys[37]) {
    palica.x -= BRZINA_PALICE;
  }
  if (myGameArea.keys[39]) {
    palica.x += BRZINA_PALICE;
  }
  // palica ne smije izaci van canvasa
  if (palica.x < 0) {
    palica.x = 0;
  }
  if (palica.x + palica.width > myGameArea.canvas.width) {
    palica.x = myGameArea.canvas.width - palica.width;
  }
}

function pomakniLopticu() {
  loptica.newPos();

  // odbijanje od lijevog, desnog i gornjeg ruba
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

  // odbijanje od palice, samo ako loptica ide prema dolje
  if (loptica.speed_y > 0 && loptica.crashWith(palica)) {
    var sredinaLoptice = loptica.x + loptica.width / 2;
    var sredinaPalice = palica.x + palica.width / 2;
    // -1 = lijevi kraj palice, 0 = sredina, 1 = desni kraj
    var pomak = (sredinaLoptice - sredinaPalice) / (palica.width / 2);
    if (pomak > 1) {
      pomak = 1;
    }
    if (pomak < -1) {
      pomak = -1;
    }
    // sto dalje od sredine palice to vise ide u stranu
    loptica.speed_x = pomak * brzina * 0.8;
    // pitagora, da ukupna brzina ostane ista
    loptica.speed_y = -Math.sqrt(brzina * brzina - loptica.speed_x * loptica.speed_x);
  }

  // loptica je pala ispod donjeg ruba
  if (loptica.y > myGameArea.canvas.height) {
    igraPokrenuta = false;
    krajIgre = true;
  }
}

function ubrzajLopticu() {
  // ne smije preci najvecu brzinu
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
      // gledamo gdje je sredina loptice u odnosu na ciglu
      var sredinaX = loptica.x + loptica.width / 2;
      var sredinaY = loptica.y + loptica.height / 2;
      var iznadIliIspod = sredinaX >= cigla.x && sredinaX <= cigla.x + cigla.width;
      var saStrane = sredinaY >= cigla.y && sredinaY <= cigla.y + cigla.height;

      if (iznadIliIspod) {
        // udarila je gore ili dolje
        loptica.speed_y = -loptica.speed_y;
      } else if (saStrane) {
        // udarila je lijevo ili desno
        loptica.speed_x = -loptica.speed_x;
      } else {
        // udarila je u kut - vraca se nazad i ubrza
        loptica.speed_x = -loptica.speed_x;
        loptica.speed_y = -loptica.speed_y;
        ubrzajLopticu();
      }

      // cigla se mice iz polja i vise se ne crta
      cigle.splice(i, 1);
      bodovi++;
      if (bodovi > najbolji) {
        najbolji = bodovi;
        if (typeof (Storage) !== "undefined") {
          localStorage.setItem("najbolji", najbolji);
        }
      }

      // sve cigle su srusene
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
  // najbolji rezultat 100px od desnog ruba
  ctx.textAlign = "right";
  ctx.fillText("Najbolje: " + najbolji, myGameArea.canvas.width - 100, 20);
}

function ispisiPoruku(tekst) {
  var ctx = myGameArea.context;
  ctx.font = "bold 40px " + FONT;
  ctx.fillStyle = "yellow";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(tekst, myGameArea.canvas.width / 2, myGameArea.canvas.height / 2);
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
