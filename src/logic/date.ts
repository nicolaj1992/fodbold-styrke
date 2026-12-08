import { format } from 'date-fns';
export const todayStr = () => format(new Date(), 'yyyy-MM-dd');
