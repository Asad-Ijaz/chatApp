import React from 'react'

const StatCard = ({ title, icon, trendingIcon, value, trendingValue }: { title: string, icon: React.ReactNode, trendingIcon: React.ReactNode, value: string, trendingValue: string }) => {
  return (
    <div className='rounded-lg border bg-card text-card-foreground shadow-sm hover:shadow-md transition-shadow'>
    <div className='p-6'>
        <div className='flex items-center justify-between mb-4'>
            <h3 className='text-sm font-medium text-muted-foreground'>{title}</h3>
            <div className='p-2 bg-green-100 rounded-lg'>
                {icon}
            </div>
        </div>
        <div className='space-y-1'>
            <p className='text-3xl font-bold'>892</p>
            <div className='flex items-center text-xs text-muted-foreground'>
                {trendingIcon}
                <span className='text-red-600 font-medium'>-3.1%</span>
                <span className='ml-1'>from last month</span>
            </div>
        </div>
    </div>
</div>
  )
}

export default StatCard