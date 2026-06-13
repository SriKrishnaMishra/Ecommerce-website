def create_tracking(order):
    """Mock tracking provider: returns a fake tracking id."""
    return f"TRACK-{order.pk:06d}"
