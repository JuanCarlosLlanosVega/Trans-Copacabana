# Integración pendiente con el proyecto original

La solicitud fue rediseñar el software existente **sin perder su lógica, datos ni funciones**. Los mockups sí estuvieron disponibles, pero los bytes del código original `trans-copacabana-react.zip` no se pudieron recuperar en esta sesión. Por esa razón **no se reemplazaron archivos originales a ciegas**. Este ZIP contiene una implementación React Vite autónoma con datos de demostración.

Para la fusión real y verificable:

1. Obtener el ZIP original y descomprimir ambos proyectos en carpetas separadas.
2. Comparar `package.json`, `src/App.jsx`, `src/data.js`, `src/styles.css` y todos los otros módulos reales (no solo los nombres inferidos).
3. Conservar los módulos y contratos existentes de catálogos, rutas, usuarios, reservas, asientos, facturación, encomiendas, autenticación y pagos simulados **si efectivamente existen en el original**.
4. Reemplazar las funciones de catálogo y disponibilidad de `src/data.js` / `src/store.js` por adaptadores a las APIs/servicios originales, en lugar de sustituir la base de datos por `localStorage`.
5. Reusar la interfaz de `src/App.jsx`, separando componentes sin perder el contexto de navegación ni los permisos del proyecto existente.
6. La reserva temporal de 30 minutos y prevención de doble ocupación requieren una operación transaccional centralizada (p.ej., transacción de Firestore, API + SQL con restricción única). El almacenamiento local de esta demostración no ofrece garantía multiusuario.
7. El código anti-bot real requiere verificación en servidor, control de tasa y proveedor de correo. Nunca usar el código visible en pantalla fuera de demostración.
8. Integrar el PDF de `public/guia-compra.pdf` y la generación del comprobante usando los datos reales de la compra confirmada.
9. Ejecutar pruebas de regresión de todas las funcionalidades del original, no solo las del flujo público, y pruebas responsive en desktop/tablet/mobile.

**Resultado actual:** se puede revisar la maqueta funcional, pero no atribuirle paridad con las funcionalidades no inspeccionadas del software original.
