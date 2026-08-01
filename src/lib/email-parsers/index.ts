import type { RetailerEmailParser } from "./types"
import { walmartParser } from "./walmart"
import { costcoParser } from "./costco"
import { ebGamesParser } from "./ebgames"
import { pokemonCenterParser } from "./pokemon-center"

export type { ParsedOrder, ParsedOrderItem, RetailerEmailParser } from "./types"

const parsers: Record<string, RetailerEmailParser> = {
  walmart: walmartParser,
  costco: costcoParser,
  "eb-games": ebGamesParser,
  "pokemon-center": pokemonCenterParser,
}

export function getParserForRetailer(retailerSlug: string): RetailerEmailParser | undefined {
  return parsers[retailerSlug]
}
