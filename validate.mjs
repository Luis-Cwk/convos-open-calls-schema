#!/usr/bin/env node
// Valida convocatorias contra el esquema abierto, sin dependencias.
// Uso:
//   node validate.mjs archivo.json          (arreglo, objeto {items:[...]} o una sola convocatoria)
//   node validate.mjs --schema              (revisa que convocatoria.schema.json sea JSON valido y muestre sus campos)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = path.dirname(fileURLToPath(import.meta.url));

export const TIPOS = ["residencia", "beca", "open_call", "premio", "comision", "fondo"];
export const ALCANCES = ["internacional", "nacional", "local", "regional"];
export const CESION = ["ninguna", "licencia_limitada", "no_exclusiva", "exclusiva_total", null];
export const BOOLEANOS = [
  "honorarios_artista", "contrato_escrito", "presupuesto_transparente", "cubre_produccion",
  "cubre_viaje_estancia", "jurado_publico", "accesibilidad", "financiamiento_etico",
  "requiere_visa", "pide_titulo", "acepta_colectivo_informal", "virtual",
];
const esBoolONull = (v) => v === true || v === false || v === null || v === undefined;

// Valida una convocatoria. Devuelve una lista de errores (vacia si esta bien).
export function validateCall(c, idx = -1) {
  const out = [];
  const who = c?.slug ? String(c.slug) : `item ${idx}`;
  const err = (msg) => out.push(`${who}: ${msg}`);
  if (!c || typeof c !== "object" || Array.isArray(c)) { err("no es un objeto"); return out; }
  for (const k of ["slug", "titulo", "resumen", "tipo", "alcance", "pais", "url"]) {
    if (c[k] === undefined || c[k] === null || c[k] === "") err(`falta ${k}`);
  }
  if (!/^[a-z0-9][a-z0-9-]{1,120}$/.test(c.slug || "")) err("slug invalido (minusculas, numeros y guiones)");
  if (!c.titulo || c.titulo.length < 3) err("titulo vacio o corto");
  if (!c.resumen || c.resumen.length < 20) err("resumen vacio o corto (min 20)");
  if (!/^https:\/\//.test(c.url || "")) err("url no es https");
  if (!TIPOS.includes(c.tipo)) err(`tipo invalido: ${c.tipo}`);
  if (!ALCANCES.includes(c.alcance)) err(`alcance invalido: ${c.alcance}`);
  if (typeof c.cuota_postulacion !== "number") err("cuota_postulacion no es numero (-1 si es desconocida)");
  if (c.moneda !== null && c.moneda !== undefined && !/^[A-Z]{3}$/.test(c.moneda)) err(`moneda invalida: ${c.moneda}`);
  if (c.fecha_cierre && !/^\d{4}-\d{2}-\d{2}$/.test(c.fecha_cierre)) err(`fecha_cierre invalida: ${c.fecha_cierre}`);
  if (c.permanente === false && !c.fecha_cierre) err("sin fecha_cierre y permanente es false");
  if (!CESION.includes(c.cesion_derechos ?? null)) err(`cesion_derechos invalida: ${c.cesion_derechos}`);
  for (const campo of BOOLEANOS) if (!esBoolONull(c[campo])) err(`${campo} no es booleano ni null`);
  if (c.disciplinas !== undefined && !Array.isArray(c.disciplinas)) err("disciplinas no es arreglo");
  if (c.ejes !== undefined && !Array.isArray(c.ejes)) err("ejes no es arreglo");
  if (c.monto_honorarios !== null && c.monto_honorarios !== undefined && typeof c.monto_honorarios !== "number") err("monto_honorarios no es numero");
  if (c.dignidad !== undefined) {
    if (!c.dignidad || !Number.isInteger(c.dignidad.indice) || c.dignidad.indice < 0 || c.dignidad.indice > 100) err("dignidad.indice fuera de rango");
    if (!["digna", "aceptable", "alerta"].includes(c.dignidad?.nivel)) err("dignidad.nivel invalido");
  }
  return out;
}

function main() {
  const arg = process.argv[2];
  if (!arg || arg === "--help" || arg === "-h") {
    console.log("Uso: node validate.mjs <archivo.json>   |   node validate.mjs --schema");
    process.exit(0);
  }
  if (arg === "--schema") {
    const s = JSON.parse(fs.readFileSync(path.join(AQUI, "convocatoria.schema.json"), "utf8"));
    console.log("esquema valido:", s.title);
    console.log("campos requeridos:", s.required.join(", "));
    console.log("campos opcionales:", Object.keys(s.properties).filter((k) => !s.required.includes(k)).join(", "));
    process.exit(0);
  }
  const data = JSON.parse(fs.readFileSync(arg, "utf8"));
  let items = Array.isArray(data) ? data : Array.isArray(data.items) ? data.items : [data];
  let errores = [];
  items.forEach((c, i) => errores.push(...validateCall(c, i)));
  if (data.count !== undefined && data.items && data.count !== data.items.length) errores.push(`count ${data.count} no coincide con items ${data.items.length}`);
  console.log(`validadas ${items.length} convocatorias`);
  console.log(errores.length ? `ERRORES:\n- ${errores.slice(0, 60).join("\n- ")}` : "en verde");
  process.exit(errores.length ? 1 : 0);
}

const invokedDirectly = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (invokedDirectly) main();
