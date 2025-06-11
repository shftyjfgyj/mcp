import {dayjs} 	from 'element-plus'

export const formDate=(time)=>{
    return dayjs(time).format('YYYY-MM-DD HH:mm')
}