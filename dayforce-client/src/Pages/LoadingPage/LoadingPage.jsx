import React from 'react';
import { motion } from 'framer-motion';
import styles from './LoadingPage.module.css';
import logo from '../../assets/LogoRectangle.png';
import TableSkeleton from './Skeleton/TableSkeleton';
export const LoadingPage = () => {
  return (
    <div className={styles.loadingContainer}>
      <motion.img
        src={logo}
        alt="OutDBox"
        className={styles.logo}
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.5, repeat: Infinity, repeatType: 'reverse' }}
      />
      <motion.div
        className={styles.loadingText}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.5, repeat: Infinity, repeatType: 'reverse' }}
      >
        Please wait page is Loading...
      </motion.div>
    </div>
  );
};
