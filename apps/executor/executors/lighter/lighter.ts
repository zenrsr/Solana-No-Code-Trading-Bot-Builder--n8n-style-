import { config, getLighterUrl } from "../../config";
import { createLogger } from "../../utils/logger";

const logger = createLogger('Lighter');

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

// Order types from Lighter SDK
const ORDER_TYPE_LIMIT = 0;
const ORDER_TYPE_MARKET = 1;

// Time in force types
const TIME_IN_FORCE_IOC = 0;  // Immediate or Cancel - used for market orders
const TIME_IN_FORCE_GTT = 1;  // Good Till Time

async function checkSignerHealth(): Promise<boolean> {
    try {
        const response = await fetch(`${config.LIGHTER_SIGNER_URL}/health`, {
            method: 'GET',
            signal: AbortSignal.timeout(5000)  // 5 second timeout
        });
        return response.ok;
    } catch (error) {
        logger.warn('Signer health check failed', { url: config.LIGHTER_SIGNER_URL, error: String(error) });
        return false;
    }
}

export async function executeLighter(
    asset: "SOL" | "BTC" | "ETH",
    qty: number,
    type: "LONG" | "SHORT",
    API_KEY: string,
    ACCOUNT_INDEX: number,
    API_KEY_INDEX: number
): Promise<{ success: boolean; orderResult?: any; error?: string }> {
    const baseUrl = getLighterUrl();
    logger.info(`Executing ${type} order for ${qty} ${asset}`, {
        baseUrl,
        accountIndex: ACCOUNT_INDEX,
        apiKeyIndex: API_KEY_INDEX,
        signerUrl: config.LIGHTER_SIGNER_URL
    });

    // Validate required credentials
    if (!API_KEY) {
        return { success: false, error: 'No API key provided. Please enter your Lighter private key.' };
    }
    if (API_KEY.length !== 80) {
        return { success: false, error: `Invalid API Key length. Expected 80 characters, got ${API_KEY.length}.` };
    }
    if (ACCOUNT_INDEX === undefined || ACCOUNT_INDEX === null || ACCOUNT_INDEX < 0) {
        return { success: false, error: 'Account Index is required and must be non-negative.' };
    }
    if (API_KEY_INDEX === undefined || API_KEY_INDEX === null || API_KEY_INDEX < 0) {
        return { success: false, error: 'API Key Index is required and must be non-negative.' };
    }

    // Check signer health before proceeding
    const isSignerHealthy = await checkSignerHealth();
    if (!isSignerHealthy) {
        return { success: false, error: `Lighter signer service unavailable at ${config.LIGHTER_SIGNER_URL}. Please ensure the Python signer is running.` };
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

        // Market orders use IOC (Immediate or Cancel) with expiry = 0
        const orderExpiry = 0;

        logger.info(`Placing ${isAsk ? 'SELL' : 'BUY'} MARKET order`, {
            baseAmount,
            marketIndex,
            price
        });

        // Call Python signer service
        const response = await fetch(`${config.LIGHTER_SIGNER_URL}/create-order`, {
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
                price,
                isAsk,
                orderType: ORDER_TYPE_MARKET,
                timeInForce: TIME_IN_FORCE_IOC,
                reduceOnly: 0,
                triggerPrice: 0,
                orderExpiry
            })
        });

        const result = await response.json() as any;

        if (!result.success) {
            logger.error(`Order failed response from signer`, { error: result.error });
            return { success: false, error: result.error };
        }

        logger.info(`Order successful!`, { txHash: result.txResponse?.hash });
        return { success: true, orderResult: result };
    } catch (error: any) {
        logger.error(`Order execution exception`, { error: error.message || error });
        return { success: false, error: error.message || String(error) };
    }
}