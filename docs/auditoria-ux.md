# Auditoría UX · Vietnam 5–21 de febrero de 2027

Revisión experta (sin test con usuarios) hecha el 1 de diciembre de 2026 con la guía `ux-design` (heurísticas, Laws of UX, jerarquía visual, accesibilidad y contexto). Se recorrieron las tareas principales en escritorio (1280 px) y móvil (375 px).

## Contexto

- **Quién:** tres viajeros que preparan el viaje (y lo consultan durante él, en el móvil, con prisa y a veces con mala conexión).
- **Tareas principales:** 1) saber qué toca cada día; 2) decidir alternativas y ver su efecto en el coste; 3) reservar lo pendiente y apuntar la confirmación; 4) conocer el presupuesto total.
- **Criterio de éxito:** cada tarea se empieza en un toque desde cualquier página y lo urgente (reservas pendientes, Tết, vuelos) se ve sin buscarlo.

## Hallazgos

```
[High] Una sola página de 3.200 líneas con siete «capítulos»
Where:      index.html
Observation: Ruta, días, actividades, alternativas, reservas, presupuesto y notas van en una misma página; en el móvil hace falta hacer scroll durante minutos para llegar al presupuesto.
Principle:  Arquitectura de información (03), Carga cognitiva y chunking (02)
Impact:     Cuesta encontrar las secciones; la página carga 17 mapas aunque solo quieras ver el presupuesto.
Fix:        Cinco páginas por objetivo: Ruta, Eventos, Reservas, Itinerario, Presupuesto y notas.
Validate:   Tarea «¿Cuánto cuesta el viaje por persona?»: tiempo y toques hasta la respuesta.
```

```
[High] Cuatro sistemas de navegación que compiten
Where:      barra de días, botón de cuadrícula (menú modal), raíl lateral, pestañas e «Índice» en las páginas de reservas, botón «Web principal»
Observation: Cada página usa un mecanismo distinto; en la principal las secciones solo se alcanzan desde un icono de cuadrícula sin texto.
Principle:  Consistencia y Jakob (04), funciones esenciales tras iconos sin etiqueta (09)
Impact:     El usuario no sabe dónde está ni cómo volver; las secciones son invisibles en el primer vistazo.
Fix:        Una única barra de navegación igual en todas las páginas (arriba en escritorio, abajo en el móvil, al alcance del pulgar) con icono y texto, y la página actual marcada.
Validate:   Prueba de primer clic: «ir a Reservas» desde cualquier página.
```

```
[High] Lo urgente no destaca
Where:      «0 de 29 reservas hechas» al final de la sección Reservar; el seguro, dentro de Transporte; el aviso del Tết, después de la leyenda
Observation: Las reservas pendientes, el próximo paso y la cuenta atrás no aparecen en la portada.
Principle:  Jerarquía «resumen → destacados → detalle» (03), Von Restorff con moderación (02)
Impact:     Riesgo de quedarse sin hoteles o vuelos internos en Tết.
Fix:        Portada con un bloque «Lo esencial»: días que faltan, reservas hechas con barra de progreso, presupuesto total y un único «Siguiente paso» destacado. Pestañas de Reservas con el número de pendientes.
Validate:   «¿Qué tenéis que reservar ahora?» en menos de 5 s.
```

```
[Medium] La cabecera ocupa toda la pantalla del móvil
Where:      cabecera con escena, vuelos y párrafo; animación de «inmersión» al bajar
Observation: En 375 px la cabecera llena la primera pantalla y la animación de 1,5 s tapa el contenido al hacer scroll.
Principle:  Contexto y móvil (07), respuesta < 400 ms (05)
Impact:     La primera pantalla no responde a ninguna tarea; la animación retrasa la lectura.
Fix:        Cabecera compacta solo en la portada; quitar la inmersión (y la librería Motion).
```

```
[Medium] Pestañas recortadas y título oculto en las páginas de reservas
Where:      estancia.html, transporte.html, eventos.html, comida.html (móvil)
Observation: Las pestañas se cortan («mpo», «Trar») y el título de la página no se ve; la cabecera de capítulo repite un párrafo largo antes del contenido.
Principle:  Visibilidad del estado y de la ubicación (03, 05)
Fix:        Una página Reservas con pestañas cortas que caben (Estancia, Transporte, Entradas, Comida) y el texto de ayuda reducido a una línea.
```

```
[Medium] «Eventos» significa dos cosas
Where:      eventos.html (entradas) frente a actividades y alternativas en index.html
Observation: Lo que se hace (actividades, alternativas) y lo que se compra (entradas) se reparten en sitios distintos con nombres parecidos.
Principle:  Copy consistente (04)
Fix:        «Eventos» = qué hacer (alternativas y lista de actividades); «Entradas» = la pestaña de compra dentro de Reservas.
```

```
[Low] Ornamentos y rótulos «Capítulo N» sin función
Where:      cabeceras de capítulo, separadores de lotos y estrella, leyenda de colores al inicio
Principle:  Navaja de Occam (02), 60-30-10 (03)
Fix:        Cabecera de página sencilla (icono, título, una línea); leyenda de zonas junto al mapa de la ruta.
```

```
[Low] Saltos bruscos entre páginas
Principle:  Continuidad y feedback (05)
Fix:        Transiciones de vista entre páginas de ~200 ms (la barra se queda quieta, el contenido se desliza en la dirección de la pestaña) y precarga de las páginas vecinas; desactivadas con «reducir movimiento».
```

## Qué funciona

- Datos muy completos y bien estructurados (`data.js`, `book.js`): costes, fotos, enlaces de reserva y clima.
- Buen trabajo de accesibilidad: objetivos de 44 px, foco visible, `aria-*` en pestañas y diálogos, modo nocturno y respeto de «reducir movimiento».
- El asistente «Crear itinerario» y el recálculo del presupuesto dan feedback inmediato.

## Resumen y prioridades

1. Separar en cinco páginas con una sola navegación (High).
2. Portada con «Lo esencial» y un «Siguiente paso» destacado (High).
3. Reservas en una página con pestañas y contador de pendientes (Medium).
4. Cabecera compacta y sin animación de inmersión (Medium).
5. Transiciones rápidas entre páginas (Low).

## Supuestos sin validar

- Que el uso principal durante el viaje es el itinerario del día en el móvil.
- Que la línea de tiempo (`linea.html`) sigue siendo útil como vista alternativa del itinerario; si no se usa, puede retirarse.
