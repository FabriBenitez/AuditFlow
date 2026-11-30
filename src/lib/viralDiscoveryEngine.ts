import { getTikTokCreativeCenterTrends, CreativeCenterTrendItem } from './tiktokCreativeCenter';
import { scrapeCompetitorProfile, CompetitorAnalysisResult } from './socialScraper';
import { detectNicheFromText } from './nicheBenchmarks';

export interface ViralDiscoveryOutput {
  nicheDetected: string;
  creativeCenterBenchmarks: CreativeCenterTrendItem[];
  competitorProfileAnalysis?: CompetitorAnalysisResult;
  sourcingPipeline: {
    method1: {
      name: 'TikTok Creative Center Inspiration Engine';
      status: 'active';
      metricsTracked: ['Tasa de finalización a 6s', 'CTR oficial', 'Ganchos con mayor retención'];
    };
    method2: {
      name: 'Apify & Cloud Social Scraper Engine';
      status: 'active';
      mode: 'live_competitor_analysis';
    };
  };
}

/**
 * Motor Unificado de Descubrimiento Viral (Método 1 + Método 2)
 */
export async function discoverViralBenchmarks(params: {
  productName: string;
  nicheOrText?: string;
  competitorProfile?: string;
}): Promise<ViralDiscoveryOutput> {
  const textToScan = `${params.productName} ${params.nicheOrText || ''}`;
  const nicheId = detectNicheFromText(textToScan);

  // 1. Método 1: TikTok Creative Center Inspiration Engine
  const creativeCenterBenchmarks = getTikTokCreativeCenterTrends(nicheId);

  // 2. Método 2: Apify / Cloud Scraper para el competidor
  let competitorProfileAnalysis: CompetitorAnalysisResult | undefined = undefined;
  if (params.competitorProfile && params.competitorProfile.trim().length > 1) {
    competitorProfileAnalysis = await scrapeCompetitorProfile(params.competitorProfile.trim());
  }

  return {
    nicheDetected: nicheId,
    creativeCenterBenchmarks,
    competitorProfileAnalysis,
    sourcingPipeline: {
      method1: {
        name: 'TikTok Creative Center Inspiration Engine',
        status: 'active',
        metricsTracked: ['Tasa de finalización a 6s', 'CTR oficial', 'Ganchos con mayor retención']
      },
      method2: {
        name: 'Apify & Cloud Social Scraper Engine',
        status: 'active',
        mode: 'live_competitor_analysis'
      }
    }
  };
}
