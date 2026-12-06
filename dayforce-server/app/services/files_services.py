from fastapi.responses import  JSONResponse,StreamingResponse
from fastapi.encoders import jsonable_encoder
from database import files_collection ,db,Admin_collection
from fastapi import UploadFile
import time
from datetime import datetime
from gridfs import GridFS
from bson import ObjectId

fs = GridFS(db)
import pytz
IST = pytz.timezone("Asia/Kolkata")

class fileService:
    @staticmethod
    def upload_files(files: list[UploadFile], fileId, taskname, payload):
        try:
            saved_files = []
            fileNames =[]
            for file in files:
                file_content = file.file.read()
                file_id = fs.put(file_content, filename=file.filename, content_type=file.content_type)
                filename = f"{file.filename}_{time.time()}"
                fileNames.append(filename)
                saved_files.append(str(file_id))  # Store file ID instead of filename

            # Store metadata in the database
            file_data = {
                "fileId": fileId,
                "files": saved_files,# Store GridFS file IDs
                "fileName": fileNames,
                "taskname": taskname,
                "uploadedBy": payload["email"],
                "uploadedAt": datetime.now(IST)
            }
            files_collection.insert_one(file_data)

            return JSONResponse(status_code=201, content={"message": "File uploaded successfully"})

        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})

    @staticmethod
    def get_file_by_id(fileId):
        try:
            file_data = files_collection.find_one({"fileId": fileId})
            if not file_data:
                return JSONResponse(status_code=404, content={"message": "File not found"})

            return JSONResponse(content={"files": file_data["files"], "fileData": jsonable_encoder(file_data, custom_encoder={ObjectId: str})})

        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})

    @staticmethod
    def get_file(file_id: str):
        try:
            if not ObjectId.is_valid(file_id):
                return JSONResponse(status_code=404, content={"message": "File not found"})

            file_obj = fs.get(ObjectId(file_id))
            return StreamingResponse(
                file_obj,
                media_type=file_obj.content_type,
                headers={"Content-Disposition": f"attachment; filename={file_obj.filename}"}
            )

        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})

    @staticmethod
    def get_files_uploaded_by_user(payload, page):
        try:
            skip = int(page) * 5
            AdminData = list(Admin_collection.find({"email": payload["email"]}))
            query = { "taskname": {"$ne": "ProfileImage"}}
            if AdminData:
                query = {"taskname": {"$ne": "ProfileImage"}}
            else:
                query={"uploadedBy": payload["email"],"taskname": {"$ne": "ProfileImage"}}
            total_reports = files_collection.count_documents(query)
            if skip > total_reports:
                return JSONResponse(
                    status_code=404, content={"Total_Reports": total_reports,})
            user_files = list(
                files_collection.find(query)
                .skip(skip)
                .limit(5).sort({"_id": -1 }).allow_disk_use(True)
            )
            total_Doc = 0
            total_tasks=list(set(file["taskname"] for file in user_files))
            for file in user_files:
                if "_id" in file:
                    file["id"] = str(file.pop("_id"))
                total_Doc += len(file["files"])

            return JSONResponse(
                status_code=200,
                content=jsonable_encoder({
                    "Reports": user_files,
                    "Total_Reports": total_reports,
                    "Total_Documents": total_Doc,
                    "Total_Task":len(total_tasks),
                    "skip": skip,
                }),
            )

        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})

    @staticmethod
    def get_files_search_by_user(payload, page, input, Date):
        try:
            skip = int(page) * 5
            AdminData = list(Admin_collection.find({"email": payload["email"]}))
            query = {}
            if AdminData:
                query = {}
            else:
                query = {"uploadedBy": payload["email"]}
            if input:
                query["$or"] = [
                    {"taskname": {"$regex": input, "$options": "i"}},
                    {"uploadedBy": {"$regex": input, "$options": "i"}},
                   {"files": {"$elemMatch": {"$regex": input, "$options": "i"}}}
                ]
            if Date:
                try:
                    start_date = datetime.strptime(Date, "%Y-%m-%d")
                    end_date = start_date.replace(hour=23, minute=59, second=59)
                    query["uploadedAt"] = {"$gte": start_date, "$lte": end_date}
                except ValueError:
                    return JSONResponse(status_code=400, content={"error": "Invalid date format. Use YYYY-MM-DD."})

            query["taskname"] = {"$ne": "ProfileImage"}
            total_reports = files_collection.count_documents(query)

            if skip >= total_reports:
                return JSONResponse(status_code=404, content={"Total_Reports": total_reports})

            user_files = list(files_collection.find(query).skip(skip).limit(5).sort({"_id": -1 }).allow_disk_use(True))

            total_Doc = 0
            total_tasks = list(set(file["taskname"] for file in user_files))

            for file in user_files:
                if "_id" in file:
                    file["id"] = str(file.pop("_id"))
                total_Doc += len(file.get("files", []))

            return JSONResponse(
                status_code=200,
                content=jsonable_encoder({
                    "Reports": user_files,
                    "Total_Reports": total_reports,
                    "Total_Documents": total_Doc,
                    "Total_Task": len(total_tasks),
                    "skip": skip,
                }),
            )

        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})

            
