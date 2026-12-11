# Trans Copacabana

### Acceso al prototipo interactivo

**Haz clic en el siguiente enlace para ingresar y realizar las pruebas del sistema:**

### 👉 [INGRESAR AL SOFTWARE TRANS COPACABANA](https://trans-copacabana-a4c36.web.app/)

**Enlace directo:** https://trans-copacabana-a4c36.web.app/

Este es el Proyecto académico realizado para la materia de Interacción Humano Computador sobre proceso completo de compra de pasajes de la Empresa Trans Copacabana, desde la búsqueda de viajes, selección de asiENTOS, registro de pasajeros y confirmación de compra, cumpliendo las leyes, principios y requisitos de diseño para Interfaces de Usuario.

### 📸 Vista previa del sistema

![Vista previa del sistema Trans Copacabana](docs/vista-previa.PNG)

---
**Proyecto académico de demostración, no oficial.** Reproduce el flujo de compra de pasajes según 19 mockups de Figma y las descripciones del proyecto IHC. La interfaz es responsive (computadora, tablet y celular).

## Cómo ejecutarlo en Windows

1. Instala Node.js LTS (recomendado versión 20 o 22).
2. Descomprime el ZIP y abre una terminal dentro de la carpeta `trans-copacabana-redisenado`.
3. Ejecuta:

```powershell
npm install
npm run dev
```

4. Abre el enlace `http://localhost:5173` que aparecerá en la terminal.

Para verificar reglas de negocio:

```powershell
npm test
```

Para generar una versión compilada:

```powershell
npm run build
npm run preview
```

La primera instalación requiere conexión a Internet para descargar dependencias npm.

## Páginas y estados solicitados

| N.º | Pantalla o estado | Ubicación de la experiencia |
|---|---|---|
| 01 | Inicio | `home` |
| 02 | Guía PDF en ventana emergente | Modal `guide`; `public/guia-compra.pdf` |
| 03 | Buscar salidas | `search` |
| 04 | Actividad sospechosa | Modal `bot` (se activa tras cuatro búsquedas en 15 segundos) |
| 05 | Seleccionar salida | `results` |
| 06 | Sin resultados | `no-results` |
| 07 | Seleccionar asientos en dos pisos | `seats` |
| 08 | Asiento no disponible | Modal `seat` |
| 09 | Datos del pasajero | `passengers` |
| 10 | Validación de datos | Estado con errores en `passengers` |
| 11 | Resumen de compra | `review` |
| 12 | Confirmación antes del pago | Modal `prepay` |
| 13 | Transición a pago | `payment` tras reservar temporalmente |
| 14 | Método de pago | `payment` |
| 15 | Tarjeta de demostración | `card` |
| 16 | Código QR ilustrativo | `qr` |
| 17 | Pago rechazado | `declined` |
| 18 | Compra simulada confirmada | `success` |
| 19 | Comprobante de viaje con descarga PDF | `receipt` |

## Funciones incluidas

- Busca por ciudad de origen y destino, fecha futura y 1 a 6 pasajeros.
- Muestra tres salidas ficticias para rutas precargadas. Las rutas sin configuración conducen a «Sin resultados».
- Presenta plano de 40 asientos (planta alta de 28 y planta baja de 12; numeración visible 1–28 y 32–43), con estados ocupado/libre/seleccionado y capacidad de varios pasajeros.
- Conserva el borrador de compra con `sessionStorage` y los comprobantes confirmados en `localStorage` **de ese navegador**.
- Verifica disponibilidad inmediatamente antes de avanzar, al reservar y al confirmar; mantiene una reserva ficticia por 30 minutos.
- Permite retroceder, cambiar horarios, corregir datos, revisar, confirmar, simular rechazo y reintentar sin reiniciar.
- Valida nombres, CI, teléfono de 8 dígitos y correo.
- Pago con **solo tarjeta de prueba 4242 4242 4242 4242** y vencimiento de prueba (por ejemplo `08/29`), CVV ficticio de 3 dígitos, o QR ilustrativo.
- Emite código de reserva ficticia y un PDF de comprobante; facilita la impresión.
- Incluye una guía PDF de 7 pasos integrada en una ventana.
- Incluye etiquetas de ayuda contextual y diseño responsive.

## Limitaciones IMPORTANTES del prototipo

**Esta entrega NO es una modificación verificada del código original:** el archivo `trans-copacabana-react.zip` del historial no pudo abrirse como fuente editable en la sesión de elaboración. Este repositorio se construyó de forma autónoma a partir de los mockups y requisitos disponibles. No se debe afirmar que preserva exactamente todos los archivos o módulos del proyecto original.

**No cuenta con backend ni Firebase**. Las salidas, rutas, tarifas y el inventario inicial de asientos son *datos de demostración*, definidos en `src/data.js`. Los asientos y las reservas solo se comparten entre pestañas de un mismo navegador/origen, no entre usuarios o dispositivos. Una aplicación real requiere un servidor o transacciones de Firebase para proteger asignaciones concurrentes; `localStorage` no proporciona bloqueo atómico.

**No envía correos:** la detección de actividad rápida es una heurística local y el código de verificación se muestra en pantalla en modo académico. Para un mecanismo anti-bot real se requiere backend, reglas de seguridad, protección frente a abuso y un proveedor de correo.

**No solicita ni procesa información bancaria real.** El QR es ilustrativo. La sección de encomiendas mantiene un acceso visual pero no realiza rastreos reales sin conectar el módulo original. No es un portal de ventas ni está afiliado con la empresa.

**Datos privados:** utiliza únicamente datos ficticios para probar formularios y transacciones. Evita ingresar información personal real, dado que el prototipo guarda algunos campos temporalmente en el almacenamiento del navegador.

## Archivos principales

- `src/App.jsx`: interfaces, navegación, formularios y estados.
- `src/styles.css`: estilos responsive y colores corporativos.
- `src/BusSeatMap.jsx` / `src/BusSeatMap.css`: plano visual fiel a la distribución de referencia.
- `src/seatLayout.js`: correspondencia estable entre numeración del plano y los IDs persistidos.
- `src/data.js`: ciudades, rutas, horarios simulados y validación.
- `src/store.js`: almacenamiento local, reservas temporales y comprobantes.
- `public/guia-compra.pdf`: guía de compra descargable (7 pasos).
- `public/qr-demo.png`: QR ilustrativo **sin pagos reales**.
- `tests/data.test.mjs`, `tests/store.test.mjs`, `tests/seatLayout.test.mjs`: pruebas de reglas, reservas y disposición de asientos.
- `docs/INTEGRACION_ORIGINAL.md`: guía para fusionar esta interfaz con la lógica y base de datos originales, cuando se disponga de su código.

## Pruebas manuales recomendadas

1. Abrir Inicio > «Compre su pasaje aquí» > buscar La Paz → Santa Cruz de la Sierra con fecha futura.
2. Seleccionar 20:00, un asiento libre y completar todos los datos ficticios.
3. Provocar validaciones (nombre de una palabra, CI vacío, teléfono corto, correo incompleto), corregir y continuar.
4. Revisar la compra y activar la reserva temporal de 30 minutos.
5. Elegir tarjeta ficticia, completar con `4242 4242 4242 4242`, `08/29`, `123` y confirmar.
6. Ver reserva ficticia, descargar/abrir el PDF y utilizar Imprimir.
7. Repetir una compra y elegir «Simular rechazo» para validar el reintento.
8. Elegir ruta sin horarios (por ejemplo La Paz → Pando) para probar «Sin resultados».
9. Hacer cuatro búsquedas seguidas en 15 segundos para probar la ventana de código de verificación (el código se muestra en pantalla).
10. Reducir la ventana del navegador y probar con la emulación de móvil en Chrome (375 px, 390 px y 768 px).


## Ajustes de interfaz incorporados (noviembre de 2026)

- Todos los campos de búsqueda parten sin selección; los obligatorios se identifican con asterisco rojo.
- El calendario usa el selector nativo del dispositivo y **no selecciona automáticamente una fecha**; solo se permiten días actuales o futuros.
- Los pasajeros se eligen explícitamente con los controles +/−. Los botones de avance se deshabilitan mientras falten campos obligatorios válidos.
- Los datos de pasajeros aceptan letras/espacios en nombres y solo números en CI y teléfono; las advertencias se muestran junto al campo.
- Las ayudas contextuales se cierran haciendo clic o tocando fuera, al pulsar Escape o al usar la X.
- Plano de 40 asientos de dos plantas, con escalera, televisores, pasillos y numeración visual 1–28 / 32–43 basada en la imagen de referencia. **Los identificadores almacenados 1–40, la ocupación ficticia inicial y la selección/reserva permanecen compatibles con la versión anterior**.
- El componente de presentación está en `src/BusSeatMap.jsx` y `src/BusSeatMap.css`. El mapeo de número visible ↔ ID interno está en `src/seatLayout.js`.
- Se utilizan el logotipo y fotografía de flotas facilitados por el usuario, dentro de `public/`. La portada mantiene exactamente sus bloques principales (hero, encomiendas, guía y pasos).
- Colores de botones, encabezado y estados activos adaptados al guindo de la referencia corporativa.

**Nota:** este prototipo educativo sigue guardando reservas en el navegador local y mostrando horarios/pagos ficticios. No tiene servidor central ni servicio real de verificación por correo.
