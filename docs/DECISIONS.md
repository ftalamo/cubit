# Decisiones

Registro de decisiones no cubiertas por los docs. Formato: fecha · decisión · motivo.

## 2026-11-30 · Nunito autohospedada desde `@fontsource-variable/nunito` con `next/font/local`

**Decisión:** en vez de `next/font/google`, se carga el archivo `woff2` del paquete npm `@fontsource-variable/nunito`
mediante `next/font/local`.
**Motivo:** el resultado es el mismo (fuente autohospedada, sin requests en runtime), pero además el build no
depende de descargar desde Google Fonts, así funciona en CI/entornos sin acceso a esos dominios.

## 2026-11-30 · CSP estática con `'unsafe-inline'` en `script-src` y `style-src`

**Decisión:** la CSP se define en `next.config.ts` (sin nonces). Todo se restringe a `'self'`; solo se permite
`'unsafe-inline'` para scripts y estilos.
**Motivo:** Next.js inyecta scripts inline de arranque; usar nonces obliga a render dinámico en cada request y
desactiva el prerender estático (más lento y sin caché CDN). Como la app no carga contenido de terceros ni
usuarios externos, el riesgo práctico es bajo y lo importante del no negociable —cero orígenes externos— se
cumple. Revisable más adelante con SRI experimental de Next.js.

## 2026-11-30 · Narración mínima en la Fase 0

**Decisión:** se agrega `src/lib/audio/speak.ts` (una sola función, cancela la narración anterior) y
`voice.ts` (elige voz es-CL → es-419/MX/US → es-ES).
**Motivo:** la definición de "terminado" exige audio para todo texto del niño, y la portada ya tiene texto.
El módulo de audio completo (cola, efectos, MP3) sigue en la Fase 2A.

## 2026-11-30 · `@types/node` 22

**Decisión:** se usa `@types/node@^22` en vez del `^20` que genera `create-next-app`.
**Motivo:** Vitest 5 exige `@types/node` ≥ 22 como peer; además coincide con Node 22 en CI.
