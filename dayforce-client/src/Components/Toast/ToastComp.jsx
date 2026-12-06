import React, { useEffect } from 'react';
import './toast.css';

const ToastComp = ({showtoast,  setShowToast }) => {
    useEffect(() => {

        const timer = setTimeout(() => {
            setShowToast({ message:'',type:'', show:false});
        }, 3000);
        return () => clearTimeout(timer);
    }, [setShowToast]);

    return (
        <div className='toast-container' >

            <div className={`toast toast-${showtoast.type}`}>
                <p>{showtoast.message}</p>
                <button
                    onClick={() => {
                        setShowToast({ message:'',type:'', show:false});
                    }}
                >
                    ✖️
                </button>
            </div>
        </div>
    );
};

export default ToastComp;
