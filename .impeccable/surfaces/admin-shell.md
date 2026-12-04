# Shell privado — Barra lateral tipo Tutoría UNAS

Mode: Operate.

## Alcance confirmado
El usuario corrigió explícitamente: solo cambiar sidebar, su apariencia/disposición y funcionamiento. Conservar íntegros dashboard, gráficas, tipografía Geist, paleta neutral, tarjetas, formularios, fichas y modal BRAKSY. No copiar la identidad verde, Manrope, iconos Fluent ni gráficas de Tutoría.

## Composición
Contenedor de hasta1480px centrado con32px interiores en escritorio. Sidebar236px con nombres al abrir y64px con solo iconos al cerrar; separación48/32px. Toggle junto al logo, debajo cuando está colapsado. Fondo común del tema de BRAKSY, sin borde vertical. Por debajo de1200px, drawer y trigger en cabecera. Header y contenido conservan su diseño y espaciado anteriores.

## Funciones
Flyouts accesibles, ramas activas, permisos, teclado y Escape. Ajustes de pantalla conserva densidad y agrega ancho completo, apagado por defecto; preferencias versionadas en brasky:display-preferences. No modificar backend ni datos.

## Verificación
Comprobar236/64px, centrado, ancho completo/persistencia, drawer1024/390/320, roles y contraste. Las fuentes originales de dashboard, indicadores, gráficas, tokens y footer deben ser idénticas al respaldo source-before.tgz. Evidencia en docs/sidebar-restoration-proof.json.

## Alineación del menú
Todos los botones superiores comparten la clase portal-nav-button. Aplicar padding común en expandido y centrar44px en colapsado; no depender de data-slot porque los disparadores compuestos lo sustituyen. Logo, toggle, iconos y logout comparten eje central al colapsar.
