import { createLogger } from "./utils/logger";

const logger = createLogger('Config');

interface Config {
    MONGO_URL: string;
    USE_TESTNET: boolean;
    LIGHTER_SIGNER_URL: string;
    NODE_ENV: 'development' | 'production' | 'test';
    LOG_LEVEL: 'debug' | 'info' | 'warn' | 'error';
    BACKEND_URL: string;
}

function validateEnv(): Config {
    const MONGO_URL = process.env.MONGO_URL;
    if (!MONGO_URL) {
        logger.error('Missing MONGO_URL environment variable');
        process.exit(1);
    }

    const USE_TESTNET = process.env.USE_TESTNET === 'true';

    // Default to localhost:5001 if not specified
    const LIGHTER_SIGNER_URL = process.env.LIGHTER_SIGNER_URL || 'http://localhost:5001';

    const NODE_ENV = (process.env.NODE_ENV as Config['NODE_ENV']) || 'development';
    const LOG_LEVEL = (process.env.LOG_LEVEL as Config['LOG_LEVEL']) || 'info';

    // Default to localhost:3000 if not specified
    const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3000';

    return {
        MONGO_URL,
        USE_TESTNET,
        LIGHTER_SIGNER_URL,
        NODE_ENV,
        LOG_LEVEL,
        BACKEND_URL
    };
}

export const config = validateEnv();

// Re-export getLighterUrl helper as it was in the original config concept
export function getLighterUrl(): string {
    return config.USE_TESTNET
        ? "https://testnet.zklighter.elliot.ai"
        : "https://api.lighter.xyz"; // Assuming mainnet URL, adjust if needed
}
