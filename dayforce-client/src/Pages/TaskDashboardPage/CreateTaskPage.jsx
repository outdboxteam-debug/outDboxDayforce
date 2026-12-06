import React from 'react'
import CreateTask from '../../Components/TaskDashboard/task/CreateTask'
import { useParams } from 'react-router-dom'
const CreateTaskPage = () => {
  const { task } = useParams()
  return (
    <>
      <CreateTask taskParams={task} />
    </>
  )
}

export default CreateTaskPage