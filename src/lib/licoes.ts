/* Resolvedor ÚNICO de lições por ID: indexa unidades fixas do currículo E as
   trilhas customizadas (Ultra Max) do estado. Toda abertura de lição na UI
   (abrir, retomar, revisão, erros, histórico) passa por aqui — nunca por um
   indexador que só enxergue as unidades fixas. */
import { units, type Lesson } from '@/data/curriculum'
import type { TrilhaCustom } from '@/stores/useAppStore'

let indiceFixas: Map<string, Lesson> | null = null

function indiceFixasMemo(): Map<string, Lesson> {
  if (!indiceFixas) {
    indiceFixas = new Map<string, Lesson>()
    for (const u of units) {
      for (const l of u.lessons) indiceFixas.set(l.id, l)
    }
  }
  return indiceFixas
}

/**
 * Acha uma lição por ID em unidades fixas e nas trilhas custom.
 * A 1ª ocorrência vence (IDs de lições fixas nunca colidem com os de custom:
 * custom usa `ul-` prefixado).
 */
export function resolverLicao(
  lessonId: string,
  trilhasCustom: TrilhaCustom[],
): Lesson | undefined {
  if (!lessonId) return undefined
  const fixa = indiceFixasMemo().get(lessonId)
  if (fixa) return fixa
  for (const t of trilhasCustom) {
    const achou = t.licoes.find((l) => l.id === lessonId)
    if (achou) return achou
  }
  return undefined
}

/** Unidade dona da lição (para título na UI); fixas vêm do currículo, custom do título da trilha. */
export function unidadeDeLicao(
  lessonId: string,
  trilhasCustom: TrilhaCustom[],
): { titulo: string } | undefined {
  for (const u of units) {
    if (u.lessons.some((l) => l.id === lessonId)) return u
  }
  for (const t of trilhasCustom) {
    if (t.licoes.some((l) => l.id === lessonId)) return { titulo: t.titulo }
  }
  return undefined
}
