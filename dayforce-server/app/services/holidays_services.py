from database import Holidays_collection, Admin_collection
from fastapi.responses import JSONResponse
from fastapi.encoders import jsonable_encoder


class HolidaysService:
    @staticmethod
    def _is_admin(payload: dict) -> bool:
        return bool(payload and Admin_collection.find_one({"email": payload.get("email")}))

    @staticmethod
    def get_all_holiday_list():
        try:
            HolidaysData = list(Holidays_collection.find())
            for holiday in HolidaysData:
                if "_id" in holiday:
                    holiday["id"] = str(holiday.pop("_id"))

            return JSONResponse(
                status_code=200,
                content=jsonable_encoder({"data": HolidaysData}),
            )
        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})

    @staticmethod
    def add_holiday(item: dict, payload: dict):
        try:
            if not HolidaysService._is_admin(payload):
                return JSONResponse(status_code=403, content={"error": "Admin access required"})

            name = (item.get("name") or "").strip()
            date = (item.get("date") or "").strip()
            h_type = (item.get("type") or "Mandatory").strip()
            if not name or not date:
                return JSONResponse(status_code=400, content={"error": "Holiday name and date are required"})

            docs = list(Holidays_collection.find({}))
            if not docs:
                Holidays_collection.insert_one({
                    "holidays": [{"name": name, "date": date, "type": h_type}]
                })
            else:
                doc = docs[0]
                holidays = list(doc.get("holidays") or [])
                if any(h.get("date") == date and h.get("name", "").lower() == name.lower() for h in holidays):
                    return JSONResponse(status_code=400, content={"error": "Holiday already exists for this date"})
                holidays.append({"name": name, "date": date, "type": h_type})
                holidays.sort(key=lambda x: x.get("date", ""))
                Holidays_collection.update_one({"_id": doc["_id"]}, {"$set": {"holidays": holidays}})

            return JSONResponse(status_code=201, content={"message": "Holiday added successfully"})
        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})

    @staticmethod
    def update_holiday(data: dict, payload: dict):
        try:
            if not HolidaysService._is_admin(payload):
                return JSONResponse(status_code=403, content={"error": "Admin access required"})

            orig_date = (data.get("originalDate") or "").strip()
            orig_name = (data.get("originalName") or "").strip()
            name = (data.get("name") or "").strip()
            date = (data.get("date") or "").strip()
            h_type = (data.get("type") or "Mandatory").strip()
            if not name or not date:
                return JSONResponse(status_code=400, content={"error": "Holiday name and date are required"})

            docs = list(Holidays_collection.find({}))
            if not docs:
                return JSONResponse(status_code=404, content={"error": "Holiday calendar not found"})

            doc = docs[0]
            holidays = list(doc.get("holidays") or [])
            updated = False
            for h in holidays:
                if h.get("date") == orig_date and h.get("name") == orig_name:
                    h["name"] = name
                    h["date"] = date
                    h["type"] = h_type
                    updated = True
                    break

            if not updated:
                return JSONResponse(status_code=404, content={"error": "Holiday not found"})

            holidays.sort(key=lambda x: x.get("date", ""))
            Holidays_collection.update_one({"_id": doc["_id"]}, {"$set": {"holidays": holidays}})
            return JSONResponse(status_code=200, content={"message": "Holiday updated successfully"})
        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})

    @staticmethod
    def delete_holiday(date: str, name: str, payload: dict):
        try:
            if not HolidaysService._is_admin(payload):
                return JSONResponse(status_code=403, content={"error": "Admin access required"})

            docs = list(Holidays_collection.find({}))
            if not docs:
                return JSONResponse(status_code=404, content={"error": "Holiday calendar not found"})

            doc = docs[0]
            holidays = list(doc.get("holidays") or [])
            new_holidays = [h for h in holidays if not (h.get("date") == date and h.get("name") == name)]
            if len(new_holidays) == len(holidays):
                return JSONResponse(status_code=404, content={"error": "Holiday not found"})

            Holidays_collection.update_one({"_id": doc["_id"]}, {"$set": {"holidays": new_holidays}})
            return JSONResponse(status_code=200, content={"message": "Holiday deleted successfully"})
        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})
