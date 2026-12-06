
from database import task_collection
from bson import ObjectId
import json

def debug_task(task_id):
    task = task_collection.find_one({"_id": ObjectId(task_id)})
    if task:
        # Convert ObjectId to string for JSON serialization
        task['_id'] = str(task['_id'])
        print(f"Keys in task: {list(task.keys())}")
        if 'assignedTo' in task:
            print(f"assignedTo type: {type(task['assignedTo'])}")
            print(f"assignedTo value: {task['assignedTo']}")
        else:
            print("assignedTo is MISSING")
        # print(json.dumps(task, indent=4, default=str))
    else:
        print("Task not found")

if __name__ == "__main__":
    debug_task("69dcedd807aba7f8849b0369")
