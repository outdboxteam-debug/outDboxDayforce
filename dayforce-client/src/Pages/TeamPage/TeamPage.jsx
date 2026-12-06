import React from 'react';
import styles from './TeamPage.module.css';
import profileImage from '../../assets/Images/profileImage.png';
const TeamPage = () => {
  const data = {
    id: 'CEO',
    name: 'Srinivasa Reddy',
    email: 'srinivasa@bhavanamsc2c.com',
    children: [
      {
        id: 'COO',
        name: 'Nisha Reddy',
        email: 'nisha@bhavanamsc2c.com'
      },
      {
        id: 'CFO',
        name: 'Krishna Reddy',
        email: 'krishna@bhavanamsc2c.com'
      },
      {
        id: 'MD',
        name: 'Venki Reddy',
        email: 'venki@bhavanamsc2c.com',
        children: [
          {
            id: 'Manager1',
            name: 'Pavan Kumar',
            email: 'pavan@bhavanamsc2c.com'
          },
          {
            id: 'Manager2',
            name: 'Sanjeev',
            email: 'sanjeev@bhavanamsc2c.com'
          }
        ]
      },
      {
        id: 'GTL',
        name: 'Siva',
        email: 'siva@bhavanamsc2c.com',
        children: [
          {
            id: 'Member1',
            name: 'Anugha',
            email: 'anugha@bhavanamsc2c.com'
          },
          {
            id: 'Member2',
            name: 'Sajid',
            email: 'sajid@bhavanamsc2c.com'
          }
        ]
      }
    ]
  };


  const renderNode = (node) => (
    <div className={styles.node} key={node.id}>
      <img src={profileImage} alt=""  className={styles.profileImg} width='70px' height='70px' />
      <h5>{node.id}</h5>
      <p>{node.name}</p>
      <a href={`mailto:${node.email}`}>{node.email}</a>
      {node.children && (
        <div className={styles.children}>
          {node.children.map(renderNode)}
        </div>
      )}
    </div>
  );

  return (
    <main style={{ width: "calc(82% - 20px)", margin: "0 auto" }} >
      <div className={styles.header} >
      <h2>Our Team </h2>
      </div>

      <div className={styles.chartContainer}>
        <div className={styles.chart}>{renderNode(data)}</div>
      </div>
    </main>
  );
};

export default TeamPage;
