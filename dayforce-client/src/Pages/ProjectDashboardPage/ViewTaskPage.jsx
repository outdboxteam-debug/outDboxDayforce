import React from 'react'
import { useParams, useLocation } from 'react-router-dom'
import ViewTask from '../../Components/ProjectDashboard/ViewTask'
const ViewTaskPage = () => {
  const { taskid } = useParams()
  const location = useLocation()
  const showTaskData = location.state?.showTaskData || {}

  return (
    <div className="w-full h-full min-h-screen overflow-x-hidden">
      <ViewTask
        taskId={taskid}
        showTaskData={showTaskData}
      />
    </div>
  )
}

export default ViewTaskPage