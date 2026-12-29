import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://tspywzqhbrmuwimkvnae.supabase.co';
const supabaseKey = 'sb_publishable_zM8AvaSjJ2IxmS9hTcdenA_TZPEvjb9';

export const supabase = createClient(supabaseUrl, supabaseKey);

export const getDeviceId = () => {
    let id = localStorage.getItem('deriv_device_id');
    if (!id) {
        id = crypto.randomUUID ? crypto.randomUUID() : 'dev-' + Math.random().toString(36).substr(2, 15) + Math.random().toString(36).substr(2, 15);
        localStorage.setItem('deriv_device_id', id);
    }
    return id;
};
