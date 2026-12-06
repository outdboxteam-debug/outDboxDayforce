import React from 'react'
import styles from "../Dashboard.module.css";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

const Barchart = ({ Data }) => {
  const barData = [
    { name: "Total", count: Data?.Total_task, color: '#4169E1' },
    { name: "Over Due ", count: Data?.Over_Due, color: '#FF0000' },
    { name: "Completed", count: Data?.Completed, color: '#32CD32' },
    { name: "In Progress", count: Data?.In_Progress, color: '#FFD700' },
    { name: "Closed", count: Data?.Closed, color: '#6366f1' },
  ];
  return (
    <div className={styles.chartBox}>
      <h4>Tasks Status</h4>
      <div style={{ width: '100%', height: 270 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={barData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              cursor={{ fill: '#F3F4F6' }}
            />
            <Bar dataKey="count" radius={[4, 4, 0, 0]} barSize={40}>
              {barData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export default Barchart