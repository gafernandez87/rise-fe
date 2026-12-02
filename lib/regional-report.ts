export const regionalReportPdf = "/informes/informe-regional-rise-claac.pdf";

export const countryReportPages: Record<string, number | undefined> = {
  chile: 49, colombia: 51, honduras: 53, mexico: 55, brasil: 57, argentina: 59,
};

export const reportFigures = [
  {
    value: "85 %", page: 15,
    es: "del territorio mexicano llegó a estar afectado por la sequía en el momento más crítico de 2025.",
    en: "of Mexico’s territory was affected by drought at its peak in 2025.",
    pt: "do território mexicano chegou a ser afetado pela seca no momento mais crítico de 2025.",
  },
  {
    value: "≈ 81 %", page: 20,
    es: "de la población de América Central y del Sur vive en ciudades, donde se concentra la exposición de personas e infraestructura.",
    en: "of people in Central and South America live in cities, concentrating the exposure of people and infrastructure.",
    pt: "da população da América Central e do Sul vive em cidades, onde se concentra a exposição de pessoas e infraestrutura.",
  },
  {
    value: "< ⅓", page: 31,
    es: "de los informes bienales de transparencia presentados por países de la región incluyen indicadores específicos para agricultura o bosques en sus marcos de seguimiento.",
    en: "of biennial transparency reports submitted by countries in the region include specific indicators for agriculture or forests in their monitoring frameworks.",
    pt: "dos relatórios bienais de transparência apresentados por países da região incluem indicadores específicos para agricultura ou florestas em seus sistemas de monitoramento.",
  },
] as const;
