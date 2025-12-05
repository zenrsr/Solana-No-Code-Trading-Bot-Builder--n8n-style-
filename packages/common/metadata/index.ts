
export type PriceTriggerMetadata = {
    asset: string, // asset  = SOL
    price: number, // price = 150000000
    decimals: number // decimals = 6
}

export type TimerTriggerMetadata = {
    timer: number
}

export const SUPPORTED_TRIGGER = [
    {
        id: 'timer',
        title: "Timer",
        description: "Trigger the workflow at a specific time",
    },
    {
        id: 'price-trigger',
        title: "Price",
        description: "Trigger the workflow when the price of a token changes",
    }
]

export const SUPPORTED_ASSETS = ['BTC', 'ETH', 'SOL']

export const SUPPORTED_ACTIONS = [
    {
        id: 'hyperliquid',
        title: "Hyperliquid",
        description: "Place a trade on Hyperliquid",
    },
    {
        id: 'backpack',
        title: "Backpack",
        description: "Place a trade on Backpack",
    },
    {
        id: 'lighter',
        title: "Lighter",
        description: "Place a trade on Lighter",
    }
]

export type TradingMetadata = {
    type: 'LONG' | 'SHORT',
    quantity: number,
    symbol: typeof SUPPORTED_ASSETS[number]

}