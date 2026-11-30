from fastapi import WebSocket
from typing import Dict, Set
import json


class ConnectionManager:
    """
    Manages active WebSocket connections grouped by wedding_id.
    Provides broadcast capability to all clients watching a given wedding.
    """

    def __init__(self):
        self.active_connections: Dict[str, Set[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, wedding_id: str):
        """Accept a new WebSocket connection and register it under wedding_id."""
        await websocket.accept()
        if wedding_id not in self.active_connections:
            self.active_connections[wedding_id] = set()
        self.active_connections[wedding_id].add(websocket)

    def disconnect(self, websocket: WebSocket, wedding_id: str):
        """Remove a disconnected WebSocket from the registry."""
        if wedding_id in self.active_connections:
            self.active_connections[wedding_id].discard(websocket)
            if not self.active_connections[wedding_id]:
                del self.active_connections[wedding_id]

    async def broadcast_to_wedding(self, wedding_id: str, message: dict):
        """
        Send a JSON message to all active connections for a wedding.
        Dead connections are silently removed.
        """
        if wedding_id not in self.active_connections:
            return
        dead: Set[WebSocket] = set()
        for ws in list(self.active_connections[wedding_id]):
            try:
                await ws.send_text(json.dumps(message))
            except Exception:
                dead.add(ws)
        for ws in dead:
            self.active_connections[wedding_id].discard(ws)
        if not self.active_connections.get(wedding_id):
            self.active_connections.pop(wedding_id, None)

    def connection_count(self, wedding_id: str) -> int:
        """Return the number of active connections for a wedding."""
        return len(self.active_connections.get(wedding_id, set()))


# Singleton instance shared across the app
manager = ConnectionManager()
