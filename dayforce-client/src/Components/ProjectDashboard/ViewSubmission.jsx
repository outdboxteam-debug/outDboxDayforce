import React, { useEffect, useState } from 'react'
import { FaFileAlt } from "react-icons/fa";
import styles from './ProjectDashboard.module.css';
import { getFile_by_id, getFile_by_filename } from '../../Api/Files';

const ViewSubmission = ({  submitData }) => {

    const [loading, setLoading] = useState({ isLoad: false, index: 0 })
    const isImage = ['jpg', 'jpeg', 'png', 'gif', 'webp']
    const getFileUrl = async (filename, index) => {
        try {
            setLoading({ isLoad: true, index: index })

            if (typeof filename === 'string' && (filename.startsWith('http://') || filename.startsWith('https://'))) {
                const a = document.createElement("a");
                a.href = filename;
                a.target = "_blank";
                a.download = filename.split('/').pop().split('?')[0];
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                setLoading({ isLoad: false, index: index });
                return;
            }

            const fileResult = await getFile_by_id(submitData?.fileId);

            if (!fileResult || !fileResult[index]) {
                setLoading({ isLoad: false, index: index });
                return;
            }

            const fileIdToDownload = fileResult[index];
            if (typeof fileIdToDownload === 'string' && (fileIdToDownload.startsWith('http://') || fileIdToDownload.startsWith('https://'))) {
                const a = document.createElement("a");
                a.href = fileIdToDownload;
                a.target = "_blank";
                a.download = filename || "download";
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                setLoading({ isLoad: false, index: index });
                return;
            }

            const filedata = await getFile_by_filename(fileIdToDownload);
            if (!filedata) {
                console.error("File download failed");
                setLoading({ isLoad: false, index: index });
                return;
            }

            const extension = filename.split('.').pop().toLowerCase();
            const isImg = isImage.includes(extension);
            const mimeType = isImg ? `image/${extension === 'jpg' ? 'jpeg' : extension}` : 'application/pdf';

            const blob = new Blob([filedata], { type: mimeType });
            const url = URL.createObjectURL(blob);

            const a = document.createElement("a");
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            setLoading({ isLoad: false, index: index })
            setTimeout(() => URL.revokeObjectURL(url), 5000);
        } catch (error) {
            setLoading({ isLoad: false, index: index })
            console.error("Error downloading file:", error);
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', alignItems: 'center' }} >

            <h3>Comments</h3>
            <div className={styles.Commentox}>
                {submitData?.comments && submitData?.comments?.length > 0 ? (
                    submitData?.comments?.map((comment, i) => <p className={styles.com} key={i}
                    dangerouslySetInnerHTML={{
                  __html: comment
                    .replace(/\n/g, "<br>") // Preserve line breaks
                    .replace(/(https?:\/\/[^\s]+)/g, '<a href="$1" target="_blank" style="color: blue;">$1</a>') // Convert links to clickable blue links
                }}
                    />)
                ) : (
                    <p>No comments added</p>
                )}
            </div>


            <div className={styles.taskContent}>
                <h5>Description</h5>
                <p
                    dangerouslySetInnerHTML={{
                        __html: submitData?.description
                            .replace(/\n/g, "<br>") // Preserve line breaks
                            .replace(/(https?:\/\/[^\s]+)/g, '<a href="$1" target="_blank" style="color: blue;">$1</a>') // Convert links to clickable blue links
                    }}
                ></p>
            </div>
            <h3>Documents</h3>
            {<div className={styles.childTaskContent}>
                {submitData?.files?.length > 0 ? (

                    submitData?.files?.map((name, i) => (

                        < div
                            key={i}

                            className={`${styles.taskContent} ${styles.downloadContent}`}
                        >
                            <div>
                                <h5>
                                    <FaFileAlt /> &nbsp; {name}
                                </h5>
                            </div>
                            <p onClick={() => getFileUrl(name, i)} style={{ color: "#2854C5", cursor: 'pointer' }} >
                                {(loading.isLoad && loading.index == i) ? 'downloading' : 'Download'}
                            </p>

                        </div>
                    ))
                ) : (
                    <p>No file attached</p>
                )}
            </div>}

        </div >
    )
}

export default ViewSubmission