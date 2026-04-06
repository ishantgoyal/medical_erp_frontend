import Axios from '../config/config';

// -----------------------AUTH APIS--------------------------------



export const LOGIN_API = async (body) => {
    try {
        const response = await Axios.post('auth/login', body);
        return response;
    } catch (error) {
        console.error("Login API Error:", error);
        if (error.response) {
            return error.response;
        }
        return {
            data: {
                status: false,
                message: "Network Error: Server is unreachable."
            }
        };
    }
};

export const REGTRATION_API = async (body) => {
    try {
        const response = await Axios.post('auth/register', body);
        return response;
    } catch (error) {
        console.error("Registration API Error:", error);
        if (error.response) {
            return error.response;
        }
        return {
            data: {
                status: false,
                message: "Network Error: Server is unreachable."
            }
        };
    }
};

//--------------------------end--------------------





// -----------------------Dashbaord APIS--------------------------------

export const DASHBOARD_API = async (body) => {
    try {
        const token = localStorage.getItem('login_token');
        const response = await Axios.get('dashboard/stats', {
            headers: {
                'Authorization': `Bearer ${token}`,
            },
            params: body
        });
        return response;
    } catch (error) {
        console.error("Get Suppliers Error:", error);
        throw error;
    }
};

//--------------------------end--------------------





// -----------------------SUPPLIER APIS--------------------------------


export const ADD_SUPPLIER_API = async (formData) => {
    try {

        const token = localStorage.getItem('login_token');
        const response = await Axios.post('supplier/add', formData, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'multipart/form-data'
            }
        });
        return response;
    } catch (error) {
        console.error("API Error Trace:", error.response || error);
        throw error;
    }
};

export const GET_SUPPLIERS_API = async (body) => {
    try {
        const token = localStorage.getItem('login_token');
        const response = await Axios.get('supplier/list', {
            headers: {
                'Authorization': `Bearer ${token}`,
            },
            params: body
        });
        return response;
    } catch (error) {
        console.error("Get Suppliers Error:", error);
        throw error;
    }
};

export const UPDATE_SUPPLIER = async (id, formData) => {
    try {
        const token = localStorage.getItem('login_token');
        const response = await Axios.put(`supplier/update-supplier/${id}`, formData, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'multipart/form-data'
            }
        });
        return response;
    } catch (error) {
        console.error("Update Supplier Error:", error);
        throw error;
    }
};

export const GET_SUPPLIER_BY_ID_API = async (id) => {
    try {
        const token = localStorage.getItem('login_token');
        const response = await Axios.get(`supplier/get-supplier/${id}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        return response;
    } catch (error) {
        throw error;
    }
};

export const SUPPLIER_DELETE = async (id) => {
    try {
        const token = localStorage.getItem('login_token');
        const response = await Axios.delete(`supplier/delete-supplier/${id}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response;
    } catch (error) {
        console.error("Delete Supplier Error:", error);
        throw error;
    }
};


//--------------------------end--------------------






// -----------------------PRODUCT APIS--------------------------------

export const ADD_PRODUCT = async (body) => {
    try {
        const token = localStorage.getItem('login_token');
        const response = await Axios.post('product/add', body, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'multipart/form-data'
            }
        });
        return response;
    } catch (error) {
        console.error("Add Product Error:", error);
        throw error;
    }
};

export const PRODUCT_LIST = async (body) => {
    try {
        const token = localStorage.getItem('login_token');
        const response = await Axios.get('product/list', {
            headers: {
                'Authorization': `Bearer ${token}`,
            },
            params: body
        });
        return response;
    } catch (error) {
        console.error("Get Purchases Error:", error);
        throw error;
    }
};

export const UPDATE_PRODUCT = async (id, body) => {
    try {
        const token = localStorage.getItem('login_token');
        const response = await Axios.put(`product/update/${id}`, body, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'multipart/form-data'
            }
        });
        return response;
    } catch (error) {
        console.error("Update Product Error:", error);
        throw error;
    }
};

export const GET_PRODUCT_BY_ID_API = async (id) => {
    try {
        const token = localStorage.getItem('login_token');
        const response = await Axios.get(`product/view/${id}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        return response;
    } catch (error) {
        throw error;
    }
};

export const PRODUCT_DELETE = async (id) => {
    try {
        const token = localStorage.getItem('login_token');
        const response = await Axios.delete(`product/delete/${id}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response;
    } catch (error) {
        console.error("Delete Product Error:", error);
        throw error;
    }
};

//--------------------------end--------------------





// -----------------------PURCHASES APIS--------------------------------

export const ADD_PURCHASE_API = async (body) => {
    try {
        const token = localStorage.getItem('login_token');
        const response = await Axios.post('purchase/add', body, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'multipart/form-data'
            }
        });
        return response;
    } catch (error) {
        console.error("Add Purchase Error:", error);
        throw error;
    }
};

export const PURCHASES_LIST = async (body) => {
    try {
        const token = localStorage.getItem('login_token');
        const response = await Axios.get('purchase/list', {
            headers: {
                'Authorization': `Bearer ${token}`,
            },
            params: body
        });
        return response;
    } catch (error) {
        console.error("Get Purchases Error:", error);
        throw error;
    }
};

export const UPDATE_API = async (id, body) => {
    try {
        const token = localStorage.getItem('login_token');
        const response = await Axios.put(`purchase/update/${id}`, body, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'multipart/form-data'
            }
        });
        return response;
    } catch (error) {
        console.error("Update Purchase Error:", error);
        throw error;
    }
};

export const GET_PURCHASE_BY_ID_API = async (id) => {
    try {
        const token = localStorage.getItem('login_token');
        const response = await Axios.get(`purchase/view/${id}`, {
            headers: {
                'Authorization': `Bearer ${token}`,
            }
        });
        return response;
    } catch (error) {
        console.error("Get Purchase By ID Error:", error);
        throw error;
    }
};

export const PURCHASE_DELETE = async (id) => {
    try {
        const token = localStorage.getItem('login_token');
        const response = await Axios.delete(`purchase/delete/${id}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response;
    } catch (error) {
        console.error("Delete Purchase Error:", error);
        throw error;
    }
};

export const SEARCH_MEDICINE_API = async (searchTerm) => {
    try {
        const token = localStorage.getItem('login_token');
        const response = await Axios.get('purchase/search-med', {
            headers: {
                'Authorization': `Bearer ${token}`,
            },
            params: { term: searchTerm }
        });
        return response;
    } catch (error) {
        console.error("Search Medicine Error:", error);
        throw error;
    }
};


//--------------------------end--------------------







// -----------------------SALES APIS--------------------------------


export const ADD_SALES_API = async (body) => {
    try {
        const token = localStorage.getItem('login_token');
        const response = await Axios.post('sale/add', body, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'multipart/form-data'
            }
        });
        return response;
    } catch (error) {
        console.error("Add Sales Error:", error);
        throw error;
    }
};

export const SEARCH_STOCK_API = async (searchQuery) => {
    try {
        const token = localStorage.getItem('login_token');

        // GET request ka sahi tarika:
        const response = await Axios.get('sale/search-stock', {
            params: { search: searchQuery }, // Ye backend mein req.query.search ban jayega
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        return response;
    } catch (error) {
        console.error("Search Stock Error:", error);
        throw error;
    }
};

export const SALES_LIST = async (body) => {
    try {
        const token = localStorage.getItem('login_token');
        const response = await Axios.get('sale/list', {
            headers: {
                'Authorization': `Bearer ${token}`,
            },
            params: body
        });
        return response;
    } catch (error) {
        console.error("Get Sales Error:", error);
        throw error;
    }
};

export const UPDATE_SALE_API = async (id, body) => {
    try {
        const token = localStorage.getItem('login_token');
        const response = await Axios.put(`sale/update/${id}`, body, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'multipart/form-data'
            }
        });
        return response;
    } catch (error) {
        console.error("Update Sale Error:", error);
        throw error;
    }
};

export const SALES_DELETE = async (id) => {
    try {
        const token = localStorage.getItem('login_token');
        const response = await Axios.delete(`sale/delete/${id}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response;
    } catch (error) {
        console.error("Delete Sale Error:", error);
        throw error;
    }
};

export const SALES_GET_DETAILS = async (id) => {
    try {
        const token = localStorage.getItem('login_token');
        const response = await Axios.get(`sale/view/${id}`, {
            headers: {
                'Authorization': `Bearer ${token}`,
            }
        });
        return response;
    } catch (error) {
        console.error("Get Sale By ID Error:", error);
        throw error;
    }
};

//--------------------------end--------------------






// -----------------------STOCK APIS--------------------------------



export const GET_STOCK_STATUS  = async (type, months) => {
    try {
        const token = localStorage.getItem('login_token');

        const response = await Axios.get('stock/status', {
            
            params: { 
                type: type,      
                months: months   
            }, 
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        return response;
    } catch (error) {
        console.error("Stock Status Error:", error);
        throw error;
    }
};

//--------------------------end-------------------







// -----------------------SALES - RETURN APIS scren is not rendering or visible Now --------------------------------

// 1. Bill Details fetch karna (Return page par Bill Search ke liye)
export const GET_BILL_FOR_RETURN_API = async (billNo) => {
    try {
        const token = localStorage.getItem('login_token');
        const response = await Axios.get(`sale-return/get-bill/${billNo}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response;
    } catch (error) {
        console.error("Search Bill Error:", error);
        throw error;
    }
};

// 2. Sales Return Add karna
export const ADD_SALES_RETURN_API = async (body) => {
    try {
        const token = localStorage.getItem('login_token');
        // Note: Agar aap direct JSON bhej rahe hain toh 'application/json' use karein
        // Agar FormData bhej rahe hain toh 'multipart/form-data' use karein
        const response = await Axios.post('sale-return/add', body, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json' 
            }
        });
        return response;
    } catch (error) {
        console.error("Add Sales Return Error:", error);
        throw error;
    }
};

// 3. Sales Return History/List
export const SALES_RETURN_LIST_API = async (params) => {
    try {
        const token = localStorage.getItem('login_token');
        const response = await Axios.get('sale-return/list', {
            headers: {
                'Authorization': `Bearer ${token}`,
            },
            params: params // Date filter ya search ke liye
        });
        return response;
    } catch (error) {
        console.error("Get Return List Error:", error);
        throw error;
    }
};

// 4. Sales Return Detail View
export const SALES_RETURN_DETAILS_API = async (id) => {
    try {
        const token = localStorage.getItem('login_token');
        const response = await Axios.get(`sale-return/view/${id}`, {
            headers: {
                'Authorization': `Bearer ${token}`,
            }
        });
        return response;
    } catch (error) {
        console.error("Get Return Details Error:", error);
        throw error;
    }
};

//--------------------------end-------------------








// -----------------------SUPPLIER PAYMENT APIS--------------------------------


export const ADD_SUPPLIER_PAYMENT_API = async (body) => {
    try {
        const token = localStorage.getItem('login_token'); 
        const response = await Axios.post('payment/add', body, {
            headers: {
                'Authorization': `Bearer ${token}` 
            }
        });
        return response;
    } catch (error) {
        console.error("Add Payment API Error:", error);
        return error.response; 
    }
};


export const VIEW_SUPPLIER_LEDGER__API = async (body) => {
    try {
        const token = localStorage.getItem('login_token');
        const response = await Axios.post('ledger/supplier', body, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response;
    } catch (error) {
        console.error("View Ledger API Error:", error);
        return error.response;
    }
};


//--------------------------end-------------------
