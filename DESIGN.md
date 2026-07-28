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

## 16. Personaje humanoide procedural

La cápsula se reemplazó por un esqueleto matemático animado por poses, dibujado en el mismo pipeline 3D (sin assets, sin esqueleto de animación importado):

- **Anatomía**: pelvis + torso trapezoidal con hombros, cabeza, 2 piernas (cadera→rodilla→pie con zapato), 2 brazos (hombro→codo→mano). Camiseta/short/piel/zapatos con colores propios.
- **Poses procedurales**, todas en el frame local del heading:
  - *Carrera*: zancada sinusoidal con levantamiento de pie, rodillas que empujan adelante, braceo en contrafase, bob vertical.
  - *Carga*: agachado (crece con la carga), pierna derecha armada atrás (wind-up proporcional a la carga), brazos abiertos de equilibrio.
  - *Pateo*: barrido de la pierna derecha de atrás hacia adelante en 0.18 s con elevación senoidal, brazos de contrapeso.
  - *Idle*: respiración sutil.
- **Lean**: el torso y la cabeza se inclinan hacia el vector velocidad (adelante y lateral).
- **Oclusión correcta**: las extremidades del lado lejano a la cámara se dibujan antes que el torso; las del lado cercano, después.
