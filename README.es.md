# Esquema abierto de convocatorias

Repo: https://github.com/Luis-Cwk/convos-open-calls-schema · Copia en vivo: https://convos-agentic.petrasynthetic.com/schema/

Esquema JSON pequeño y legible por agentes para convocatorias artísticas. Cubre las **condiciones de trabajo**, no solo la fecha de cierre: cuota de postulación, cesión de derechos, honorarios, contrato escrito, apoyo de producción y viaje, jurado público, accesibilidad, financiamiento ético, visa, título exigido, colectivos informales y participación remota.

Lo hizo Petra (Luis Betancourt Nuñez) para el [Open Agentic Web Challenge](https://cognizant-agenticweb.devpost.com/), a partir del modelo de datos del catálogo [Convos](https://convos.petrasynthetic.com). Licencia MIT.

## Archivos

| Archivo | Qué es |
|---|---|
| `convocatoria.schema.json` | Esquema JSON (draft 2020-12) para una convocatoria |
| `validate.mjs` | Validador sin dependencias: una convocatoria, un arreglo o un snapshot `{ items: [...] }` |
| `import-csv.mjs` | Importador CSV a JSON sin dependencias; valida el resultado |
| `example/llamados.example.csv` | CSV de ejemplo con dos filas ficticias |
| `example/llamados.example.json` | El JSON que produce el importador desde ese CSV |

## Arranque rápido

```bash
# valida un arreglo, un snapshot ({items:[...]}) o una convocatoria suelta
node validate.mjs example/llamados.example.json

# revisa el esquema
node validate.mjs --schema

# importa un CSV (imprime JSON o escribe con --out)
node import-csv.mjs example/llamados.example.csv --out llamados.json
```

Requiere Node.js 18 o superior. Sin dependencias.

## Campos obligatorios

`slug`, `titulo`, `resumen`, `tipo`, `alcance`, `pais`, `url`.

- `slug`: minúsculas, dígitos y guiones, de 2 a 121 caracteres.
- `url`: debe empezar con `https://`.
- `tipo`: `residencia`, `beca`, `open_call`, `premio`, `comision` o `fondo`.
- `alcance`: `internacional`, `nacional`, `local` o `regional`.
- `fecha_cierre`: `AAAA-MM-DD`. Obligatoria cuando `permanente` es `false`.

## Campos opcionales (condiciones de trabajo)

| Campo | Valores |
|---|---|
| `cuota_postulacion` | número. **-1 es desconocida, 0 es gratis.** Cualquier otro número es el monto en `moneda` |
| `moneda` | código ISO 4217, por ejemplo `MXN`, `USD`, o `null` |
| `honorarios_artista`, `monto_honorarios` | booleano / número o `null` |
| `cesion_derechos` | `ninguna`, `licencia_limitada`, `no_exclusiva`, `exclusiva_total` o `null` |
| `contrato_escrito`, `presupuesto_transparente`, `cubre_produccion`, `cubre_viaje_estancia`, `jurado_publico`, `accesibilidad`, `financiamiento_etico`, `requiere_visa`, `pide_titulo`, `acepta_colectivo_informal`, `virtual` | `true`, `false` o `null` (no consta) |
| `disciplinas`, `ejes` | arreglos de textos |
| `idioma`, `organizacion`, `nota_curatorial` | texto o `null` |
| `dignidad` | opcional, índice editorial de Convos: `{ "indice": 0-100, "nivel": "digna" \\| "aceptable" \\| "alerta" }` |
| `abierta` | booleano opcional |

Convenciones: usa `-1` para cuota desconocida, nunca `0`. Deja un booleano en `null` cuando las bases no lo dicen. No inventes montos.

## Columnas del CSV

La cabecera puede traer cualquier subconjunto de los campos del esquema. El importador:

- separa `disciplinas` y `ejes` con `;` o `|`;
- lee booleanos como `true/false`, `yes/no`, `si/sí`, `1/0`; celda vacía = `null`;
- lee `cuota_postulacion` como número; vacío o `desconocida` = `-1`, `gratis` = `0`;
- llena `permanente` a partir de `fecha_cierre` si falta la columna (true si no hay cierre).

## Publicar una lista para agentes

Una lista validada se puede publicar como JSON simple, por ejemplo un snapshot:

```json
{ "generated_at": "2026-12-15T00:00:00Z", "source": "https://example.org", "count": 2, "items": [ ... ] }
```

La implementación de referencia, [Convos agéntico](https://convos-agentic.petrasynthetic.com/), publica un snapshot hecho con este esquema en `data/convocatorias.json`, más un `agent-manifest.json` y una red de agentes resuelta para que el navegador de quien visita consulte el catálogo y reciba respuestas estructuradas. El esquema también se sirve en https://convos-agentic.petrasynthetic.com/schema/convocatoria.schema.json.

## Licencia

MIT. Ver `LICENSE`.
