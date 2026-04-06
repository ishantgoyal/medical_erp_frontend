import axios from 'axios';
// const URL = 'http://localhost:5000/api/';

const URL = 'https://medical-erp-backend-mkqq.onrender.com/api/';
const Axios = axios.create({
    baseURL: URL,
    withCredentials: false,
    headers: {
        'Content-Type': 'application/json',
    },
});

export default Axios;







