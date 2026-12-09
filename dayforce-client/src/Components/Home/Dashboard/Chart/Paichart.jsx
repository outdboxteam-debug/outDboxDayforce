import React from 'react';
import styles from "../Dashboard.module.css";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";

const Paichart = ({ Data }) => {
  const pieData = [
    { name: "Over Due", count: Data?.Over_Due || 0, color: "#ef4444" },
    { name: "Completed", count: Data?.Completed || 0, color: "#22c55e" },
    { name: "In Progress", count: Data?.In_Progress || 0, color: "#eab308" },
    { name: "Closed", count: Data?.Closed || 0, color: "#818cf8" },
    { name: "To Do", count: Data?.Todo ?? Data?.Todo_task ?? 0, color: "#38bdf8" },
  ];

  const activeData = pieData.filter((d) => d.count > 0);
  const chartData = activeData.length > 0 ? activeData : [{ name: "No Tasks", count: 1, color: "#1d585f" }];

  return (
    <div className={styles.chartBox}>
      <h4 className='mb-2 text-[#f1f8f8]'>Task Distribution</h4>
      <div style={{ width: '100%', height: 270 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="45%"
              innerRadius={55}
              outerRadius={85}
              paddingAngle={activeData.length > 1 ? 4 : 0}
              dataKey="count"
              stroke="#0b454b"
              strokeWidth={2}
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: '#032d33',
                borderRadius: '8px',
                border: '1px solid #2b5b60',
                color: '#f1f8f8',
              }}
              itemStyle={{ color: '#f1f8f8' }}
            />
            <Legend
              verticalAlign="bottom"
              iconType="circle"
              layout="horizontal"
              wrapperStyle={{ paddingTop: '10px', color: '#d7e5e5', fontSize: '12px' }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export default Paichart;
