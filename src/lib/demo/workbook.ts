import { strFromU8, unzipSync } from "fflate";

const weekdays = ["segunda", "terca", "quarta", "quinta", "sexta", "sabado", "domingo"];
const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

export type WorkbookWorkout = {
  week: number;
  day: number;
  minutes: number;
  description: string;
};

function xml(source: Uint8Array | undefined) {
  if (!source) throw new Error("A estrutura da planilha Excel está incompleta.");
  const doc = new DOMParser().parseFromString(strFromU8(source), "application/xml");
  if (doc.querySelector("parsererror")) throw new Error("A planilha Excel contém dados inválidos.");
  return doc;
}

function columnIndex(address: string) {
  return [...(address.match(/^[A-Z]+/)?.[0] ?? "")].reduce((sum, char) => sum * 26 + char.charCodeAt(0) - 64, 0);
}

function readRows(file: Uint8Array) {
  const parts = unzipSync(file, { filter: ({ name, originalSize }) =>
    originalSize <= 4_000_000 && /^xl\/(workbook\.xml|_rels\/workbook\.xml\.rels|sharedStrings\.xml|worksheets\/sheet\d+\.xml)$/.test(name),
  });
  const book = xml(parts["xl/workbook.xml"]);
  const sheet = [...book.getElementsByTagName("sheet")].find((item) =>
    normalize(item.getAttribute("name") ?? "") === "planilha personalizada"
  );
  if (!sheet) throw new Error('A aba "Planilha Personalizada" não foi encontrada.');
  const ref = sheet.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships", "id");
  const relations = xml(parts["xl/_rels/workbook.xml.rels"]);
  const target = [...relations.getElementsByTagName("Relationship")].find((relation) => relation.getAttribute("Id") === ref)?.getAttribute("Target");
  if (!target) throw new Error("A aba da planilha está inacessível.");
  const path = target.startsWith("/") ? target.slice(1) : `xl/${target}`;
  const strings = parts["xl/sharedStrings.xml"] ? [...xml(parts["xl/sharedStrings.xml"]).getElementsByTagName("si")] : [];
  return [...xml(parts[path]).getElementsByTagName("row")].map((row) => {
    const values: Record<number, string> = {};
    for (const cell of row.getElementsByTagName("c")) {
      const index = columnIndex(cell.getAttribute("r") ?? "");
      const value = cell.getElementsByTagName("v")[0]?.textContent ?? "";
      const type = cell.getAttribute("t");
      values[index] = type === "s" ? strings[Number(value)]?.textContent ?? "" :
        type === "inlineStr" ? cell.getElementsByTagName("is")[0]?.textContent ?? "" : value;
    }
    return values;
  });
}

export function readApprovedWorkouts(file: Uint8Array): WorkbookWorkout[] {
  const rows = readRows(file);
  const headerIndex = rows.findIndex((row) => Object.values(row).some((cell) => normalize(cell) === "semana"));
  if (headerIndex < 0) throw new Error("O cabeçalho Semana não foi encontrado.");
  const headers = Object.entries(rows[headerIndex]);
  const weekColumn = Number(headers.find(([, value]) => normalize(value) === "semana")?.[0]);
  const dayColumns = weekdays.map((day) => Number(headers.find(([, value]) =>
    normalize(value).replace(/[- ]feira$/, "") === day)?.[0]));
  if (dayColumns.some(Number.isNaN)) throw new Error("Confira se os sete dias estão no cabeçalho.");

  const workouts: WorkbookWorkout[] = [];
  for (const row of rows.slice(headerIndex + 1)) {
    const week = Number(row[weekColumn]?.match(/^(?:Semana\s*)?(\d+)/i)?.[1]);
    if (!Number.isInteger(week) || week < 1 || week > 104) continue;
    for (const [day, column] of dayColumns.entries()) {
      const description = row[column]?.trim();
      if (!description || !/\b(?:aq\.|aquecimento)\s*[:·]?\s*\d+/i.test(description)) continue;
      const minutes = Number(description.match(/^(?:total\s*[:·]?\s*)?(\d+)\s*min/i)?.[1]);
      if (!Number.isInteger(minutes) || minutes <= 0 || !/\b(?:solto|cool\s*down|volta\s+[àa]\s+calma)\b/i.test(description)) {
        throw new Error(`Não consegui ler duração e etapas na semana ${week}, ${weekdays[day]}.`);
      }
      workouts.push({ week, day, minutes, description });
    }
  }
  if (!workouts.length) throw new Error("Nenhum treino de corrida com aquecimento foi encontrado.");
  return workouts;
}
