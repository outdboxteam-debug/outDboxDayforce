from database import Holidays_collection
from datetime import datetime 
from fastapi.responses import JSONResponse
from fastapi.encoders import jsonable_encoder


class HolidaysService:


    def get_all_holiday_list():
        try:
            HolidaysData = list(Holidays_collection.find())
           
        
            for holiday in HolidaysData:
                if "_id" in holiday:
                    holiday["id"] = str(holiday.pop("_id"))

            return JSONResponse(
                status_code=200,
                content=jsonable_encoder({
                    "data":HolidaysData
                })
            )
        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})
