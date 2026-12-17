# Open Calls Schema

Repo: https://github.com/Luis-Cwk/convos-open-calls-schema · Live copy: https://convos-agentic.petrasynthetic.com/schema/

A small, agent-legible JSON Schema for art open calls. It covers **working conditions**, not only the deadline: submission fee, rights, artist fees, written contract, production and travel support, public jury, accessibility, ethical funding, visa, degree requirement, informal collectives and remote participation.

Built by Petra (Luis Betancourt Nuñez) for the [Open Agentic Web Challenge](https://cognizant-agenticweb.devpost.com/), from the data model of the [Convos](https://convos.petrasynthetic.com) catalogue. MIT license.

## Files

| File | What it is |
|---|---|
| `convocatoria.schema.json` | JSON Schema (draft 2020-12) for one open call |
| `validate.mjs` | Zero-dependency validator for one call, an array, or a snapshot `{ items: [...] }` |
| `import-csv.mjs` | Zero-dependency CSV to JSON importer that validates the result |
| `example/llamados.example.csv` | Example CSV with two fictional rows |
| `example/llamados.example.json` | The JSON that the importer produces from that CSV |

## Quick start

```bash
# validate an array, a snapshot ({items:[...]}) or a single call
node validate.mjs example/llamados.example.json

# check the schema itself
node validate.mjs --schema

# import a CSV (prints JSON to stdout, or writes it with --out)
node import-csv.mjs example/llamados.example.csv --out calls.json
```

Requirements: Node.js 18 or newer. No dependencies.

## Required fields

`slug`, `titulo`, `resumen`, `tipo`, `alcance`, `pais`, `url`.

- `slug`: lowercase letters, digits and hyphens, 2 to 121 characters.
- `url`: must start with `https://`.
- `tipo`: `residencia`, `beca`, `open_call`, `premio`, `comision` or `fondo`.
- `alcance`: `internacional`, `nacional`, `local` or `regional`.
- `fecha_cierre`: `YYYY-MM-DD`. Required when `permanente` is `false`.

## Optional fields (working conditions)

| Field | Values |
|---|---|
| `cuota_postulacion` | number. **-1 means unknown, 0 means free.** Any other number is the amount in `moneda` |
| `moneda` | ISO 4217 code, e.g. `MXN`, `USD`, or `null` |
| `honorarios_artista`, `monto_honorarios` | boolean / number or `null` |
| `cesion_derechos` | `ninguna`, `licencia_limitada`, `no_exclusiva`, `exclusiva_total` or `null` |
| `contrato_escrito`, `presupuesto_transparente`, `cubre_produccion`, `cubre_viaje_estancia`, `jurado_publico`, `accesibilidad`, `financiamiento_etico`, `requiere_visa`, `pide_titulo`, `acepta_colectivo_informal`, `virtual` | `true`, `false` or `null` (unknown / not stated) |
| `disciplinas`, `ejes` | arrays of strings |
| `idioma`, `organizacion`, `nota_curatorial` | string or `null` |
| `dignidad` | optional, Convos's editorial index: `{ "indice": 0-100, "nivel": "digna" \\| "aceptable" \\| "alerta" }` |
| `abierta` | optional boolean |

Conventions: use `-1` for an unknown fee, never `0`. Leave a boolean as `null` when the call does not say. Do not invent amounts.

## CSV columns

The header can use any subset of the schema fields. The importer:

- splits `disciplinas` and `ejes` on `;` or `|`;
- reads booleans as `true/false`, `yes/no`, `si/sí`, `1/0`; an empty cell becomes `null`;
- reads `cuota_postulacion` as a number; empty or `desconocida` becomes `-1`, `gratis` becomes `0`;
- fills `permanente` from `fecha_cierre` when the column is missing (true if there is no closing date).

## Publishing a list for agents

A list of validated calls can be published as a plain JSON file, for example a snapshot:

```json
{ "generated_at": "2026-12-15T00:00:00Z", "source": "https://example.org", "count": 2, "items": [ ... ] }
```

The reference implementation, [Convos agéntico](https://convos-agentic.petrasynthetic.com/), publishes a snapshot built with this schema at `data/convocatorias.json`, plus an `agent-manifest.json` and a resolved agent network so a visitor's browser can query the catalogue and get structured answers. The schema is also served at https://convos-agentic.petrasynthetic.com/schema/convocatoria.schema.json.

## License

MIT. See `LICENSE`.
