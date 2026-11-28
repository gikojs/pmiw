// =====================================================================
//  MINIJUEGO "Arreglate rapido!!" integrado a "Sobreviviendo al UPD"
//
//  Se usa como estado 3 de la novela visual:
//    estado 0 = menu | 1 = creditos | 2 = historia | 3 = MINIJUEGO
//
//  Todo lo de este archivo lleva el prefijo mj_ (o Mj) para que no choque
//  con las variables y funciones de tp_final.js, variables.js y
//  funciones_propias.js.
//
//  Funciones que usa la novela:
//    mj_cargar()       -> desde setup()
//    mj_iniciar()      -> cuando la historia llega al momento de arreglarse
//    mj_dibujar()      -> desde draw() cuando estado == 3
//    mj_mousePressed() -> desde mousePressed() cuando estado == 3
//
//  Resultado: la variable global  maquillajeGanado  queda en true/false.
//  Los assets van en  data/  con prefijo mj_  (ver MJ_RUTA mas abajo)
// =====================================================================

// ---- a que nodo de la historia se vuelve al terminar ----
const MJ_NODO_SIGUIENTE = 13;

// ---- resultado (por si queres usarlo en la historia) ----
let maquillajeGanado = false;

// ---- estado interno del minijuego: 'reglas' | 'jugando' | 'ganar' | 'perder'
let mj_estado = 'reglas';
let mj_puntos = 0;
let mj_izq = false;
let mj_der = false;

let mj_prota;
let mj_objs = [];
let mj_imgObjetos = [];
let mj_fondos = {};
let mj_protaImg;

let mj_musica = null;
let mj_sGanar = null;
let mj_sPerder = null;

// ---------------------------------------------------------------------
//  Clases
// ---------------------------------------------------------------------
class MjBtn {
  constructor(x, y, ancho, alto, texto) {
    this.x = x;
    this.y = y;
    this.ancho = ancho;
    this.alto = alto;
    this.texto = texto;
  }

  uso(px, py) {
    return (px > this.x - this.ancho / 2 && px < this.x + this.ancho / 2 &&
            py > this.y - this.alto / 2 && py < this.y + this.alto / 2);
  }

  dibujar() {
    rectMode(CENTER);
    textAlign(CENTER, CENTER);
    textSize(22);

    // mismo violeta al pasar el mouse que usa la novela
    if (this.uso(mouseX, mouseY)) {
      fill(170, 80, 232);
    } else {
      fill(50);
    }
    rect(this.x, this.y, this.ancho, this.alto);
    fill(255);
    text(this.texto, this.x, this.y);
  }
}

class MjProta {
  constructor(x, y, tam, vel, imagen) {
    this.x = x;
    this.y = y;
    this.tam = tam;
    this.vel = vel;
    this.img = imagen;
  }

  mover() {
    if (mj_izq) {
      this.x -= this.vel;
    }
    if (mj_der) {
      this.x += this.vel;
    }
    // limites
    if (this.x < 0) {
      this.x = 0;
    }
    if (this.x > width - this.tam) {
      this.x = width - this.tam;
    }
  }

  dibujar() {
    mj_imagen(this.img, this.x, this.y, this.tam, this.tam);
  }
}

class MjObjeto {
  constructor(x, y, tam, vel, imagen) {
    this.x = x;
    this.y = y;
    this.tam = tam;
    this.vel = vel;
    this.img = imagen;
  }

  caida() {
    this.y += this.vel;

    if (this.y > height) {
      mj_puntos--;

      if (mj_sPerder && mj_sPerder.isLoaded()) {
        mj_sPerder.play();
      }

      this.y = -30;
      this.x = random(this.tam / 2, width - this.tam / 2);
    }
  }

  dibujar() {
    mj_imagen(this.img, this.x - this.tam / 2, this.y - this.tam / 2, this.tam, this.tam);
  }
}

// botones (posiciones pensadas para el canvas de 800x450 de la novela)
let mj_btnJugar = new MjBtn(400, 360, 180, 55, "JUGAR");
let mj_btnReintentar = new MjBtn(400, 320, 200, 55, "volver a jugar");
let mj_btnContinuar = new MjBtn(400, 385, 200, 55, "continuar");

// ---------------------------------------------------------------------
//  Utilidad: dibuja una imagen solo si ya cargo (evita errores si falta un archivo)
// ---------------------------------------------------------------------
function mj_imagen(img, x, y, w, h) {
  if (img && img.width > 1) {
    image(img, x, y, w, h);
  }
}

// ---------------------------------------------------------------------
//  Carga de assets (se llama una vez desde setup() de la novela)
// ---------------------------------------------------------------------
// Todos los archivos del minijuego van directamente en  data/  con el
// prefijo "mj_" (ej: data/mj_plancha.png). Si los queres en otro lado,
// cambia solo esta linea.
const MJ_RUTA = 'data/mj_';

// carga una imagen y avisa en la consola si no la encuentra
function mj_cargarImg(nombre) {
  return loadImage(MJ_RUTA + nombre, null, function () {
    console.error("MINIJUEGO: no se pudo cargar la imagen " + MJ_RUTA + nombre);
  });
}

function mj_cargarSonido(nombre) {
  return loadSound(MJ_RUTA + nombre, null, function () {
    console.error("MINIJUEGO: no se pudo cargar el sonido " + MJ_RUTA + nombre);
  });
}

function mj_cargar() {
  mj_imgObjetos[0] = mj_cargarImg('plancha.png');
  mj_imgObjetos[1] = mj_cargarImg('labial.png');
  mj_imgObjetos[2] = mj_cargarImg('rubor.png');

  mj_fondos.reglas = mj_cargarImg('menu.jpg');
  mj_fondos.juego = mj_cargarImg('fondo.png');
  mj_fondos.ganar = mj_cargarImg('ganar.jpg');
  mj_fondos.perder = mj_cargarImg('perder.jpg');

  mj_protaImg = mj_cargarImg('prota.png');

  mj_musica = mj_cargarSonido('musica.mp3');
  mj_sGanar = mj_cargarSonido('ganar.mp3');
  mj_sPerder = mj_cargarSonido('perder.mp3');

  mj_prota = new MjProta(400, height - 130, 120, 8, mj_protaImg);

  mj_objs = [];
  mj_objs.push(new MjObjeto(100, -30, 30, 4, mj_imgObjetos[0]));
  mj_objs.push(new MjObjeto(300, -100, 40, 6, mj_imgObjetos[1]));
  mj_objs.push(new MjObjeto(500, -200, 25, 5, mj_imgObjetos[2]));
}

// ---------------------------------------------------------------------
//  Entrar al minijuego (lo llama la novela)
// ---------------------------------------------------------------------
function mj_iniciar() {
  mj_estado = 'reglas';
  mj_izq = false;
  mj_der = false;
  estado = 3; // estado global de la novela

  // pausa la musica de la novela mientras se juega
  if (musica && musica.isPlaying && musica.isPlaying()) {
    musica.pause();
  }
}

// reinicia la partida (puntos, posiciones)
function mj_reiniciar() {
  mj_puntos = 0;
  mj_prota.x = width / 2 - mj_prota.tam / 2;
  mj_izq = false;
  mj_der = false;

  for (let o of mj_objs) {
    o.y = random(-300, -30);
    o.x = random(o.tam / 2, width - o.tam / 2);
  }

  mj_estado = 'jugando';

  if (mj_musica && mj_musica.isLoaded() && !mj_musica.isPlaying()) {
    mj_musica.loop();
  }
}

// vuelve a la historia
function mj_terminar() {
  if (mj_musica && mj_musica.isPlaying()) {
    mj_musica.stop();
  }
  mj_izq = false;
  mj_der = false;

  // reanuda la musica de la novela
  if (musica && musica.loop) {
    musica.loop();
  }

  nodo = MJ_NODO_SIGUIENTE;
  estado = 2;
}

// ---------------------------------------------------------------------
//  Dibujo (draw)
// ---------------------------------------------------------------------
function mj_dibujar() {
  push();
  rectMode(CENTER);
  textAlign(CENTER, CENTER);

  if (mj_estado == 'reglas') {
    mj_pantallaReglas();
  } else if (mj_estado == 'jugando') {
    mj_pantallaJuego();
  } else if (mj_estado == 'ganar') {
    mj_pantallaFinal(true);
  } else if (mj_estado == 'perder') {
    mj_pantallaFinal(false);
  }

  pop();
}

function mj_pantallaReglas() {
  mj_imagen(mj_fondos.reglas, 0, 0, width, height);

  // velo oscuro para que se lea el texto
  fill(0, 150);
  rect(width / 2, height / 2, 620, 340);

  fill(255);
  textAlign(CENTER, CENTER);
  textSize(40);
  text("Arreglate rapido!!", 400, 85);

  textSize(20);
  text("Tu objetivo es conseguir 10 puntos.", 400, 150);
  text("Usá las flechas izquierda y derecha", 400, 190);
  text("para mover a Martina.", 400, 220);
  text("Atrapá las cosas para arreglarte y sumar puntos.", 400, 265);
  text("Si dejás caer una cuando tenés 0 puntos, perdés.", 400, 300);

  mj_btnJugar.dibujar();
}

function mj_pantallaJuego() {
  mj_imagen(mj_fondos.juego, 0, 0, width, height);

  mj_prota.mover();
  mj_prota.dibujar();

  mj_colision();

  for (let o of mj_objs) {
    o.caida();
    o.dibujar();
  }

  fill(255);
  textAlign(LEFT, BASELINE);
  textSize(30);
  text("Puntos: " + mj_puntos, 20, 35);

  if (mj_puntos <= -1) {
    mj_estado = 'perder';
    maquillajeGanado = false;
    mj_izq = false;
    mj_der = false;
    if (mj_musica && mj_musica.isPlaying()) {
      mj_musica.stop();
    }
  }

  if (mj_puntos >= 10) {
    mj_estado = 'ganar';
    maquillajeGanado = true;
    mj_izq = false;
    mj_der = false;
    if (mj_musica && mj_musica.isPlaying()) {
      mj_musica.stop();
    }
  }
}

function mj_pantallaFinal(gano) {
  if (gano) {
    mj_imagen(mj_fondos.ganar, 0, 0, width, height);
  } else {
    mj_imagen(mj_fondos.perder, 0, 0, width, height);
  }

  fill(255);
  textAlign(CENTER, CENTER);

  if (gano) {
    textSize(50);
    text("GANASTE", 400, 40);
    textSize(20);
    text("Pudiste terminar de arreglarte!", 400, 250);
    mj_btnContinuar.y = 320;
    mj_btnContinuar.dibujar();
  } else {
    textSize(50);
    text("PERDISTE", 400, 40);
    textSize(24);
    text("No pudiste terminar de arreglarte!", 400, 250);
    mj_btnReintentar.dibujar();
    mj_btnContinuar.y = 385;
    mj_btnContinuar.dibujar();
  }
}

// ---------------------------------------------------------------------
//  Colision
// ---------------------------------------------------------------------
function mj_colision() {
  for (let o of mj_objs) {
    if (o.x + o.tam / 2 > mj_prota.x &&
        o.x - o.tam / 2 < mj_prota.x + mj_prota.tam &&
        o.y + o.tam / 2 > mj_prota.y &&
        o.y - o.tam / 2 < mj_prota.y + mj_prota.tam) {

      mj_puntos++;

      if (mj_sGanar && mj_sGanar.isLoaded()) {
        mj_sGanar.play();
      }

      o.y = -30;
      o.x = random(o.tam / 2, width - o.tam / 2);
    }
  }
}

// ---------------------------------------------------------------------
//  Mouse (lo llama mousePressed() de la novela cuando estado == 3)
// ---------------------------------------------------------------------
function mj_mousePressed() {
  if (mj_estado == 'reglas') {
    if (mj_btnJugar.uso(mouseX, mouseY)) {
      mj_reiniciar();
    }
  } else if (mj_estado == 'ganar') {
    mj_btnContinuar.y = 320;
    if (mj_btnContinuar.uso(mouseX, mouseY)) {
      mj_terminar();
    }
  } else if (mj_estado == 'perder') {
    if (mj_btnReintentar.uso(mouseX, mouseY)) {
      mj_reiniciar();
    } else {
      mj_btnContinuar.y = 385;
      if (mj_btnContinuar.uso(mouseX, mouseY)) {
        mj_terminar();
      }
    }
  }
}

// ---------------------------------------------------------------------
//  Teclado (la novela no usa teclado, asi que estas dos funciones
//  globales de p5 viven aca y solo actuan cuando estado == 3)
// ---------------------------------------------------------------------
function keyPressed() {
  if (estado == 3) {
    if (keyCode === LEFT_ARROW) {
      mj_izq = true;
    }
    if (keyCode === RIGHT_ARROW) {
      mj_der = true;
    }
    if (keyCode === LEFT_ARROW || keyCode === RIGHT_ARROW) {
      return false; // evita que la flecha scrollee la pagina
    }
  }
}

function keyReleased() {
  if (keyCode === LEFT_ARROW) {
    mj_izq = false;
  }
  if (keyCode === RIGHT_ARROW) {
    mj_der = false;
  }
}
