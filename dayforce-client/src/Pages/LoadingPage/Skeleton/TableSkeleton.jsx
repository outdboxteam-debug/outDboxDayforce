import React from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Skeleton } from 'primereact/skeleton';

const TableSkeleton = ({ column ,len}) => {
    const skeletonRows = new Array(len?len:8).fill({}); // Show 5 skeleton rows

    return (
        <div>
            <DataTable style={{display:'flex',flexDirection:'column',gap:'1rem'}}  value={skeletonRows} className="p-datatable-striped">
                {column.map((col, index) => (
                    <Column
                        key={index}
                        field={col.Header.toLowerCase().replace(/\s+/g, '')} // just a placeholder field
                        header={col.Header}
                        body={() => <Skeleton />}
                    />
                ))}
            </DataTable>
        </div>
    );
};

export default TableSkeleton;
