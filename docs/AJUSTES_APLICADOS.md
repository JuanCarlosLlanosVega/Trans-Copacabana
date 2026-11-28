# Ajustes aplicados sobre el ZIP del 21/11/2026

## Alcance

La entrega parte del archivo **Trans_Copacabana_IHC_Redisenado_19_Pantallas(1).zip** compartido por el usuario. No reemplaza la simulación de reservas ni añade backend. Mantiene los estados públicos de las 19 capturas de Figma.

### Ajuste 1 — Buscar salidas

- Ciudades sin preseleccionar, con los mensajes «Seleccione la ciudad de origen» y «Seleccione la ciudad de llegada».
- Fecha sin preselección, con texto visual «Seleccione fecha de viaje» y calendario nativo (solo fechas actuales/futuras).
- Contador inicialmente vacío: «Seleccione pasajeros», se elige explícitamente con el botón +.
- `Buscar viajes` y `Buscar de nuevo` deshabilitados hasta reunir los datos válidos.

### Ajuste 2 — Asientos

- Vista realista de **planta alta** y **planta baja**, televisores, escaleras, acceso y pasillos.
- 28 plazas superiores y 12 inferiores. Numeración visible superior 1–28 e inferior 32–43.
- Persistencia y reglas antiguas conservadas con IDs internos 1–40; la conversión reversible mantiene intactos los estados y reservas locales.
- «Tu viaje» permanece en el panel lateral y refleja número visible, planta, ubicación y precio.
- IDs internos de 29 a 40 se presentan como 32 a 43; la nomenclatura se mantiene en resúmenes, ventanas y comprobante.

### Ajuste 3 — Formularios

- Asterisco rojo en campos obligatorios.
- Bloqueo de avance hasta que estén válidos; validación redundante al navegar.
- Los nombres aceptan letras y espacios (incluidos acentos y ñ); CI, teléfono, código y campos numéricos de tarjeta aceptan únicamente números.
- Mensajes de corrección y ayudas contextuales; las ayudas se cierran pulsando fuera o Escape además de la X.

### Ajuste 4 — Marca y portada

- Cabecera guindo con logo aportado y pestañas de navegación blancas.
- Botones primarios y estados de progreso adaptados a guindo corporativo.
- Foto original de flotas como fondo del bloque de bienvenida, sin crear secciones nuevas ni mover los bloques de la página principal.
- El logo se muestra en el encabezado compartido de todas las interfaces y en el comprobante en pantalla.
- Se conservan sus recursos estáticos y los 19 mockups anteriores.

## Comprobaciones

- 16 pruebas de unidad ejecutadas correctamente: `npm test`.
- Sintaxis JSX de `src/App.jsx`, `src/BusSeatMap.jsx` y `src/main.jsx` analizada sin errores.
- No se ha podido completar `npm install` ni `npm run build` en este entorno, debido a un error DNS al acceder a `registry.npmjs.org`. El equipo del usuario debe ejecutar la instalación y compilación con Internet.

## Limitaciones inalteradas

Salidas, disponibilidad, verificación antibot y pagos siguen siendo demostrativos. Las reservas se guardan solo en el navegador; no existe un servicio de email, servidor compartido ni procesador bancario real.
