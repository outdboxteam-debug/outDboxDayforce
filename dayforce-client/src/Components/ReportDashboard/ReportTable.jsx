
import React, { useState } from "react";
import { FaAngleRight, FaAngleLeft, FaSearch } from "react-icons/fa";
import styles from './Reports.module.css'
import { getFile_by_filename } from "../../Api/Files";
import TableSkeleton from "../../Pages/LoadingPage/Skeleton/TableSkeleton";
const ReportTable = ({ setCurrentPage, currentPage, totalPages, Reports, filterTasks, setFilterTasks }) => {

    
    const [loading, setLoading] = useState({isload:false,index:0})
    const columns = [
        { Header: "Task Name", },
        { Header: "Document title", },
        { Header: "Uploaded by", },
        { Header: "Uploaded at", },
        { Header: "Download", },
    ]

    const handleNext = () => {
        if (currentPage < totalPages) {
            setCurrentPage(Number(currentPage) + 1);
        }
    };

    const handlePrevious = () => {
        if (currentPage > 1) {
            setCurrentPage(Number(currentPage) - 1);
        }
    };
    const getFileUrl = async (file, filename) => {
        try {
            setLoading({ isload: true, index: filename });

            if (typeof file === 'string' && (file.startsWith('http://') || file.startsWith('https://'))) {
                const a = document.createElement("a");
                a.href = file;
                a.target = "_blank";
                a.download = filename || file.split('/').pop().split('?')[0];
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                setLoading({ isload: false, index: filename });
                return;
            }

            const filedata = await getFile_by_filename(file);

            if (!filedata) {
                console.error("File download failed");
                setLoading({ isload: false, index: filename });
                return;
            }

            const blob = new Blob([filedata], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            
            const a = document.createElement("a");
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);

            setLoading({ isload: false, index: filename });

            setTimeout(() => URL.revokeObjectURL(url), 5000);
        } catch (error) {
            console.error("Error downloading file:", error);
            setLoading({ isload: false, index: filename });
        }
    };


    const HandleFilterFiles = async (e) => {
        const Name = e.target.name;
        const value = e.target.value
        setFilterTasks({ ...filterTasks, [Name]: value })

    }

    return (
        <>
            <section className={styles.searchBox} >
                <div>
                    <FaSearch />
                    <input style={{ margin: "0" }} type="text" name="search" id="" placeholder="search files by taskname...." onChange={(e) => HandleFilterFiles(e)} />
                </div>
                <div className={styles.filter} >
                    <div>
                        <input type="date" name="Date" id="" onChange={(e) => HandleFilterFiles(e)} />
                    </div>
                </div>
            </section>
            <div className={styles.tableDiv}  >
                {!Reports ? <div className={styles.noData} >
                    <TableSkeleton column={columns} len = {5}/>
                </div> :
                    totalPages == 0 ? (
                        <div className={styles.noData} >
                            <p>🙁❌No data found....❌</p>
                        </div>
                    ) :
                        (
                            <table className={styles.table} cellPadding="0" cellSpacing="0" border="0" >
                                <thead>
                                    <tr >
                                        {columns.map((val, i) => (
                                            <th key={i} >{val.Header}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {Reports?.map((report, _) => (
                                        report?.files.map((file, j) => (
                                            <tr key={j} >
                                                <td >{report?.taskname}</td>
                                                <td>{report?.fileName[j].replace(/_\d+(\.\d+)?$/, "")}</td>
                                                <td>  {report?.uploadedBy} </td>
                                                <td>  {report?.uploadedAt.substring(0, 10)} </td >
                                                <td onClick={() => getFileUrl(file, report?.fileName[j].replace(/_\d+(\.\d+)?$/, ""))} style={{ color: "#2854C5", cursor: 'pointer' }} >
                                                    <svg xmlns="http://www.w3.org/2000/svg" height="18px" viewBox="0 -960 960 960" width="30px" fill="#2854C5">
                                                        <path d="M480-320 280-520l56-58 104 104v-326h80v326l104-104 56 58-200 200ZM240-160q-33 0-56.5-23.5T160-240v-120h80v120h480v-120h80v120q0 33-23.5 56.5T720-160H240Z" />
                                                    </svg>
                                                    {(loading.isload && loading.index == report?.fileName[j].replace(/_\d+(\.\d+)?$/, "" ))? "Please wait downloading ..." : "Download"}</td>
                                            </tr>
                                        ))
                                    ))}

                                </tbody>
                            </table>
                        )}
            </div>
            <div className={styles.pagination} >
                <div>
                    <p>showing {(((currentPage - 1) * 5) + 1) + '-' + ((currentPage - 1) * 5 + 5)} of {totalPages * 5} results</p>
                </div>
                <div>
                    <button disabled={currentPage == 1} onClick={() => handlePrevious()} ><FaAngleLeft /></button>
                    <input type="number" value={currentPage} onChange={(e)=>setCurrentPage(e.target.value)}  />
                    <button disabled={currentPage == totalPages} onClick={() => handleNext()} ><FaAngleRight /></button>
                </div>
            </div>

        </>
    )
}

export default ReportTable
