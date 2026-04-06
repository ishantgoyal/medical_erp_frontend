import React, { useEffect, useState } from "react";
import { Button, Popconfirm, Table, notification, Input } from "antd";
import { useNavigate } from "react-router-dom";
import dayjs from 'dayjs';
import { PRODUCT_DELETE, PRODUCT_LIST, } from "../../apis/apis";
import { DeleteOutlined, EditOutlined, SmileOutlined } from "@ant-design/icons";
import MedicalLoader from "../../widgets/loader";

const ProductList = () => {
    const navigate = useNavigate();
    const [loader, set_loader] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [filteredData, setFilteredData] = useState([]);
    const [table_list, set_table_list] = useState([]);

    // 1. LIST API: डेटा लोड करना
    const LIST_API = async () => {
        set_loader(true);
        const API_RESPONSE = await PRODUCT_LIST();
        if (API_RESPONSE?.data?.status) {
            const data = API_RESPONSE?.data?.data || [];
            set_table_list(data);
            setFilteredData(data);
        }
        set_loader(false);
    };

    useEffect(() => {
        LIST_API();
    }, []);

    // 2. Search Logic (Safe and Enhanced)
    const handleSearch = (e) => {
        const query = e.target.value.toLowerCase();
        setSearchQuery(query);
        const filtered = table_list.filter(item =>
            (item.supplier_name?.toLowerCase().includes(query)) ||
            (item.invoice_no?.toLowerCase().includes(query)) ||
            (dayjs(item.purchase_date).format('DD-MM-YYYY').includes(query)) // तारीख से भी सर्च
        );
        setFilteredData(filtered);
    };


    const DELETE_API = async (id) => {
        set_loader(true);
        const API_RESPONSE = await PRODUCT_DELETE(id);
        if (API_RESPONSE.data.status) {
            notification.open({
                message: "Success!!",
                description: "Product deleted Successfully.",
                icon: <SmileOutlined style={{ color: "green" }} />,
            });
            LIST_API();
        } else {
            notification.error({ message: "Failed", description: "Could not delete product" });
            set_loader(false);
        }
    };

    const columns = [
        {
            title: "Medicine Name",
            dataIndex: "medicine_name",
            key: "medicine_name",
            sorter: (a, b) => a.medicine_name.localeCompare(b.medicine_name),
            render: (text) => <b style={{ color: '#1677ff' }}>{text}</b>,
        },
        {
            title: "Category",
            dataIndex: "product_type",
            key: "product_type",
            render: (cat) => <span style={{ color: '#8c8c8c' }}>{cat}</span>,
        },
        {
            title: "HSN Code",
            dataIndex: "hsn",
            key: "hsn",
        },
        {
            title: "GST %",
            dataIndex: "gst_percent",
            key: "gst_percent",
            render: (gst) => <span>{gst}%</span>,
        },
       
        {
            title: "Action",
            key: "Action",
            width: 150,
            render: (text, record) => (
                <div style={{ display: 'flex', gap: '10px' }}>
                    <Button
                        type="primary"
                        ghost
                        size="small"
                        icon={<EditOutlined />}
                        onClick={() => navigate("/update-product/" + btoa(record.id))}
                    >
                        Edit
                    </Button>

                    <Popconfirm
                        title="Delete Product"
                        onConfirm={() => DELETE_API((record.id))}
                        okText="Yes"
                        cancelText="No"
                    >
                        <Button type="primary" size="small" danger icon={<DeleteOutlined />}>
                            Delete
                        </Button>
                    </Popconfirm>
                </div>
            ),
        },
    ];

    return (
        <div>
            <div className="theme-content-head" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                <h3>Product List</h3>
                <Button type="primary" onClick={() => navigate("/add-new-product")}>
                    + New Product
                </Button>
            </div>

            {loader ? <MedicalLoader /> : <Table columns={columns} dataSource={filteredData} rowKey="id" />}
        </div>
    );
};

export default ProductList;