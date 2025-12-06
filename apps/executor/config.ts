// Executor Configuration
// Toggle between testnet and mainnet environments

const USE_TESTNET = process.env.USE_TESTNET === 'true' || process.env.USE_TESTNET === '1';

// Hyperliquid URLs
const HYPERLIQUID_MAINNET_URL = 'https://api.hyperliquid.xyz';
const HYPERLIQUID_TESTNET_URL = 'https://api.hyperliquid-testnet.xyz';

// Backpack URLs
const BACKPACK_MAINNET_URL = 'https://api.backpack.exchange';
// Note: Backpack uses same API but with Solana devnet for testing

// Lighter URLs (API endpoints, not frontend)
const LIGHTER_MAINNET_URL = 'https://mainnet.zklighter.elliot.ai';
const LIGHTER_TESTNET_URL = 'https://testnet.zklighter.elliot.ai';

export const config = {
    isTestnet: USE_TESTNET,

    hyperliquid: {
        apiUrl: process.env.HYPERLIQUID_API_URL || (USE_TESTNET ? HYPERLIQUID_TESTNET_URL : HYPERLIQUID_MAINNET_URL),
    },

    backpack: {
        apiUrl: process.env.BACKPACK_API_URL || BACKPACK_MAINNET_URL,
    },

    lighter: {
        apiUrl: process.env.LIGHTER_API_URL || (USE_TESTNET ? LIGHTER_TESTNET_URL : LIGHTER_MAINNET_URL),
    },
} as const;

// Helper functions
export function getHyperliquidUrl(): string {
    return config.hyperliquid.apiUrl;
}

export function getBackpackUrl(): string {
    return config.backpack.apiUrl;
}

export function getLighterUrl(): string {
    return config.lighter.apiUrl;
}

// Market symbols mapping for each exchange
export const MARKETS = {
    hyperliquid: {
        BTC: 'BTC',
        ETH: 'ETH',
        SOL: 'SOL',
    },
    backpack: {
        BTC: 'BTC_USDC',
        ETH: 'ETH_USDC',
        SOL: 'SOL_USDC',
    },
    lighter: {
        BTC: { marketId: 1, qtyDecimals: 100000 },
        ETH: { marketId: 0, qtyDecimals: 10000 },
        SOL: { marketId: 2, qtyDecimals: 1000 },
    },
} as const;

export type SupportedAsset = 'BTC' | 'ETH' | 'SOL';
export type TradeType = 'LONG' | 'SHORT';

console.log(`[Config] Running in ${USE_TESTNET ? 'TESTNET' : 'MAINNET'} mode`);
