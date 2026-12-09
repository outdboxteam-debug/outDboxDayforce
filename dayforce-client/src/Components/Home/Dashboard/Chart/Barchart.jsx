import React from 'react'
import styles from "../Dashboard.module.css";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

const Barchart = ({ Data }) => {
  const barData = [
    { name: "Total", count: Data?.Total_task || 0, color: '#38bdf8' },
    { name: "Over Due", count: Data?.Over_Due || 0, color: '#ef4444' },
    { name: "Completed", count: Data?.Completed || 0, color: '#22c55e' },
    { name: "In Progress", count: Data?.In_Progress || 0, color: '#eab308' },
    { name: "Closed", count: Data?.Closed || 0, color: '#818cf8' },
  ];
  return (
    <div className={styles.chartBox}>
      <h4 className="text-[#f1f8f8]">Tasks Status</h4>
      <div style={{ width: '100%', height: 270 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={barData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#2b5b60" />
            <XAxis dataKey="name" stroke="#adc2c4" tick={{ fill: '#adc2c4', fontSize: 12 }} />
            <YAxis stroke="#adc2c4" tick={{ fill: '#adc2c4', fontSize: 12 }} allowDecimals={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#032d33',
                borderRadius: '8px',
                border: '1px solid #2b5b60',
                color: '#f1f8f8',
              }}
              itemStyle={{ color: '#f1f8f8' }}
              labelStyle={{ color: '#e8dc79', fontWeight: 600 }}
              cursor={{ fill: 'rgba(255, 255, 255, 0.08)' }}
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
