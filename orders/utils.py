def calculate_shipping_cost(total, method='standard'):
    """Simple shipping cost rules:
    - free if total >= 50
    - standard: 5
    - express: 15
    """
    try:
        total = float(total)
    except Exception:
        total = 0
    if total >= 50:
        return 0
    if method == 'express':
        return 15
    return 5
