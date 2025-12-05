from fastapi import WebSocket
from fastapi_websocket_pubsub import PubSubClient

client = PubSubClient()

async def notify_anomaly(websocket: WebSocket, data: dict):
    await client.publish(["anomalies"], data)