from pymongo import MongoClient
import os
from dotenv import load_dotenv
load_dotenv()
MONGODB_URL = os.getenv("MONGODB_URL")
DATABASE_NAME = os.getenv("DATABASE_NAME", "BHMDayforce")
client = MongoClient(
    MONGODB_URL,
    connectTimeoutMS=5000,
    serverSelectionTimeoutMS=5000
)
db = client[DATABASE_NAME]           
user_collection  = db["users"]   
Admin_collection  = db["Admin"]   
task_collection = db['tasksmanage'] 
files_collection = db['files'] 
Attendance_collection = db['Attendance'] 
Holidays_collection = db['holidaysCanlender']
Leave_collection = db['Leave'] 
notification_collection = db['notifications']

def ensure_indexes():
    try:
        Admin_collection.create_index("email")
        user_collection.create_index("email")
        task_collection.create_index([("dueDate", 1), ("status", 1)])
        task_collection.create_index([("status", 1)])
        task_collection.create_index([("CreatedBy", 1), ("_id", -1)])
        task_collection.create_index([("assignedTo.useremail", 1), ("_id", -1)])
        task_collection.create_index([("CreatedBy", 1), ("status", 1), ("_id", -1)])
        task_collection.create_index([("assignedTo.useremail", 1), ("status", 1), ("_id", -1)])
        task_collection.create_index([("project", 1)])
        task_collection.create_index([("createdAt", -1)])
        files_collection.create_index([("uploadedBy", 1), ("_id", -1)])
        files_collection.create_index([("taskname", 1)])
        files_collection.create_index([("uploadedAt", -1)])
        Attendance_collection.create_index([("userdetails.id", 1), ("Date", -1)])
        Leave_collection.create_index([("email", 1), ("createdAt", -1)])
        Leave_collection.create_index([("status", 1)])
        Leave_collection.create_index([("startDate", 1)])
        notification_collection.create_index([("recipientEmail", 1), ("createdAt", -1)])
        notification_collection.create_index([("recipientEmail", 1), ("isRead", 1)])
    except Exception as e:
        print(f"Error ensuring database indexes: {e}")
