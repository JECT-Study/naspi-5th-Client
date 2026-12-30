import type { Holding, HoldingResponse, MyAssetResponse, MyAssets } from './asset.types';

// 서버(자산) → 화면 모양

const toHolding = (holding: HoldingResponse): Holding => ({
  stockId: holding.stockId,
  stockName: holding.stockName,
  stockColor: holding.stockColor,
  isMine: holding.treasuryStock,
  quantity: holding.quantity,
  averagePrice: holding.averagePrice,
  evaluationAmount: holding.valuation,
  profit: holding.profit,
  profitRate: holding.returnRate,
});

export const toMyAssets = (assets: MyAssetResponse): MyAssets => ({
  playerId: assets.playerId,
  totalAsset: assets.totalAsset,
  profit: assets.totalProfit,
  profitRate: assets.totalReturnRate,
  cash: assets.deposit,
  stockValue: assets.stockValuation,
  holdings: assets.holdings.map(toHolding),
});
