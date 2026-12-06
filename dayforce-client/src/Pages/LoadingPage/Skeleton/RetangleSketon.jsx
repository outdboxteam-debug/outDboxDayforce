import React from 'react'
import { Skeleton } from 'primereact/skeleton';
export const RetangleSketon = ({SkeletonWidth,SkeletonHeight,SkeletonflexDirection,len}) => {
  const itemsCount = len ?? 1;
  const direction = SkeletonflexDirection ?? 'column';
  return (
    <div style={{ display: 'flex', gap: '1rem', flexDirection: direction }} >
       {Array.from({ length: itemsCount }).map((_, index) => (
        <div   key={index} >
             <Skeleton className="!bg-gray-200" width={SkeletonWidth} height={SkeletonHeight}></Skeleton>
        </div>
      ))}
    </div>
  )
}

export const RetangleSketon_2 = () => {
  return (
    <div style={{ display: 'flex', gap: '1rem' ,flexDirection:'column'}} > 
       {Array.from({ length: 3 }).map((_, index) => (
        <div  key={index} >
             <Skeleton className="!bg-gray-200" width="60rem" height="4rem"></Skeleton>
        </div>
      ))}
    </div>
  )
}

export const RetangleSketon_3 = () => {
  return (
    <div style={{ display: 'flex', gap: '1rem' }} >
       {Array.from({ length: 2 }).map((_, index) => (
        <div  key={index} >
             <Skeleton className="!bg-gray-200" width="30rem" height="15rem"></Skeleton>
        </div>
      ))}
    </div>
  )
}
