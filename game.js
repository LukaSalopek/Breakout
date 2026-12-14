// ===== KONSTANTE =====

// velicina palice i koliko se pomakne u jednom koraku
const SIRINA_PALICE = 110;
const VISINA_PALICE = 16;
const BRZINA_PALICE = 6;

// loptica je kvadrat
const VELICINA_LOPTICE = 14;
// pocetna brzina loptice (pikseli po koraku animacije)
const POCETNA_BRZINA = 3;
// loptica ne smije biti brza od ovoga
const MAX_BRZINA = 5;
// kod udarca u kut cigle brzina se poveca za 10%
const UBRZANJE = 1.1;

// broj cigli - 5 redova i 10 stupaca
const REDOVI = 5;
const STUPCI = 10;
const BROJ_CIGLI = REDOVI * STUPCI;

// velicina cigli, razmaci izmedju njih i udaljenost od vrha
const SIRINA_CIGLE = 60;
const VISINA_CIGLE = 20;
const RAZMAK_X = 34;
const RAZMAK_Y = 16;
const CIGLE_OD_VRHA = 70;

// boja za svaki red, od gore prema dolje
const BOJE = [
  "rgb(153, 51, 0)",
  "rgb(255, 0, 0)",
  "rgb(255, 153, 204)",
  "rgb(0, 255, 0)",
  "rgb(255, 255, 153)"
];

// debljina sjencanog ruba (3D efekt)
const RUB = 3;

// font za sav tekst u igri
const FONT = "Verdana, Helvetica, sans-serif";

// ===== VARIJABLE =====

// objekti u igri
var palica;
var loptica;
var cigle = [];

// trenutna brzina loptice
var brzina = POCETNA_BRZINA;

// trenutni i najbolji rezultat
var bodovi = 0;
var najbolji = 0;

// stanje igre
var igraPokrenuta = false;
var krajIgre = false;
var pobjeda = false;

// poziva se iz HTML-a (onload) kad se stranica ucita
function startGame() {
  // pokrece canvas i petlju igre
  myGameArea.start();

  // ucitavanje najboljeg rezultata iz local storagea
  if (typeof (Storage) !== "undefined") {
    if (localStorage.getItem("najbolji") != null) {
      najbolji = parseInt(localStorage.getItem("najbolji"));
    }
  }
}

// objekt koji sadrzi canvas, kontekst za crtanje i pritisnute tipke
var myGameArea = {
  // dohvaca canvas, pokrece petlju i slusa tipkovnicu
  start: function () {
    this.canvas = document.getElementById("myCanvas");
    this.context = this.canvas.getContext("2d");
    // updateGameArea se poziva svakih 10 ms
    this.interval = setInterval(updateGameArea, 10);
    // ovdje se pamti koje su tipke trenutno pritisnute
    this.keys = [];

    // pritisak tipke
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
    // otpustanje tipke
    window.addEventListener("keyup", function (e) {
      myGameArea.keys[e.keyCode] = false;
    });
  },
  // brise cijeli canvas prije novog crtanja
  clear: function () {
    this.context.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }
};

// objekt u igri (palica, loptica ili cigla)
// x i y su koordinate gornjeg lijevog kuta
function component(width, height, color, x, y) {
  this.width = width;
  this.height = height;
  this.color = color;
  this.x = x;
  this.y = y;
  // brzina po x i y osi (palica i cigle stoje)
  this.speed_x = 0;
  this.speed_y = 0;

  // pomice objekt za njegovu brzinu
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

  // crta objekt na canvasu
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

// postavlja sve za novu igru (poziva se na razmaknicu)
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

  // stvaranje svih cigli
  napraviCigle();
  bodovi = 0;
  igraPokrenuta = true;
  krajIgre = false;
  pobjeda = false;
}

// stvara BROJ_CIGLI cigli u redovima i stupcima
function napraviCigle() {
  cigle = [];
  // da sve cigle budu na sredini canvasa
  var ukupnaSirina = STUPCI * SIRINA_CIGLE + (STUPCI - 1) * RAZMAK_X;
  var lijevo = (myGameArea.canvas.width - ukupnaSirina) / 2;

  for (var i = 0; i < BROJ_CIGLI; i++) {
    // u kojem je redu i stupcu ova cigla
    var r = Math.floor(i / STUPCI);
    var s = i % STUPCI;
    var x = lijevo + s * (SIRINA_CIGLE + RAZMAK_X);
    var y = CIGLE_OD_VRHA + r * (VISINA_CIGLE + RAZMAK_Y);
    cigle.push(new component(SIRINA_CIGLE, VISINA_CIGLE, BOJE[r], x, y));
  }
}

// crta pocetni ekran s naslovom i uputom
function pocetniEkran() {
  var ctx = myGameArea.context;
  var sredinaX = myGameArea.canvas.width / 2;
  var sredinaY = myGameArea.canvas.height / 2;

  ctx.fillStyle = "white";
  ctx.textAlign = "center";

  // naslov je tocno na sredini canvasa
  // measureText daje stvarnu visinu slova, pa se y racuna od donjeg ruba slova
  ctx.font = "bold 36px " + FONT;
  ctx.textBaseline = "alphabetic";
  var visinaNaslova = ctx.measureText("BREAKOUT").actualBoundingBoxAscent;
  var dnoNaslova = sredinaY + visinaNaslova / 2;
  ctx.fillText("BREAKOUT", sredinaX, dnoNaslova);

  // drugi red pocinje 10px ispod donjeg ruba naslova
  ctx.font = "italic bold 18px " + FONT;
  var visinaUpute = ctx.measureText("Press SPACE to begin").actualBoundingBoxAscent;
  ctx.fillText("Press SPACE to begin", sredinaX, dnoNaslova + 10 + visinaUpute);
}

// pomice palicu ovisno o pritisnutim strelicama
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

// pomice lopticu i provjerava sudare s rubovima i palicom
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

  // loptica je pala ispod donjeg ruba - kraj igre
  if (loptica.y > myGameArea.canvas.height) {
    igraPokrenuta = false;
    krajIgre = true;
  }
}

// povecava brzinu loptice za 10% (udarac u kut cigle)
function ubrzajLopticu() {
  // ne smije preci najvecu brzinu
  if (brzina * UBRZANJE <= MAX_BRZINA) {
    brzina = brzina * UBRZANJE;
    loptica.speed_x = loptica.speed_x * UBRZANJE;
    loptica.speed_y = loptica.speed_y * UBRZANJE;
  }
}

// provjerava je li loptica udarila neku ciglu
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

      // cigla se mice iz polja i vise se ne crta, igrac dobiva 1 bod
      cigle.splice(i, 1);
      bodovi++;
      // novi najbolji rezultat se odmah sprema u local storage
      if (bodovi > najbolji) {
        najbolji = bodovi;
        if (typeof (Storage) !== "undefined") {
          localStorage.setItem("najbolji", najbolji);
        }
      }

      // sve cigle su srusene - pobjeda
      if (cigle.length == 0) {
        igraPokrenuta = false;
        krajIgre = true;
        pobjeda = true;
      }
      // u jednom koraku se rusi samo jedna cigla
      break;
    }
  }
}

// ispisuje trenutne bodove gore lijevo i najbolji rezultat gore desno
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

// ispisuje zutu poruku (GAME OVER ili YOU WIN!) na sredini canvasa
function ispisiPoruku(tekst) {
  var ctx = myGameArea.context;
  ctx.font = "bold 40px " + FONT;
  ctx.fillStyle = "yellow";
  ctx.textAlign = "center";
  // isto kao naslov - sredina slova je na sredini canvasa
  ctx.textBaseline = "alphabetic";
  var visina = ctx.measureText(tekst).actualBoundingBoxAscent;
  ctx.fillText(tekst, myGameArea.canvas.width / 2, myGameArea.canvas.height / 2 + visina / 2);
}

// jedan korak animacije, poziva ga setInterval svakih 10 ms
function updateGameArea() {
  // brisanje svega sto je bilo nacrtano
  myGameArea.clear();

  // prije prve igre se prikazuje samo pocetni ekran
  if (!igraPokrenuta && !krajIgre) {
    pocetniEkran();
    return;
  }

  // dok igra traje sve se pomice, a nakon kraja sve stoji
  if (igraPokrenuta) {
    pomakniPalicu();
    pomakniLopticu();
    sudarSCiglama();
  }

  // crtanje cigli, palice, loptice i bodova
  for (var i = 0; i < cigle.length; i++) {
    cigle[i].update();
  }
  palica.update();
  loptica.update();
  ispisiBodove();

  // poruka na kraju igre
  if (krajIgre) {
    if (pobjeda) {
      ispisiPoruku("YOU WIN!");
    } else {
      ispisiPoruku("GAME OVER");
    }
  }
}
