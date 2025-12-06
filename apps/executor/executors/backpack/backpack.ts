// Backpack Exchange Executor
// Uses ED25519 signing for authentication

import * as ed from '@noble/ed25519';
import { config, type SupportedAsset, type TradeType, MARKETS } from '../../config';

const DEFAULT_WINDOW = 5000;

interface BackpackCredentials {
    apiKey: string;     // Base64 encoded public key
    apiSecret: string;  // Base64 encoded private key (seed)
}

// Sign a message using ED25519
async function signMessage(message: string, privateKeyBase64: string): Promise<string> {
    const privateKeyBytes = Buffer.from(privateKeyBase64, 'base64');
    const messageBytes = new TextEncoder().encode(message);
    const signature = await ed.signAsync(messageBytes, privateKeyBytes);
    return Buffer.from(signature).toString('base64');
}

// Build the signing string according to Backpack docs
function buildSigningString(
    instruction: string,
    params: Record<string, string | number>,
    timestamp: number,
    window: number = DEFAULT_WINDOW
): string {
    // Sort params alphabetically
    const sortedKeys = Object.keys(params).sort();
    const paramString = sortedKeys
        .map(key => `${key}=${params[key]}`)
        .join('&');

    return `instruction=${instruction}&${paramString}&timestamp=${timestamp}&window=${window}`;
}

export async function executeBackpack(
    symbol: SupportedAsset,
    quantity: number,
    type: TradeType,
    credentials: BackpackCredentials
): Promise<{ success: boolean; orderResult?: any; error?: string }> {
    console.log(`[Backpack] Executing ${type} order for ${quantity} ${symbol}`);
    console.log(`[Backpack] Using API URL: ${config.backpack.apiUrl}`);

    try {
        const timestamp = Date.now();
        const marketSymbol = MARKETS.backpack[symbol]; // e.g., "SOL_USDC"

        // Backpack uses "Bid" for buy and "Ask" for sell
        const side = type === 'LONG' ? 'Bid' : 'Ask';

        // Order parameters
        const orderParams = {
            orderType: 'Market',
            quantity: quantity.toString(),
            side,
            symbol: marketSymbol,
        };

        // Build signing string
        const signingString = buildSigningString('orderExecute', orderParams, timestamp);
        console.log(`[Backpack] Signing string: ${signingString}`);

        // Sign the message
        const signature = await signMessage(signingString, credentials.apiSecret);

        // Make API request
        const response = await fetch(`${config.backpack.apiUrl}/api/v1/order`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-API-Key': credentials.apiKey,
                'X-Signature': signature,
                'X-Timestamp': timestamp.toString(),
                'X-Window': DEFAULT_WINDOW.toString(),
            },
            body: JSON.stringify(orderParams),
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(`API Error: ${JSON.stringify(result)}`);
        }

        console.log(`[Backpack] Order result:`, JSON.stringify(result, null, 2));

        return {
            success: true,
            orderResult: result,
        };
    } catch (error: any) {
        console.error(`[Backpack] Order failed:`, error.message || error);
        return {
            success: false,
            error: error.message || String(error),
        };
    }
}
