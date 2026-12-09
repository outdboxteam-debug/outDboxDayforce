from fastapi.responses import JSONResponse
from fastapi.encoders import jsonable_encoder
from database import files_collection, Admin_collection
from datetime import datetime
import pytz

IST = pytz.timezone("Asia/Kolkata")


class fileService:
    @staticmethod
    def upload_files_disabled():
        return JSONResponse(
            status_code=400,
            content={"error": "Binary file/image upload is disabled. Please provide links/URLs instead."},
        )

    @staticmethod
    def save_links(links: list[str], fileId: str, taskname: str, payload: dict):
        try:
            clean_links = [link.strip() for link in links if isinstance(link, str) and link.strip()]
            if not clean_links:
                return JSONResponse(status_code=400, content={"error": "At least one valid link is required"})

            file_data = {
                "fileId": fileId,
                "files": clean_links,
                "fileName": clean_links,
                "taskname": taskname,
                "uploadedBy": payload["email"],
                "uploadedAt": datetime.now(IST),
            }
            files_collection.insert_one(file_data)
            return JSONResponse(status_code=201, content={"message": "Links saved successfully"})
        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})

    @staticmethod
    def get_file_by_id(fileId):
        try:
            file_data = files_collection.find_one({"fileId": fileId})
            if not file_data:
                return JSONResponse(status_code=404, content={"message": "File not found"})

            return JSONResponse(content={"files": file_data["files"], "fileData": jsonable_encoder(file_data)})

        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})

    @staticmethod
    def get_file(file_id: str):
        return JSONResponse(
            status_code=410,
            content={"message": "Binary file storage is disabled; attachments are stored as external links."},
        )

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

            
