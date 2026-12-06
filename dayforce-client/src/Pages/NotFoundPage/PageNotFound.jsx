import React from 'react'
import PageNotFoundImg from '../../assets/Images/pagenot found.png'
import { useNavigate } from 'react-router-dom'
const PageNotFound = ({message}) => {
  const navigate = useNavigate()
  return (
    <div style={{
      height:message?"100vh":"70vh" , display: 'flex', flexDirection: 'column',
      gap: '10px', alignItems: 'center', justifyContent: 'center',width:'calc(80% - 20px)', margin:'20px auto'
    }} >
      <img src={PageNotFoundImg} alt="page not found" width='400px' height='250px' />
      {message ? <>
        <h1 style={{
          color: '#111827', fontSize: '30px',
          fontWeight: '700', fontFamily: 'Roboto, sans-serif'
        }} >
          {message}</h1>
        <button onClick={() => navigate('/')}
          style={{
            fontSize: '18px', fontWeight: '500',
            fontFamily: 'Roboto, sans-serif', background: '#04383f',
            padding: '10px 20px', color: 'white', borderRadius: '10px'
          }}
        >Back to Home page</button></> : <>
        <h1 style={{
          color: '#111827', fontSize: '30px',
          fontWeight: '700', fontFamily: 'Roboto, sans-serif'
        }} >
          No Task Created yet!</h1>
        <p style={{
          fontSize: '18px', color: '#4B5563',
          fontFamily: 'Roboto, sans-serif'
        }} >
          Ready to get organized? Create your first task and start tracking tasks efficiently.</p>
        <button onClick={() => navigate('/MyTasks/create')}
          style={{
            fontSize: '18px', fontWeight: '500',
            fontFamily: 'Roboto, sans-serif', background: '#04383f',
            padding: '10px 20px', color: 'white', borderRadius: '10px'
          }}
        >Create you first task</button></>}
    </div>
  )
}

export default PageNotFound