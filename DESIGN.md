---
name: BRAKSY · AdminCN
description: Sistema privado de gestión del catálogo, fiel a la referencia local ahu.
colors:
  background: oklch(1 0 0)
  foreground: oklch(0.145 0 0)
  card: oklch(1 0 0)
  primary: oklch(0.205 0 0)
  primary-foreground: oklch(0.985 0 0)
  secondary: oklch(0.97 0 0)
  muted-foreground: oklch(0.51 0 0)
  border: oklch(0.922 0 0)
  input: oklch(0.922 0 0)
  ring: oklch(0.708 0 0)
  sidebar: oklch(1 0 0)
  destructive: oklch(0.54 0.22 27.325)
  chart-1: oklch(0.646 0.222 41.116)
  chart-2: oklch(0.6 0.118 184.704)
  chart-5: oklch(0.769 0.188 70.08)
  dark-background: oklch(0.145 0 0)
  dark-foreground: oklch(0.985 0 0)
  dark-card: oklch(0.205 0 0)
  dark-primary: oklch(0.922 0 0)
  dark-primary-foreground: oklch(0.205 0 0)
  dark-secondary: oklch(0.269 0 0)
  dark-muted-foreground: oklch(0.708 0 0)
  dark-border: oklch(1 0 0 / 10%)
  dark-input: oklch(1 0 0 / 15%)
  dark-ring: oklch(0.556 0 0)
  dark-sidebar: oklch(0.145 0 0)
  dark-destructive: oklch(0.704 0.191 22.216)
  dark-chart-1: oklch(0.488 0.243 264.376)
  dark-chart-2: oklch(0.696 0.17 162.48)
  dark-chart-5: oklch(0.645 0.246 16.439)
typography:
  inventory-name:
    fontFamily: Geist Sans, ui-sans-serif, system-ui, sans-serif
    fontSize: 13px
    fontWeight: 600
    lineHeight: 1.45
  display:
    fontFamily: Geist Sans, ui-sans-serif, system-ui, sans-serif
    fontSize: 30px
    fontWeight: 600
    lineHeight: 36px
    letterSpacing: -0.025em
  headline:
    fontFamily: Geist Sans, ui-sans-serif, system-ui, sans-serif
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.025em
  title:
    fontFamily: Geist Sans, ui-sans-serif, system-ui, sans-serif
    fontSize: 16px
    fontWeight: 500
    lineHeight: 24px
  chart-title:
    fontFamily: Geist Sans, ui-sans-serif, system-ui, sans-serif
    fontSize: 18px
    fontWeight: 600
    lineHeight: 28px
  body:
    fontFamily: Geist Sans, ui-sans-serif, system-ui, sans-serif
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
  body-mobile:
    fontFamily: Geist Sans, ui-sans-serif, system-ui, sans-serif
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
  label:
    fontFamily: Geist Sans, ui-sans-serif, system-ui, sans-serif
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
  caption:
    fontFamily: Geist Sans, ui-sans-serif, system-ui, sans-serif
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
rounded:
  sm: 6px
  md: 8px
  lg: 10px
  xl: 14px
  4xl: 26px
spacing:
  '1': 4px
  '2': 8px
  '3': 12px
  '4': 16px
  '6': 24px
  '8': 32px
components:
  inventory-row:
    backgroundColor: '{colors.background}'
    textColor: '{colors.foreground}'
    typography: '{typography.inventory-name}'
    padding: 11px 0
    height: 77px
  button-primary:
    backgroundColor: '{colors.primary}'
    textColor: '{colors.primary-foreground}'
    typography: '{typography.label}'
    rounded: '{rounded.md}'
    padding: 0 12px
    height: 36px
  button-outline:
    backgroundColor: '{colors.background}'
    textColor: '{colors.foreground}'
    typography: '{typography.label}'
    rounded: '{rounded.md}'
    padding: 0 12px
    height: 36px
  button-secondary:
    backgroundColor: '{colors.secondary}'
    textColor: '{colors.foreground}'
    typography: '{typography.label}'
    rounded: '{rounded.md}'
    padding: 0 12px
    height: 36px
  button-ghost:
    textColor: '{colors.foreground}'
    typography: '{typography.label}'
    rounded: '{rounded.md}'
    padding: 0 12px
    height: 36px
  button-destructive:
    textColor: '{colors.destructive}'
    typography: '{typography.label}'
    rounded: '{rounded.md}'
    padding: 0 12px
    height: 36px
  button-link:
    textColor: '{colors.primary}'
    typography: '{typography.label}'
    rounded: '{rounded.md}'
    padding: 0 12px
    height: 36px
  input:
    textColor: '{colors.foreground}'
    typography: '{typography.body}'
    rounded: '{rounded.md}'
    padding: 4px 10px
    height: 36px
  navigation-item:
    textColor: '{colors.foreground}'
    typography: '{typography.body}'
    rounded: '{rounded.md}'
    padding: 8px
    height: 32px
  badge-secondary:
    backgroundColor: '{colors.secondary}'
    textColor: '{colors.foreground}'
    typography: '{typography.caption}'
    rounded: '{rounded.4xl}'
    padding: 2px 8px
    height: 20px
  card:
    backgroundColor: '{colors.card}'
    textColor: '{colors.foreground}'
    typography: '{typography.body}'
    rounded: '{rounded.xl}'
    padding: 24px
---

# Design System: BRAKSY · AdminCN

## Overview

**Creative North Star: "AdminCN para BRAKSY"**

AdminCN de `/root/proyectos/ahu` es la autoridad visual confirmada para el panel, las vistas de vendedor y el acceso de BRAKSY. La interfaz usa Geist local, superficies neutrales, bordes finos y controles compactos. Esta dirección sustituye las anteriores de Manrope, azul marino y acceso fotográfico.

La densidad sirve a la gestión cotidiana del catálogo: jerarquía por tamaño y peso, acciones previsibles y estados explícitos. El logo original conserva la identidad de la empresa. El sitio público conserva su diseño, fuentes y tokens; este documento describe el sistema privado.

**Key Characteristics:**

- Referencia AdminCN compartida por navegación, formularios, gráficas y acceso.
- Superficies acromáticas con tema claro, oscuro y preferencia del sistema.
- Geist Sans para la interfaz y numerales tabulares para cantidades.
- Color semántico y datos verificables del catálogo.

## Colors

La paleta base es neutral; el color acompaña estados e información del catálogo. Los valores OKLCH del frontmatter proceden de `frontend/src/styles/admincn.css` y son normativos. Los nombres con prefijo `dark-` representan los valores del mismo rol bajo `.dark`.

### Primary

`primary` y `primary-foreground` forman la acción principal casi negra en claro y clara en oscuro. El hover reduce la opacidad del fondo. El negro se reserva para jerarquía y acción; no sustituye el significado de los estados.

### Secondary

`chart-2` aporta el teal de barras y área; `chart-1` y `chart-5` distinguen los indicadores de imágenes pendientes y destacados. Son colores de datos. La dona de publicación usa el primario y mezclas neutrales con el fondo.

### Neutral

`background` es el lienzo; `card` y el popover comparten superficie; `sidebar` comparte el lienzo de fondo; solo las selecciones y controles distinguen la navegación. `foreground` identifica el contenido principal y `muted-foreground` los textos secundarios. `secondary` también resuelve los roles muted y accent. `border`/`input` delimitan superficies y campos; `ring` da el foco. `destructive` identifica errores y eliminación.

**The Reference Rule.** Usar los componentes y tokens AdminCN portados; las direcciones visuales anteriores quedan sustituidas en el sistema privado.

**The Data Rule.** Las gráficas muestran productos, publicación y registros fechados; ninguna cifra de ventas, ingresos o crecimiento se inventa.

## Typography

**Display Font / Body Font:** Geist Sans local, con fallback sans del sistema. Pesos servidos: 400, 500, 600 y 700. **Mono Font:** Geist Mono local, reservada para contenido que lo requiera; los códigos de producto no necesitan una voz monoespaciada.

La jerarquía del frontmatter recoge las clases reales: `headline` para página y acceso, `title` para tarjetas, `chart-title` para gráficas y `display` para cifras principales. `body` y `label` forman la interfaz compacta; `caption` identifica ayudas y porcentajes. Los campos pasan a `body-mobile` en pantallas pequeñas. Las cantidades usan numerales tabulares; los títulos mantienen tracking moderado. No introducir una tipografía de exhibición adicional.

## Layout

La referencia Tutoría UNAS se aplica únicamente a la barra lateral y su funcionamiento, por corrección explícita del usuario. El resto conserva el diseño AdminCN de BRAKSY: Geist, paleta neutral, tarjetas y gráficas. Shell centrado de hasta1480px, menú236px al abrir,64px con solo iconos al cerrar y separación48/32px respectivamente. El disparador está en el menú; en móvil pasa a la cabecera. Fondo común del tema existente, sin copiar colores verdes ni tipografía de Tutoría. ‘Usar todo el ancho de la pantalla’ en Ajustes de pantalla elimina el máximo y se guarda en el navegador; apagado por defecto. Preferencias versionadas en brasky:display-preferences. Por debajo de1200px se usa drawer; móvil conserva16px de margen. La cabecera mantiene sus breadcrumbs, buscador y controles anteriores.

Los indicadores pasan de una a dos y cuatro columnas según el ancho. Las gráficas de categoría y publicación se distribuyen en una rejilla de tres columnas desde 1024px, con dos para categorías. Los formularios apilan grupos en móvil y usan dos columnas para campos desde 640px; los paneles auxiliares se sitúan a la derecha cuando existe espacio. Las tablas desplazan su propio contenido, sin ensanchar el documento. La densidad compacta reduce el padding vertical de filas a 8px.

El acceso centra una tarjeta de hasta 512px con 24px de padding, logo, título y formulario, sobre la geometría SVG de la referencia. Recuperación y restablecimiento comparten la tarjeta, con máximo de 448px. En móvil mantienen márgenes laterales y campos legibles. La composición particular del resumen y sus criterios están en `frontend/.impeccable/admincn-direction.md`.

## Elevation & Depth

La profundidad se basa en superficies neutrales, líneas/rings finos y sombras pequeñas. Las tarjetas mantienen la combinación de ring y sombra mínima de AdminCN; no reemplazarla por una regla genérica de tarjetas. Los paneles flotantes de búsqueda y alertas tienen sombra suave con offset. El drawer usa una sombra mayor; los overlays distinguen el foco protegido con negro translúcido y blur ligero donde está disponible. Los valores exactos están en el sidecar.

**The Boundary Rule.** El tema privado se aplica bajo html[data-admincn], incluidos los portales, y se retira al volver al sitio público.

Hay una sola compilación Tailwind 4 en `frontend/src/index.css`; `admincn.css` la consulta con `@reference`, incorpora fuentes y tema privado, y carga `admincn-compat.css` para superficies heredadas. La frontera en el elemento html permite que menús y diálogos montados en portales hereden el tema. No trasladar las antiguas reglas de `admin.css`, `admin-v2.css` o `auth.css` al nuevo sistema.

## Shapes

Esquinas suavemente redondeadas: los campos y botones usan `md`, las tarjetas y diálogos `xl`, y los pequeños indicadores pueden usar `lg`. La escala deriva del radio base existente. Las badges del componente UI admiten `4xl`; no convertir paneles grandes en píldoras. Las fotografías de productos conservan su proporción mediante contain. La geometría del acceso es el SVG portado de ahu, con trazos y rellenos neutrales translúcidos.

## Components

### Buttons

Acciones compactas de peso medio. `button.tsx` ofrece default, outline, secondary, ghost, destructive y link. El tamaño normal mide 36px de alto; existen tamaños de 24, 32 y 40px, además de botones de icono. El padding horizontal normal se resuelve a 12px por el stylesheet. Primary reduce opacidad en hover; outline/ghost usan fondo muted; destructive usa tinta roja sobre una mezcla translúcida. El foco combina borde y ring de 3px, active desplaza 1px salvo disparadores de popup y disabled reduce opacidad al 50%.

### Chips

`Badge` agrupa estados y porcentajes con texto compacto y variantes equivalentes a los botones. Los estados operativos no dependen solo del color: conservan texto. Las badges heredadas de tablas pueden conservar su geometría más pequeña mediante la compatibilidad privada.

### Cards / Containers

`Card` usa superficie semántica, radio `xl`, ring de foreground al 10% y shadow-xs. El espaciado normal es 24px y el pequeño 16px. Header, content y footer comparten alineación. `Panel` conserva esa primitiva y organiza filtros, tabla, formulario y acciones. No duplicar capas de tarjeta para crear separación.

### Inputs / Fields

`Input` usa borde input, fondo transparente, radio `md` y altura de 36px. El tamaño móvil es de 16px; desde el breakpoint de escritorio puede ser de 14px. Focus muestra ring de 3px y borde ring. Error usa destructive y `aria-invalid`; disabled bloquea interacción y baja opacidad. `Field` mantiene label, obligatoriedad y ayuda; textarea y select conservan los estilos semánticos de los formularios existentes.

### Navigation

Sidebar jerárquico con Lucide e identidad BRAKSY. Expandido236px con nombres y submenús; colapsado64px con solo iconos y flyouts accesibles. En el rail los iconos de navegación se dibujan a 24px dentro de blancos de 44px, con el disparador y el cierre de sesión a 20px, para que se lean sin etiqueta. Botón de expansión junto al logo, debajo del logo al cerrar. La referencia Tutoría determina geometría y comportamiento, no el diseño de las pantallas. Mantener teclado, Escape, permisos y cierre de sesión. El buscador, la campana y el menú de cuenta conservan sus funciones reales.

### Catalogue, charts and access

En Productos, la miniatura de 54px y el bloque de nombre/códigos comparten alineación vertical. La descripción y la ficha técnica se despliegan al pulsar el nombre. En categorías, marcas y usuarios, nombre e identificador son bloques separados. Formularios de entidad y producto conservan secciones, errores visibles y acciones Guardar/Cancelar.

Recharts se carga de forma diferida. Las barras tienen extremos superiores redondeados y destacan una categoría con las restantes atenuadas; la dona acompaña sus estados con tabla y porcentajes. El área muestra registros de los últimos seis meses en hora de Lima, con relleno teal tenue. Las series no animan su entrada. Datos completos, tooltips y estados vacíos siguen disponibles.

Acceso, recuperación y restablecimiento usan los componentes UI y el fondo geométrico. Usuario/contraseña, persistencia de sesión y mensajes corresponden a la autenticación existente. Las transiciones son las de los componentes portados (100–300ms para popup, drawer, navegación y tema); reduced motion elimina transiciones y animaciones del sistema privado. Selección de texto, caret, scrollbars y foco toman los tokens del tema.

### Inventario compacto en Productos

Composición elegida por el usuario el 24 de octubre de 2026. Una sola cabecera con recuento real; sin tarjeta exterior ni encabezado duplicado. Filtros de estado con línea inferior, búsqueda ancha, selector de categoría e importación. Filas de aproximadamente 77px: foto de 54px, nombre de 13px/peso600 y referencias de 11px; marca y categoría comparten columna, con estado y acciones a continuación. En móvil, clasificación y estado se agrupan con el nombre. Publicar conserva activación y destacados; las columnas extra desplazan solo su tabla. Reglas aisladas en `src/styles/products-inventory.css`, brief en `.impeccable/surfaces/products.md`.

## Do's and Don'ts

### Do:

- Do reutilizar los componentes UI portados y los tokens semánticos en claro y oscuro.
- Do mantener el nombre de entidad y su identificador en líneas separadas.
- Do conservar foco, carga, errores persistentes, estados vacíos y restricciones por rol.
- Do servir Geist y los recursos visuales desde el proyecto; diferir las gráficas hasta necesitarlas.
- Do mantener las tablas dentro de sus propios contenedores de desplazamiento.

### Don't:

- Don't recuperar Manrope, la acción azul marino o el acceso fotográfico para el sistema privado.
- Don't extender los tokens ni las fuentes privadas al catálogo público.
- Don't convertir la paleta de gráficas en fondos decorativos de toda la interfaz.
- Don't fabricar ventas, ingresos, tendencias, usuarios ni datos del catálogo.
- Don't duplicar la compilación Tailwind ni sustituir las rutas, permisos o contratos funcionales al crear pantallas.

### Fichas horizontales en Productos disponibles

Elección explícita del usuario el 24 de octubre de 2026. Una cabecera y barra de búsqueda/categoría, sin tarjeta exterior. Dos columnas de fichas horizontales separadas por líneas: foto100px, nombre13px/peso600, marca/categoría y referencias11px. En móvil se usa una columna y fotos88px. Foto, nombre y Ver detalles abren un modal con el nombre íntegro, ambos códigos, marca, categoría, estado activo/destacado, descripción y ficha técnica completa. Hasta cuatro fotos con miniaturas, contador y navegación anterior/siguiente. La foto y el bloque de datos comparten bordes superior e inferior mediante una zona de altura común. Con varias fotos, las miniaturas van en el margen lateral y quedan dentro de la misma altura; la imagen se contiene sin deformar ni recortar. El texto extenso se desplaza dentro de su columna. En móvil, galería y datos se apilan con un margen común. No hay pie de compra, asesor ni cantidad en el modal privado. Escape cierra y devuelve el foco. Reglas aisladas en `src/styles/available-products.css` y `src/styles/product-detail.css`.
