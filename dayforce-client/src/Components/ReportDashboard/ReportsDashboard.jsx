import React, { useEffect, useState } from 'react'
import styles from './Reports.module.css'
import ReportTable from './ReportTable';
import { getFilesUploadedByUser, getFile_by_filename, getFilesBySearch } from '../../Api/Files';
import PageNotFound from '../../Pages/NotFoundPage/PageNotFound';
import { LoadingPage } from '../../Pages/LoadingPage/LoadingPage';
import TableSkeleton from '../../Pages/LoadingPage/Skeleton/TableSkeleton';
import { RetangleSketon } from '../../Pages/LoadingPage/Skeleton/RetangleSketon';
const ReportsDashboard = () => {
    const [currentPage, setCurrentPage] = useState(1);
    const [userFiles, setUserFiles] = useState([])
    const [fileUrls, setFileUrls] = useState([]);
    const [catcheData, setCatcheData] = useState({})
    const [filterTasks, setFilterTasks] = useState({
        Date: '',
        search: ''
    })
    const [loading, setLoading] = useState(true)
    const getFiles = async () => {
        try {
            let res;
            setLoading(true)
            if (catcheData[currentPage]) {
                setUserFiles(catcheData[currentPage])
                res = catcheData[currentPage]
                setLoading(false)
            } else {

                res = await getFilesUploadedByUser(currentPage - 1)
            }
            setUserFiles(res)
            setCatcheData((prev) => ({ ...prev, [currentPage]: res }))

            setLoading(false)
            if (res?.Reports?.files?.length > 0) {
                const fileData = await Promise.all(
                    res?.Reports?.files?.map(async (val) => await getFile_by_filename(val))
                );
                const urls = fileData.map(data => {
                    const blob = new Blob([data], { type: 'application/pdf' });
                    return URL.createObjectURL(blob);
                });
                setFileUrls(urls);
                return () => {
                    urls.forEach(url => URL.revokeObjectURL(url));
                };
            }
        } catch (error) {
            setUserFiles({ Total_Reports: 0 })
        }

    }

    const handleSearch = async () => {
        try {
            setUserFiles({ Reports: false, Total_Reports: 0 })
            let res = await getFilesBySearch(currentPage - 1, filterTasks)
            setUserFiles(res)
            if (res?.Reports?.files?.length > 0) {
                const fileData = await Promise.all(
                    res?.Reports?.files?.map(async (val) => await getFile_by_filename(val))
                );
                const urls = fileData.map(data => {
                    const blob = new Blob([data], { type: 'application/pdf' });
                    return URL.createObjectURL(blob);
                });
                setFileUrls(urls);
                return () => {
                    urls.forEach(url => URL.revokeObjectURL(url));
                };
            }
            setLoading(false)

        } catch (error) {
            setUserFiles({ Reports: [], Total_Reports: 0 })

        }
    }

    useEffect(() => {
        let timer;
        if (filterTasks.search != '' || filterTasks.Date != '') {
            timer = setTimeout(() => {
                handleSearch();
            }, 500);
        } else {
            getFiles()
        }
        return () => {
            clearTimeout(timer)
        }
    }, [currentPage, filterTasks])
    const ReportsOverview = [
        {
            title: "Total Reports",
            count: userFiles?.Total_Reports || 0,
            icon: <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#666666"><path d="M320-600q17 0 28.5-11.5T360-640q0-17-11.5-28.5T320-680q-17 0-28.5 11.5T280-640q0 17 11.5 28.5T320-600Zm0 160q17 0 28.5-11.5T360-480q0-17-11.5-28.5T320-520q-17 0-28.5 11.5T280-480q0 17 11.5 28.5T320-440Zm0 160q17 0 28.5-11.5T360-320q0-17-11.5-28.5T320-360q-17 0-28.5 11.5T280-320q0 17 11.5 28.5T320-280ZM200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h440l200 200v440q0 33-23.5 56.5T760-120H200Zm0-80h560v-400H600v-160H200v560Zm0-560v160-160 560-560Z" /></svg>,
            styling: { background: 'rgba(4, 56, 63, 0.1)', color: "#04383f" },
        },
        {
            title: "Total Documents",
            count: userFiles?.Total_Documents || 0,
            icon: <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#666666"><path d="M320-240h320v-80H320v80Zm0-160h320v-80H320v80ZM240-80q-33 0-56.5-23.5T160-160v-640q0-33 23.5-56.5T240-880h320l240 240v480q0 33-23.5 56.5T720-80H240Zm280-520v-200H240v640h480v-440H520ZM240-800v200-200 640-640Z" /></svg>,
            styling: { background: 'rgba(4, 56, 63, 0.1)', color: "#04383f" },
        },
        {
            title: 'Total Tasks',
            count: userFiles?.Total_Task || 0,
            icon: <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#666666"><path d="m438-240 226-226-58-58-169 169-84-84-57 57 142 142ZM240-80q-33 0-56.5-23.5T160-160v-640q0-33 23.5-56.5T240-880h320l240 240v480q0 33-23.5 56.5T720-80H240Zm280-520v-200H240v640h480v-440H520ZM240-800v200-200 640-640Z" /></svg>,
            styling: { background: "#DCFCE7", color: "#16A34A" }
        },

    ]
    return (
        <>
            {loading ?
                <div style={{ width: "calc(80vw - 20px)", margin: "0 auto", display: 'flex', gap: '1rem', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }} >
                    <RetangleSketon SkeletonWidth={"15rem"} SkeletonHeight={"6rem"} SkeletonflexDirection={"row"} len={3} />
                    <div className="TableLoadingPageSketelon" >
                        <TableSkeleton column={[
                            { Header: "Task Name", },
                            { Header: "Document title", },
                            { Header: "Uploaded by", },
                            { Header: "Uploaded at", },
                            { Header: "Download", },
                        ]} />
                    </div>
                </div>
                :
                <section style={{ width: "calc(80% - 20px)", margin: "0 auto" }} >
                    <div className={styles.header}>
                        <h2>Document Report Dashboard</h2>
                        <p>Track and manage all document</p>
                    </div>

                    <div className={styles.ReportDashboardContainer} >
                        <div className={styles.statsContainer}>
                            {ReportsOverview.map((p, i) => (
                                <div className={styles.statBox} key={i}>
                                    <div className={styles.statIcon} >
                                        <p className={styles.statTitle} style={p.styling}  >{p.title}</p>
                                        {p.icon}
                                    </div>
                                    <h3>{p?.count}</h3>
                                </div>
                            ))}
                        </div>
                        <div className={styles.container}>
                            <ReportTable currentPage={currentPage} setCurrentPage={setCurrentPage} Reports={userFiles?.Reports}
                                totalPages={Math.ceil(userFiles?.Total_Reports / 5)} fileUrls={fileUrls} filterTasks={filterTasks} setFilterTasks={setFilterTasks} />
                        </div>
                    </div>
                </section>
            }
        </>

    )
}

export default ReportsDashboard