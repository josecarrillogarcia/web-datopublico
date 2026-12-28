/**
 * @datopublico/etl - ETL Pipeline para DatoPublico.cl
 *
 * Uso:
 *   npm run etl:legislativo    → Ejecuta pipeline legislativo completo
 *   npm run etl:compras AAAA-MM → Resume las órdenes de compra de cada mes
 *   npm run etl:presupuesto AAAA-MM → Resume el gasto por ministerio hasta ese mes
 *   npm run etl:licitaciones AAAA-MM → Cuenta oferentes en los doce meses que terminan en ese
 *   npm run etl:simce          → Resume los resultados Simce por grado y comuna
 *   npm run etl:urgencias AAAA → Resume la última semana de atenciones de urgencia
 *   npm run etl:fondo-comun    → Resume el Fondo Común Municipal por comuna
 *   npm run etl:discovery      → Ejecuta solo discovery de boletines
 */

// Legislativo
export { runDiscovery } from './etls/legislativo/discovery.js';
export { runDiputados } from './etls/legislativo/diputados.js';
export { runSenado } from './etls/legislativo/senado.js';
export { runProyectos } from './etls/legislativo/proyectos.js';
export { runHistoricalDetails } from './etls/legislativo/historical-details.js';
export { runSenadoDetails } from './etls/legislativo/senado-details.js';
