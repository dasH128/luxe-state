# Buenas Prácticas y Recomendaciones para Luxe Estate (Next.js & Real Estate)

Este documento detalla las mejores prácticas de arquitectura, rendimiento, diseño y bases de datos para el desarrollo de aplicaciones de venta de bienes raíces de alta gama utilizando **Next.js (App Router)**, **Tailwind CSS** y **Supabase/PostgreSQL**.

---

## 1. Arquitectura y Renderizado en Next.js (App Router)

Las aplicaciones inmobiliarias combinan páginas estáticas altamente optimizadas para SEO (detalles de propiedades) con páginas dinámicas e interactivas (búsqueda, filtros, panel de control). 

### Estrategias de Renderizado (Hybrid Rendering)
*   **Detalle de Propiedades (ISR / SSG Dinámico):**
    *   Usa **Incremental Static Regeneration (ISR)** con `revalidate` para generar estáticamente las páginas de detalles de propiedades.
    *   Esto permite tiempos de carga instantáneos (LCP óptimo) y excelente indexación SEO.
    *   *Ejemplo:* `export const revalidate = 3600; // Revalidar cada hora` o usar revalidación bajo demanda basada en tags (`revalidateTag`) cuando se actualice la propiedad en la base de datos.
*   **Búsqueda y Filtros de Propiedades (Dynamic SSR):**
    *   La página de búsqueda (`/propiedades` o `/buscar`) debe ser dinámica (`force-dynamic` o basada en parámetros de búsqueda en tiempo de ejecución) para responder en tiempo real a los filtros del usuario.
*   **Páginas de Panel / Agente (Client-Side Rendering):**
    *   Los paneles de control de usuarios y agentes (`/dashboard`) deben protegerse en el cliente/servidor y renderizarse de forma dinámica.

### Control del Estado del Filtro en la URL
*   **Mantenimiento de Estado en URL (Search Params):**
    *   **Nunca** guardes el estado de los filtros (precio, ubicación, habitaciones) únicamente en el estado local de React (`useState`).
    *   Usa la URL (`?precioMax=500000&habitaciones=3`) como la "única fuente de verdad". Esto permite:
        *   Que los usuarios compartan enlaces directos de búsquedas con filtros aplicados.
        *   Que los botones de "Atrás" y "Adelante" del navegador funcionen de forma natural.
        *   Optimización de SEO al indexar combinaciones populares de filtros.

### Componentes de Servidor vs. Cliente
*   **Server Components (RSC) por Defecto:**
    *   Usa Server Components para la estructura de la página, obtención de datos directamente desde la base de datos (Supabase) y componentes estáticos como cabeceras de texto o descripciones.
*   **Client Components en las "Hojas" del Árbol:**
    *   Aísla la interactividad (carruseles de imágenes, botones de favoritos, inputs de filtrado, mapas interactivos) en componentes de cliente marcados con `"use-client"`.
    *   *Buenas práctica:* Mantener los formularios y modales lo más pequeños posible para reducir el tamaño del bundle de JS del cliente.

---

## 2. Optimización de Rendimiento y Web Vitals (LCP, CLS, INP)

El sector de bienes raíces es sumamente visual. La velocidad y estabilidad de la interfaz son críticas para retener usuarios exigentes en el sector de lujo.

### Gestión Avanzada de Imágenes con `next/image`
Las fotos de las propiedades son el recurso más pesado. Su optimización es prioritaria:
*   **Prioridad para LCP (Largest Contentful Paint):**
    *   La primera imagen del carrusel en la página de detalle y la primera tarjeta del grid de propiedades deben llevar la propiedad `priority` para cargarse de inmediato.
*   **Especificación de Tamaños (`sizes`):**
    *   Define correctamente la propiedad `sizes` en `next/image` para evitar descargar imágenes de 2000px en dispositivos móviles.
    *   *Ejemplo:* `sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"`.
*   **Aspect Ratio y Placeholders:**
    *   Usa contenedores con aspect ratio fijo (ej. `aspect-[4/3]`) y añade `placeholder="blur"` usando un blurDataURL simplificado o un gradiente de carga para evitar saltos de pantalla (**Cumulative Layout Shift - CLS**).

### Prevención de Layout Shift (CLS)
*   **Skeletons de Carga Estables:**
    *   Durante la carga de resultados de búsqueda en tiempo real, no muestres un spinner que mueva el contenido. Usa **Skeleton Loaders** que repliquen exactamente el tamaño y la disposición de las tarjetas de propiedades.
*   **Reserva de Espacio para Mapas:**
    *   El mapa dinámico (ej. Mapbox / Leaflet) debe tener un contenedor de altura fija preestablecida para evitar que la página "salte" cuando la librería del mapa se cargue de forma asíncrona.

---

## 3. SEO, Slugs y URLs Amigables (Visibilidad e Indexación)

Una excelente arquitectura de URLs y estrategias de indexación son indispensables para capturar tráfico orgánico de calidad.

### Diseño de URLs Semánticas y Estructura de Slugs
*   **Slugs Descriptivos y Legibles:**
    *   Evita usar URLs basadas exclusivamente en IDs numéricos u hashes aleatorios (ej. `/propiedades/20394`).
    *   Usa slugs generados a partir del título, tipo y ubicación de la propiedad.
    *   *Ejemplo:* `/propiedades/venta-villa-lujo-vistas-mar-altea` (Estructura: `/propiedades/[transaccion]-[tipo]-[detalles]-[ubicacion]`).
    *   Almacena el slug en una columna indexada (`UNIQUE INDEX`) en la base de datos para realizar búsquedas rápidas en el servidor.
*   **Slugs Híbridos (ID + Slug) para Evitar Colisiones:**
    *   Si los títulos pueden repetirse, combina el ID único y el slug en la misma ruta: `/propiedades/[id]-[slug]` (ej. `/propiedades/104-villa-lujo-marbella`).
    *   Al procesar la petición, extrae el `id` para realizar la búsqueda en la base de datos y valida si el slug en la URL es el correcto. Si el slug ha cambiado, realiza una redirección `301 (Moved Permanently)` a la URL actualizada para proteger la equidad de enlaces de SEO.
*   **Rutas Jerárquicas por Directorio para Búsquedas Comunes:**
    *   Crea rutas descriptivas para búsquedas pre-filtradas muy buscadas en Google, en lugar de forzar al usuario a usar filtros dinámicos.
    *   *Ejemplos:* 
        *   `/venta/villas/marbella` (mapeado dinámicamente a `/[transaccion]/[tipo]/[ciudad]`)
        *   `/alquiler/apartamentos/madrid`
    *   Usa `generateStaticParams` de Next.js para pre-renderizar estáticamente las landing pages de estas combinaciones más populares, mejorando los tiempos de respuesta drásticamente.

### Estrategias de Indexación, Sitemaps y Canonicalización
*   **Etiquetas Canónicas (`rel="canonical"`) en Páginas de Búsqueda:**
    *   Dado que las páginas de búsqueda permiten infinitas combinaciones de filtros mediante parámetros de consulta (ej. `?jardin=true&piscina=true&precioMax=900000`), corres el riesgo de generar contenido duplicado ante Google.
    *   Define siempre una URL canónica limpia en el metadata de la página de búsqueda que apunte al recurso base sin filtros secundarios o conservando solo los filtros esenciales.
*   **Generación de Sitemap Dinámico (`sitemap.ts`):**
    *   Usa la funcionalidad nativa de Next.js creando un archivo [sitemap.ts](file:///Users/jrojas/Documents/REPOSITORIOS%20GIT/repos/vibecoding/luxe-estate/app/sitemap.ts) (o ruta similar) que consulte de forma asíncrona la base de datos de Supabase.
    *   Este debe generar dinámicamente las entradas del mapa del sitio para todas las propiedades activas, indicando la última fecha de actualización (`lastmod`) y prioridades de indexación.
*   **Archivos de Control de Robots (`robots.txt`):**
    *   Genera un `robots.txt` dinámico en Next.js para evitar que los bots de motores de búsqueda indexen páginas irrelevantes (ej. `/dashboard`, `/favoritos`, `/comparar`) o bucles de filtros de búsqueda que consuman el presupuesto de rastreo (Crawl Budget).

### Datos Estructurados (Schema.org / JSON-LD)
*   **JSON-LD de Propiedad Inmobiliaria:**
    *   Genera e inyecta dinámicamente datos estructurados usando el esquema `SingleFamilyResidence`, `Apartment` o `RealEstateAgent` en las páginas de detalles.
    *   *Ejemplo de estructura:*
        ```typescript
        const jsonLd = {
          "@context": "https://schema.org",
          "@type": "SingleFamilyResidence",
          "name": propiedad.titulo,
          "description": propiedad.descripcion,
          "address": {
            "@type": "PostalAddress",
            "addressLocality": propiedad.ciudad,
            "addressRegion": propiedad.provincia,
            "addressCountry": "ES"
          },
          "offers": {
            "@type": "Offer",
            "price": propiedad.precio,
            "priceCurrency": "EUR"
          }
        };
        ```
*   **Metadatos Dinámicos y Open Graph (OG):**
    *   Define títulos optimizados y persuasivos para clics en Google: `[Tipo de Propiedad] en Venta en [Ubicación] | Luxe Estate`.
    *   Implementa generación dinámica de imágenes Open Graph (`opengraph-image.tsx`) para renderizar un banner visual dinámico (con foto de la propiedad, precio y logo de Luxe Estate) que capte la atención al compartir enlaces en redes sociales o apps de mensajería.

---

## 4. Autenticación, Autorización y Seguridad (Supabase Auth)

El manejo seguro de las sesiones de usuario y la protección de datos es fundamental para ganarse la confianza de clientes y agentes de lujo.

### Sesiones basadas en Servidor y Prevención de Flicker
*   **Autenticación en Servidor (SSR & Cookies):**
    *   Utiliza `@supabase/ssr` para configurar el almacenamiento de tokens de sesión en cookies en lugar de `localStorage`.
    *   Esto permite validar las sesiones directamente en el servidor (en Server Components y Middleware) antes de enviar el HTML al cliente, previniendo pantallas en blanco o parpadeos (Flickering) de contenido privado.
*   **Middleware de Protección de Rutas:**
    *   Implementa la validación de rutas privadas (como `/dashboard`, `/agente/*`, `/favoritos`) en el archivo `middleware.ts` de Next.js. Si un usuario no autenticado intenta acceder, es redirigido inmediatamente en el nivel de red.

### Experiencia de Usuario sin Fricciones (Auth UX)
*   **Magic Links y Proveedores Sociales (OAuth):**
    *   Dado que los compradores de propiedades de lujo valoran la simplicidad, ofrece inicio de sesión sin contraseñas mediante **Magic Links** (enlaces directos por correo) y autenticación rápida con **Google y Apple**.
*   **Persistencia de Estados Anónimos:**
    *   Permite a los usuarios marcar propiedades como favoritas *antes* de iniciar sesión utilizando almacenamiento local temporal. Una vez que se registren o inicien sesión, sincroniza silenciosamente esos favoritos con la base de datos de Supabase.

### Seguridad y Control de Acceso (RLS y Roles)
*   **Políticas de Seguridad a Nivel de Fila (RLS) en Postgres:**
    *   **Nunca** dejes las tablas de Supabase abiertas al público. Habilita RLS en todas ellas.
    *   *Ejemplo de Políticas:*
        *   `propiedades`: Lectura pública para propiedades activas; inserción/edición restringida únicamente a usuarios con rol `agente` o `admin`.
        *   `favoritos`: Los usuarios autenticados pueden leer, insertar y eliminar únicamente sus propias filas (`auth.uid() = user_id`).
*   **Validación de Permisos en el Servidor:**
    *   Para cualquier operación sensible (ej. crear una propiedad o editar datos del agente) a través de **Server Actions** o **API Routes**, vuelve a validar siempre la identidad del usuario en el backend llamando a `supabase.auth.getUser()`. Nunca confíes únicamente en la información de sesión provista por el cliente.

---

## 5. Base de Datos (Supabase / Postgres) y Modelo de Datos

Un modelo de datos optimizado garantiza búsquedas rápidas, incluso con miles de propiedades y filtros complejos.

### Índices Críticos en Base de Datos
Crea índices de tipo B-Tree en las columnas más filtradas:
*   `precio` (para rangos de precio)
*   `habitaciones` y `baños`
*   `tipo_propiedad` (Venta, Alquiler, Ático, Villa, etc.)
*   `destacado` (booleano)

### Búsquedas Geográficas e Integración de PostGIS
*   Si permites búsquedas por radio ("propiedades a menos de 5 km de mi ubicación actual"), habilita la extensión `postgis` en Supabase.
*   Usa el tipo de datos `geography(Point, 4326)` para guardar la latitud y longitud exactas.
*   Implementa consultas eficientes utilizando operadores de distancia espacial de PostgreSQL para evitar sobrecargar el cliente con cálculos matemáticos.

### Búsqueda de Texto Completo (Full-Text Search - FTS)
*   Configura índices de búsqueda de texto completo para permitir búsquedas globales en campos de dirección, título y descripción.
*   Usa diccionarios en español en PostgreSQL para manejar sinónimos, plurales y acentos de manera nativa.

---

## 6. UI/UX: Estética Premium y Micro-interacciones (Material Design 3 Soft Sage)

Siguiendo el sistema de diseño establecido en Luxe Estate (Muted Sage Green, enfoque minimalista y orgánico):

### Principios de Interfaz Premium
*   **Elevación Tonal:** No uses sombras duras (`box-shadow`) para dar profundidad a las tarjetas de propiedades. Incrementa el brillo o la calidez del color de fondo utilizando los tokens de color `surface-container-low` a `surface-container-highest` para denotar elevación (estilo Material Design 3).
*   **Imágenes Inmersivas:** Utiliza carruseles de fotos a pantalla completa en la vista de detalle con controles táctiles fluidos.
*   **Micro-animaciones de Interacción:**
    *   **Favoritos:** Transición de escala suave y pulso en el icono de corazón al guardar en favoritos.
    *   **Tarjetas:** Efecto hover sutil que incremente ligeramente la elevación tonal y expanda suavemente la escala de la imagen de fondo (`group-hover:scale-105 transition-transform duration-500`).
    *   **Filtros:** Transiciones fluidas al colapsar/expandir paneles de filtros avanzados (`transition-all duration-300`).

---

## 7. Ideas Innovadoras para Luxe Estate

Para convertir Luxe Estate en una experiencia verdaderamente vanguardista, se proponen las siguientes funcionalidades avanzadas:

1.  **Comparador de Propiedades Dinámico:**
    *   Una bandeja flotante que permita al usuario seleccionar hasta 3 propiedades y comparar lado a lado sus características técnicas (m² construidos, m² útiles, precio/m², número de habitaciones, extras como piscina o ascensor) en una tabla limpia y responsiva.
2.  **Calculadora de Hipotecas Integrada y Personalizable:**
    *   En la página de detalle, una mini-calculadora que estime las cuotas mensuales basándose en el precio de la propiedad, un porcentaje de entrada editable, la tasa de interés y el plazo en años.
3.  **Generador de Fichas PDF para Impresión/Compartir:**
    *   Un botón de "Descargar Dossier" que genere al vuelo un PDF elegante, limpio y maquetado con la marca Luxe Estate, las fotos principales, mapa de ubicación, características clave y datos del agente asignado.
4.  **Búsqueda Dibujando en el Mapa:**
    *   Integrar un mapa que permita al usuario trazar un polígono con el dedo o ratón para delimitar una zona específica y filtrar únicamente las propiedades que se encuentren dentro de esa área geográfica personalizada.
5.  **Alertas Inteligentes de Precios:**
    *   Un sistema donde el usuario pueda suscribirse a una propiedad específica y recibir un correo electrónico o notificación instantánea si el agente rebaja el precio de venta.
6.  **Recorrido Virtual 3D con Carga Diferida:**
    *   Soporte para incrustar tours en 3D (Matterport, etc.) que no afecten el rendimiento inicial de la página. El iframe del tour virtual solo debe cargarse cuando el usuario haga clic explícitamente en el botón de "Iniciar Tour Virtual".
