import styles from './Shazam.module.scss'; // or .css
import React, { useState, useEffect, useCallback } from 'react';
import { Badge } from "@/components/ui/badge"



const facts = [
  "Самая длинная статья Конституции посвящена парламенту (61-я), а самая короткая - правам человека (38-я)",
  "По закону, за нарушение ПДД может штрафовать даже участковый.",
  "Залог в виде паспорта или другого удостоверения личности в Казахстане запрещён.",
];
const ShazamLoading = () => {
  const [currentFact, setCurrentFact] = useState('');

  // Function to update the fact/tip
  const updateFact = useCallback(
    () => {
      const randomIndex = Math.floor(Math.random() * facts.length);
      setCurrentFact(facts[randomIndex]);
    }, []
  )
  

  useEffect(() => {
    updateFact(); // Initial fact/tip
    const interval = setInterval(updateFact, 5000); // Change fact/tip every 4 seconds

    return () => clearInterval(interval); // Cleanup interval on component unmount
  }, [updateFact]);
  return (
    <div className="absolute overflow-hidden h-screen w-screen flex justify-center items-center" style={{ background: 'linear-gradient(to bottom, #00afca, #2255ff)' }}>
      <div className={styles.logo}>
        <div className={styles['c-shape']}></div>
        <div className={`${styles['c-shape']} ${styles.reverse}`}></div>
      </div>
      <div className={styles['outer-circle']}></div>
      <div className={styles['outer-circle-2']}></div>
      <Badge className="mt-[70vh]  z-10">
        {currentFact}
      </Badge>
    </div>
  );
};

export default ShazamLoading;
