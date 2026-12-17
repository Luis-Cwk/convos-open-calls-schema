#!/usr/bin/env node
// Importador CSV -> JSON de convocatorias, sin dependencias.
// Uso:
//   node import-csv.mjs example/llamados.example.csv
//   node import-csv.mjs mi.csv --out convocatorias.json
// Columnas: cualquier subconjunto de los campos del esquema (ver README).
// Listas (disciplinas, ejes): separalas con ; o |
// Booleanos: true/false, yes/no, si/sí, 1/0; vacio = null
// cuota_postulacion: numero, vacio o "desconocida" = -1 (desconocida), "0"/"gratis" = 0
import fs from "node:fs";
import { validateCall } from "./validate.mjs";

export function parseCsv(text) {
  const rows = [];
  let row = [], field = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; } else quoted = false;
      } else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") { row.push(field); field = ""; }
    else if (ch === "\n") { row.push(field); rows.push(row); row = []; field = ""; }
    else if (ch === "\r") { /* ignore */ }
    else field += ch;
  }
  if (field.length || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim() !== ""));
}

const BOOL = {
  "true": true, "yes": true, "y": true, "si": true, "sí": true, "1": true, "verdadero": true,
  "false": false, "no": false, "n": false, "0": false, "falso": false,
};
const nullify = (v) => (v === undefined || String(v).trim() === "" ? null : String(v).trim());
function toBool(v) {
  const s = String(v ?? "").trim().toLowerCase();
  if (s === "" || s === "null" || s === "desconocido" || s === "unknown") return null;
  if (s in BOOL) return BOOL[s];
  throw new Error(`booleano invalido: ${v}`);
}
function toNumber(v) {
  const s = String(v ?? "").trim();
  if (s === "") return null;
  const n = Number(s.replace(",", "."));
  if (!Number.isFinite(n)) throw new Error(`numero invalido: ${v}`);
  return n;
}
function toCuota(v) {
  const s = String(v ?? "").trim().toLowerCase();
  if (s === "" || s === "desconocida" || s === "desconocido" || s === "unknown") return -1;
  if (s === "gratis" || s === "gratuita" || s === "free") return 0;
  const n = Number(s.replace(",", "."));
  if (!Number.isFinite(n)) throw new Error(`cuota invalida: ${v}`);
  return n;
}
function toList(v) {
  const s = String(v ?? "").trim();
  if (!s) return [];
  return s.split(/[;|]/).map((x) => x.trim()).filter(Boolean);
}
const STRINGS = ["slug", "titulo", "resumen", "url", "organizacion", "pais", "tipo", "alcance", "fecha_cierre", "moneda", "cesion_derechos", "idioma", "nota_curatorial"];
const BOOLEANS = ["honorarios_artista", "contrato_escrito", "presupuesto_transparente", "cubre_produccion", "cubre_viaje_estancia", "jurado_publico", "accesibilidad", "financiamiento_etico", "requiere_visa", "pide_titulo", "acepta_colectivo_informal", "virtual"];

function rowToCall(headers, cells) {
  const raw = Object.fromEntries(headers.map((h, i) => [h, cells[i] ?? ""]));
  const c = {};
  for (const k of STRINGS) if (k in raw) { const v = nullify(raw[k]); if (v !== null) c[k] = v; }
  for (const k of BOOLEANS) if (k in raw) c[k] = toBool(raw[k]);
  if ("monto_honorarios" in raw) c.monto_honorarios = toNumber(raw.monto_honorarios);
  if ("cuota_postulacion" in raw) c.cuota_postulacion = toCuota(raw.cuota_postulacion);
  if ("disciplinas" in raw) c.disciplinas = toList(raw.disciplinas);
  if ("ejes" in raw) c.ejes = toList(raw.ejes);
  if ("permanente" in raw && String(raw.permanente).trim() !== "") c.permanente = toBool(raw.permanente);
  else c.permanente = !raw.fecha_cierre || String(raw.fecha_cierre).trim() === "";
  if ("abierta" in raw) c.abierta = toBool(raw.abierta);
  return c;
}

export function importCsv(text) {
  const rows = parseCsv(text.replace(/^\uFEFF/, ""));
  if (!rows.length) return [];
  const headers = rows[0].map((h) => h.trim().toLowerCase());
  const out = [];
  for (let i = 1; i < rows.length; i++) {
    try { out.push(rowToCall(headers, rows[i])); }
    catch (e) { throw new Error(`fila ${i + 1}: ${e.message}`); }
  }
  return out;
}

function main() {
  const args = process.argv.slice(2);
  const file = args.find((a) => !a.startsWith("--"));
  if (!file || args.includes("--help")) {
    console.log("Uso: node import-csv.mjs <archivo.csv> [--out archivo.json]");
    process.exit(file ? 0 : 1);
  }
  const outIdx = args.indexOf("--out");
  const outFile = outIdx >= 0 ? args[outIdx + 1] : null;
  const items = importCsv(fs.readFileSync(file, "utf8"));
  let errores = [];
  items.forEach((c, i) => errores.push(...validateCall(c, i)));
  console.log(`importadas ${items.length} convocatorias`);
  if (errores.length) { console.log(`ERRORES:\n- ${errores.slice(0, 40).join("\n- ")}`); process.exit(1); }
  const json = JSON.stringify(items, null, 2);
  if (outFile) { fs.writeFileSync(outFile, json + "\n", "utf8"); console.log("escrito", outFile); }
  else console.log(json);
}
import { fileURLToPath } from "node:url";
import path from "node:path";
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
