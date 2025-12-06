import { config, getLighterUrl } from "../../config";

export const MARKETS = {
    "BTC": {
        "marketId": 1,
        "qtyDecimals": 100000,
        "maxPrice": 999999999,  // Max price in Lighter's format
    },
    "ETH": {
        "marketId": 0,
        "qtyDecimals": 10000,
        "maxPrice": 999999999,
    },
    "SOL": {
        "marketId": 2,
        "qtyDecimals": 1000,
        "maxPrice": 999999999,
    }
}

// Python signer service URL
const SIGNER_SERVICE_URL = process.env.LIGHTER_SIGNER_URL || 'http://localhost:5001';

// Order types from Lighter SDK
const ORDER_TYPE_LIMIT = 0;
const ORDER_TYPE_MARKET = 1;

// Time in force types
const TIME_IN_FORCE_IOC = 0;  // Immediate or Cancel - used for market orders
const TIME_IN_FORCE_GTT = 1;  // Good Till Time

export async function executeLighter(
    asset: "SOL" | "BTC" | "ETH",
    qty: number,
    type: "LONG" | "SHORT",
    API_KEY: string,
    ACCOUNT_INDEX: number = 270,  // User's account index from testnet
    API_KEY_INDEX: number = 2     // User's API key index
): Promise<{ success: boolean; orderResult?: any; error?: string }> {
    const baseUrl = getLighterUrl();
    console.log(`[Lighter] Executing ${type} order for ${qty} ${asset}`);
    console.log(`[Lighter] Using ${config.isTestnet ? 'TESTNET' : 'MAINNET'}: ${baseUrl}`);
    console.log(`[Lighter] Account Index: ${ACCOUNT_INDEX}, API Key Index: ${API_KEY_INDEX}`);
    console.log(`[Lighter] Private Key provided: ${API_KEY ? `Yes (${API_KEY.length} chars)` : 'NO - MISSING!'}`);
    console.log(`[Lighter] Using Python Signer Service: ${SIGNER_SERVICE_URL}`);

    if (!API_KEY) {
        return { success: false, error: 'No API key provided' };
    }

    try {
        const market = MARKETS[asset];
        const marketIndex = market.marketId;
        const isAsk = type === "SHORT";
        const baseAmount = Math.round(qty * market.qtyDecimals);

        // For market orders:
        // - BUY orders use max price to ensure execution
        // - SELL orders use min price (1) to ensure execution
        const price = isAsk ? 1 : market.maxPrice;

        // Calculate 28-day expiry (seconds since epoch)
        const orderExpiry = Math.floor(Date.now() / 1000) + (28 * 24 * 60 * 60);

        console.log(`[Lighter] Placing ${isAsk ? 'SELL' : 'BUY'} order for ${baseAmount} baseAmount on market ${marketIndex}`);
        console.log(`[Lighter] Using price: ${price} (${isAsk ? 'min for sell' : 'max for buy'})`);
        console.log(`[Lighter] Order expiry: ${new Date(orderExpiry * 1000).toISOString()}`);

        // Call Python signer service
        const response = await fetch(`${SIGNER_SERVICE_URL}/create-order`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                url: baseUrl,
                privateKey: API_KEY,
                accountIndex: ACCOUNT_INDEX,
                apiKeyIndex: API_KEY_INDEX,
                marketIndex,
                clientOrderIndex: Math.floor(Math.random() * 1000000),
                baseAmount,
                price,  // Use market-appropriate price
                isAsk,
                orderType: ORDER_TYPE_MARKET,
                timeInForce: TIME_IN_FORCE_GTT,  // Good Till Time - orders stay open until filled or expired
                reduceOnly: 0,
                triggerPrice: 0,
                orderExpiry  // 28-day expiry
            })
        });

        const result = await response.json() as any;

        if (!result.success) {
            console.error(`[Lighter] Order failed:`, result.error);
            return { success: false, error: result.error };
        }

        console.log(`[Lighter] Order successful!`, result);
        return { success: true, orderResult: result };
    } catch (error: any) {
        console.error(`[Lighter] Order failed:`, error.message || error);
        return { success: false, error: error.message || String(error) };
    }
}