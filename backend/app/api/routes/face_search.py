"""
Face Search — Scaffolded, Not Yet Enabled.

This endpoint exists as a placeholder for future implementation.
Full face search requires: a facial recognition library (e.g., DeepFace),
GPU or cloud-based inference, explicit user consent flow, and privacy-compliant
data retention policies. These are not implemented in this version.
"""
from fastapi import APIRouter, HTTPException

router = APIRouter(prefix="/gallery", tags=["Face Search"])


@router.post("/{slug}/face-search")
async def face_search(slug: str):
    raise HTTPException(
        status_code=503,
        detail=(
            "Face search is not enabled in this deployment. "
            "This feature requires additional configuration."
        ),
    )
