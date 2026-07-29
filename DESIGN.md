# PATEA — diseño del prototipo

> Hipótesis única: **¿es divertido simplemente moverse con una pelota y patearla hacia un arco vacío?**

## 1. Análisis crítico

### Por qué puede funcionar
- El placer de patear una pelota es real y pre-existente: no hay que inventarlo, solo no arruinarlo. Es el mismo principio de un skate en Tony Hawk o el gancho de Spider-Man: un verbo físico con feedback rico.
- Alcance mínimo = todo el presupuesto de desarrollo va al game feel. La mayoría de juegos de fútbol reparten ese presupuesto entre 22 jugadores e IA; acá hay un solo punto de contacto que pulir.
- Los desafíos emergentes (travesaño, ángulo, volea) son auto-generados y auto-calibrados: el jugador siempre se pone metas apenas fuera de su alcance. Eso es un loop de maestría gratis.

### Por qué puede fracasar
1. **El listón de feel es altísimo.** Sin misiones ni recompensas, si el tiro #50 no se siente mejor que el #1 por mérito del jugador, no hay juego. El riesgo no es "aburrido por falta de contenido", es "aburrido por falta de textura en la única mecánica".
2. **Ruido vs. determinismo.** Si el resultado tiene azar, se rompe la maestría. Si es 100% determinista con pocos inputs, se aprende en 10 minutos y se agota. La profundidad tiene que venir de *variables analógicas continuas* (posición exacta, velocidad, timing), no de aleatoriedad.
3. **La pelota física libre puede frustrar.** Pelota 100% física + control torpe = perseguir la pelota en vez de jugar con ella. Necesita asistencia invisible bien dosificada.
4. **Cámara y aim.** Apuntar con precisión al ángulo con una cámara en tercera persona es difícil. Si apuntar es lotería, "clavarla al ángulo" no genera orgullo.
5. **Tiempo muerto.** Ir a buscar la pelota tras cada tiro mata el loop. (Resuelto: paredes que devuelven + botón de recall.)

## 2. Interacción JUGADOR ↔ PELOTA

La pelota **nunca está attachada** al jugador. Toda la relación pasa por tres canales físicos:

1. **Toque de conducción** — cuando el jugador en movimiento entra en radio de contacto, imprime a la pelota `velocidad_jugador * ~1.05 + 1.7 m/s` en una dirección mezclada (65% heading del jugador, 35% dirección real de contacto). La pelota se adelanta, desacelera por fricción, el jugador la vuelve a alcanzar → toques rítmicos y audibles. A más sprint, más se escapa: riesgo/velocidad real.
2. **Amortiguación (first touch asistido)** — si la pelota llega rápido (velocidad relativa > ~4 m/s), en el primer contacto se le quita ~78% de la velocidad relativa en vez de rebotar. Es la asistencia invisible más importante: evita que el cuerpo del jugador sea un flipper.
3. **Separación física** — la pelota nunca penetra el cuerpo; se proyecta fuera del radio. No hay imán.

## 3. Sistema de tiro (máxima profundidad, un botón)

Un solo botón (mantener/soltar) + estado físico del mundo = espacio de resultados continuo.

Entradas del cálculo del tiro:
- **Carga** (tiempo manteniendo) → potencia 8→29 m/s y elevación 4°→19°. Acoplar potencia y elevación es deliberado: tiros fuertes suben, así el crossbar challenge emerge de la distancia sin ningún botón extra.
- **Punto de contacto lateral** — el offset perpendicular de la pelota respecto de la línea del heading desvía el tiro (hasta ±8°). Golpear con la pelota perfectamente delante = tiro limpio; de costado = se abre. Es punto-de-contacto "lite": barato, aprendible, determinista.
- **Velocidad relativa de la pelota** — pegarle de primera (sin controlar) agrega un error proporcional a la velocidad relativa. Controlar antes de patear paga; el tiro de primera es apuesta de riesgo.
- **Herencia de momento** — 25% de la velocidad del jugador se suma al tiro. Patear en carrera cruza distinto que parado.
- **Asistencia invisible**: si el tiro sale a < ~5° del centro del arco, se corrige 35% hacia él. Ayuda a los tiros "casi" sin tocar los tiros deliberados al ángulo.

Misma acción + mismas condiciones ≈ mismo resultado: el único término aleatorio es el error de tiro de primera, y su magnitud la controla el jugador (velocidad de la pelota al golpear).

## 4. Física real + asistencia invisible

| Física honesta | Asistencia invisible |
|---|---|
| Gravedad, drag cuadrático, fricción de rodadura | Amortiguación de first touch |
| Rebote suelo/pared/poste/travesaño (colisión esfera-cápsula) | Radio de pateo generoso (1.35 m, arco ~200°) |
| Pelota libre, sin imán al pie | Sesgo del toque de conducción hacia el heading |
| Momento heredado del jugador | Imán de puntería de 5° hacia el arco |
| — | Paredes perimetrales + recall (R): cero tiempo muerto |

Regla: la asistencia corrige *errores de interfaz* (imprecisión de stick/teclado, cámara), nunca *decisiones* del jugador.

## 5. Problemas técnicos difíciles → simplificación agresiva

| Problema | Simplificación M1 |
|---|---|
| Motor/render 3D | Canvas 2D + proyección perspectiva propia (~40 líneas). Cero dependencias. |
| Animación de pateo con IK | Sin animación esquelética: cápsula + indicador de heading. El feel viene de física+sonido+cámara. |
| Red del arco simulada | Zona de drag fuerte + rebote muerto en la red trasera + grilla visual. |
| Spin/Magnus | Diferido a M3 (el sistema de tiro ya deja el hook: término de spin = 0). |
| Punto de contacto 3D real | Offset lateral 2D respecto del heading. |
| Sonido (assets) | Síntesis WebAudio procedural: ruido filtrado + senos con decay. Sin archivos. |
| Cámara cinematográfica | Follow suavizado detrás del jugador + blend de mirada hacia la pelota en tiros + shake mínimo. |

## 6. Milestone 1 — alcance exacto

Cancha gris-verde con líneas, paredes bajas perimetrales, arco físico (postes + travesaño colisionables, red fake), pelota física completa (gravedad, rebote, fricción, drag), jugador con peso (aceleración/frenado/giro, sprint), conducción por toques, tiro cargado con todo el sistema de la sección 3, recall con R, cámara follow, sonido procedural mínimo (toque, tiro, pique, poste, travesaño, red), flash de texto en GOL / TRAVESAÑO / POSTE.

**Fuera de M1**: efecto/spin, chip, regates, animaciones, UI (salvo barra de carga y hint de controles), estadísticas, partículas.

Controles: WASD/flechas mover · SHIFT sprint · ESPACIO mantener y soltar para patear · SHIFT al soltar: tiro raso · R traer la pelota.

## 7. Milestone 2 — implementado

Profundidad agregada sin botones nuevos:

- **Punto de contacto longitudinal**: zona dulce a 0.45–1.05 m adelante del jugador. Golpear "pisando" la pelota (muy encima) o "de punta" (muy lejos) reduce potencia (hasta −18%) y agrega error angular proporcional. Junto con el offset lateral, el punto de contacto ya tiene dos ejes aprendibles.
- **Tiro raso**: soltar con SHIFT apretado → elevación ×0.45, potencia ×1.05. Emerge naturalmente del sprint: el tiro en carrera sale bajo y fuerte; para colgarla hay que frenar y soltar SHIFT.
- **Sobre-carga**: aguantar ESPACIO más de ~0.35 s pasado el máximo abre el tiro y lo levanta (hasta +40% de loft). La barra parpadea en rojo. Convierte la soltada en una decisión de timing.
- **Primer toque direccional**: al amortiguar una pelota rápida, el toque sale hacia la dirección de input (~1.3 m/s). Permite "controlar orientado": matar la pelota hacia el costado y dejarla lista para el siguiente tiro.
- **Mira sutil**: 6 puntos tenues en el pasto mientras se carga + giro más lento durante la carga (4 rad/s). Precisión de puntería sin revelar la trayectoria completa.
- **Audio**: el sonido del toque de conducción sube de brillo con la velocidad.

Valores medidos (carga máxima, misma posición): normal vy 9.7 / vel 27.3 · raso vy 4.6 / vel 30.1 · sobre-carga vy 13.3 · pisada −7% potencia · punta −8%.

## 8. Milestones 3 + 5 — implementados (efecto, vaselina, voleas + game feel)

### Nuevos tipos de golpeo (sin botones nuevos: dirección al momento de soltar)
- **Efecto**: input lateral (A/D relativo al heading) al soltar → spin lateral con fuerza Magnus real; la pelota curva en vuelo (medido: 1.1 m de curva desde 14 m, 2.5 m desde 22 m a plena carga). El spin decae en el aire y en cada pique, y acelera la rotación visual de los paneles.
- **Vaselina**: input atrás (S) al soltar → loft ~30–40°, potencia ×0.62, backspin. El backspin da flotación extra en vuelo y **mata la pelota al picar** (velocidad horizontal ×0.55): la vaselina cae y se queda — habilita el sombrero (vaselina corta + volea antes de que pique).
- **Volea**: si la pelota está en el aire al soltar → potencia ×1.12, trayectoria más tendida, y error según qué tan lejos esté de la altura dulce (~0.55 m). Riesgo/recompensa puro.
- **Control de pecho**: una pelota alta que cae sobre el jugador se amortigua (vy ×0.25) y queda a los pies, orientada al input.

### Capa de game feel
- **Hit-stop**: micro-congelado de ~50 ms en travesaños fuertes y tiros a plena carga.
- **Slow-mo**: 0.35× por ~0.3 s tras travesaño fuerte o gol que entra a más de 16 m/s.
- **Zoom punch**: la focal de la cámara pega un pequeño golpe de zoom en tiros cargados; el seguimiento de la pelota sube a 0.7 en tiros >16 m/s.
- **Red viva**: onda física en la red (desplazamiento gaussiano con oscilación amortiguada desde el punto de impacto, líneas subdivididas); amplitud proporcional a la velocidad de entrada.
- **Partículas de césped** al patear y en piques fuertes.
- **Squash de pelota** en impactos, **estela continua** (se lee la curva del efecto), **barrido de pierna** al patear, **lean** del cuerpo con la velocidad, **bob** de carrera y agachada al cargar.
- **Sonido**: capa "snap" de cuero en el tiro, whoosh en tiros >24 m/s, sonido propio de vaselina, boom grave en el gol.
- **Mensajes contextuales de gol**: ¡GOL DE VOLEA! / ¡VASELINA! / ¡GOL CON EFECTO! (spin>0.45) / ¡GOLAZO! (>14 m) / ¡GOL! — detección emergente, sin sistema de misiones.

Pendiente (M4 + M6): regates (amague, drag-back, toque lateral), stats de sesión, crossbar challenge formal.

## 9. Puntería analógica + presencia + replay + regates (M4 y mejoras mayores)

### Puntería
- **Mouse**: el cursor se proyecta (rayo cámara→plano del piso) a un punto en la cancha; el jugador encara hacia él (14 rad/s). Click izquierdo carga/suelta el tiro. Apuntar sobre el horizonte = apuntar lejos en esa dirección (clamp del rayo). Anillo sutil marca el punto de aim. Con mouse, WASD se vuelve movimiento libre (strafe): se puede correr lateral mirando al arco.
- **Gamepad**: stick izquierdo analógico (magnitud = velocidad → el toque fino emerge de la deflexión), stick derecho apunta, A carga/patea, B drag-back, Y trae la pelota, LB/RB amagues, RT sprint.
- El toque de conducción ahora empuja hacia la **dirección de movimiento** (no el heading), para que el strafe con mouse conduzca bien.

### Sonido de presencia
- **Eco de estadio vacío**: red de delay (0.23 s, feedback 0.38, lowpass) como send global; postes y travesaño mandan más señal — el TANG ahora retumba.
- **Pasos** sincronizados con el ciclo de zancada, ganancia según velocidad.
- **Rodadura**: loop de ruido filtrado cuya ganancia sigue la velocidad de la pelota en el piso.
- **Viento** de fondo muy tenue.

### Replay instantáneo
- Grabación continua (ring buffer ~6 s a 120 Hz: pelota, jugador, pose).
- Tras un gol "que lo merece" (entrada >16 m/s, volea, vaselina, efecto o >14 m), espera 0.9 s y reproduce desde ~0.4 s antes del pateo a 0.55×, con cámara lateral perpendicular a la línea del tiro, letterbox cinematográfico y cartel REPLAY. Cualquier input lo corta.

### Regates (M4)
- **Toque fino**: caminando (<3.4 m/s sin sprint) los toques dejan la pelota pegadita (+0.85 m/s vs +1.7).
- **Drag-back** (C / click derecho / B): la pelota vuelve 3.4 m/s hacia atrás con un saltito, el jugador frena; animación de pisada.
- **Amague** (Q/E / LB/RB): impulso lateral seco de 2.6 m/s sin tocar la pelota, cooldown 0.45 s, el cuerpo se tira al costado.

## 10. Conexión jugador↔pelota (causalidad visible) + modo tiro libre

El diagnóstico: la "conexión" de los FIFA viejos no era fidelidad gráfica sino **causalidad visible** — preparación → contacto del pie en el frame exacto → la pelota sale de ahí. Nuestro tiro lanzaba la pelota instantáneamente al soltar y la pierna llegaba después, de adorno. Eso se corrigió:

- **Contacto sincronizado**: soltar el botón AGENDA el golpe (`pendingKick`); la pierna barre y la física del tiro se ejecuta cuando el pie llega (~92 ms medidos). Los modificadores (carga, efecto, vaselina, raso) se capturan al soltar; la geometría (punto de contacto, dirección, volea) se calcula con las posiciones reales del instante del contacto.
- **El pie viaja a la pelota real**: durante el barrido, la animación persigue la posición viva de la pelota (no un punto fijo) — el contacto se VE. El follow-through se congela desde el punto de contacto y su altura depende del loft del tiro.
- **Pierna correcta**: patea con la pierna del lado de la pelota (espejado completo de piernas y brazos de contrapeso; el wind-up de carga también se espeja).
- **Paso de acomodación**: si la pelota está a más de ~0.55 m al soltar, el jugador da una micro-zancada hacia ella durante el swing (hasta 6 m/s) — "él fue a buscarla". El alcance del tiro sube a 1.55 m gracias al paso.
- **Plantada del pie de apoyo**: sonido sordo ~35 ms antes del contacto — el "peso" que tenía el mocap.
- **La cabeza sigue el tiro** cuando la pelota sale disparada.

### Modo tiro libre (F)
Con la pelota parada y cerca: F acomoda al jugador detrás de la pelota mirando al arco y baja la cámara al encuadre clásico de TV (detrás y al costado de la pelota, y=1.15, arco centrado). Mouse apunta, click carga/suelta, A/D efecto, S vaselina. El modo sale al patear (la cámara vuelve sola siguiendo el tiro) o con F/movimiento. Junto con R (poner la pelota donde quieras), recrea el entrenamiento libre de tiros libres.

## 11. Continuidad de movimiento (blending de poses)

Diagnóstico de "le falta algo y no sé qué": las poses **cortaban** entre estados (idle→correr→cargar→patear saltaban de un frame al otro). El ojo no cuenta animaciones — cuenta discontinuidades. Arreglos:

- **Blending de poses**: cada extremidad (2 pies, 2 manos) mantiene un estado suavizado (`poseS`) que fluye hacia su objetivo con decaimiento exponencial (~16–26/s según velocidad; el pie de pateo va casi directo a 60/s para no perder el contacto sincronizado). Un solo sistema elimina todos los saltos de transición. La agachada de carga también es suavizada.
- **Animación de toque**: cada empujón de conducción y cada amortiguación dispara un flick del pie del lado de la pelota hacia su posición real (seno 0→1→0, 0.15–0.2 s). El 80% del tiempo de juego —llevar la pelota— ahora tiene contacto visible.
- **Lean por aceleración**: además del lean por velocidad, el torso reacciona a la aceleración suavizada — arranques inclinan adelante, frenadas atrás.
- **Idle vivo**: cambio de peso lateral lento + la cabeza mira la pelota cuando está parado.

Verificado: transición carrera→idle gradual (pie: −0.20 → −0.27 → 0.02 en ~0.5 s, sin salto), toque animado en conducción real, render limpio en todos los estados.

## 12. Sistema de conducción dual (T alterna) — pensando en un futuro 1v1

Dos modos comparables en vivo con **T** (default: asistida), más **X / LT = control cercano** (velocidad capada a 3.3, pelota atada corta) en ambos.

### Asistida (estilo FIFA/PES)
Resorte amortiguado (k=30, d=7) que conduce la pelota hacia un punto delante del pie (0.5 m normal, 0.85 sprint, 0.32 control cercano) mientras está en radio de control (1.15 m, pelota baja, jugador en movimiento). Cap de velocidad de pelota = jugador+3. Guardas: no agarra pelotas disparadas (si va más rápido que jugador+2.6 no la toca) ni durante un pateo agendado. Los toques visibles/audibles siguen el ritmo de la zancada (cosméticos — la conducción real es el resorte). Medido: giro de 90° con la pelota a máx. 0.75 m, tiro en carrera sale a 26 m/s intacto.

### Física (con asistencias honestas)
- Toques discretos **sincronizados con la zancada** (solo cuando un pie está adelante, o si estás por pisarla).
- **Toque a demanda**: giro fuerte (>52°) con la pelota a menos de 1.7 m = toque inmediato que la redirige hacia el nuevo input (cooldown 0.3 s). Medido: redirige en el primer frame del giro, pelota a máx. 1.12 m.
- **Corrección de fuga acotada**: la deriva lateral de la pelota respecto de tu línea de carrera se corrige a máx. 3 m/s² — el sprint descontrolado sigue teniendo riesgo.

Racional: la asistida existe para evaluar el feel de cara a un 1v1 (donde la responsividad manda); la física conserva la fantasía original de "estoy controlando una pelota". La comparación A/B con T decide.

### El tiro saliendo de la conducción (fix del "masita en reversa")
El bug: al soltar el tiro, durante los ~90 ms del barrido el jugador seguía a velocidad plena y atropellaba la pelota; el disparo salía desde atrás del cuerpo y la amortiguación del primer toque se lo comía. Arreglos:
- El barrido frena al jugador igual que la carga (maxSpd ×0.5 mientras `pendingKick`).
- La pelota "se planta" durante el barrido si es tuya (damp exp −5/s; no aplica a pelotas que llegan a más de vel. jugador +3 — el tiro de primera sigue siendo real).
- `kickGrace` (0.18 s tras el contacto): ni la amortiguación, ni los empujes, ni el resorte asistido pueden tocar la pelota recién disparada; durante el barrido solo actúa la separación mínima.
Medido: sprint + conducción asistida + tiro → sale a 18.7 m/s exactamente hacia adelante con la pelota al pie; toque corto + persecución al sprint → el resorte recaptura y retoma el ritmo de knock-ons.

## 13. Online — modos, hosting y duelo (PeerJS, WebRTC P2P)

**PUBLICADO EN: https://mateomaggidev.github.io/patea/** (GitHub Pages, repo `MateoMaggiDEV/patea`, rama master, PeerJS vendorizado en `peerjs.min.js` con fallback a jsDelivr). Para actualizar: `git commit` + `git push` y sale solo.

### Modos (menú → JUGAR ONLINE)
Definidos en `MODES`; cada uno declara `max`, `arena`, `teams[]` (jugador→equipo) y `goals[]` (pared→equipo). `buildGoals()` arma `goalsCfg` y las paredes N/S/E/O abren hueco donde hay arco.
| modo | jugadores | arcos | equipos |
|---|---|---|---|
| 1v1 | 2 | N, S | 2 |
| 1v1v1 | 3 | N, E, O | 3 |
| 2v2 | 4 | N, S | 2 (0,0,1,1) |
| 1v1v1v1 | 4 | N, E, S, O | 4 |
| libre | 4 | cancha clásica, sin puntaje | — |

Puntaje **por equipo** (`teamScore`), gol en arco propio resta. Colores por equipo (celeste/rojo/amarillo/verde); en 2v2 los compañeros comparten camiseta. Spawn frente al arco propio, compañeros separados ±3 m. En `libre` anda R (el cliente le pide la pelota al host).

## 13b. Detalles de la batalla

Refactor mayor: el jugador singleton pasó a `players[]` con todo el estado por jugador (input, anims, stamina, timers); `me` es el local. Backup del juego previo en `index-solo-backup.html`.

### Modo de juego
- Arena cuadrada cerrada (±13 m) con **3 arcos chicos** (3.2×1.6 m) en las paredes norte/este/oeste, con postes del color del dueño (CELESTE/ROJO/AMARILLO) y red con bolsillo físico.
- Gol en arco ajeno: +1 al último que tocó; en contra: −1 al dueño. Pelota vuelve al centro a los 1.4 s. Marcador de 3 colores arriba.
- Conducción forzada `asistida` (decisión para el 1v1v1); imán de puntería del arco clásico desactivado en batalla.

### Mecánicas de duelo
- **Barrida** — botón **dedicado**: click derecho / V / B del pad (antes era contextual en C, confuso). En solo, el click derecho sigue siendo drag-back. Lunge 8.2 m/s por 0.28 s, pierna extendida; robo si alcanza la pelota (knock 8 m/s, gracia 0.25 s, stagger 0.6 s al que estaba encima); recovery 0.45 s al fallar, cooldown 1.3 s, cuesta 0.18 de stamina (mín. 0.15 para intentar).
- **Stamina** (0–1): sprint real drena 0.14/s, se recupera 0.07–0.11/s; modula velocidad de sprint (lerp 4.8→6.9), −10% potencia de tiro a cero, barra bajo el jugador propio.
- **Velocidades** (bajadas tras playtest — el sprint volaba): caminar 4.5 m/s, sprint 6.9 fresco → 4.8 agotado, control cercano 2.9. Antes eran 5.2 / 8.4 / 3.3.
- **Cuerpo**: colisión círculo-círculo entre jugadores con duelo de fuerza (peso = 0.35 + vel·0.06 + stamina·0.6): el fuerte desplaza al débil, transferencia de velocidad amortiguada, stagger si el choque es >5 m/s con diferencia clara.

### Netcode (host autoritativo de pelota, movimiento propio de cada cliente)
- Señalización: nube gratuita de PeerJS (CDN unpkg); datos: WebRTC DataChannel reliable.
- Sala: `?sala=patea-xxxxx` en el link; host = creador; máx. 3; drop-in/drop-out con mensajes.
- Cliente→host: estado propio a 24 Hz (pos/vel/heading/stamina/anims) + acciones (kick con carga y modificadores, barrida, drag, amague).
- Host→clientes: snapshot a 20 Hz (jugadores+pelota+scores+eventos de sonido/mensaje). Cliente interpola con 120 ms de buffer; su propio pateo suena local al contacto (se filtra el eco del evento).
- El host simula pelota + interacciones de TODOS (usando inputs replicados); ventana de barrida remota se re-simula host-side.
- Verificado E2E en vivo: host real + cliente falso → init, 296 snapshots a 20 Hz, estado remoto aplicado.
- Limitaciones v1 asumidas: la pelota del cliente responde con ~120–200 ms (interp+RTT); sin migración de host; replay/tiro libre solo en modo SOLO.

### Menú
Overlay DOM: JUGAR SOLO (cancha clásica intacta con todo lo previo) / CREAR SALA ONLINE (muestra link + contador 1/3). Con `?sala=` el menú pasa directo a unirse. **Para invitar por link el archivo debe estar hosteado** (GitHub Pages / Netlify / itch.io) — con file:// solo se puede probar local.

## 14. Lote grande: arquero, dribbling real, caño, contacto y estadio

Diagnóstico previo: (a) un arco vacío no da victorias — el gol no significaba nada; (b) la pelota no tenía grados de libertad independientes del cuerpo, así que "regatear" no existía.

### Dribbling rehecho
- **Q/E ahora es contextual**: con la pelota al pie hace **toque lateral** (la pelota sale en diagonal, el cuerpo va al otro lado: disociación real); sin la pelota, amague corporal puro.
- **Burst**: 0.5 s de +42% de velocidad tope y aceleración 42/s al salir de un amague. El cambio de ritmo por fin existe.
- **Toque a demanda** (girar >52° con la pelota = toque que la redirige) pasó a estar en **ambos** modos de conducción, no solo en el física huérfano.
- **Proteger la pelota (X + rival cerca)**: la pelota se acomoda del lado opuesto al rival, encarás al rival, y ganás +0.9 de peso en el duelo. Blindar tiene sentido mecánico.

### Arquero (G, modos solo/libre)
Tiempo de reacción 0.19 s, alcance 1.5 m, vuelo 0.55 s. Elige **estirada vertical** (tiro al centro, cuerpo hasta 1.95 m) o **vuelo lateral** (|dx|>0.4). Dos cápsulas de colisión: cuerpo siempre activo + brazo extendido en el vuelo. **Rechaza, no atrapa** (la pelota sale al 55% y hacia afuera), así que hay rebotes que a veces entran igual.
Balance medido (raso a máxima carga desde 11 y 16 m): centro y medio → ATAJÓ; a partir de ~2.4 m del centro → GOL. Buscar los ángulos ahora es obligatorio.

### Caño y potrero
- **Caño**: se detecta cuando la pelota cruza el plano de un rival con desviación lateral <0.3 m y altura <0.55 m. Cartel, sonido ascendente, slow-mo, +1 al equipo y el rival queda a contrapié. Verificado: "¡CAÑO DE CELESTE!" con punto.
- **Paredes vivas**: retención 0.78 (antes 0.45) — se puede jugar la pared, y el spin se invierte al rebotar.

### Contacto: barrida, empujones, derribos
- Barrida más larga (0.46 s) y contundente (9.5 m/s + herencia), con marcas de deslizada en el césped, partículas, sonido propio, cartel ¡ROBO!, hit-stop y shake. Levantarse cuesta 0.7 s.
- **Derribo**: hombro a la carrera con ventaja clara de peso → el rival cae 1 s (inmóvil, sin poder patear). Proteger la pelota lo evita. Barrida por atrás también voltea.
- Poses nuevas: caído, deslizada al ras, levantándose, protegiendo (brazos extendidos), arquero volando.

### Estadio nocturno, loop y HUD
Cielo nocturno en degradado, gradas en rampa en los cuatro lados, 4 torres de luz con halo radial, pileta de luz sobre el campo. **B** = te sirven un centro para volear (llega a ~0.78 m, altura de volea, verificado). Records de sesión en modo solo (goles, tiros, travesaños, postes, atajadas, gol más lejano, mejor racha de travesaños). Cámara de arena más alta y lejos (4.8 m / 10.5 m) para ver rivales. Buffer de interpolación 120→85 ms.

## 15. Legibilidad: el cuerpo cuenta la técnica

El juego tenía más profundidad de la que el cuerpo comunicaba: el barrido de pierna era idéntico para un drive, un efecto o una vaselina. Los datos ya existían en el momento del golpe; faltaba que la animación los leyera.

### Familias de golpeo
`setKickTech()` clasifica al soltar (usando input lateral/atrás y altura de la pelota) en cinco técnicas, guardadas en `p.kickTech`:
| técnica | cuándo | arco de la pierna |
|---|---|---|
| **drive** | sin input lateral | backswing profundo (−0.46), barrido recto, follow-through largo al frente |
| **outside (tres dedos)** | input hacia el lado de la pierna de pateo | la pierna sale por fuera (arco +0.30), cuerpo abierto, remate lateral |
| **inside (empeine interno)** | input hacia el lado contrario | la pierna cruza el cuerpo (arco −0.34), remate cruzado |
| **chip (cucharita)** | input hacia atrás | backswing corto (−0.24), el pie pasa por debajo, follow-through alto y corto |
| **volley** | pelota en el aire | barrido horizontal a la altura de la pelota, cruzado |

El swing usa una curva senoidal (`arc`), no una recta, así cada técnica tiene trayectoria propia.

### Otros marcadores de legibilidad
- **Pie orientado**: el zapato se dibuja como elipse rotada según la superficie de contacto (interior +1.15 rad, exterior −1.0, volea +1.35), calculada proyectando talón→punta en 3D. Se ve con qué parte del pie le pegó.
- **Pie de apoyo plantado al costado** de la pelota (antes quedaba debajo).
- **Rotación de hombros** (`twist`): atrás en el backswing, adelante en el remate; afecta torso y brazos.
- **Brazos por técnica**: el cuerpo se abre en tres dedos, se cruza en interior.
- **Caño legible**: el rival queda **de piernas abiertas** 0.9 s, destello vertical dorado entre sus piernas, zoom punch y pose de "mirando" — antes solo salía el cartel.
- **Reacciones**: manos a la cabeza tras travesaño, festejo con brazos arriba tras gol, quedarse mirando tras sufrir un caño.
- **Modelado**: línea de hombros con volumen, cuello, manos como esferas, pelo (media luna que orienta la cabeza) y número en la camiseta.

## 16. Pasada visual: estadio vivo

### Iluminación
- **Sombras múltiples**: cada una de las 4 torres proyecta su propia sombra, con dirección real y desplazamiento según la altura del objeto; se atenúan con la distancia a la torre. Más un núcleo de contacto oscuro que ancla el cuerpo al piso.
- **Charcos de luz** de cada torre sobre el césped (el campo dejó de verse plano).
- **Niebla de profundidad** en la línea del horizonte y **viñeta** suave (0.26).
- **Sombreado de cuerpo**: gradiente vertical en el torso (sombra abajo, luz en los hombros), brillo del estadio en la cabeza, y luz especular en la pelota (brillo arriba-izquierda, sombra abajo) más halo de velocidad cuando pasa de 14 m/s.

### Estadio vivo
- **Público**: 1.120 siluetas (7 filas × 40 × 4 tribunas) con cuerpo y cabeza, movimiento idle desfasado por semilla propia, algún flash de celular, y **ola que recorre la tribuna** tras cada gol.
- **Audio de público**: murmullo de banda filtrada con LFO lento cuya ganancia sigue `crowdHype`; **rugido** en el gol y **"uuuh"** cuando pega en el palo o el travesaño. `crowdHype` decae en ~2.5 s.
- **Carteles publicitarios** de colores en los cuatro lados con reflejo, **banderines de esquina** que flamean, **insectos** girando alrededor de cada foco.

### Animación secundaria
- **Pelo con inercia**: se va hacia atrás con la velocidad y sacude en los frenazos (usa la aceleración suavizada).
- **Camiseta que flamea**: el ruedo se desplaza con la velocidad más una oscilación propia.
- **Respiración según cansancio**: a stamina baja la amplitud sube (0.012→0.042) y la frecuencia casi se triplica (1.8→5.2). Se nota que está fundido.

### HUD
Los textos de ayuda se superponían con los indicadores de la derecha y eran ilegibles. Ahora **se desvanecen solos a los 14 s** (H los trae de vuelta), con tipografía que se adapta al ancho, y los indicadores de gamepad/conducción se movieron abajo. Costo total del render con todo el ambiente: **0.8 ms** de los 16.6 disponibles.

## 17. Personaje humanoide procedural

La cápsula se reemplazó por un esqueleto matemático animado por poses, dibujado en el mismo pipeline 3D (sin assets, sin esqueleto de animación importado):

- **Anatomía**: pelvis + torso trapezoidal con hombros, cabeza, 2 piernas (cadera→rodilla→pie con zapato), 2 brazos (hombro→codo→mano). Camiseta/short/piel/zapatos con colores propios.
- **Poses procedurales**, todas en el frame local del heading:
  - *Carrera*: zancada sinusoidal con levantamiento de pie, rodillas que empujan adelante, braceo en contrafase, bob vertical.
  - *Carga*: agachado (crece con la carga), pierna derecha armada atrás (wind-up proporcional a la carga), brazos abiertos de equilibrio.
  - *Pateo*: barrido de la pierna derecha de atrás hacia adelante en 0.18 s con elevación senoidal, brazos de contrapeso.
  - *Idle*: respiración sutil.
- **Lean**: el torso y la cabeza se inclinan hacia el vector velocidad (adelante y lateral).
- **Oclusión correcta**: las extremidades del lado lejano a la cámara se dibujan antes que el torso; las del lado cercano, después.

## 17. Control tipo FIFA + filigranas por clips procedurales

El gamepad adopta el lenguaje muscular del fútbol moderno usando el mapeo estándar de Xbox/PlayStation provisto por Gamepad API:

- **Stick izquierdo**: movimiento y dirección de la acción. **RT/R2**: sprint. **LT/L2**: control cercano/proteger.
- **A/X**: pase corto asistido. **Y/△**: pase filtrado con adelanto del compañero. **X/□**: pase alto/centro; sin posesión, barrida.
- **B/O**: tiro con carga; sin posesión, quite de pie. **RB/R1 + B/O**: tiro con comba. **LB/L1 + B/O**: vaselina. **LB+RB + B/O**: tiro potente y bajo.
- **Stick derecho**: gestos reales, no puntería. Flick lateral = bicicleta, medio círculo = ruleta, lateral→lateral = elástico, adelante→atrás = taco-taco, sostener lateral = pisada, atrás = arrastre.
- Teclado equivalente: `J/I/K` para pase corto/filtrado/alto, `Ctrl/Alt + Espacio` para comba/vaselina, `Ctrl+Alt+Espacio` para tiro potente y `1–6` para probar las seis filigranas.

Las acciones de balón usan asistencia acotada: buscan un compañero dentro del cono del stick, diferencian potencia y altura y conservan el control a la salida de una filigrana. La pelota termina a 0.34–1.25 m del jugador tras los seis movimientos aun sin input de persecución, en vez de salir despedida.

Cada filigrana es un clip procedural normalizado por tiempo (`skillT / skillDur`) con pose de piernas, contrapeso de brazos, toque(s) sincronizados y transición suavizada. La ruleta separa orientación visual y orientación de control: el cuerpo rota 360° mientras la cámara y el rumbo de salida permanecen estables. El torso mantiene inercia propia (`bodyHeading`) al arrancar, frenar y girar.

La animación y el estado de las nuevas acciones viajan en los snapshots online; el host conserva autoridad sobre la pelota y reproduce pases, tiros modificados, quites y filigranas de clientes.

## 18. Núcleo de sensación: locomoción, zancada y respuesta

La velocidad dejó de ser una interpolación directa hacia un vector. El jugador ahora atraviesa clips/estados de locomoción que también afectan la física:

- **Arranque**: primer paso largo, centro de masa bajo, torso inclinado y aceleración progresiva.
- **Carrera**: velocidad y cadencia desacopladas; la frecuencia de pasos crece de forma acotada para que el sprint no parezca una animación acelerada.
- **Frenada**: pie adelantado plantado, torso hacia atrás y desaceleración legible.
- **Recorte**: entre ~32° y ~97° planta el pie exterior, inclina el centro de masa y redirige la zancada sin detenerla por completo.
- **Pivote**: ante un cambio mayor a ~97° y con velocidad, primero frena sobre el pie exterior, cruza la otra pierna y recién después acelera en la nueva dirección. La orientación del torso conserva retraso respecto del input.

Medición de giro de 180° desde carrera: 4.5 m/s → 1.56 m/s durante el apoyo → 4.5 m/s en la salida. La cámara permanece quieta durante la plantada y recupera su posición gradualmente. La referencia del stick se conserva mientras permanece inclinado para evitar que la rotación automática de cámara convierta un giro en una espiral.

### Conducción por contacto, no por imán

La conducción asistida ya no usa un resorte fuerte permanente. Cada cambio de media zancada alterna el pie de contacto:

1. Una guía débil mantiene la pelota dentro del corredor corporal.
2. En el frame de apoyo, el pie correspondiente transmite velocidad hacia un objetivo lateral/adelantado.
3. La distancia cambia con control cercano, carrera, sprint o pivote.
4. La animación del pie, el sonido y la vibración ocurren exactamente en ese contacto.

En la prueba arranque→carrera→pivote→frenada, la pelota se mantuvo entre 0.33 y 0.58 m durante el cambio de sentido y terminó quieta a 0.33 m. Los controles de primera amortiguan pelotas entrantes y dejan una ventana visible antes de volver a la conducción normal.

### Cola de acciones y respuesta física

Pase y tiro tienen un buffer de 240 ms: si el botón se pulsa apenas antes de que la pelota entre en rango, la orden se conserva y se ejecuta al llegar, en vez de perderse. En prueba, un pase pedido a 2.14 m se armó al entrar en alcance y salió a 9.27 m/s.

Gamepad API activa vibración cuando el hardware lo soporta: pulso leve en cada toque, medio en pases/filigranas/contactos y proporcional a la carga en remates. Los nuevos estados de locomoción también viajan por red para que los rivales vean el mismo apoyo, frenada y pivote.

## 19. Recepciones, combos Street y cancelaciones

Las recepciones dejaron de compartir una única pose genérica:

- **Interior** para envíos rasos fuertes: el pie se abre y acompaña la desaceleración.
- **Muslo** entre 0.6 y 1.06 m: eleva la rodilla y absorbe velocidad horizontal y vertical.
- **Pecho** por encima de 1.06 m: abre los brazos, retrasa el torso y deja caer la pelota delante.

Cada control tiene duración, pierna y pose propias; también viaja por snapshots. La gracia de contacto cubre todo el clip para impedir que una pelota controlada con el pecho vuelva a disparar accidentalmente otro control de muslo durante la misma caída.

Las filigranas admiten una segunda orden desde su ventana de salida. La siguiente queda en cola, comienza al terminar el clip actual y conserva la pelota dentro del radio jugable. El HUD muestra `xN STREET`, el gamepad confirma la cola con un pulso corto y el host replica la cadena.

Pase y remate también pueden pedirse durante una filigrana. Si todavía no abrió la ventana de cancelación, la orden espera durante el tiempo restante del clip; cuando abre, se elimina la pose de filigrana y comienza el apoyo de golpeo. Así la física no contacta antes que la pierna y nunca se dibujan dos acciones incompatibles a la vez.

Mediciones del ciclo:

- Recorte de 90° desde 4.5 m/s: 3.09 m/s durante la plantada y regreso a 4.5 m/s a los ~280 ms.
- Interior, muslo y pecho reducen un envío de 6 m/s a menos de 0.9 m/s tras el contacto.
- Bicicleta → elástico: la segunda orden quedó en cola y arrancó con `comboCount = 2`.
- Ruleta → pase/remate: la orden permaneció bufferizada durante el giro y salió al abrir la ventana, sin `pendingKick` simultáneo con la filigrana.

### Pie de apoyo anclado

Recorte, pivote y frenada guardan el apoyo como una coordenada del mundo al comenzar el clip. En render, esa coordenada se transforma de vuelta al frame local del cuerpo; por eso la raíz puede desacelerar, rotar o pasar por encima sin arrastrar el botín por el césped. El ancla también se replica online. En la prueba de recorte y frenada, la raíz se desplazó entre 0.18 y 0.51 m respecto del apoyo mientras el drift medido del pie fue 0.

### Control cercano con locomoción propia

LT/L2 ya no reproduce la carrera normal más lenta. Entra en `jockey`: centro de masa bajo, bob reducido, pasos cortos que leen componentes frontal y lateral de la velocidad, y brazos abiertos listos para cubrir. El toque mantiene la pelota alrededor de 0.6 m y el techo se respeta en 2.9 m/s; los bursts de redirección quedan suprimidos mientras LT está activo para que precisión y sprint sigan siendo decisiones distintas.

## 20. Duelos físicos direccionales

El contacto entre jugadores ahora separa cuatro resultados:

- **Roce**: solo resuelve penetración y transfiere una parte de la velocidad.
- **Braceo**: desde 1.7 m/s de cierre, ambos plantan el pie del lado del impacto, bajan el centro de masa y levantan el brazo correspondiente.
- **Tropiezo**: con ventaja suficiente de peso, el perdedor da un paso cruzado, abre los brazos y pierde capacidad de giro durante 0.52 s.
- **Caída**: una carga de sprint por encima de 7 m/s puede derribar al jugador desprotegido. El cuerpo cae hacia el vector real del golpe y luego atraviesa 0.62 s de levantada en tres apoyos.

El ganador del hombro puede separar la pelota hacia su carrera, con cooldown para que un único choque no produzca robos repetidos. LT/L2 combina `shieldT`, posesión y locomoción `jockey`: una carga idéntica que sin protección derribó y expulsó la pelota a 4.78 m/s, con LT fue absorbida de pie y dejó la pelota controlada a 0.38 m. Una carga intermedia de 5 m/s produjo tropiezo sin caída. En 2v2 los compañeros siguen colisionando físicamente, pero no disparan braceo, tropiezo, caída ni robo entre sí.

Los estados de duelo, caída y recuperación viajan en snapshots. Para el jugador local de un cliente se aplican solo esos estados autoritativos del host —no su posición interpolada—, manteniendo respuesta inmediata sin perder la decisión física del host.

## 21. Asistencia de remate compartida por cuerpo y pelota

El antiguo imán clásico solo corregía tiros dentro de ~5° y la arena no tenía asistencia. Ahora `assistedShotAngle()`:

1. Busca el arco clásico o el arco rival de arena más cercano a la dirección elegida.
2. Ignora los arcos del propio equipo.
3. Solo interviene dentro de un cono acotado (0.54 rad clásico, 0.62 rad arena).
4. Proyecta el rayo crudo sobre el plano de gol; si cae fuera del poste, lo lleva al margen jugable de la boca. Si ya cae dentro, conserva exactamente la colocación.
5. Reduce la ayuda cuando el control proviene del mouse, preservando la puntería manual.

El ángulo final se bloquea al soltar el botón y queda en `pendingKick`. Durante los 91 ms previos al contacto, heading, torso y cadera giran hacia él; la física usa ese mismo ángulo y el cliente lo envía al host. El offset lateral del balón ya no vuelve a deshacer la corrección después de fijarla.

Pruebas:

- Clásico, `raw = 0.36 rad`, cuya proyección salía del poste: corregido a `0.24 rad` y gol.
- Clásico, `raw = 0.75 rad`, fuera del cono: corrección `0`, tiro desviado.
- Arena 1v1: eligió el arco rival, no el propio, corrigió `2.64 → 3.07 rad` y activó el reset de gol.
- La comba conservó `spinY = 0.85`; la vaselina conservó `vy = 6.27 m/s` y backspin `0.82`.

## 22. Pared y desmarque (LB/L1 + A/X)

El pase corto distingue ahora `oneTwo`:

- **Gamepad**: LB/L1 + A/X.
- **Teclado**: Shift + J.
- Conserva la asistencia, potencia y altura del pase corto normal.
- Al armarlo, el cuerpo gira hacia el compañero elegido; pase y pose comparten `pendingKick.ang`.
- En el contacto, el pasador señala la devolución, consume una pequeña cantidad de stamina y sale con un burst de 0.5 s.
- Si no hay input durante los primeros 0.25 s, avanza automáticamente al 72% del stick; cualquier dirección del usuario cancela esa ayuda de inmediato.

El cliente predice localmente el gesto y el pique al frame de contacto, mientras el host sigue ejecutando la pelota. `giveGoT` y el lado del brazo viajan en snapshots para los demás jugadores.

Comparación medida con el mismo compañero a 7 m: pase normal `9.30 m/s`, pasador quieto; pared `9.27 m/s`, pasador a `4.60 m/s` durante la salida. Sin compañero conserva el pase direccional y el mismo pique, útil para atacar el rebote de las paredes de la arena.

## 23. Jockey defensivo contextual (LT/L2)

LT/L2 ahora distingue posesión y defensa sin cambiar de botón. Con posesión conserva el control cercano ofensivo: el heading sigue el stick, el techo queda en 2.9 m/s y la pelota permanece pegada. Cuando la última posesión válida pertenece a un rival, activa `jockeyDef`:

- El pecho y la cadera encaran continuamente la pelota mientras el stick conserva movimiento libre de cámara.
- Los pasos laterales usan la locomoción corta `jockey`, con centro de masa más bajo y brazos más abiertos hacia el atacante.
- La cámara elimina su zona muerta de giro solo durante la marca, sigue el ángulo jugador–pelota a mayor velocidad y aumenta progresivamente el peso visual de la pelota.
- El estado contextual viaja en snapshots para que host y clientes dibujen la misma postura defensiva.

Prueba controlada a los 520 ms: con rival en posesión, `jockeyDef = true`, velocidad `2.90 m/s`, 96% del movimiento sobre el eje lateral, error de heading `0.051 rad`, error corporal `0.101 rad` y error de cámara `0.168 rad`. Con posesión propia, `jockeyDef = false`, heading alineado al stick, velocidad `2.90 m/s`, peso de cámara normal `0.12` y pelota a `0.33 m`.

## 24. Pared física con el muro

En arena, LB/L1 + A/X o Shift + J puede usar una pared lateral como compañero cuando no hay un compañero válido en el cono de pase. La asistencia solo aparece a menos de 7.2 m de un paño útil y cuando la dirección de carrera es aproximadamente paralela a él; desde el centro de la cancha o apuntando de frente contra el muro conserva la pared/desmarque normal.

La ruta se resuelve como un tiro de banco:

1. Proyecta un punto de recepción entre 4.9 y 5.4 m por delante del jugador.
2. Refleja ese punto al otro lado de cada pared candidata.
3. Traza desde la posición real de la pelota —no desde la raíz del jugador— hasta el punto virtual.
4. Descarta esquinas, paredes demasiado lejanas y la boca de cualquier arco.
5. Elige la ruta lateral más corta; el golpe, el heading y la carrera usan esa misma solución.

El rebote conserva la restitución física del muro y luego mezcla una corrección acotada hacia el punto previsto. El jugador corre por la línea de devolución, señala el muro con el brazo exterior y, al interceptarla, ejecuta un clip de control específico: pie exterior extendido, apoyo bajo, torsión del torso y toque orientado que mantiene la carrera. El host conserva autoridad sobre pelota, rebote y recepción; `giveGoAng`, carrera de muro, lado gestual y recepción viajan en snapshots, con evento de recepción para el jugador local del cliente.

Medición en 1v1 desde 3.89 m del lateral: impacto a `513–529 ms`, velocidad de salida `8.05 m/s`, error angular de devolución `0.026 rad` y recepción a `1.074 s`. El punto real quedó a `0.16 m` del previsto; el toque salió con error `0`, el jugador continuó a `4.96 m/s` y sostuvo la pelota a `0.84 m`. En 2v2, un compañero dentro del cono conservó `oneTwo` y anuló el banco; desde el centro no se generó plan de muro.

## 25. Filigranas de primer toque

Una orden de RS o de las teclas 1–6 ya no necesita que la pelota esté dominada. `incomingSkillWindow()` mide distancia, velocidad relativa, cierre y tiempo estimado de llegada; si el contacto ocurrirá dentro de 0.88 s, guarda tipo, lado, orientación base y dirección de salida en una cola específica de recepción.

Mientras espera:

- El jugador abre el cuerpo hacia la salida, baja el centro de masa y adelanta el pie del lado elegido.
- El HUD confirma `PRIMER TOQUE LISTO` y el gamepad responde con un pulso corto.
- El stick izquierdo puede reemplazar el ángulo hasta el último instante sin volver a pedir la skill.
- Si la orden llega durante los últimos frames del trap normal, cancela ese clip y usa la misma transición sin una pausa intermedia.

Al entrar en alcance, la filigrana gana prioridad sobre interior/muslo/pecho. Cada familia tiene un contacto inicial propio y luego continúa en su clip completo:

- **Bicicleta**: amague y salida diagonal a `3.2 m/s`.
- **Ruleta**: amortiguación lateral a `2.35 m/s` antes del giro corporal.
- **Elástico**: primera desviación a `2.9 m/s`, seguida por sus dos contactos.
- **Taco-taco**: flick frontal a `4.45 m/s` con `vy = 0.72`.
- **Pisada**: cruce lateral a `3.0 m/s`.
- **Arrastre**: primer toque opuesto a `2.55 m/s`.

El host decide el contacto y emite `firstSkill`; la cola, dirección, orientación y flag de primer toque también viajan en snapshots. El cliente predice solo las órdenes tardías ya dentro del trap y acepta la confirmación autoritativa sin reiniciar el clip. Si el paquete llega al host cuando la pelota ya está a menos de 0.78 m, se ejecuta inmediatamente en vez de perder la ventana.

Pruebas con un pase entrante a `6 m/s`: las órdenes anticipadas quedaron armadas en `8–10 ms` y contactaron a `408–434 ms`, sin trap genérico y con error angular `0` en bicicleta, ruleta, elástico, taco y arrastre. Un cambio tardío de stick produjo `-1.571 rad` exactos. La pisada solicitada `25 ms` después de comenzar el control interior canceló ese clip y arrancó a `480 ms`; sin filigrana, el mismo pase conservó el control interior normal y bajó a `0.846 m/s`.

## 26. Lectura del defensor, tobillos y caños físicos

Las salidas de bicicleta, elástico y pisada ya no son vectores fijos. Al comenzar el clip, `readSkillPressure()` inspecciona al rival frontal más relevante dentro de 2.55 m:

- Posición lateral respecto del atacante.
- Velocidad lateral y velocidad total.
- Jockey defensivo, recorte, pivote, quite de pie o barrida.
- Orientación del pecho hacia el atacante.
- Apertura procedural de las piernas en el frame actual.

Si el defensor se comprometió suficientemente hacia un lado, `skillExitSide` elige el espacio opuesto. La pierna sigue ejecutando la filigrana pedida, pero pelota, impulso del jugador, inclinación del torso y guía posterior comparten la salida libre. Sin presión o con un rival quieto conserva exactamente el lado elegido por el usuario.

### Reacción de tobillos

Superar a un defensor que ya desplazó el peso dispara `ankle`, no el tropiezo genérico de un choque. Durante 0.62 s:

1. El pie comprometido queda plantado fuera del centro.
2. La pierna de recuperación cruza tarde y levanta la punta.
3. Torso y brazos compensan hacia lados opuestos.
4. La velocidad se amortigua sin convertir el engaño en una caída automática.

El host decide la reacción. `skillExitSide`, presión, objetivo de caño, `ankle`, apertura de piernas y reacción facial viajan en snapshots; `skillBeat` aplica el estado inmediatamente al jugador local afectado.

### Ventana de caño

El antiguo detector aceptaba cualquier cruce bajo 0.55 m. Ahora un caño natural exige trayectoria alineada con el eje corporal, altura menor a 0.36 m y separación real de piernas. Bicicleta, elástico y taco pueden preparar un intento asistido solo cuando:

- El rival está entre 0.62 y 1.62 m por delante.
- La pelota está apuntada a su centro con menos de 0.3 rad de error.
- El defensor encara al atacante y tiene apertura superior a 0.47.
- No está caído, cerrando la ventana ni dentro del cooldown.

En el contacto se revalida distancia, altura y apertura. Solo entonces la pelota cruza sin que el control automático del propio objetivo convierta el hueco entre las piernas en un imán; la detección del cruce de plano sigue siendo la que confirma el punto. Piernas cerradas, distancia excesiva o ventana perdida degradan a la filigrana normal.

Mediciones: una pisada cuyo lado original era `+1` leyó al rival moviéndose a `2.4 m/s`, eligió `-1` y disparó `ankle` a `91 ms`; sin rival conservó `+1` y no hubo reacción. Con jockey abierto (`gap = 0.58`), la bicicleta confirmó el caño a `391 ms`, sumó una vez y abrió `ankle` durante `0.62 s`. Con piernas cerradas (`gap = 0.20`) o el rival a `2.2 m`, no hubo objetivo, punto ni reacción.

## 27. Flow Street y cámara de impacto

El contador visual ya no confunde una orden con una jugada lograda. `comboCount` continúa resolviendo internamente los enlaces y cancelaciones de clips, pero el HUD usa un estado separado y autoritativo: `flow`, `flowChain` y `flowWindow`. Una filigrana solo aporta cuando alcanza su contacto o salida efectiva, la pelota sigue perteneciendo al ejecutor y permanece dentro de alcance; pulsar o perderla antes de ese frame no suma.

Cada familia tiene un peso acorde a su dificultad:

- Arrastre `0.060`, pisada `0.065`, bicicleta `0.075`.
- Taco-taco `0.085`, elástico `0.095`, ruleta `0.105`.
- Ejecutarla directamente como primer toque añade `0.025`.
- Recibir una pared añade `0.10`, quebrar el apoyo de un defensor `0.12`, marcar `0.18` y confirmar un caño físico `0.22`.

La ventana entre logros es de `2.25 s`. Técnicas distintas reciben un multiplicador creciente de 5.5% por eslabón, limitado a 35%; repetir inmediatamente la misma conserva la cadena pero reduce el siguiente aporte al 55% y luego al 32%. Al vencer la ventana se borra el multiplicador, mientras la barra persistente decae a `0.04/s`. Así se premia construir una secuencia sin convertir el spam de una sola animación en la estrategia óptima.

El HUD muestra la barra `FLOW` con estados `RITMO`, `ENCENDIDO` y `CALLE`; `xN STREET` aparece únicamente después de logros confirmados. Cada beat crea además un acento dibujado en el suelo, con color distinto para técnica, primer toque/pared y caño/gol.

### Cámara reactiva sin cortar el control

`streetCam` conserva el yaw de juego y modifica solo encuadre, focal y punto de mirada durante `0.32–0.60 s`:

1. Acerca la cámara hasta 0.9 m en arena o 0.65 m en cancha.
2. Baja levemente su altura y mezcla hasta 30% del foco hacia el contacto.
3. Mantiene un zoom acotado y un shake proporcional al evento.
4. Atenúa eventos lejanos para no arrancar al jugador de su contexto.
5. Vuelve al encuadre normal mediante la misma interpolación exponencial de seguimiento.

No aplica hit-stop nuevo ni ralentización a la simulación online. El host sigue decidiendo pelota, rival vencido, pared y caño; `fl`, `fc`, `fw` y `fp` viajan en `packAnim`, y el evento `style` replica únicamente presentación y háptica.

Pruebas: las seis filigranas aportaron exactamente una vez (`0.075`, `0.105`, `0.095`, `0.085`, `0.065`, `0.060`) y cero antes de su contacto. Pisada + bicicleta produjo `0.065 → 0.14413`; repetir bicicleta llevó a `0.18991`, con ganancia reducida de `0.04578`. La cadena venció a `2.267 s` medidos y luego decayó de `0.06333` a `0.04833` en `0.375 s`, equivalente a `0.04/s`. Una pisada contra presión real sumó técnica + tobillos hasta `0.19160`, abrió `ankle` y replicó la misma cifra en el paquete de red. El pulso de cámara duró 54 pasos, pasó de `8.693` a `8.437 m`, llegó a zoom `0.0408` y regresó a `8.693 m` con zoom cero. La misma pisada con flow `0` y `1` produjo posiciones y velocidades idénticas de jugador y pelota a seis decimales.

## 28. Arcoíris y malabares contextuales

El gesto de taco ahora elige una variante según el estado real de pelota y jugador sin sumar otro botón:

- **Taco-taco**: RS adelante–atrás o tecla 4 durante la carrera conserva la salida rasante existente.
- **Arcoíris**: LT/L2 + el mismo gesto, o X + 4, con pelota baja, a menos de 1.2 m y velocidad del jugador menor a `2.7 m/s`.
- **Malabar**: el mismo gesto cuando la pelota está entre `0.26` y `1.68 m` y dentro de 1.35 m.

Una pelota entrante rápida mantiene prioridad sobre estas reglas y conserva la filigrana de primer toque; la variante aérea solo se resuelve cuando la pelota ya está dentro del volumen de control. Sin balón cercano la orden no crea clip, impulso ni flow.

### Clip de arcoíris

El arcoíris dura `0.70 s` y se divide en tres apoyos:

1. A `u = 0.12`, ambos pies pinzan la pelota y la guían `0.26 m` detrás de la raíz.
2. A `u = 0.44`, el pie de cuchara cruza desde atrás, la pelota sale a `1.15 m/s` y `vy = 4.7`, y el cuerpo pasa de inclinarse hacia atrás a perseguirla.
3. A `u = 0.72`, el segundo apoyo completa la salida sin volver a atraer la pelota en el aire.

El contacto efectivo aporta `0.14` de flow. La pelota no usa el resorte de conducción después del scoop; desde ese frame vuelve a gravedad, drag, muros y colisiones normales.

### Ritmo de malabar

Cada malabar dura `0.34 s`, acepta el siguiente input desde 30% del clip y alterna automáticamente `skillDir` entre pie derecho e izquierdo. El pie activo sube 0.50 m, el de apoyo queda plantado y los brazos compensan hacia el lado opuesto.

El contacto no aplica una velocidad vertical fija. Calcula la velocidad necesaria para que, un beat después, la pelota vuelva cerca de `y = 1.08`:

`vy = clamp((1.08 - y + 0.5 × GRAV × 0.34²) / 0.34, 1.15, 3.85)`

Horizontalmente apunta al siguiente bolsillo de toque, `0.56 m` por delante y `0.32 m` hacia el pie activo. Esto corrige la deriva sin pegar la pelota al jugador y mantiene la pelota visible alternando a ambos lados del torso. El aporte base es `0.045`; repetir el malabar conserva la racha pero usa la penalización normal de repetición del sistema de flow.

El HUD muestra `LT + RS ↑↓ / X + 4 · ARCOÍRIS` en el suelo y `RS ↑↓ / 4 · MALABAR` en el aire. No hay estado de red nuevo: `rainbow` y `juggle` viajan como tipos de skill existentes, junto con duración, tiempo, lado, flow y cadena; el host sigue siendo el único que impulsa la pelota.

Mediciones: sin modificador, la tecla 4 conservó `heel` y aportó `0.085`; a 3.5 m de la pelota no inició acción ni flow. Con X + 4, `rainbow` mantuvo flow cero durante la pinza y sumó `0.14` en el scoop con `vy = 4.7`. Al pedir el siguiente toque en el aire, pasó a `juggle`; los contactos siguientes quedaron separados por `41` pasos (`0.342 s`) y alternaron lados `+1, -1, +1`. La altura se estabilizó alrededor de `1.06 m`; muestras posteriores quedaron en `1.1264`, `1.2196` y `1.2274 m`, con distancia horizontal controlada cerca de `0.56 m`. Flow avanzó `0.14 → 0.18748 → 0.21495 → 0.23172`, y el snapshot expuso `sk = juggle`, `sdu = 0.34`, `sd = 1`, más la misma cadena autoritativa.

## 29. Tijera, chilena y aterrizaje

El remate aéreo ya no usa una única pose de volea. Sin modificadores de tiro, `setKickTech()` compara altura y posición local de la pelota:

- Debajo de `0.72 m` conserva drive/interior/exterior.
- Entre `0.72` y `1.60 m`, una pelota a menos de 0.75 m por delante o suficientemente lateral habilita remate acrobático.
- Si está centrada, a menos de 0.58 m por delante y con menos de 0.22 m de desplazamiento lateral, elige `bicycle`.
- El resto del volumen acrobático elige `scissor` y conserva el lado real de la pelota.
- Una orden explícita de potente, vaselina o comba mantiene prioridad; no se reemplaza por una acrobacia automática.

La ventana de alcance permite hasta 1.60 m de altura y 1.60 m horizontalmente. En el contacto, chilena y tijera reutilizan la asistencia de arco, stamina, spin, audio y autoridad de la volea, pero aplican su propio arco de pierna y salida: chilena suma 18% de potencia con loft `0.10–0.19`; tijera suma 12% con loft `0.08–0.16`.

### Pose y recuperación

Antes del contacto, el pie activo interpola desde el backswing hasta la posición tridimensional real de la pelota. La pierna opuesta se pliega en dirección contraria, la pelvis baja, el torso retrocede hasta 0.62 y los brazos abren el plano de caída. En tijera se añade inclinación y torsión hacia el lado de impacto; en chilena predomina el arco hacia atrás.

Después del golpe, `acroRecoverT = 0.48` conserva una transición de aterrizaje:

1. El pie exterior absorbe el apoyo.
2. La pierna opuesta pasa de plegada a neutra.
3. Torso, brazos y twist vuelven exponencialmente a locomoción.
4. La velocidad queda limitada a `2.4 m/s`; filigranas y nuevos tiros esperan o se almacenan en el buffer hasta terminar la recepción.

Chilena aporta `0.13` de flow y tijera `0.10`, antes del multiplicador de cadena. `acroShot` replica mensaje, háptica, acento celeste y pulso de cámara. `kte`, `ksd` y `art` viajan en `packAnim`, por lo que los demás jugadores ven técnica, lado y aterrizaje correctos en vez de una patada genérica.

Mediciones con toque mínimo de disparo: arcoíris central a `y = 0.746`, `forward = 0.480` y `side = 0` seleccionó `bicycle`; flow pasó de `0.14` a `0.27715`, la salida midió `13.736 m/s` y el paquete replicó `kte = bicycle`, `ksd = 1`. Tras arcoíris + malabar, una pelota a `y = 1.176`, `forward = 0.729` y `side = 0.118` seleccionó `scissor`; flow avanzó de `0.18748` a `0.29848` y la salida fue `13.031 m/s`. En el contacto de chilena quedaban `0.118 s` de patada y `0.430 s` de recuperación; a mitad del aterrizaje `art = 0.205` y luego llegó a cero. El mismo toque con pelota baja mantuvo `drive`, produjo `10.402 m/s` y no añadió flow ni cadena.

## 30. Primer control direccional bajo presión

La recepción normal dejó de ser un multiplicador fijo aplicado a cualquier pase fuerte. `planReception()` resuelve una intención de salida antes del contacto a partir de cinco señales:

1. Dirección y magnitud del stick izquierdo.
2. Rumbo, velocidad y estado de sprint del receptor.
3. Velocidad relativa y altura de la pelota.
4. LT/L2 o X como orden de control cercano.
5. Posición, orientación, cierre y acción del rival más comprometido dentro de `2.45 m`.

Con stick marcado se conserva la intención del jugador. La ayuda defensiva solo corrige levemente una salida apuntada directamente al rival; sin stick, mezcla el rumbo corporal con el lado opuesto al defensor. Un pase fuerte reduce el giro admisible de `2.55` hasta `1.38 rad`, evitando controles instantáneos de 180 grados. El control cercano amplía ese límite hasta `2.35–2.90 rad` porque usa la suela y acepta una salida más lenta.

### Superficie y peso

El mismo plan elige un clip y un contacto distintos:

- `inside`: recepción baja alineada, con el interior y un apoyo estable.
- `outside`: salida baja de más de `0.62 rad`, pie abierto, torso cruzado y brazo contrario de equilibrio.
- `sole`: giro cerrado con control cercano; el pie cae encima de la pelota y la deja a velocidad corta.
- `thigh`: pelota media, rodilla alta y amortiguación reducida.
- `chest`: pelota alta, torso que absorbe hacia atrás y brazos simétricos desplazados hacia la salida.

La velocidad resultante combina arrastre del jugador, empuje hacia el stick y un residuo de la trayectoria entrante dependiente de la calidad. Fuerza, giro y presión reducen esa calidad de forma determinista. El residuo puede hacer menos limpio un control exigente, pero una proyección mínima de `0.06–0.18 m/s` sobre la salida impide que el pase atraviese el cuerpo del receptor. La pelota pierde la mayor parte del spin y queda protegida por la misma gracia temporal que evita dobles contactos.

`trapAng`, `trapTurn`, `trapPush`, `trapPressure`, `trapPressureId` y `trapQuality` alimentan inclinación lateral, torsión de hombros, elección de apoyo y orientación del pie. La cabeza corporal no salta al ángulo final: `heading` solo toma 24% del giro con control cercano o 38% en una salida normal, y `bodyHeading` continúa alcanzándolo con la inercia habitual.

### Autoridad y mediciones

El host sigue siendo el único que modifica la pelota. El evento `receive` adelanta la pose y la háptica, mientras `ta`, `ttr`, `tps`, `tpp`, `tpi` y `tq` viajan en `packAnim`. Los paquetes visuales atrasados del cliente ya no pueden borrar una recepción que el host acaba de decidir; el jugador local recupera el trap autoritativo desde su snapshot si perdió el evento.

Con un pase frontal relativo de `10 m/s`, el stick al frente eligió `inside`, empuje `1.34` y giro cero. El stick lateral eligió `outside`, giró `1.571 rad` y bajó la calidad de `0.920` a `0.834`. Pedir 180 grados ante un pase de `13 m/s` quedó limitado a `1.380 rad`; con control cercano eligió `sole`, permitió `2.350 rad` y redujo el empuje a `0.502`.

Sin input ni rival, la pelota quedó muerta a `0.060 m/s` hacia delante. Con un defensor en jockey a `1.044 m` por la derecha, la lectura produjo presión `0.583`, eligió una salida exterior a `-0.847 rad`, empuje `0.780` y velocidad final `0.666 m/s` hacia el lado libre. La recepción alta con stick diagonal conservó `chest`, ángulo `0.785 rad`, empuje `0.667` y calidad `0.890`.

## 31. Apoyo de recepción y primer paso

La recepción ya no reproduce una pose sobre una raíz que acelera libremente. `receptionRootPlan()` divide el clip en apoyo y liberación, conservando una decisión tomada en el contacto:

- Hasta 18% mantiene completamente la dirección de salida.
- Entre 18% y 90% libera rumbo, velocidad y stick con una curva suave.
- Al final devuelve todo el control en vez de conmutarlo en un frame.

`trapEntrySpeed` conserva la inercia con la que llegó el jugador y `trapRootMag` registra cuánto movimiento pedía la jugada. El límite durante el apoyo depende de giro, superficie, altura y calidad: una recepción alineada mantiene hasta 96% de la carrera; un exterior exigente puede bajar a 50%; una suela desde parado queda limitada inicialmente a `0.35 m/s`. La aceleración crece de `7` a `17 m/s²` durante la liberación. Cambiar de stick en medio del contacto mezcla el nuevo rumbo progresivamente, mientras soltarlo desvanece el paso comprometido hasta cero.

Mientras el pie toca la pelota:

1. No se dispara otro clip de start, cut o pivot debajo de la recepción.
2. `runPhase` queda congelada y no emite pasos fantasma.
3. `heading` persigue `trapAng` a una tasa de `7–12`, manteniendo la inercia más lenta de `bodyHeading`.
4. La pierna de control se retrae y la opuesta prepara el primer apoyo.

Al terminar se abre `trapExitT`: `0.22 s` para interior/exterior, `0.24 s` para suela y `0.26 s` para muslo/pecho. La pierna de contacto aterriza atrás, la contraria avanza hasta `0.47 m`, brazos y torso contrarrotan, y la carrera normal retoma desde fase `0.75` si controló la derecha o `0.25` si controló la izquierda. Así el primer frame de carrera coincide con los pies que dejó el control.

La prueba de raíz mantuvo una recepción alineada a `3.799 m/s` sobre una entrada de `4 m/s` y la liberó hasta `6 m/s`; un exterior de `1.57 rad` redujo el apoyo a `2.094 m/s` y llegó a `3.723 m/s` a mitad del clip. La suela cerrada arrancó en `0.35 m/s`. Al soltar el stick, el compromiso de salida bajó de `1.000` a `0.583` y luego a cero. El trap de exterior terminó exactamente tras 32 pasos de 120 Hz, abrió `trapExitT = 0.22` con `runPhase = 0.75` y cerró el primer paso sin cambiar esa fase.

`tes`, `trm`, `tex` y `ted` se suman al paquete de animación. El host deriva el primer paso desde su trap autoritativo; el snapshot solo recupera la fase local si el evento se perdió y no modifica la pelota.

## 32. Referencia de cámara durante el control

Un exterior o una suela pueden rotar el torso mucho antes de que exista una nueva carrera. La cámara anterior usaba `heading` cuando la velocidad era menor a `0.8 m/s`, por lo que interpretaba esa preparación corporal como movimiento y orbitaba durante el contacto.

Cada recepción local guarda ahora `cameraHoldYaw` y abre una ventana que cubre trap, primer paso y `0.12 s` adicionales. Mientras dura:

- `yawTarget` queda en el ángulo exacto que tenía la cámara al contacto.
- El stick conserva la misma referencia espacial durante todo el apoyo.
- La posición y el foco continúan siguiendo jugador y pelota; solo se bloquea la órbita.
- Una filigrana posterior cancela el estado y usa su propia estabilización.

Al vencer el tiempo, `cameraReleasePending` mantiene el yaw si el jugador quedó quieto. La cámara solo toma la nueva orientación cuando la velocidad supera `0.8 m/s` o aparece intención de stick mayor a `0.28`; desde ahí vuelve a su interpolación normal. Este estado es puramente local y no necesita red.

Prueba lateral: el cuerpo giró de `0` a `1.489 rad`, pero cámara y objetivo permanecieron exactamente en `0.000` a `100`, `340`, `600` y `900 ms` cuando no hubo movimiento posterior. Al introducir stick derecho a `700 ms`, la velocidad llegó a `3.8 m/s`, `cameraReleasePending` pasó a falso y la cámara avanzó suavemente a `0.442 rad` a `860 ms` y `0.845 rad` a `1120 ms`, sin salto de referencia ni errores de consola.

## 33. Ancla real de contacto

Los traps anteriores elegían bien la superficie, pero el miembro activo comenzaba siempre en un offset fijo: interior a `f = 0.50`, exterior a `f = 0.46` y suela a `f = 0.44`, aunque la pelota podía entrar por cualquier punto dentro del radio físico.

En el frame autoritativo se guardan ahora `trapContactX/Y/Z`, antes de que la nueva velocidad separe la pelota. `trapContactLocal()` transforma ese punto mundial cada frame contra la raíz y orientación renderizada del jugador; por eso el pie sigue buscando el lugar del impacto incluso si cuerpo y cámara ya comenzaron la salida.

`trapFootTargets()` resuelve la superficie alrededor de esa ancla:

- Interior: el centro del zapato queda `0.06 m` por fuera del balón para que su cara medial coincida con él.
- Exterior: aplica el offset opuesto y presenta la cara externa.
- Suela: centra el pie y coloca la base `0.11 m` sobre el centro del balón.
- Muslo: alinea lateral y profundidad, dejando el pie `0.16 m` debajo del punto recibido para levantar la cadena de la pierna.

Durante el primer 8% el ancla es completa. De 8% a 60% se libera con `smoothstep` hacia el follow-through propio de cada superficie; después continúa el clip procedural y enlaza con `trapExitT`. Pecho y muslo desplazan también torso y brazos hacia el lado real de llegada mientras la ancla sigue activa.

Mediciones con el jugador rotado `0.7 rad` y contactos no centrados:

- Interior en `(s = 0.34, f = 0.27)` produjo error `1.76e-16 m`.
- Exterior en `(-0.31, 0.36)` produjo error `1.11e-16 m`.
- Suela en `(0.22, 0.18, y = 0.18)` produjo error `2.86e-16 m`.
- Muslo en `(-0.24, 0.30, y = 0.78)` produjo error `3.48e-16 m`.

Al 20% del clip, ya con 13.5% de liberación, los errores seguían entre `0.0097` y `0.0373 m`. La revisión visual confirmó coincidencia inicial, elevación del miembro y separación posterior de la pelota sin errores de consola.

`tcx`, `tcy` y `tcz` viajan tanto en `receive` como en `packAnim`. Son exclusivamente datos de pose: la pelota conserva la autoridad del host, y un cliente atrasado no puede recalcular el contacto ni alterar su salida.

## 34. Beats físicos de filigrana

Las filigranas discretas ya no confían únicamente en que la pose temporal pase cerca de la pelota. Cada llamada autoritativa a `touchSkillBall()` registra primero:

- Tipo y etapa de la técnica.
- Pierna activa.
- Posición mundial exacta de la pelota.
- Ventana visual de `0.16 s`, ampliada a `0.18 s` para malabar.

`skillContactFootTarget()` convierte el punto con la misma base renderizada que usa el clip. Elastico, bicicleta, taco y contactos rasantes llevan el zapato al plano bajo; pisada y arrastre presentan la suela `0.09 m` sobre el centro; malabar y el scoop aéreo colocan el empeine `0.11 m` debajo. El peso de anclaje cae con `smoothstep` durante 82% de la ventana, devolviendo el pie al timeline existente sin conmutación.

El taco ahora respeta también `skillDir`: antes siempre animaba la pierna derecha aunque el gesto encadenado hubiese elegido la izquierda.

Se instrumentaron los contactos reales a 120 Hz:

- Elástico: etapas 1 y 2 en pasos 10 y 30.
- Bicicleta: etapa 1 en paso 31.
- Taco: paso 19.
- Arcoíris: pinza y scoop en pasos 12 y 38.
- Malabar: paso 13, con ventana restante `0.1717 s`.
- Pisada y arrastre: paso 11.

Todas las superficies midieron error `0` salvo pisada y arrastre, cuyo residuo numérico fue `2.78e-17 m`. La revisión jugable del elástico mostró coincidencia en ambos beats y cero errores de consola.

`skillContact` adelanta la pose en el cliente; `sct`, `scd`, `scl`, `scty`, `scx`, `scy` y `scz` la recuperan desde snapshots. El host continúa siendo el único que llama el contacto físico, mueve la pelota, confirma un caño y otorga flow.

## 35. Doble suela de ruleta

La ruleta no tiene beats discretos: el host arrastra la pelota sobre una órbita de `0.46 m` durante todo el giro. Por eso no usa `skillContact`; `rouletteFootGuide()` lee directamente la pelota autoritativa o interpolada y construye dos ventanas superpuestas:

1. Pie del lado del gesto entre `u = 0.025–0.50`, con contacto máximo en `0.2625`.
2. Pie contrario entre `u = 0.37–0.86`, con contacto máximo en `0.615`.

Cada pie presenta la suela `0.09 m` sobre el balón. Las ventanas usan seno elevado a `0.45`, por lo que entran rápido, permanecen cerca y se solapan durante el relevo. En el contacto máximo el error de la suela activa es exactamente cero.

Durante la transferencia:

- En `u = 0.43`, los pesos fueron `0.696` y `0.643`; ambos pies quedaron a `0.157` y `0.239 m` del centro de suela.
- En `u = 0.44`, los pesos cruzaron suavemente a `0.652` y `0.687`, con distancias `0.185` y `0.207 m`.
- En `u = 0.615`, el segundo pie alcanzó error cero.

Esto elimina el cambio instantáneo de pierna: durante el solapamiento la pelota queda entre ambas suelas y luego sale con la segunda. La revisión visual confirmó los dos apoyos durante el giro completo y cero errores de consola.

No se añadió payload online. Tipo, tiempo, sentido de ruleta, raíz interpolada y pelota existente bastan para reconstruir la misma guía; la lógica no escribe velocidad, spin, poses de rivales ni flow.

## 36. Defensa con contacto continuo

El robo de pie anterior sólo medía la pelota al pulsar. La animación avanzaba durante `0.18 s`, pero una pelota alcanzada por la zancada unos frames después no producía contacto. Ahora `pokeT` es una ventana física completa: el host vuelve a comprobar distancia y altura en cada paso de 120 Hz hasta acertar o terminar el gesto.

`pokeHit` garantiza un único impacto por acción. Al contactar se registra primero el punto mundial de la pelota, luego se aplica la salida de `6.2 m/s`, la elevación y la gracia física. La barrida usa la misma disciplina mediante `tackleHit`; aunque la pelota rebote cerca antes de que termine el deslizamiento, esa acción no puede golpearla dos veces.

La pierna ya no está fijada a la derecha:

- `pokeLeg` toma el lado local de la pelota al iniciar la zancada.
- `tackleLeg` hace lo mismo al iniciar la barrida.
- La pose base intercambia pierna activa y apoyo según ese lado.
- `defContactX/Y/Z` conserva el punto confirmado por el host.
- `defensiveContactFootTarget()` transforma esa ancla contra la raíz renderizada y coloca la superficie frontal del botín exactamente sobre el balón.

El bloqueo de contacto dura `0.18 s` para el poke y `0.22 s` para la barrida. Su peso cae con `smoothstep` durante 86% de la ventana para enlazar con la retracción o la recuperación en el suelo sin un salto de pierna.

Teclado y mouse quedaron alineados con el mando: en un contexto ofensivo `Espacio` o clic izquierdo siguen cargando el tiro; cuando un rival controla la pelota, esa misma entrada inicia el robo de pie. `V`, clic derecho o el botón de barrida conservan la entrada comprometida.

La prueba determinista colocó la pelota fuera del radio inicial y la zancada la alcanzó en el paso 6, a `50 ms`, con `0.13 s` todavía activos. Un segundo intento dentro de la misma acción devolvió falso y no reinició el temporizador. Pelota a la derecha/izquierda eligió pierna `+1/-1`. La superficie frontal de la barrida midió error geométrico `0`, y la pasada real con `Espacio` y `V` mostró ambos contactos sin errores de consola.

`pol`, `poh`, `tkl`, `tkh`, `dct`, `dcd`, `dcl`, `dck`, `dcx`, `dcy` y `dcz` viajan en `packAnim`; `defContact` adelanta la pose. El cliente puede predecir el gesto, pero no confirma impacto, no cambia la pelota y no puede borrar la ventana que el host ya está simulando.

## 37. Beat mundial de pase y remate

Pase y tiro ya compartían una preparación de `0.26 s`: el apoyo sonaba a `0.055 s` y `executeKick()` cambiaba la pelota en `CONTACT_T = 0.091 s`. El problema estaba después del golpe. `kickContact` guardaba un offset relativo al `heading` físico; la pose se dibujaba contra `bodyHeading`, que puede ir retrasado, y ese offset no se replicaba. Para un rival online el pie podía seguir el valor inicial `{s:0.35, f:0.55}` en vez del punto real.

Cada golpe autoritativo registra ahora `kickContactX/Y/Z` antes de que la pelota avance. `captureKickContact()` conserva también:

- Tipo de acción: tiro, pase, filtrado, alto, pared o muro.
- Pierna y superficie ya elegidas.
- Altura específica del seguimiento.
- Validez limitada al clip actual.

Durante el backswing la pierna sigue leyendo la pelota viva. Exactamente al cruzar `CONTACT_T / KICK_DUR = 0.35`, cambia al ancla mundial confirmada. `kickContactLocal()` vuelve a proyectarla cada frame con la raíz y orientación renderizadas; por eso un giro fuerte del cuerpo, la inercia del jugador o la interpolación remota no desplazan el punto de impacto. El pie de apoyo se deriva de la misma ancla, a `0.34 m` del balón y `0.22 m` por detrás.

El cliente local crea una predicción exclusivamente visual al llegar a su beat. El evento `kickContact` la corrige de inmediato y los snapshots recuperan `kcv`, `kck`, `kcf`, `kcx`, `kcy` y `kcz` si el evento se pierde. Sólo el host ejecuta `executeKick()`, altera velocidad, spin, gracia o jugadas de pared.

Medido a 120 Hz:

- Pase raso: apoyo paso 7 (`58.3 ms`), contacto paso 11 (`91.7 ms`), `9.457 m/s`, elevación `0.25 m/s`.
- Pase filtrado: mismos beats, `13.792 m/s`, elevación `0.483 m/s`.
- Pase alto: mismos beats, técnica `chip`, `12.203 m/s`, elevación `4.874 m/s`.

Después de desplazar la raíz `0.10 m` y rotar el cuerpo `0.52 rad`, los tres contactos reconstruyeron el mismo punto mundial con error `1.11e-16 m`. La revisión visual del pase interior mostró apoyo, cara interna sobre el balón y separación física en el mismo frame, sin errores de consola.

## 38. Protección orientada y pivote de hombro

La protección anterior aplicaba una bonificación fija de fuerza y atraía la pelota `0.50 m` en dirección opuesta al rival. Era funcional, pero el jugador podía recibir toda la ventaja aunque el rival ya hubiese rodeado su cuerpo; además, brazos y pies no explicaban el duelo y `shieldT` no viajaba por red.

La protección ahora se resuelve desde un marco rival–portador:

- `shieldGeometry()` calcula dirección segura, tangente de pivote y orientación hacia el marcador.
- La pelota se mantiene a `0.52–0.58 m`, combinando 96% de dirección lejana con una órbita lateral elegida por el stick.
- `shieldSide` conserva el pie lejano y sólo cambia cuando la intención tangencial supera `0.28`.
- `shieldTurn` suaviza el pivote; gobierna radio, separación de pies, elevación del paso y torsión de hombros.
- La velocidad relativa de la pelota queda limitada a `3.2 m/s`, evitando que el resorte protector la dispare.

`shieldMovementPlan()` también cambia la raíz. Desplazarse lateralmente alrededor del rival conserva toda la intención; empujar directamente contra él queda limitado a 16%, con velocidad máxima de `2.55 m/s`. Soltar protección libera este marco progresivamente porque `shieldT` dura `0.22 s` y `shieldTurn` vuelve a cero con decaimiento exponencial.

La ventaja corporal dejó de ser binaria. `shieldProtection()` multiplica:

1. Qué tan lejos del rival está realmente la pelota.
2. Qué tan bien el torso enfrenta al contacto.
3. Si el portador sigue de pie y dentro del radio jugable.

Con el cuerpo correctamente interpuesto, la medición dio protección `1.0`; al colocar el balón entre ambos jugadores cayó a `0`. La colisión usa ese valor para repartir desplazamiento e impulso. Un rival que llega por el lado expuesto puede ganar la pelota, mientras un hombrazo frontal contra una protección correcta mueve al atacante y no cancela la pose del portador.

El contacto continuo abre un beat de `0.20 s`. `shieldContactSide` identifica el hombro atacado y `shieldContactPower` regula inclinación, extensión del brazo y separación del apoyo. El brazo del lado de contacto contiene al rival, el opuesto equilibra; el pie cercano a la pelota queda retrasado y el contrario se planta delante. El cooldown de `0.18 s` evita repetir eventos en cada frame de solapamiento.

Prueba a 120 Hz:

- Órbita derecha: radio `0.536 m`, alineación lejana `0.963`, protección `1.0`.
- Cambio a izquierda: `shieldSide = -1`, alineación lejana `0.999`, protección `1.0`.
- Movimiento contra el rival: magnitud `0.16`; pivote tangencial: magnitud `1.0`.
- Hombro a `4 m/s`: portador sin tropiezo, rival en `stumble`, potencia de contacto `0.76`.
- Dos comprobaciones consecutivas produjeron un solo evento `shieldContact`.

`zdt`, `zds`, `zdv`, `zdr`, `zct`, `zcd`, `zcs` y `zcp` replican protección, órbita y beat corporal. El evento adelanta la pose y abre temporalmente `shieldT` en el receptor; el host conserva la autoridad sobre colisión, pérdida de posesión y pelota. La revisión visual confirmó cuerpo interpuesto, brazo sobre el rival y balón en el pie lejano sin errores de consola.

## 39. Secuencia completa del arquero

El arquero anterior tenía reacción y alcance correctos, pero toda la animación dependía de `diveExt`: subía linealmente a 1 en 143 ms, permanecía extendido y al terminar `diveT = 0.55 s` volvía a estar de pie en un frame. La colisión tampoco indicaba qué mano había desviado el tiro.

La máquina de estados ahora es:

`ready → set → dive → land → recover → ready`

- `set` fija la predicción del tiro, baja el centro de gravedad y abre manos y pies.
- `dive` usa una curva suave de despegue, traslada parcialmente la raíz y extiende brazos hacia la altura prevista.
- `land` conserva dirección y extensión inicial, baja manos y piernas hacia el césped y desliza la raíz.
- `recover` planta una mano, recoge la pierna contraria y vuelve gradualmente a la postura base.

El tiempo de lectura ya no es fijo. Parte de `0.22 s`, descuenta `0.0035 s` por cada `m/s` de velocidad total y queda limitado a `0.12–0.19 s`. La duración del vuelo usa el tiempo restante hasta el arco más `0.12 s`, limitada a `0.36–0.56 s`. Así un tiro lejano permite un vuelo amplio y uno cercano exige una reacción más corta sin convertir al arquero en instantáneo.

La colisión devuelve ahora impulso y punto mundial real. `recordKeeperContact()` conserva `keeperContactX/Y/Z` y elige mano derecha, izquierda o ambas según la estirada. Durante `0.18 s`, la mano activa se ancla a ese punto y se libera con `smoothstep`; la secundaria acompaña a `0.18 m` y `0.10 m` por detrás. El rechazo, spin, sonido, estadística y autoridad de la pelota no cambiaron.

Pruebas a 120 Hz:

- Tiro lateral desde `10 m`: `set` en paso 1, despegue en 20, contacto con mano derecha en 63.
- La extensión llegó a `1.0`, aterrizó en paso 82, comenzó recuperación en 121 y volvió a `ready` en 155.
- Tiro central desde `8 m`: contacto con ambas manos en paso 48, aterrizaje en 68 y postura lista en 141.
- Los dos tiros fueron desviados y el error del ancla manual fue `0`.

La revisión visual confirmó tres siluetas distintas: postura cargada antes del tiro, vuelo lateral completamente extendido y aterrizaje direccional después de la atajada. No hubo errores de consola. El arquero sigue siendo una entidad autoritativa del modo solo/libre, por lo que esta mejora no agrega ni modifica payload de jugadores online.

## 40. Amague de tiro con salida y freno

El tiro ya podía cargarse y ejecutarse con asistencia, pero no existía la cancelación que conecta el sistema de remate con el regate. `J` mientras se mantiene `Espacio` o clic izquierdo, y `A` mientras se mantiene `B` en mando, convierten ahora la preparación en un amague. La misma entrada puede cancelar un remate ya programado mientras `pendingKick.t < CONTACT_T * 0.82`; después de esa ventana el golpe sigue siendo autoritativo y no puede borrarse desde un paquete tardío.

La acción conserva la pierna elegida por el remate si ya había `pendingKick`. Durante una carga todavía no programada calcula de nuevo el lado real de la pelota, evitando que el valor inicial de `kickLeg` fuerce siempre la derecha. La pose de `0.34 s` tiene dos mitades:

1. Preparación, apoyo ancho y swing que vende el remate.
2. Aborto en el beat `u = 0.52`, contacto corto y transferencia del peso hacia la salida.

El stick define dos perfiles:

- Con dirección, `shotFakeAng` sigue el vector de movimiento, activa una salida de hasta `3.6 m/s`, conserva un burst corto y empuja la pelota a `2.35–3.5 m/s`.
- Sin dirección, `shotFakeStop` mantiene el heading, recorta inmediatamente 82% del momentum, limita la raíz a `0.85 m/s` y lleva la pelota lateralmente a sólo `0.6–0.92 m/s`. El botín presenta la suela `0.09 m` sobre el centro del balón para que el gesto lea como amague y freno, no como un pase débil.

Torso, brazos y piernas tienen tasas de mezcla propias. La pierna activa viene del backswing, coincide con el punto mundial confirmado y sale lateralmente; el apoyo se planta antes de liberar la cadera. En la variante de freno la extensión de brazos y la torsión se reducen, el centro de gravedad vuelve hacia atrás y ambos pies terminan debajo de la raíz. El bob de carrera se apaga durante todo el clip.

`shotFakeContactX/Y/Z` se captura antes de cambiar la pelota. Durante `0.16 s`, `shotFakeContactFootTarget()` reproyecta el punto contra la raíz renderizada: contacto frontal para la salida direccional y suela elevada para el freno. `shotFakeStage` garantiza un único toque aunque la pelota siga dentro del radio durante varios pasos.

Prueba determinista a 120 Hz:

- El contacto apareció en el paso 23 (`191.7 ms`) y el clip terminó en el 41 (`341.7 ms`).
- La variante direccional produjo un solo `shotFakeContact` y alineación de salida `1.0` con el ángulo solicitado.
- Pelota derecha/izquierda eligió pierna `+1/-1`.
- Un intento a 40% de `CONTACT_T` canceló; a 90% fue rechazado y conservó el remate.
- El freno dejó `burstT = 0.08`, redujo una entrada de `5 m/s` a `0.9 m/s` en la raíz y entregó la pelota a `0.608 m/s` en el escenario medido.
- La cara frontal mantuvo offset longitudinal de `0.015 m`; la suela mantuvo exactamente `0.09 m` sobre el punto de contacto.

El evento `shotFake` adelanta lado, ángulo, pierna y variante; `shotFakeContact` adelanta el beat físico. `xft`, `xfd`, `xfs`, `xfa`, `xfl`, `xfg`, `xfp`, `xct`, `xcd`, `xcl`, `xcx`, `xcy` y `xcz` permiten recuperar ambos estados desde snapshots. El cliente predice la pose y envía una sola acción; sólo el host toca la pelota, aplica gracia y decide si la cancelación llegó antes del contacto.

## 41. Aterrizaje después del golpeo

El clip normal de pase o remate terminaba con la pierna activa todavía en follow-through. El blending genérico la devolvía a carrera, pero no existía un apoyo que explicara cómo el cuerpo recuperaba el equilibrio. Eso hacía visible un corte precisamente después de las acciones más importantes.

Cuando `kickAnim` cruza a cero, `startKickRecovery()` captura antes de limpiar el contacto:

- Pierna, técnica, tipo de acción y lado.
- Altura final del seguimiento.
- Punto mundial confirmado del golpe.
- Duración específica: `0.17 s` para pases, `0.21 s` para remates y `0.24 s` para vaselinas.

Tijera y chilena quedan excluidas porque ya usan su secuencia de caída de `0.48 s`.

`kickArcSpec()` es ahora la fuente compartida de los arcos de empeine, interior, exterior, vaselina y volea. Por eso `kickRecoveryFeet()` puede comenzar exactamente en la última muestra del clip de golpeo:

1. La pierna activa conserva `contacto + endS/endF/endY`.
2. El apoyo conserva el punto lateral a `0.34 m` y `0.22 m` por detrás.
3. Durante el primer 78% la pierna alta describe un arco corto y aterriza delante.
4. Desde 34% el apoyo se libera, levanta hasta `0.11 m` si el jugador sigue en carrera y termina detrás, preparando la siguiente zancada.

El tren superior parte también de la última apertura de brazos del golpe y mezcla hacia la fase actual de carrera. La torsión final de `0.17 rad` se descarga gradualmente; crouch e inclinación vuelven a neutro, el bob de carrera permanece apagado durante el aterrizaje y la orientación del botín pierde progresivamente el ángulo de la superficie usada. Pase, remate o filigrana nuevos pueden cancelar la recuperación inmediatamente: no añade latencia de control ni una ventana física bloqueante.

Pruebas geométricas con ambos perfiles de pierna y las cinco técnicas:

- Error máximo entre el último frame de golpeo y el primero de recuperación: `0`.
- Error máximo al llegar a los apoyos objetivo: `1.14e-16 m`.
- Duraciones confirmadas: remate `0.21 s`, pase `0.17 s`, vaselina `0.24 s`.
- Tijera/chilena no abrieron recuperación normal.

`krt`, `krd`, `krl`, `krte`, `krk`, `krs`, `krf`, `krx`, `kry` y `krz` viajan en `packAnim`. Un cliente local conserva su recuperación predicha salvo que el host tenga un estado más nuevo; los jugadores remotos reconstruyen el aterrizaje desde el mismo contacto mundial sin escribir pelota, velocidad, resultado del tiro ni locomoción.

## 42. Cabezazo contextual

Una pelota frontal a la altura de la cabeza todavía caía en la categoría genérica de volea. El jugador levantaba una pierna hasta `1.3 m` aunque la lectura corporal correcta era atacar el balón con la frente. La selección de superficie separa ahora tres geometrías aéreas:

- Entre `1.08–1.75 m`, delante a `0.42–1.38 m` y dentro de `0.42 m` lateral: cabezazo.
- Balón alto lateral: tijera.
- Balón alto corto o atrasado: chilena.

La decisión contextual tiene prioridad sobre los modificadores de tiro. Mantener comba, vaselina o tiro potente no obliga a presentar el pie ante un balón claramente jugable con la cabeza. El alcance de programación subió a `1.75 m` sólo para el contexto aéreo; remates normales conservan sus límites anteriores.

`headerHeadPose()` usa el mismo beat `CONTACT_T / KICK_DUR = 0.35` que la física:

1. La cabeza parte de neutro y retrae el torso.
2. La frente busca el punto mundial del balón.
3. En contacto, el centro de la cabeza queda `0.12 m` detrás del centro del balón: la superficie frontal coincide exactamente.
4. Después atraviesa el punto, baja `0.08 m` y descarga el cuello hacia delante.

Ambos pies se abren en preparación. La pierna del lado del balón termina adelantada a `0.32 m`; la contraria queda detrás y enlaza con una recuperación específica de `0.19 s`. Los brazos se separan hasta `0.54 m`, equilibran el impacto y vuelven a la fase de carrera. Cabeza, brazos y pies comienzan su recuperación en la muestra exacta donde termina el remate.

La física excluye el cabezazo de la dispersión extra de volea. Conserva asistencia de arco y carga, reduce la potencia base a 76% y suma una fracción acotada del envío entrante. No acepta comba ni backspin de vaselina; genera una elevación baja de `0.025–0.135 rad` y otorga un pulso pequeño de Flow por juego aéreo limpio.

El pase usa la misma lectura. `A`, `Y`, `X` o `LB+A` ante una pelota frontal alta programan `kickTech = header`, conservan la selección asistida de compañero/muro y aplican 82% de la potencia del pase más una fracción del envío entrante. Un pase raso de cabeza mantiene `spinY = spinB = 0`; la variante pedida con pase alto usa sólo `0.12 rad`, sin convertir la frente en una vaselina. La prueba de pase produjo `8.711 m/s`, Flow `headerPass` y el mismo anclaje corporal; una pelota baja siguió usando interior y una alta fuera del corredor lateral fue rechazada.

Prueba determinista:

- Balón centrado en `(s = 0.10, f = 0.80, y = 1.30)` eligió `header`.
- El mismo balón a `s = 0.55` eligió `scissor`; corto y centrado a `f = 0.30` eligió `bicycle`.
- Carga `0.7` contra un envío entrante produjo salida de `18.232 m/s`, spin lateral y backspin en cero.
- Error entre frente y balón en el beat físico: `0`.
- Continuidad cabeza activa → recuperación: `0`.
- Continuidad pie final → recuperación: `0`.

No necesita un evento nuevo. `kickContact` ya distribuye técnica y punto mundial; `kte = header` identifica la pose y los campos `kr*` recuperan el aterrizaje. El host conserva la decisión contextual, la salida de la pelota, Flow y el resultado del remate.

## 43. Levantada directa y entrada al juego aéreo

El repertorio ya tenía arcoíris y malabar contextual, pero faltaba la acción que en un juego Street permite decidir “ahora juego por arriba” sin depender de recibir un pase alto. `R3` en mando y `Z` en teclado activan `flickup`; si la pelota ya está en el aire, la misma entrada pide directamente `juggle`.

El clip dura `0.48 s` y tiene dos contactos autoritativos:

1. En `u = 0.16`, la suela frena y lleva el balón debajo del cuerpo.
2. Entre ambos beats, un resorte corto lo estabiliza a `0.18 m` delante y `0.12 m` hacia la pierna activa.
3. En `u = 0.48`, la punta lo eleva con `4.05 m/s` verticales hacia un objetivo controlado a `0.50 m` delante.
4. Desde `u = 0.55`, otra pulsación de `R3/Z` puede dejar un malabar en cola.

Los contactos no comparten una superficie genérica. `flickSole` coloca la base del botín exactamente `0.09 m` sobre el centro del balón; `flickToe` deja la punta `0.025 m` por debajo para explicar el scoop. El primer tramo arrastra con rodilla baja y apoyo estable; el segundo extiende empeine, rodilla y brazos sin reutilizar la pose del arcoíris. La guía ordinaria de filigrana se desactiva después de elevar la pelota, por lo que ningún resorte terrestre vuelve a pegarla al suelo.

Prueba determinista a 120 Hz:

- Contacto de suela: paso 11 (`91.7 ms`).
- Contacto de punta: paso 29 (`241.7 ms`).
- Fin del clip: paso 58 (`483.3 ms`).
- Altura máxima: `1.039 m`.
- Eventos: exactamente `flickSole`, luego `flickToe`.
- Una segunda entrada al 60% dejó `{type: juggle, dir: 1}` en cola.

La acción usa el canal online ya existente para filigranas: el cliente envía `{a: skill, k: flickup}`, el host ejecuta los dos contactos y `skillContact` distribuye cada superficie. `sk`, `st`, `sdu`, `sd`, `scty` y las coordenadas `sc*` bastan para reconstruir clip, beat y ancla; no se añadió una segunda autoridad sobre la pelota.

## 44. Levantada → volea con intención bufferizada

La levantada no termina en una animación aislada. Si el jugador pide remate durante el scoop, la orden se conserva en el buffer hasta que la punta haya tocado el balón. `skillCancelReady()` protege `flickup` hasta `u = 0.54`: antes de ese punto el tiro no puede cortar el primer apoyo ni impedir el segundo contacto; después puede tomar control sin esperar al final completo del clip (`u = 1`).

El segundo contacto abre `flickVolleyT = 0.72 s`. Un remate sólo se reconoce como cadena Street si, al programarlo y nuevamente al ejecutarlo:

- La ventana sigue viva.
- El balón está por encima de `0.28 m`.
- La selección corporal real es `kickTech = volley`.

Por eso la entrada temprana se siente inmediata pero no salta beats: el buffer recuerda carga y modificadores, el scoop eleva la pelota en `u = 0.48`, la salida queda habilitada en `u = 0.54` y el golpe conserva el contacto mundial normal a `91 ms` de su propio clip. No se fuerza la técnica desde el input. Si la geometría termina siendo cabezazo, tijera, chilena, vaselina o golpe terrestre, no recibe el premio de la cadena.

Al contacto válido, `flickVolley` entrega `0.085` de Flow base, emite un solo pulso `style` para cámara/háptica y consume inmediatamente la ventana. La levantada ya había entregado `0.08`; con una cadena previa de un movimiento, la medición produjo Flow total `0.169675`. Una volea ordinaria con un indicador falsificado y ventana en cero produjo `0` eventos de combo y `0` Flow adicional.

Prueba determinista del código de juego:

- En `u = 0.53`, `skillCancelReady()` devolvió falso y no mutó filigrana ni tiro pendiente.
- En `u = 0.55`, devolvió verdadero, cerró `flickup` y programó técnica `volley`.
- `pendingKick.flickVolley` y la acción cliente `fv` fueron verdaderos.
- El contacto autoritativo emitió exactamente un `style:flickVolley`, elevó Flow a `0.169675` y dejó `flickVolleyT = 0`.
- Una volea común emitió cero eventos de la cadena.

Online, `fv` sólo expresa intención. El host vuelve a validar su propio reloj `flickVolleyT`, la altura actual y la técnica seleccionada antes de aceptar el combo; además cancela allí el estado de filigrana al aceptar el tiro, evitando que el cliente ya esté rematando mientras el host todavía reproduce el scoop. `fvt` viaja en snapshots para que propietario y rivales conserven la misma ventana visual, pero los paquetes de estado del cliente no pueden abrirla en el host.
