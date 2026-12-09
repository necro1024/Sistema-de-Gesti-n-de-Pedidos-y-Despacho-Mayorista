# Sistema de Gestión de Pedidos y Despacho Mayorista

Prototipo académico para apoyar el registro, seguimiento y despacho de pedidos mayoristas de Leche Gloria S.A., tomando como contexto el área de logística de despacho y distribución mayorista de Huachipa.

## Objetivo

Organizar el flujo de atención de pedidos, desde su registro y validación hasta la preparación, control y despacho de los productos.

## Flujo principal propuesto

1. Registrar el pedido mayorista.
2. Verificar los datos del cliente y la condición crediticia.
3. Consultar y reservar existencias considerando el criterio FEFO.
4. Preparar el pedido mediante una lista de picking.
5. Agrupar los productos preparados en pallets.
6. Registrar la inspección de calidad y las incidencias.
7. Registrar el pesaje y los datos del vehículo.
8. Generar documentos de salida de manera simulada.
9. Registrar la entrega y las posibles devoluciones.

## Módulos previstos

- Clientes y pedidos.
- Validación comercial y crediticia.
- Inventario y planificación.
- Picking y pallets.
- Control de calidad.
- Pesaje y despacho.
- Usuarios y consultas.

## Tecnologías y alcance del prototipo

La interfaz inicial se desarrollará como aplicación web. En esta primera etapa se prepara la estructura del frontend y una persistencia local mediante `localStorage`, adecuada para conservar datos de demostración en el navegador.

**Nota académica:** `localStorage` no es una base de datos relacional ni sustituye una conexión JDBC. La rúbrica del curso solicita un prototipo en Java y conexión a base de datos, además de los patrones MVC, DAO y Layers. Esos requisitos deberán implementarse y comprobarse en una etapa posterior; no se afirma que la persistencia local los cumpla.

## Estructura inicial

```
frontend/
  index.html
  css/
    styles.css
  js/
    app.js
```

## Ejecución inicial

Abrir `frontend/index.html` en un navegador moderno. No requiere instalación de dependencias para esta primera versión.

## Estado

- [x] Repositorio creado.
- [x] Estructura inicial del frontend.
- [ ] Módulos funcionales.
- [ ] Backend Java.
- [ ] Acceso a base de datos.
- [ ] Pruebas y evidencias para la sustentación.
