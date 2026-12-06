import React from 'react';
import styles from "../Dashboard.module.css";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";

const Paichart = ({ Data }) => {
  const pieData = [
    { name: "Total", count: Data?.Total_task, color: '#2196F3' },
    { name: "Over Due", count: Data?.Over_Due, color: "#ef4444" },
    { name: "Completed", count: Data?.Completed, color: "#4CAF50" },
    { name: "In Progress", count: Data?.In_Progress, color: "#FFC107" },
    { name: "Closed", count: Data?.Closed, color: "#6366f1" },
  ];



  return (
    <div className={styles.chartBox}>
      <h4 className='mb-2' >Task Distribution</h4>
      <div style={{ width: '100%', height: 270 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={pieData}
              innerRadius={80}
              outerRadius={110}
              paddingAngle={5}
              dataKey="count"
            >
              {pieData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
            <Legend
              verticalAlign="bottom"
              iconType="circle"
              layout="horizontal"
              wrapperStyle={{ paddingTop: '20px' }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export default Paichart;