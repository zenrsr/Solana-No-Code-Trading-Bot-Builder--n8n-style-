// Hyperliquid Executor
// Uses IOC (Immediate or Cancel) limit orders to simulate market orders

import { Hyperliquid } from 'hyperliquid';
import { config, type SupportedAsset, type TradeType, MARKETS } from '../../config';

const SLIPPAGE_PERCENT = 0.5; // 0.5% slippage tolerance for market-like orders

export async function executeHyperliquid(
    symbol: SupportedAsset,
    quantity: number,
    type: TradeType,
    privateKey: string
): Promise<{ success: boolean; orderResult?: any; error?: string }> {
    console.log(`[Hyperliquid] Executing ${type} order for ${quantity} ${symbol}`);
    console.log(`[Hyperliquid] Using ${config.isTestnet ? 'TESTNET' : 'MAINNET'}`);

    try {
        // Initialize SDK with private key
        const sdk = new Hyperliquid({
            privateKey,
            testnet: config.isTestnet,
        });

        // Wait for SDK connection
        await sdk.connect();

        // Get current market price for limit price calculation
        const allMids = await sdk.info.getAllMids();
        const coin = MARKETS.hyperliquid[symbol];
        const currentPrice = parseFloat(allMids[coin] || '0');

        if (currentPrice === 0) {
            throw new Error(`Could not get price for ${coin}`);
        }

        console.log(`[Hyperliquid] Current ${symbol} price: $${currentPrice}`);

        // Calculate limit price with slippage
        // For LONG (buy): price slightly higher to ensure fill
        // For SHORT (sell): price slightly lower to ensure fill
        const is_buy = type === 'LONG';
        const slippageMultiplier = is_buy
            ? (1 + SLIPPAGE_PERCENT / 100)
            : (1 - SLIPPAGE_PERCENT / 100);
        const limit_px = currentPrice * slippageMultiplier;

        console.log(`[Hyperliquid] Placing ${is_buy ? 'BUY' : 'SELL'} order at limit price: $${limit_px.toFixed(2)}`);

        // Place order using IOC (Immediate or Cancel) for market-like behavior
        const orderResult = await sdk.exchange.placeOrder({
            coin,
            is_buy,
            sz: quantity,
            limit_px,
            order_type: { limit: { tif: 'Ioc' } }, // IOC = market-like
            reduce_only: false,
        });

        console.log(`[Hyperliquid] Order result:`, JSON.stringify(orderResult, null, 2));

        // Disconnect SDK
        await sdk.disconnect();

        return {
            success: true,
            orderResult,
        };
    } catch (error: any) {
        console.error(`[Hyperliquid] Order failed:`, error.message || error);
        return {
            success: false,
            error: error.message || String(error),
        };
    }
}
