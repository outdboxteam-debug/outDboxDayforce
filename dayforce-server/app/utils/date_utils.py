from datetime import datetime, timedelta
import pytz

IST = pytz.timezone("Asia/Kolkata")

def get_date_range(filter_label, start_date=None, end_date=None):
    """
    Returns (start_date, end_date) as strings in YYYY-MM-DD format.
    """
    now = datetime.now(IST)
    today = now.strftime("%Y-%m-%d")
    
    if filter_label == "last_week":
        start = (now - timedelta(days=7)).strftime("%Y-%m-%d")
        return start, today
    
    elif filter_label == "last_2_weeks":
        start = (now - timedelta(days=14)).strftime("%Y-%m-%d")
        return start, today
        
    elif filter_label == "last_month":
        start = (now - timedelta(days=30)).strftime("%Y-%m-%d")
        return start, today
        
    elif filter_label == "last_2_months":
        start = (now - timedelta(days=60)).strftime("%Y-%m-%d")
        return start, today
        
    elif filter_label == "custom" and start_date and end_date:
        return start_date, end_date
        
    return None, None
