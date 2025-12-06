"""
Lighter Signer Microservice
Provides a simple HTTP API for signing Lighter exchange transactions using the official Python SDK.
Uses aiohttp for native async support required by the Lighter SDK.
"""

import os
import json
import asyncio
from aiohttp import web
from lighter import SignerClient
from dotenv import load_dotenv

load_dotenv()

# Cache signer clients by account key
signer_clients = {}

async def get_or_create_client(url: str, private_key: str, account_index: int, api_key_index: int):
    """Get cached client or create new one"""
    cache_key = f"{url}:{account_index}:{api_key_index}"
    
    if cache_key not in signer_clients:
        print(f"[Signer] Creating new client for account {account_index}, api key {api_key_index}")
        signer_clients[cache_key] = SignerClient(
            url=url,
            account_index=account_index,
            api_private_keys={api_key_index: private_key}
        )
        print(f"[Signer] Client created successfully")
    
    return signer_clients[cache_key]

async def health(request):
    return web.json_response({"status": "ok"})

async def create_order(request):
    """
    Create a market order on Lighter exchange
    """
    try:
        data = await request.json()
        print(f"[Signer] Received create-order request: {data}")
        
        url = data['url']
        private_key = data['privateKey']
        account_index = data['accountIndex']
        api_key_index = data['apiKeyIndex']
        
        market_index = data['marketIndex']
        base_amount = data['baseAmount']
        price = data.get('price', 0)
        is_ask = data.get('isAsk', False)
        order_type = data.get('orderType', SignerClient.ORDER_TYPE_MARKET)
        time_in_force = data.get('timeInForce', SignerClient.ORDER_TIME_IN_FORCE_IMMEDIATE_OR_CANCEL)
        reduce_only = data.get('reduceOnly', 0)
        trigger_price = data.get('triggerPrice', 0)
        client_order_index = data.get('clientOrderIndex', int.from_bytes(os.urandom(6), 'big'))
        # For IOC orders, use expiry 0. For others, use default 28-day expiry
        order_expiry = data.get('orderExpiry', SignerClient.DEFAULT_IOC_EXPIRY if time_in_force == 0 else SignerClient.DEFAULT_28_DAY_ORDER_EXPIRY)
        
        client = await get_or_create_client(url, private_key, account_index, api_key_index)
        
        print(f"[Signer] Calling create_order with market={market_index}, amount={base_amount}, isAsk={is_ask}, expiry={order_expiry}")
        
        result = await client.create_order(
            market_index=market_index,
            client_order_index=client_order_index,
            base_amount=base_amount,
            price=price,
            is_ask=is_ask,
            order_type=order_type,
            time_in_force=time_in_force,
            reduce_only=reduce_only,
            trigger_price=trigger_price,
            order_expiry=order_expiry
        )
        
        print(f"[Signer] create_order result: {result}")
        
        _, tx_response, error = result
        
        if error:
            print(f"[Signer] Order error: {error}")
            return web.json_response({
                "success": False,
                "error": str(error)
            }, status=400)
        
        print(f"[Signer] Order successful: {tx_response}")
        return web.json_response({
            "success": True,
            "txResponse": {
                "code": tx_response.code if tx_response else None,
                "hash": str(tx_response.tx_hash) if tx_response and tx_response.tx_hash else None
            }
        })
            
    except Exception as e:
        import traceback
        traceback.print_exc()
        return web.json_response({
            "success": False,
            "error": str(e)
        }, status=500)

async def cancel_order(request):
    """Cancel an existing order"""
    try:
        data = await request.json()
        
        url = data['url']
        private_key = data['privateKey']
        account_index = data['accountIndex']
        api_key_index = data['apiKeyIndex']
        
        market_index = data['marketIndex']
        order_index = data['orderIndex']
        
        client = await get_or_create_client(url, private_key, account_index, api_key_index)
        
        result = await client.cancel_order(
            market_index=market_index,
            order_index=order_index
        )
        
        _, tx_response, error = result
        
        if error:
            return web.json_response({
                "success": False,
                "error": str(error)
            }, status=400)
        
        return web.json_response({
            "success": True,
            "txResponse": {
                "code": tx_response.code if tx_response else None,
                "hash": str(tx_response.tx_hash) if tx_response and tx_response.tx_hash else None
            }
        })
            
    except Exception as e:
        import traceback
        traceback.print_exc()
        return web.json_response({
            "success": False,
            "error": str(e)
        }, status=500)

async def on_shutdown(app):
    """Cleanup on shutdown"""
    print("[Signer] Shutting down, checking clients...")
    # Add cleanup logic if exposed by SDK
    print("[Signer] Shutdown complete")

def create_app():
    app = web.Application()
    app.on_shutdown.append(on_shutdown)
    app.router.add_get('/health', health)
    app.router.add_post('/create-order', create_order)
    app.router.add_post('/cancel-order', cancel_order)
    return app

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5001))
    print(f"Starting Lighter Signer Service on port {port}")
    app = create_app()
    web.run_app(app, host='0.0.0.0', port=port)
