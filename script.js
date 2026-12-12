const canvas = document.getElementById('jardin');
const ctx = canvas.getContext('2d');

function ajustarPantalla() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

window.addEventListener('resize', ajustarPantalla);
ajustarPantalla();

// --- MOTOR DE SONIDO PROCEDURAL (CAJA DE MÚSICA) ---
let audioCtx = null;
let sonidoActivo = true;
const notasMusicales = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50, 1174.66];

function tocarNota(frecuenciaPersonalizada = null, duracion = 1.4) {
    if (!sonidoActivo) return;
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }

    const ahora = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const ganancia = audioCtx.createGain();

    const freq = frecuenciaPersonalizada || notasMusicales[Math.floor(Math.random() * notasMusicales.length)];
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, ahora);

    ganancia.gain.setValueAtTime(0.001, ahora);
    ganancia.gain.linearRampToValueAtTime(0.09, ahora + 0.03);
    ganancia.gain.exponentialRampToValueAtTime(0.0001, ahora + duracion);

    osc.connect(ganancia);
    ganancia.connect(audioCtx.destination);

    osc.start(ahora);
    osc.stop(ahora + duracion);
}

// --- ELEMENTOS DEL PAISAJE NOCTURNO ---
class Estrella {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * (canvas.height * 0.68);
        this.radio = Math.random() * 1.5 + 0.4;
        this.fase = Math.random() * Math.PI * 2;
        this.velocidad = 0.002 + Math.random() * 0.004;
    }

    dibujar(tiempo) {
        const brillo = 0.25 + ((Math.sin(tiempo * this.velocidad + this.fase) + 1) / 2) * 0.75;
        ctx.fillStyle = `rgba(243, 229, 245, ${brillo})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radio, 0, Math.PI * 2);
        ctx.fill();
    }
}

class EstrellaFugaz {
    constructor() {
        this.x = Math.random() * (canvas.width * 0.75) + canvas.width * 0.1;
        this.y = Math.random() * (canvas.height * 0.25) + 20;
        this.vx = -6 - Math.random() * 4;
        this.vy = 2.5 + Math.random() * 2;
        this.vida = 1;
    }

    actualizar() {
        this.x += this.vx;
        this.y += this.vy;
        this.vida -= 0.022;
    }

    dibujar() {
        if (this.vida <= 0) return;
        ctx.save();
        const grad = ctx.createLinearGradient(this.x, this.y, this.x - this.vx * 12, this.y - this.vy * 12);
        grad.addColorStop(0, `rgba(255, 255, 255, ${this.vida})`);
        grad.addColorStop(0.4, `rgba(199, 125, 255, ${this.vida * 0.7})`);
        grad.addColorStop(1, 'rgba(199, 125, 255, 0)');

        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x - this.vx * 12, this.y - this.vy * 12);
        ctx.stroke();
        ctx.restore();
    }
}

function obtenerPosicionLuna() {
    return {
        x: canvas.width * 0.84,
        y: canvas.height * 0.16,
        radio: 28
    };
}

function dibujarPaisaje(tiempo) {
    for (const estrella of estrellas) {
        estrella.dibujar(tiempo);
    }

    const luna = obtenerPosicionLuna();
    const pulsoLuna = Math.sin(tiempo * 0.002) * 3;
    ctx.save();
    ctx.translate(luna.x, luna.y);
    ctx.shadowColor = '#c77dff';
    ctx.shadowBlur = 24 + pulsoLuna;
    ctx.fillStyle = '#f3e5f5';

    ctx.beginPath();
    ctx.arc(0, 0, luna.radio, -0.4 * Math.PI, 0.65 * Math.PI, false);
    ctx.quadraticCurveTo(-4, 4, Math.cos(-0.4 * Math.PI) * luna.radio, Math.sin(-0.4 * Math.PI) * luna.radio);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, canvas.height);
    ctx.lineTo(0, canvas.height * 0.74);
    ctx.quadraticCurveTo(canvas.width * 0.32, canvas.height * 0.66, canvas.width * 0.65, canvas.height * 0.75);
    ctx.quadraticCurveTo(canvas.width * 0.85, canvas.height * 0.80, canvas.width, canvas.height * 0.72);
    ctx.lineTo(canvas.width, canvas.height);
    ctx.closePath();
    ctx.fillStyle = '#090312';
    ctx.fill();
    ctx.strokeStyle = 'rgba(157, 78, 221, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, canvas.height);
    ctx.lineTo(0, canvas.height * 0.81);
    ctx.quadraticCurveTo(canvas.width * 0.5, canvas.height * 0.74, canvas.width, canvas.height * 0.82);
    ctx.lineTo(canvas.width, canvas.height);
    ctx.closePath();
    ctx.fillStyle = '#05010a';
    ctx.fill();
    ctx.strokeStyle = 'rgba(199, 125, 255, 0.28)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const neblina = ctx.createLinearGradient(0, canvas.height * 0.75, 0, canvas.height);
    neblina.addColorStop(0, 'rgba(90, 24, 154, 0)');
    neblina.addColorStop(1, 'rgba(90, 24, 154, 0.24)');
    ctx.fillStyle = neblina;
    ctx.fillRect(0, canvas.height * 0.75, canvas.width, canvas.height * 0.25);
    ctx.restore();
}

// --- TULIPANES ---
const paletas = [
    { base: '#0a0114', medio: '#5a189a', punta: '#c77dff', brillo: '#9d4edd' },
    { base: '#05010a', medio: '#3c096c', punta: '#e0aaff', brillo: '#7b2cbf' },
    { base: '#10002b', medio: '#7b2cbf', punta: '#f3d5ff', brillo: '#c77dff' }
];

class Tulipan {
    constructor(x, y, escalaFinal) {
        this.x = x;
        this.y = y;
        this.escalaFinal = escalaFinal;
        this.crecimiento = 0.05;
        this.velocidadCrecimiento = 0.02 + Math.random() * 0.008;
        this.desfaseViento = Math.random() * Math.PI * 2;
        this.curvaTallo = (Math.random() - 0.5) * 30;
        this.color = paletas[Math.floor(Math.random() * paletas.length)];
    }

    actualizar() {
        if (this.crecimiento < 1) {
            this.crecimiento += (1 - this.crecimiento) * this.velocidadCrecimiento * 2.5;
        }
    }

    dibujar(tiempo) {
        ctx.save();
        ctx.translate(this.x, this.y);

        const escalaActual = this.escalaFinal * this.crecimiento;
        ctx.scale(escalaActual, escalaActual);

        const viento = Math.sin(tiempo * 0.002 + this.desfaseViento) * 16;
        const puntaX = this.curvaTallo * 0.3 + viento;
        const puntaY = -180;

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(this.curvaTallo + viento * 0.4, -90, puntaX, puntaY);
        ctx.strokeStyle = '#1b4332';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.stroke();

        ctx.fillStyle = '#122b22';
        ctx.beginPath();
        ctx.moveTo(2, -30);
        ctx.quadraticCurveTo(-55 + viento * 0.3, -70, -45 + viento * 0.5, -135);
        ctx.quadraticCurveTo(-15 + viento * 0.2, -90, 4, -55);
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(4, -50);
        ctx.quadraticCurveTo(55 + viento * 0.3, -85, 48 + viento * 0.5, -145);
        ctx.quadraticCurveTo(18 + viento * 0.2, -100, 2, -75);
        ctx.fill();

        ctx.translate(puntaX, puntaY);
        ctx.rotate(viento * 0.008);

        const degradado = ctx.createLinearGradient(0, 5, 0, -65);
        degradado.addColorStop(0, this.color.base);
        degradado.addColorStop(0.55, this.color.medio);
        degradado.addColorStop(1, this.color.punta);

        ctx.fillStyle = degradado;
        ctx.shadowColor = this.color.brillo;
        ctx.shadowBlur = 18;

        ctx.beginPath();
        ctx.moveTo(0, 5);
        ctx.quadraticCurveTo(-24, -25, 0, -68);
        ctx.quadraticCurveTo(24, -25, 0, 5);
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(-2, 5);
        ctx.quadraticCurveTo(-36, -15, -20, -58);
        ctx.quadraticCurveTo(-2, -35, -2, 5);
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(2, 5);
        ctx.quadraticCurveTo(36, -15, 20, -58);
        ctx.quadraticCurveTo(2, -35, 2, 5);
        ctx.fill();

        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(243, 213, 255, 0.22)';
        ctx.beginPath();
        ctx.ellipse(0, -36, 4, 14, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}

// --- CONEJOS ---
class Conejo {
    constructor(x, y, escala = 1, tipo = 'lunar') {
        this.x = x;
        this.y = y;
        this.escala = escala;
        this.tipo = tipo;
        this.direccion = Math.random() > 0.5 ? 1 : -1;
        this.estado = 'quieto';
        this.temporizador = Math.floor(Math.random() * 120) + 40;
        this.progresoSalto = 0;
        this.inicioX = x;
        this.inicioY = y;
        this.destinoX = x;
        this.destinoY = y;
    }

    saltarAlegre() {
        this.inicioX = this.x;
        this.inicioY = this.y;
        this.destinoX = this.x;
        this.destinoY = this.y;
        this.estado = 'saltando';
        this.progresoSalto = 0;
    }

    irHacia(objetivoX, objetivoY) {
        const distanciaX = objetivoX - this.x;
        this.direccion = distanciaX >= 0 ? 1 : -1;

        const pasoX = Math.max(-95, Math.min(95, distanciaX * 0.6));
        const pasoY = Math.max(-25, Math.min(25, (objetivoY - this.y) * 0.4));

        this.inicioX = this.x;
        this.inicioY = this.y;
        this.destinoX = Math.max(40, Math.min(canvas.width - 40, this.x + pasoX));
        this.destinoY = Math.max(canvas.height * 0.74, Math.min(canvas.height * 0.93, this.y + pasoY));

        this.estado = 'saltando';
        this.progresoSalto = 0;
    }

    actualizar() {
        if (this.estado === 'quieto') {
            this.temporizador--;
            if (this.temporizador <= 0) {
                if (Math.random() < 0.35) this.direccion *= -1;
                const distancia = (45 + Math.random() * 45) * this.direccion;
                const cambioY = (Math.random() - 0.5) * 24;

                this.inicioX = this.x;
                this.inicioY = this.y;
                this.destinoX = Math.max(40, Math.min(canvas.width - 40, this.x + distancia));
                this.destinoY = Math.max(canvas.height * 0.74, Math.min(canvas.height * 0.93, this.y + cambioY));

                if (Math.abs(this.destinoX - this.inicioX) < 10) {
                    this.direccion *= -1;
                }

                this.estado = 'saltando';
                this.progresoSalto = 0;
            }
        } else if (this.estado === 'saltando') {
            this.progresoSalto += 0.045;
            if (this.progresoSalto >= 1) {
                this.x = this.destinoX;
                this.y = this.destinoY;
                this.estado = 'quieto';
                this.temporizador = Math.floor(Math.random() * 140) + 50;
            } else {
                this.x = this.inicioX + (this.destinoX - this.inicioX) * this.progresoSalto;
                this.y = this.inicioY + (this.destinoY - this.inicioY) * this.progresoSalto;
            }
        }
    }

    dibujar(tiempo) {
        ctx.save();
        const esObsidiana = this.tipo === 'obsidiana';
        const colores = esObsidiana
            ? {
                cuerpo: '#12071f', sombraCuerpo: '#090312', orejaTrasera: '#240b36',
                cola: '#7b2cbf', interiorOreja: '#e0aaff', ojo: '#e0aaff', nariz: '#c77dff', brillo: '#9d4edd'
            }
            : {
                cuerpo: '#f3e5f5', sombraCuerpo: '#e8d5f2', orejaTrasera: '#d8b4e2',
                cola: '#ffffff', interiorOreja: '#c77dff', ojo: '#1a092d', nariz: '#e0aaff', brillo: '#c77dff'
            };

        const alturaSalto = this.estado === 'saltando' ? Math.sin(this.progresoSalto * Math.PI) * 28 : 0;

        ctx.translate(this.x, this.y - alturaSalto);
        ctx.scale(this.direccion * this.escala, this.escala);

        if (this.estado === 'saltando') {
            ctx.rotate(-0.18 * Math.cos(this.progresoSalto * Math.PI));
        }

        const movimientoOreja = this.estado === 'quieto' ? Math.sin(tiempo * 0.006 + this.x) * 0.08 : -0.25;

        if (alturaSalto < 5) {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            ctx.beginPath();
            ctx.ellipse(0, 1, 18, 4, 0, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.shadowColor = colores.brillo;
        ctx.shadowBlur = esObsidiana ? 16 : 14;
        ctx.strokeStyle = 'rgba(199, 125, 255, 0.5)';
        ctx.lineWidth = 1;

        ctx.fillStyle = colores.orejaTrasera;
        ctx.beginPath();
        ctx.ellipse(6, -39, 3.5, 11, -0.28 + movimientoOreja, 0, Math.PI * 2);
        ctx.fill();
        if (esObsidiana) ctx.stroke();

        ctx.fillStyle = colores.cola;
        ctx.beginPath();
        ctx.arc(-18, -10, 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = colores.sombraCuerpo;
        ctx.beginPath();
        ctx.ellipse(-8, -3, 8, 4, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = colores.cuerpo;
        ctx.beginPath();
        ctx.ellipse(-4, -14, 16, 11, -0.25, 0, Math.PI * 2);
        ctx.fill();
        if (esObsidiana) ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(9, -3, 5, 3.5, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.ellipse(11, -24, 10, 9, 0.1, 0, Math.PI * 2);
        ctx.fill();
        if (esObsidiana) ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(10, -38, 3.8, 11.5, -0.1 + movimientoOreja, 0, Math.PI * 2);
        ctx.fill();
        if (esObsidiana) ctx.stroke();

        ctx.shadowBlur = 0;
        ctx.fillStyle = colores.interiorOreja;
        ctx.beginPath();
        ctx.ellipse(10, -38, 1.8, 7.5, -0.1 + movimientoOreja, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = colores.ojo;
        ctx.beginPath();
        ctx.arc(14, -25, 1.8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(14.6, -25.6, 0.7, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = colores.nariz;
        ctx.beginPath();
        ctx.arc(20.5, -23.5, 1.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}

// --- LOROS ---
class Loro {
    constructor(x, y, escala = 1, tipo = 'amatista') {
        this.x = x;
        this.y = y;
        this.escala = escala;
        this.tipo = tipo;
        this.direccion = Math.random() > 0.5 ? 1 : -1;
        this.faseVuelo = Math.random() * Math.PI * 2;
        this.objetivoX = x;
        this.objetivoY = y;
        this.temporizador = 30;
        this.vx = 0;
        this.giroAlegre = 0;
    }

    celebrar() {
        this.giroAlegre = Math.PI * 2;
    }

    volarHacia(objetivoX, objetivoY) {
        this.objetivoX = Math.max(55, Math.min(canvas.width - 55, objetivoX));
        this.objetivoY = Math.max(canvas.height * 0.28, Math.min(canvas.height * 0.58, objetivoY));
        this.temporizador = 180;
    }

    actualizar() {
        if (this.giroAlegre > 0) {
            this.giroAlegre = Math.max(0, this.giroAlegre - 0.22);
        }

        const dx = this.objetivoX - this.x;
        const dy = this.objetivoY - this.y;
        const distancia = Math.hypot(dx, dy);

        if (distancia > 12) {
            this.vx = dx * 0.022;
            const vy = dy * 0.022;
            this.x += this.vx;
            this.y += vy;

            if (Math.abs(dx) > 4) {
                this.direccion = dx >= 0 ? 1 : -1;
            }
        } else {
            this.vx *= 0.9;
            this.temporizador--;
            if (this.temporizador <= 0) {
                const nuevoX = 70 + Math.random() * (canvas.width - 140);
                const nuevoY = canvas.height * (0.30 + Math.random() * 0.28);
                this.volarHacia(nuevoX, nuevoY);
            }
        }
    }

    dibujar(tiempo) {
        ctx.save();
        const esObsidiana = this.tipo === 'obsidiana';
        const colores = esObsidiana
            ? {
                cuerpo: '#12071f', ala: '#7b2cbf', cola: '#5a189a', copete: '#c77dff',
                picoSuperior: '#e0aaff', picoInferior: '#9d4edd', parcheOjo: '#f3e5f5', pupila: '#10002b', brillo: '#9d4edd'
            }
            : {
                cuerpo: '#5a189a', ala: '#c77dff', cola: '#9d4edd', copete: '#f3d5ff',
                picoSuperior: '#f3e5f5', picoInferior: '#c77dff', parcheOjo: '#ffffff', pupila: '#12071f', brillo: '#e0aaff'
            };

        const flotacion = Math.sin(tiempo * 0.005 + this.faseVuelo) * 6;
        const velocidadAleteo = this.giroAlegre > 0 ? 0.035 : 0.016;
        const aleteo = Math.sin(tiempo * velocidadAleteo + this.faseVuelo);

        ctx.translate(this.x, this.y + flotacion);
        ctx.scale(this.direccion * this.escala, this.escala);
        ctx.rotate(Math.min(0.22, Math.abs(this.vx) * 0.05) - this.giroAlegre);

        ctx.shadowColor = colores.brillo;
        ctx.shadowBlur = 16;
        ctx.strokeStyle = 'rgba(224, 170, 255, 0.55)';
        ctx.lineWidth = 1;

        ctx.fillStyle = colores.cola;
        ctx.beginPath();
        ctx.ellipse(-22, 14, 14, 3.2, -0.65, 0, Math.PI * 2);
        ctx.fill();
        if (esObsidiana) ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(-20, 17, 11.5, 2.5, -0.55, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = colores.cuerpo;
        ctx.beginPath();
        ctx.ellipse(-2, 2, 13, 9, -0.55, 0, Math.PI * 2);
        ctx.fill();
        if (esObsidiana) ctx.stroke();

        ctx.fillStyle = colores.copete;
        ctx.beginPath();
        ctx.ellipse(6, -18, 2.2, 5.5, -0.45, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.ellipse(9.5, -18.5, 2, 5, -0.15, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = colores.cuerpo;
        ctx.beginPath();
        ctx.arc(10, -8, 8.5, 0, Math.PI * 2);
        ctx.fill();
        if (esObsidiana) ctx.stroke();

        ctx.shadowBlur = 0;
        ctx.fillStyle = colores.picoSuperior;
        ctx.beginPath();
        ctx.moveTo(17, -10.5);
        ctx.quadraticCurveTo(25.5, -10, 23.5, -3.5);
        ctx.quadraticCurveTo(20, -6, 17, -5.5);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = colores.picoInferior;
        ctx.beginPath();
        ctx.moveTo(17, -5.5);
        ctx.quadraticCurveTo(21, -5, 20.5, -2.8);
        ctx.quadraticCurveTo(18, -2.5, 16.5, -4);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = colores.parcheOjo;
        ctx.beginPath();
        ctx.arc(12.5, -8.5, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = colores.pupila;
        ctx.beginPath();
        ctx.arc(13.1, -8.5, 1.7, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(13.6, -9.1, 0.65, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.translate(2, -1);
        ctx.rotate(-0.35 + aleteo * 0.55);
        ctx.shadowColor = colores.brillo;
        ctx.shadowBlur = 12;
        ctx.fillStyle = colores.ala;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(-14, -6, -22, 6);
        ctx.quadraticCurveTo(-10, 10, 0, 4);
        ctx.closePath();
        ctx.fill();
        if (esObsidiana) ctx.stroke();
        ctx.restore();

        ctx.restore();
    }
}

// --- EFECTOS DE PARTÍCULAS ---
class Luciernaga {
    constructor() {
        this.reiniciar();
    }
    reiniciar() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.radio = Math.random() * 2.2 + 0.8;
        this.velX = (Math.random() - 0.5) * 0.4;
        this.velY = -Math.random() * 0.5 - 0.1;
        this.fase = Math.random() * Math.PI * 2;
    }
    actualizar() {
        this.x += this.velX;
        this.y += this.velY;
        if (this.y < 0 || this.x < 0 || this.x > canvas.width) {
            this.reiniciar();
            this.y = canvas.height;
        }
    }
    dibujar(tiempo) {
        const opacidad = (Math.sin(tiempo * 0.003 + this.fase) + 1) / 2;
        ctx.save();
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radio, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(224, 170, 255, ${opacidad * 0.7})`;
        ctx.shadowColor = '#c77dff';
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.restore();
    }
}

class PetaloFlotante {
    constructor() {
        this.reiniciar(true);
    }
    reiniciar(inicial = false) {
        this.x = Math.random() * canvas.width;
        this.y = inicial ? Math.random() * canvas.height : -15;
        this.tam = 3 + Math.random() * 3.5;
        this.velY = 0.35 + Math.random() * 0.45;
        this.fase = Math.random() * Math.PI * 2;
    }
    actualizar() {
        this.y += this.velY;
        this.x += Math.sin(this.y * 0.02 + this.fase) * 0.5;
        if (this.y > canvas.height + 10) this.reiniciar();
    }
    dibujar() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(Math.sin(this.y * 0.03 + this.fase));
        ctx.fillStyle = 'rgba(199, 125, 255, 0.35)';
        ctx.beginPath();
        ctx.ellipse(0, 0, this.tam, this.tam * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

class Corazon {
    constructor(x, y) {
        this.x = x + (Math.random() - 0.5) * 26;
        this.y = y - 15;
        this.vy = -1.1 - Math.random() * 0.8;
        this.vx = (Math.random() - 0.5) * 0.8;
        this.vida = 1;
        this.escala = 0.55 + Math.random() * 0.35;
    }
    actualizar() {
        this.x += this.vx;
        this.y += this.vy;
        this.vida -= 0.016;
    }
    dibujar() {
        if (this.vida <= 0) return;
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.scale(this.escala, this.escala);
        ctx.fillStyle = `rgba(224, 170, 255, ${this.vida})`;
        ctx.shadowColor = '#c77dff';
        ctx.shadowBlur = 10;

        ctx.beginPath();
        ctx.moveTo(0, 4);
        ctx.bezierCurveTo(-8, -4, -14, 4, 0, 14);
        ctx.bezierCurveTo(14, 4, 8, -4, 0, 4);
        ctx.fill();
        ctx.restore();
    }
}

class ChispaCursor {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.vx = (Math.random() - 0.5) * 0.9;
        this.vy = (Math.random() - 0.5) * 0.9 - 0.2;
        this.radio = Math.random() * 2 + 1;
        this.vida = 1;
    }
    actualizar() {
        this.x += this.vx;
        this.y += this.vy;
        this.vida -= 0.035;
    }
    dibujar() {
        if (this.vida <= 0) return;
        ctx.save();
        ctx.fillStyle = `rgba(243, 213, 255, ${this.vida * 0.8})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radio * this.vida, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

class OndaClick {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.radio = 2;
        this.opacidad = 1;
    }
    actualizar() {
        this.radio += 1.8;
        this.opacidad -= 0.03;
    }
    dibujar() {
        if (this.opacidad <= 0) return;
        ctx.save();
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radio, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(224, 170, 255, ${this.opacidad})`;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
    }
}

// --- INICIALIZACIÓN DE LA ESCENA ---
const estrellas = Array.from({ length: 75 }, () => new Estrella());
const petalos = Array.from({ length: 14 }, () => new PetaloFlotante());
const luciernagas = Array.from({ length: 30 }, () => new Luciernaga());
const estrellasFugaces = [];
const corazones = [];
const chispas = [];
const ondas = [];
const jardin = [];

const conejos = [
    new Conejo(canvas.width * 0.25, canvas.height * 0.87, 1.05, 'lunar'),
    new Conejo(canvas.width * 0.75, canvas.height * 0.85, 0.95, 'obsidiana')
];

const loros = [
    new Loro(canvas.width * 0.30, canvas.height * 0.38, 1.05, 'amatista'),
    new Loro(canvas.width * 0.70, canvas.height * 0.44, 0.95, 'obsidiana')
];

jardin.push(new Tulipan(canvas.width * 0.5, canvas.height * 0.86, 1.25));
jardin.push(new Tulipan(canvas.width * 0.38, canvas.height * 0.82, 1.0));
jardin.push(new Tulipan(canvas.width * 0.62, canvas.height * 0.83, 1.05));

// --- LÓGICA DEL TEXTO DINÁMICO QUE SE MUEVE EN CADA CLIC ---
const historia = [
    "Danielaa 🌷🖤",
    "Programé este jardín nocturno desde cero, solo para ti...",
    "Quise hacerlo porque alguien con una mente tan brillante merece algo único.",
    "Me encanta tu inteligencia, tu forma de pensar y cómo ves el mundo.",
    "Y sobre todo, esa forma tuya de ser que hace que todo se sienta mejor.",
    "Aquí están tus tulipanes morados y negros junto a los conejos y los loros. 💜"
];

let indiceHistoria = 0;
let direccionTexto = 1;
let timeoutTexto = null;

const cajaHistoria = document.getElementById('caja-historia');
const textoHistoria = document.getElementById('texto-historia');
const pistaClick = document.getElementById('pista-click');
const progresoContainer = document.getElementById('progreso-historia');
const contadorEl = document.getElementById('contador');

// Creamos los puntos indicadores según la cantidad de frases
historia.forEach((_, idx) => {
    const punto = document.createElement('span');
    punto.className = idx === 0 ? 'punto activo' : 'punto';
    progresoContainer.appendChild(punto);
});

function avanzarHistoria() {
    indiceHistoria = (indiceHistoria + 1) % historia.length;

    // Alternamos el lado hacia donde se desliza el texto en cada clic
    direccionTexto *= -1;
    const rangoX = Math.min(70, canvas.width * 0.08);
    const offsetX = direccionTexto * (15 + Math.random() * rangoX);
    const offsetY = Math.random() * 24;

    clearTimeout(timeoutTexto);
    cajaHistoria.classList.add('cambiando');

    timeoutTexto = setTimeout(() => {
        textoHistoria.textContent = historia[indiceHistoria];

        const puntos = progresoContainer.querySelectorAll('.punto');
        puntos.forEach((p, i) => {
            p.classList.toggle('activo', i === indiceHistoria);
        });

        pistaClick.textContent = indiceHistoria === historia.length - 1
            ? "Sigue plantando tulipanes o acaricia a los animales ✨"
            : "Toca para continuar...";

        cajaHistoria.style.transform = `translate(calc(-50% + ${offsetX}px), ${offsetY}px)`;
        cajaHistoria.classList.remove('cambiando');
    }, 220);
}

// Estela mágica al mover el cursor o el dedo
let ultimaChispa = 0;
canvas.addEventListener('pointermove', (e) => {
    const ahora = performance.now();
    if (ahora - ultimaChispa > 28) {
        const rect = canvas.getBoundingClientRect();
        chispas.push(new ChispaCursor(e.clientX - rect.left, e.clientY - rect.top));
        ultimaChispa = ahora;
    }
});

// Interacción principal al hacer clic
canvas.addEventListener('click', (evento) => {
    const rect = canvas.getBoundingClientRect();
    const clickX = evento.clientX - rect.left;
    const clickY = evento.clientY - rect.top;

    avanzarHistoria();

    // 1. ¿Tocó la luna?
    const luna = obtenerPosicionLuna();
    if (Math.hypot(clickX - luna.x, clickY - luna.y) < luna.radio + 15) {
        estrellasFugaces.push(new EstrellaFugaz());
        tocarNota(1046.50, 1.8);
        setTimeout(() => tocarNota(1318.51, 1.8), 140);
        return;
    }

    // 2. ¿Acarició un conejo?
    for (const conejo of conejos) {
        if (Math.hypot(clickX - conejo.x, clickY - (conejo.y - 18)) < 36) {
            conejo.saltarAlegre();
            for (let i = 0; i < 5; i++) corazones.push(new Corazon(conejo.x, conejo.y - 25));
            tocarNota(783.99, 1.1);
            setTimeout(() => tocarNota(987.77, 1.2), 110);
            return;
        }
    }

    // 3. ¿Acarició un loro?
    for (const loro of loros) {
        if (Math.hypot(clickX - loro.x, clickY - loro.y) < 36) {
            loro.celebrar();
            for (let i = 0; i < 5; i++) corazones.push(new Corazon(loro.x, loro.y - 10));
            tocarNota(880.00, 1.1);
            setTimeout(() => tocarNota(1174.66, 1.2), 110);
            return;
        }
    }

    // 4. Planta un tulipán nuevo
    ondas.push(new OndaClick(clickX, clickY));
    for (let i = 0; i < 6; i++) chispas.push(new ChispaCursor(clickX, clickY));
    tocarNota();

    const ySuelo = Math.max(clickY, canvas.height * 0.75);
    const proporcionAltura = (ySuelo - canvas.height * 0.7) / (canvas.height * 0.3);
    const escala = 0.85 + Math.max(0, proporcionAltura) * 0.45;

    jardin.push(new Tulipan(clickX, ySuelo, escala));
    contadorEl.textContent = `🌷 ${jardin.length} tulipanes`;

    // El conejo y el loro más cercanos se acercan
    let conejoCercano = conejos[0];
    let menorDistConejo = Math.hypot(clickX - conejos[0].x, ySuelo - conejos[0].y);
    for (const conejo of conejos) {
        const d = Math.hypot(clickX - conejo.x, ySuelo - conejo.y);
        if (d < menorDistConejo) {
            menorDistConejo = d;
            conejoCercano = conejo;
        }
    }
    conejoCercano.irHacia(clickX, ySuelo);

    let loroCercano = loros[0];
    let menorDistLoro = Math.hypot(clickX - loros[0].x, (ySuelo - 165) - loros[0].y);
    for (const loro of loros) {
        const d = Math.hypot(clickX - loro.x, (ySuelo - 165) - loro.y);
        if (d < menorDistLoro) {
            menorDistLoro = d;
            loroCercano = loro;
        }
    }
    loroCercano.volarHacia(clickX, ySuelo - 165);
});

const btnSonido = document.getElementById('btn-sonido');
btnSonido.addEventListener('click', () => {
    sonidoActivo = !sonidoActivo;
    btnSonido.textContent = sonidoActivo ? '🔊 Sonido: ON' : '🔇 Sonido: OFF';
    if (sonidoActivo) tocarNota(523.25, 1.0);
});

// --- BUCLE PRINCIPAL ---
function animar(tiempo) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (Math.random() < 0.002) {
        estrellasFugaces.push(new EstrellaFugaz());
    }

    dibujarPaisaje(tiempo);

    for (let i = estrellasFugaces.length - 1; i >= 0; i--) {
        estrellasFugaces[i].actualizar();
        estrellasFugaces[i].dibujar();
        if (estrellasFugaces[i].vida <= 0) estrellasFugaces.splice(i, 1);
    }

    for (const petalo of petalos) {
        petalo.actualizar();
        petalo.dibujar();
    }

    for (const luciernaga of luciernagas) {
        luciernaga.actualizar();
        luciernaga.dibujar(tiempo);
    }

    for (const tulipan of jardin) tulipan.actualizar();
    for (const conejo of conejos) conejo.actualizar();
    for (const loro of loros) loro.actualizar();

    const elementosSuelo = [...jardin, ...conejos].sort((a, b) => a.y - b.y);
    for (const elemento of elementosSuelo) {
        elemento.dibujar(tiempo);
    }

    for (const loro of loros) {
        loro.dibujar(tiempo);
    }

    for (let i = corazones.length - 1; i >= 0; i--) {
        corazones[i].actualizar();
        corazones[i].dibujar();
        if (corazones[i].vida <= 0) corazones.splice(i, 1);
    }

    for (let i = chispas.length - 1; i >= 0; i--) {
        chispas[i].actualizar();
        chispas[i].dibujar();
        if (chispas[i].vida <= 0) chispas.splice(i, 1);
    }

    for (let i = ondas.length - 1; i >= 0; i--) {
        ondas[i].actualizar();
        ondas[i].dibujar();
        if (ondas[i].opacidad <= 0) ondas.splice(i, 1);
    }

    requestAnimationFrame(animar);
}

requestAnimationFrame(animar);